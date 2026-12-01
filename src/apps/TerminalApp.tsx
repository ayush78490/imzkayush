import { useCallback, useEffect, useState } from 'react';
import { useWindowTitle } from '../components/windows/ApplicationWindow';
import { PixelIcon } from '../components/pixel/PixelIcon';
import { RetroButton } from '../components/ui/RetroButton';
import { LoadingBar, Prompt } from '../components/ui/Terminal';
import { playSound } from '../state/sound';

/**
 * TERMINAL.EXE connects to a ttyd server on the VISITOR'S OWN computer
 * (127.0.0.1:7681), so everyone gets their own system's shell, never the
 * site owner's. The visitor starts ttyd themselves (the setup screen shows
 * how), and Chrome asks them to allow the page to reach their local machine.
 *
 * VITE_TERMINAL_URL can point somewhere else (e.g. a hosted demo shell).
 */
const TERMINAL_URL: string = import.meta.env.VITE_TERMINAL_URL || 'http://127.0.0.1:7681';

/** How long the reachability check waits before calling the terminal offline. */
const PROBE_TIMEOUT_MS = 5000;

type Phase = 'probing' | 'online' | 'offline' | 'insecure';
type OS = 'windows' | 'mac' | 'linux';

const isLoopback = (host: string) => /^(localhost|127(\.\d+){3}|\[?::1\]?)$/i.test(host);

const PORT = (() => {
  try {
    return new URL(TERMINAL_URL).port || '7681';
  } catch {
    return '7681';
  }
})();

/** Binds to 127.0.0.1 only (not the network) and rejects WebSockets opened by other sites. */
const TTYD_FLAGS = `-W -O -i 127.0.0.1 -p ${PORT}`;

const SETUP: Record<OS, { label: string; install: string; run: string; note?: string }> = {
  windows: {
    label: 'WINDOWS',
    install: 'winget install tsl0922.ttyd',
    run: `ttyd ${TTYD_FLAGS} powershell`,
    note: 'Open a new terminal window after installing so the ttyd command is found.',
  },
  mac: { label: 'MACOS', install: 'brew install ttyd', run: `ttyd ${TTYD_FLAGS} zsh` },
  linux: { label: 'LINUX', install: 'sudo apt install ttyd', run: `ttyd ${TTYD_FLAGS} bash` },
};

function detectOS(): OS {
  const ua = navigator.userAgent;
  if (/windows/i.test(ua)) return 'windows';
  if (/mac os|macintosh/i.test(ua)) return 'mac';
  return 'linux';
}

/**
 * Checks whether a ttyd server answers at `url`. ttyd sends no CORS headers,
 * so this uses an opaque `no-cors` request: it resolves when the server is
 * reachable and rejects when the connection is refused, blocked or times out.
 */
async function probe(url: string): Promise<boolean> {
  const ctrl = new AbortController();
  const t = window.setTimeout(() => ctrl.abort(), PROBE_TIMEOUT_MS);
  try {
    await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: ctrl.signal });
    return true;
  } catch {
    return false;
  } finally {
    window.clearTimeout(t);
  }
}

function initialPhase(): Phase {
  try {
    const target = new URL(TERMINAL_URL);
    // https pages can't load http:// content, except from the visitor's own machine (loopback).
    if (window.location.protocol === 'https:' && target.protocol === 'http:' && !isLoopback(target.hostname)) {
      return 'insecure';
    }
  } catch {
    return 'offline';
  }
  return 'probing';
}

const TERMINAL_IS_LOCAL = (() => {
  try {
    return isLoopback(new URL(TERMINAL_URL).hostname);
  } catch {
    return false;
  }
})();

function CommandLine({ cmd }: { cmd: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked: the command is still selectable */
    }
  };
  return (
    <div className="term-setup__cmd">
      <code>
        <span aria-hidden="true">$ </span>
        {cmd}
      </code>
      <button type="button" className="term-setup__copy" onClick={copy} aria-label={`Copy command: ${cmd}`}>
        {copied ? 'COPIED' : 'COPY'}
      </button>
    </div>
  );
}

