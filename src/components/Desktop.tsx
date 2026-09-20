import { stackTxt, textFiles } from '../data/portfolio';
import { useOS } from '../state/os';
import { Clouds, Mascot } from './art/Backdrop';
import { BootScreen, ShutdownScreen, Toasts } from './shell/PowerScreens';
import { StartMenu } from './shell/StartMenu';
import { Taskbar } from './shell/Taskbar';
import { TopBar } from './shell/TopBar';
import { Cursor } from './ui/Terminal';
import { ApplicationWindow } from './windows/ApplicationWindow';
import { NavigationWindow } from './windows/NavigationWindow';
import { SystemWindow } from './windows/SystemWindow';
import { TextFile } from './windows/TextFile';

export function Desktop() {
  const { state } = useOS();
  const anyFileOpen = !state.side.thanks.closed || !state.side.stack.closed || !state.side.currently.closed;

  return (
    <div className={`os power-${state.power}`}>
      <a className="skip-link" href="#main-window">
        Skip to main window
      </a>
      <TopBar />

      <div className={`desktop${anyFileOpen ? '' : ' no-files'}`}>
        <Clouds />
        <div className="desktop__main" id="main-window" tabIndex={-1}>
          <ApplicationWindow />
        </div>

        <div className="desktop__side">
          <NavigationWindow />
          <SystemWindow />
        </div>

        {anyFileOpen && (
          <div className="desktop__files" aria-label="Desktop notes">
            <TextFile id="thanks" title="/THANK_YOU.TXT" opensIn="/contact">
              {textFiles.thankYou.map((l, i) => (
                <p key={l}>
                  {l}
                  {i === textFiles.thankYou.length - 1 && <Cursor className="cursor--ink" />}
                </p>
              ))}
            </TextFile>
            <TextFile id="stack" title="/STACK.TXT" opensIn="/about">
              <ul className="stack-list">
                {stackTxt.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </TextFile>
            <TextFile id="currently" title="/CURRENTLY.TXT" opensIn="/experience">
              <p className="cycle">
                {textFiles.currently.cycle.map((c, i) => (
                  <span key={c} className="cycle__step" style={{ '--i': i } as React.CSSProperties}>
                    {i > 0 && (
                      <span className="cycle__arrow" aria-hidden="true">
                        &gt;
                      </span>
                    )}
                    <span className="cycle__word">{c}</span>
                  </span>
                ))}
              </p>
              <p>
                {textFiles.currently.tagline}
                <Cursor className="cursor--ink" />
              </p>
            </TextFile>
          </div>
        )}

        <Mascot />
      </div>

      <Taskbar />
      <StartMenu />
      <Toasts />
      {state.power === 'boot' && <BootScreen />}
      {state.power === 'off' && <ShutdownScreen />}
      <div className="crt" aria-hidden="true" />
    </div>
  );
}
