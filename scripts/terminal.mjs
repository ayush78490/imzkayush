#!/usr/bin/env node
/**
 * Starts the shell behind /TERMINAL.EXE: ttyd (https://github.com/tsl0922/ttyd)
 * running in a locked-down, throwaway Docker container.
 *
 *   npm run terminal
 *
 * Visitors get a real bash shell, but only inside the container: no access to
 * this machine's files, a read-only filesystem (only /tmp is writable, 32 MB),
 * no root, no Linux capabilities, and capped CPU / memory / process count.
 * Everything is wiped when the container stops.
 *
 * Environment overrides:
 *   TERMINAL_PORT=7681           host port
 *   TERMINAL_BIND=127.0.0.1      host interface (0.0.0.0 exposes it to your network: only behind TLS + auth)
 *   TERMINAL_CREDENTIAL=user:pw  require HTTP basic auth
 *   TERMINAL_READONLY=1          visitors can watch but not type
 *   TERMINAL_IMAGE=tsl0922/ttyd:alpine
 */
import { spawn, spawnSync } from 'node:child_process';

const PORT = process.env.TERMINAL_PORT || '7681';
const BIND = process.env.TERMINAL_BIND || '127.0.0.1';
const IMAGE = process.env.TERMINAL_IMAGE || 'tsl0922/ttyd:alpine';
const NAME = 'ayush-os-terminal';

/** Colours match the AYUSH_OS screen palette (src/styles/tokens.css). */
const THEME = {
  background: '#1b211e',
  foreground: '#e9e3cc',
  cursor: '#82e2a8',
  cursorAccent: '#1b211e',
  selectionBackground: '#435248',
  black: '#151a17',
  red: '#e2705a',
  green: '#45c07a',
  yellow: '#e0b64a',
  blue: '#6fb6e8',
  magenta: '#c084fc',
  cyan: '#82e2a8',
  white: '#e9e3cc',
  brightBlack: '#869384',
  brightGreen: '#82e2a8',
  brightWhite: '#fbf6e3',
};

const BANNER = [
  '',
  '  \x1b[1;32mAYUSH_OS\x1b[0m TERMINAL.EXE  \x1b[2m(ttyd)\x1b[0m',
  '  \x1b[2mA real shell in a sandboxed container. Nothing you do here is kept.\x1b[0m',
  '  \x1b[2mTry: ls /, uname -a, top, echo $SHELL\x1b[0m',
  '',
].join('\n');

const PS1 = '\\[\\e[1;32m\\]visitor@ayush-os\\[\\e[0m\\]:\\[\\e[1;34m\\]\\w\\[\\e[0m\\]$ ';

function fail(msg) {
  console.error(`\x1b[31m✖\x1b[0m ${msg}`);
  process.exit(1);
}

const docker = spawnSync('docker', ['info', '--format', '{{.ServerVersion}}'], { encoding: 'utf8', shell: false });
if (docker.error) fail('Docker is not installed. Get it from https://www.docker.com/products/docker-desktop/');
if (docker.status !== 0) fail('Docker is installed but not running. Start Docker Desktop, then run this again.');

// Clear out a container left behind by a previous run that didn't exit cleanly.
spawnSync('docker', ['rm', '-f', NAME], { stdio: 'ignore' });

const ttyd = [
  'ttyd',
  '--port', '7681',
  '--check-origin', // reject WebSocket connections opened by other sites
  '--max-clients', '5',
  '--terminal-type', 'xterm-256color',
  '-t', 'fontSize=16',
  '-t', 'fontFamily=Cascadia Mono, Consolas, ui-monospace, monospace',
  '-t', `theme=${JSON.stringify(THEME)}`,
  '-t', 'titleFixed=TERMINAL.EXE',
  '-t', 'disableLeaveAlert=true',
  '-t', 'cursorBlink=true',
];
if (process.env.TERMINAL_READONLY !== '1') ttyd.push('--writable');
if (process.env.TERMINAL_CREDENTIAL) ttyd.push('--credential', process.env.TERMINAL_CREDENTIAL);
// PS1 goes in as AYUSH_PS1 because bash drops PS1 when started non-interactively.
ttyd.push('bash', '-c', `printf '%s\\n' "$BANNER"; exec env PS1="$AYUSH_PS1" bash --norc --noprofile -i`);

const args = [
  'run', '--rm',
  '--name', NAME,
  '--hostname', 'ayush-os',
  '-p', `${BIND}:${PORT}:7681`,
  // sandbox
  '--user', 'nobody', // the image's unprivileged account
  '--read-only',
  '--tmpfs', '/tmp:rw,size=32m,mode=1777',
  '--cap-drop', 'ALL',
  '--security-opt', 'no-new-privileges',
  '--pids-limit', '128',
  '--memory', '256m',
  '--cpus', '1',
  // shell environment
  '-e', 'HOME=/tmp',
  '-e', `AYUSH_PS1=${PS1}`,
  '-e', `BANNER=${BANNER}`,
  '-w', '/tmp',
  IMAGE,
  ...ttyd,
];

const url = `http://${BIND === '0.0.0.0' ? 'localhost' : BIND}:${PORT}`;
console.log(`\x1b[32m➜\x1b[0m  TERMINAL.EXE shell starting at \x1b[1m${url}\x1b[0m  (Ctrl+C to stop)`);
if (BIND !== '127.0.0.1' && BIND !== 'localhost') {
  console.log('\x1b[33m!\x1b[0m  Bound to ' + BIND + ': anyone who can reach this port gets a shell in the container.');
}

const child = spawn('docker', args, { stdio: 'inherit' });
const stop = () => spawnSync('docker', ['stop', '-t', '2', NAME], { stdio: 'ignore' });
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
child.on('exit', (code) => process.exit(code ?? 0));