/** /TERMINAL.EXE: the visitor's own shell, served by ttyd on their machine. */
export default function TerminalApp() {
  const [phase, setPhase] = useState<Phase>(initialPhase);
  const [session, setSession] = useState(0);
  const [os, setOs] = useState<OS>(detectOS);
  const offline = phase === 'offline' || phase === 'insecure';
  const local = TERMINAL_IS_LOCAL;

  useWindowTitle(offline ? 'TERMINAL_OFFLINE.EXE' : 'TERMINAL.EXE');

  useEffect(() => {
    if (phase !== 'probing') return;
    let alive = true;
    probe(TERMINAL_URL).then((ok) => {
      if (!alive) return;
      setPhase(ok ? 'online' : 'offline');
      if (!ok) playSound('error');
    });
    return () => {
      alive = false;
    };
  }, [phase, session]);

  /** Fresh session: re-check the server and reload the frame (ttyd starts a new shell). */
  const reconnect = useCallback(() => {
    setPhase(initialPhase());
    setSession((s) => s + 1);
  }, []);

  let host = TERMINAL_URL;
  try {
    host = new URL(TERMINAL_URL).host;
  } catch {
    /* keep raw */
  }
  const setup = SETUP[os];

  return (
    <div className="browser term-app">
      <div className="browser__chrome" role="toolbar" aria-label="Terminal controls">
        <button type="button" className="bbtn" onClick={reconnect} aria-label="Reconnect" title="Reconnect">
          <PixelIcon name="reload" px={2} />
        </button>
        <label className="browser__address">
          <span className="sr-only">Terminal server</span>
          <PixelIcon name="terminal" px={1} className="browser__lock" />
          <input value={TERMINAL_URL} readOnly onFocus={(e) => e.currentTarget.select()} spellCheck={false} />
        </label>
        <a
          className="bbtn bbtn--wide"
          href={TERMINAL_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open the terminal in a new tab"
          title="Open in a new tab"
        >
          <PixelIcon name="external" px={2} />
        </a>
      </div>

      <div className="browser__viewport term-app__viewport">
        {phase === 'online' && (
          <iframe
            key={session}
            className="browser__frame is-ready term-app__frame"
            src={TERMINAL_URL}
            title="Terminal (ttyd)"
            sandbox="allow-scripts allow-same-origin allow-modals allow-downloads"
            allow="clipboard-read; clipboard-write"
            onLoad={(e) => e.currentTarget.focus()}
          />
        )}

        {phase === 'probing' && (
          <div className="browser__overlay" role="status">
            <p>CONNECTING TO {local ? 'YOUR COMPUTER' : host.toUpperCase()}...</p>
            <p className="muted">{local ? 'IF YOUR BROWSER ASKS, ALLOW ACCESS TO YOUR LOCAL NETWORK' : 'ALLOCATING TTY · SPAWNING SHELL'}</p>
            <LoadingBar label="Connecting to terminal" />
          </div>
        )}

        {phase === 'insecure' && (
          <div className="browser__error" role="alert">
            <div className="berr">
              <div className="berr__bar">/TERMINAL_OFFLINE.EXE</div>
              <div className="berr__body">
                <Prompt text="TERMINAL OFFLINE" as="h2" />
                <p className="berr__big">THE TERMINAL SERVER NEEDS HTTPS.</p>
                <p className="muted">
                  This page is served over https, so the browser blocks the http:// terminal at {host}. Put ttyd behind TLS
                  and point VITE_TERMINAL_URL at the https:// address.
                </p>
              </div>
            </div>
          </div>
        )}

        {phase === 'offline' && (
          <div className="browser__error term-setup-wrap" role="alert">
            <div className="berr term-setup">
              <div className="berr__bar">/TERMINAL_SETUP.EXE</div>
              <div className="berr__body">
                <Prompt text={local ? 'CONNECT YOUR OWN TERMINAL' : 'TERMINAL OFFLINE'} as="h2" />
                {local ? (
                  <>
                    <p className="muted">
                      TERMINAL.EXE opens a shell on <b>your</b> computer, through ttyd on {host}. Nothing answered there
                      yet. Start it once:
                    </p>
                    <div className="term-setup__tabs" role="tablist" aria-label="Your operating system">
                      {(Object.keys(SETUP) as OS[]).map((k) => (
                        <button
                          key={k}
                          type="button"
                          role="tab"
                          aria-selected={os === k}
                          className={`term-setup__tab${os === k ? ' is-active' : ''}`}
                          onClick={() => setOs(k)}
                        >
                          {SETUP[k].label}
                        </button>
                      ))}
                    </div>
                    <ol className="term-setup__steps">
                      <li>
                        <span>Install ttyd:</span>
                        <CommandLine cmd={setup.install} />
                        {setup.note && <span className="term-setup__note">{setup.note}</span>}
                      </li>
                      <li>
                        <span>Run it and leave that window open:</span>
                        <CommandLine cmd={setup.run} />
                      </li>
                      <li>
                        <span>
                          Press RECONNECT. If your browser asks to connect to devices on your local network, allow it: it
                          only reaches your own computer.
                        </span>
                      </li>
                    </ol>
                    <p className="term-setup__note">
                      Stop it any time with Ctrl+C in that window. These flags keep ttyd on 127.0.0.1 only and refuse
                      connections started by other websites.
                      {import.meta.env.DEV && ' (Developing this site? “npm run terminal” starts a sandboxed Docker shell instead.)'}
                    </p>
                  </>
                ) : (
                  <p className="muted">No shell answered at {host}. It may be asleep or unreachable; try again in a moment.</p>
                )}
                <div className="row">
                  <RetroButton icon="reload" onClick={reconnect}>
                    RECONNECT
                  </RetroButton>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="browser__foot">
        <span>
          {phase === 'online'
            ? `CONNECTED · ${local ? 'YOUR COMPUTER' : 'REMOTE SHELL'} · ${host}`
            : phase === 'probing'
              ? `CONNECTING · ${host}`
              : 'OFFLINE'}
        </span>
      </div>
    </div>
  );
}
