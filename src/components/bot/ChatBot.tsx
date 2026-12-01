import { useEffect, useId, useRef, useState } from 'react';
import { answer, GREETING_REPLY, SUGGESTIONS, type BotLink, type BotReply } from '../../bot/brain';
import { useOS } from '../../state/os';
import { navigate } from '../../state/router';
import { AVATAR, AVATAR_PALETTE } from '../art/sprites';
import { PixelSprite } from '../pixel/PixelSprite';
import { Window } from '../window/Window';

interface Message extends BotReply {
  id: number;
  from: 'bot' | 'user';
}

const BUBBLES = ['ASK ME ABOUT AYUSH!', "HI, I'M AYUSH_BOT", 'CLICK TO CHAT ▸'];
const BUBBLE_EVERY_MS = 4000;

/** Rough "thinking" time so replies don't appear instantly. */
const thinkTime = (r: BotReply) => 450 + Math.min(r.lines.join(' ').length * 5, 900);

/**
 * AYUSH_BOT: the avatar in the bottom-right corner, animated as a little bot.
 * Clicking it opens a chat window that answers questions about Ayush only
 * (see src/bot/brain.ts — everything runs locally, nothing is sent anywhere).
 */
export function ChatBot() {
  const { state, setMain, sfx } = useOS();
  const [open, setOpen] = useState(false);
  const [tall, setTall] = useState(false);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const [bubble, setBubble] = useState(0);
  const [messages, setMessages] = useState<Message[]>(() => [{ id: 0, from: 'bot', ...GREETING_REPLY() }]);
  const nextId = useRef(1);
  const timer = useRef<number | undefined>(undefined);
  const logRef = useRef<HTMLOListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const inputId = useId();

  // Cycle the speech bubble while the chat is closed.
  useEffect(() => {
    if (open) return;
    const t = window.setInterval(() => setBubble((b) => (b + 1) % BUBBLES.length), BUBBLE_EVERY_MS);
    return () => window.clearInterval(t);
  }, [open]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Keep the newest message in view.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const toggle = () => {
    sfx(open ? 'close' : 'open');
    setOpen((o) => !o);
  };

  const close = () => {
    sfx('close');
    setOpen(false);
    buttonRef.current?.focus();
  };

  const ask = (question: string) => {
    const q = question.trim();
    if (!q || typing) return;
    setMessages((m) => [...m, { id: nextId.current++, from: 'user', lines: [q] }]);
    setDraft('');
    setTyping(true);
    const reply = answer(q);
    timer.current = window.setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { id: nextId.current++, from: 'bot', ...reply }]);
      sfx('click');
    }, thinkTime(reply));
  };

  const followLink = (link: BotLink) => {
    navigate(link.to);
    if (state.main !== 'open') setMain('open');
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`mascot${open ? ' is-open' : ''}${typing ? ' is-talking' : ''}`}
        aria-label={open ? 'Close chat with AYUSH_BOT' : 'Chat with AYUSH_BOT, ask about Ayush'}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        {!open && (
          <span className="mascot__bubble" key={bubble} aria-hidden="true">
            {BUBBLES[bubble]}
          </span>
        )}
        <span className="mascot__bot" aria-hidden="true">
          <span className="mascot__antenna" />
          <PixelSprite rows={AVATAR} palette={AVATAR_PALETTE} className="mascot__sprite" />
          <span className="mascot__status" />
        </span>
      </button>

      {open && (
        <div id={panelId} className={`bot-slot${tall ? ' is-tall' : ''}`}>
          <Window
            title="/AYUSH_BOT.EXE"
            name="AYUSH_BOT.EXE"
            className="bot-win"
            scroll={false}
            maximized={tall}
            onClose={close}
            onMinimize={close}
            onMaximize={() => setTall((t) => !t)}
            statusBar={
              <>
                <span className="bot__state">
                  <span className={`bot__led${typing ? ' is-busy' : ''}`} aria-hidden="true" />
                  {typing ? 'THINKING…' : 'ONLINE'}
                </span>
                <span className="bot__note">ONLY KNOWS ABOUT AYUSH</span>
              </>
            }
          >
            <div
              className="bot"
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.stopPropagation();
                  close();
                }
              }}
            >
              <ol className="bot__log" ref={logRef} role="log" aria-live="polite" aria-label="Conversation">
                {messages.map((m) => (
                  <li key={m.id} className={`bot__msg bot__msg--${m.from}`}>
                    <span className="sr-only">{m.from === 'bot' ? 'AYUSH_BOT:' : 'You:'}</span>
                    {m.lines.map((l, i) => (
                      <p key={i}>{l}</p>
                    ))}
                    {m.links && (
                      <span className="bot__links">
                        {m.links.map((l) =>
                          l.to.startsWith('/') ? (
                            <button key={l.to} type="button" className="bot__link" onClick={() => followLink(l)}>
                              {l.label}
                            </button>
                          ) : (
                            <a
                              key={l.to}
                              className="bot__link"
                              href={l.to}
                              target={l.to.startsWith('mailto:') ? undefined : '_blank'}
                              rel="noopener noreferrer"
                            >
                              {l.label} ↗
                            </a>
                          ),
                        )}
                      </span>
                    )}
                  </li>
                ))}
                {typing && (
                  <li className="bot__msg bot__msg--bot bot__typing" aria-label="AYUSH_BOT is typing">
                    <span />
                    <span />
                    <span />
                  </li>
                )}
              </ol>

              <div className="bot__chips" role="group" aria-label="Suggested questions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" className="bot__chip" onClick={() => ask(s)} disabled={typing}>
                    {s}
                  </button>
                ))}
              </div>

              <form
                className="bot__form"
                onSubmit={(e) => {
                  e.preventDefault();
                  ask(draft);
                }}
              >
                <label className="sr-only" htmlFor={inputId}>
                  Ask a question about Ayush
                </label>
                <span className="bot__caret" aria-hidden="true">
                  &gt;
                </span>
                <input
                  ref={inputRef}
                  id={inputId}
                  className="bot__input"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Ask about Ayush…"
                  autoComplete="off"
                  maxLength={200}
                />
                <button type="submit" className="bot__send" disabled={typing || !draft.trim()}>
                  SEND
                </button>
              </form>
            </div>
          </Window>
        </div>
      )}
    </>
  );
}
