import { useEffect, useRef, useState } from 'react';
import { useWindowTitle } from '../components/windows/ApplicationWindow';
import { PixelIcon } from '../components/pixel/PixelIcon';
import { RetroButton } from '../components/ui/RetroButton';
import { LoadingBar, Prompt } from '../components/ui/Terminal';
import { OS_NAME } from '../data/portfolio';
import { goBack } from '../state/router';
import { playSound } from '../state/sound';
import { findProject } from './registry';
import NotFound from './NotFound';

type Phase = 'loading' | 'loaded' | 'refused' | 'timeout';

/** How long an 'unknown' site gets before we assume it will never render. */
const TIMEOUT_MS = 12_000;

export default function BrowserWindow({ slug }: { slug: string }) {
  const p = findProject(slug);
  if (!p?.demoUrl) return <NotFound path={`/projects/${slug}/demo`} />;
  return <Browser url={p.demoUrl} name={p.name} slug={slug} embeddable={p.embeddable} />;
}

interface BrowserProps {
  url: string;
  name: string;
  slug: string;
  embeddable: boolean | 'unknown';
}

/**
 * /BROWSER.EXE: an in-OS browser. Sites are framed in a sandbox without
 * `allow-top-navigation`, so nothing inside can navigate the portfolio away.
 *
 * Browsers deliberately hide whether a cross-origin frame was refused by
 * X-Frame-Options / CSP (the `load` event fires either way), so detection is:
 *   1. an explicit `embeddable: false` flag in the project data,
 *   2. a timeout for sites that never finish loading,
 *   3. a visible "page blank?" escape hatch for everything else.
 */
export function Browser({ url, name, slug, embeddable }: BrowserProps) {
  const [phase, setPhase] = useState<Phase>(embeddable === false ? 'refused' : 'loading');
  const [reloadKey, setReloadKey] = useState(0);
  const loadedRef = useRef(false);
  const parent = `/projects/${slug}`;
  const error = phase === 'refused' || phase === 'timeout';

  useWindowTitle(error ? 'BROWSER_ERROR.EXE' : 'BROWSER.EXE');

  useEffect(() => {
    if (phase !== 'loading') return;
    loadedRef.current = false;
    const t = window.setTimeout(() => {
      if (!loadedRef.current) {
        setPhase('timeout');
        playSound('error');
      }
    }, TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [phase, reloadKey]);

  useEffect(() => {
    if (phase === 'refused') playSound('error');
  }, [phase]);

  const reload = () => {
    setPhase('loading');
    setReloadKey((k) => k + 1);
  };

  let host = url;
  try {
    host = new URL(url).host;
  } catch {
    /* keep raw */
  }
  const secure = url.startsWith('https://');

  return (
    <div className="browser">
      <div className="browser__chrome" role="toolbar" aria-label="Browser controls">
        <button type="button" className="bbtn" onClick={() => goBack(parent)} aria-label="Back">
          <PixelIcon name="back" px={2} />
        </button>
        <button type="button" className="bbtn" onClick={() => window.history.forward()} aria-label="Forward">
          <PixelIcon name="forward" px={2} />
        </button>
        <button type="button" className="bbtn" onClick={reload} aria-label="Reload page">
          <PixelIcon name="reload" px={2} />
        </button>
        <label className="browser__address">
          <span className="sr-only">Address</span>
          {secure && <PixelIcon name="lock" px={1} className="browser__lock" label="Secure connection" />}
          <input value={url} readOnly onFocus={(e) => e.currentTarget.select()} spellCheck={false} />
        </label>
        <a className="bbtn bbtn--wide" href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${host} in a new tab`} title="Open externally">
          <PixelIcon name="external" px={2} />
        </a>
      </div>

      <div className="browser__viewport">
        {!error && (
          <iframe
            key={reloadKey}
            className={`browser__frame${phase === 'loaded' ? ' is-ready' : ''}`}
            src={url}
            title={`${name}: live demo`}
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals"
            allow="fullscreen; clipboard-write"
            onLoad={() => {
              loadedRef.current = true;
              setPhase('loaded');
            }}
          />
        )}

        {phase === 'loading' && (
          <div className="browser__overlay" role="status">
            <p>DIALING {host.toUpperCase()}...</p>
            <p className="muted">NEGOTIATING HANDSHAKE · 56K</p>
            <LoadingBar label={`Loading ${host}`} />
          </div>
        )}

        {error && (
          <div className="browser__error" role="alert">
            <div className="berr">
              <div className="berr__bar">/BROWSER_ERROR.EXE</div>
              <div className="berr__body">
                <Prompt text={phase === 'timeout' ? 'CONNECTION TIMED OUT' : 'CONNECTION REFUSED'} as="h2" />
                <p className="berr__big">
                  {phase === 'timeout' ? 'THE SITE DID NOT RESPOND IN TIME.' : 'THIS WEBSITE DOES NOT ALLOW EMBEDDING.'}
                </p>
                <p className="muted">
                  {phase === 'timeout'
                    ? `${host} took longer than ${TIMEOUT_MS / 1000}s to load inside ${OS_NAME}. It may be asleep, slow, or refusing to be framed.`
                    : `${host} sends security headers (X-Frame-Options / CSP frame-ancestors) that stop it running inside another page. Nothing is broken, it just wants its own window.`}
                </p>
                <div className="row">
                  <RetroButton external={url} icon="external">
                    OPEN EXTERNALLY
                  </RetroButton>
                  {embeddable !== false && (
                    <RetroButton variant="ghost" icon="reload" onClick={reload}>
                      TRY AGAIN
                    </RetroButton>
                  )}
                  <RetroButton variant="ghost" icon="back" onClick={() => goBack(parent)}>
                    BACK
                  </RetroButton>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="browser__foot">
        {phase === 'loaded' && embeddable === 'unknown' ? (
          <>
            <span>PAGE BLANK OR SHOWING AN ERROR? SOME SITES REFUSE TO BE EMBEDDED.</span>
            <button type="button" className="linkish" onClick={() => setPhase('refused')}>
              [ SHOW OPTIONS ]
            </button>
          </>
        ) : (
          <span>{error ? 'ERROR' : phase === 'loaded' ? `DONE · ${host}` : `CONNECTING · ${host}`}</span>
        )}
      </div>
    </div>
  );
}
