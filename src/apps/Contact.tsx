import { useId, useState } from 'react';
import { PixelIcon } from '../components/pixel/PixelIcon';
import type { IconName } from '../components/pixel/icons';
import { RetroButton } from '../components/ui/RetroButton';
import { LoadingBar, Prompt, Rule } from '../components/ui/Terminal';
import { contact, socialLinks } from '../data/portfolio';
import { useOS } from '../state/os';

type Status = 'idle' | 'sending' | 'sent' | 'mailto' | 'error';
interface Form {
  name: string;
  email: string;
  message: string;
}
type Errors = Partial<Record<keyof Form, string>>;

const ICON: Record<string, IconName> = {
  email: 'mail',
  github: 'github',
  linkedin: 'linkedin',
  x: 'x',
  instagram: 'instagram',
  reddit: 'reddit',
  discord: 'discord',
};

function validate(f: Form): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = 'NAME REQUIRED';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'VALID EMAIL REQUIRED';
  if (f.message.trim().length < 10) e.message = 'MESSAGE TOO SHORT (MIN 10 CHARS)';
  return e;
}

export default function Contact() {
  const uid = useId();
  const { toast } = useOS();
  const [form, setForm] = useState<Form>({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [trap, setTrap] = useState('');

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    const firstBad = (Object.keys(errs) as (keyof Form)[])[0];
    if (firstBad) {
      document.getElementById(`${uid}-${firstBad}`)?.focus();
      return;
    }
    setStatus('sending');
    if (contact.formEndpoint) {
      try {
        const r = await fetch(contact.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          // `website` is a honeypot: real people never fill it, bots usually do.
          body: JSON.stringify({ ...form, website: trap }),
        });
        if (!r.ok) throw new Error(String(r.status));
        setStatus('sent');
        setForm({ name: '', email: '', message: '' });
      } catch {
        setStatus('error');
      }
      return;
    }
    openMailClient();
  };

  /** Fallback (and manual escape hatch): pre-fill the visitor's own mail client. */
  const openMailClient = () => {
    const subject = encodeURIComponent(`Hello from ${form.name || 'AYUSH_OS'}`);
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
    setStatus('mailto');
  };

  const copy = async (text: string, message: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(message);
    } catch {
      toast('CLIPBOARD UNAVAILABLE', 'error');
    }
  };

  const field = (k: keyof Form, label: string, input: React.ReactNode) => (
    <div className={`tfield${errors[k] ? ' has-error' : ''}`}>
      <label htmlFor={`${uid}-${k}`}>{label}:</label>
      {input}
      {errors[k] && (
        <p className="tfield__err" id={`${uid}-${k}-err`}>
          ! {errors[k]}
        </p>
      )}
    </div>
  );

  const aria = (k: keyof Form) => ({
    id: `${uid}-${k}`,
    'aria-invalid': !!errors[k],
    'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined,
  });

  return (
    <article className="app app--contact">
      <Prompt text="SEND_MESSAGE" as="h1" />
      <p className="muted">OPEN CHANNEL · ENCRYPTION: VIBES-256 · LATENCY: USUALLY &lt; 48H</p>

      <div className="contact">
        <form className="terminal-form" onSubmit={submit} noValidate>
          {field('name', 'NAME', <input {...aria('name')} value={form.name} onChange={set('name')} autoComplete="name" spellCheck={false} />)}
          {field('email', 'EMAIL', <input {...aria('email')} type="email" value={form.email} onChange={set('email')} autoComplete="email" spellCheck={false} />)}
          {field('message', 'MESSAGE', <textarea {...aria('message')} rows={6} value={form.message} onChange={set('message')} />)}

          <div className="trap" aria-hidden="true">
            <label htmlFor={`${uid}-website`}>Leave this field empty</label>
            <input id={`${uid}-website`} name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
          </div>

          <div className="terminal-form__foot">
            <RetroButton type="submit" icon="mail" disabled={status === 'sending'}>
              {status === 'sending' ? 'TRANSMITTING...' : 'SEND MESSAGE'}
            </RetroButton>
            <div className="terminal-form__status" role="status" aria-live="polite">
              {status === 'sending' && <LoadingBar label="Sending message" />}
              {status === 'sent' && <p className="ok">» MESSAGE DELIVERED. TALK SOON.</p>}
              {status === 'mailto' && <p className="ok">» HANDED OFF TO YOUR MAIL CLIENT.</p>}
              {status === 'error' && (
                <p className="err">
                  ! TRANSMISSION FAILED.{' '}
                  <button type="button" className="linkish linkish--err" onClick={openMailClient}>
                    [ OPEN MAIL CLIENT ]
                  </button>
                </p>
              )}
            </div>
          </div>
        </form>

        <aside className="contact__links" aria-label="Other channels">
          <Rule label="DIRECTORY" />
          <ul>
            {socialLinks.map((s) => {
              const inner = (
                <>
                  <PixelIcon name={ICON[s.id]} px={2} />
                  <span className="clink__label">{s.label}</span>
                  <span className="clink__handle">{s.handle}</span>
                </>
              );
              return (
                <li key={s.id}>
                  {s.url ? (
                    <a href={s.url} target={s.id === 'email' ? undefined : '_blank'} rel="noopener noreferrer" className="clink">
                      {inner}
                    </a>
                  ) : (
                    // handle-only (Discord): copy it instead of linking nowhere
                    <button type="button" className="clink" onClick={() => copy(s.handle, `COPIED ${s.handle}`)} title={`Copy ${s.label} handle`}>
                      {inner}
                      <span className="clink__copy" aria-hidden="true">
                        COPY
                      </span>
                      <span className="sr-only">Copy {s.label} username</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <RetroButton variant="ghost" size="sm" icon="copy" onClick={() => copy(contact.email, `COPIED ${contact.email} TO CLIPBOARD`)}>
            COPY EMAIL
          </RetroButton>
        </aside>
      </div>
    </article>
  );
}
