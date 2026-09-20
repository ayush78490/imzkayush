/**
 * Mail engine for /CONTACT.EXE.
 *
 * Credentials come from environment variables only — never from the client,
 * never committed. Two auth modes are supported:
 *
 *   1. App password (simplest):
 *        MAIL_USER=you@gmail.com
 *        MAIL_APP_PASSWORD=xxxxxxxxxxxxxxxx   (Google Account > Security > App passwords)
 *
 *   2. Google OAuth2 (no app password needed):
 *        MAIL_USER=you@gmail.com
 *        GOOGLE_CLIENT_ID=...
 *        GOOGLE_CLIENT_SECRET=...
 *        GOOGLE_REFRESH_TOKEN=...
 *
 * Optional:
 *        CONTACT_TO=where-to-deliver@example.com   (defaults to MAIL_USER)
 *        CONTACT_AUTOREPLY=off                      (disables the acknowledgement mail)
 */
import nodemailer, { type Transporter } from 'nodemailer';

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  /** Honeypot: must be empty. */
  website?: string;
}

export type SendResult = { ok: true } | { ok: false; status: number; error: string };

const MAX = { name: 100, email: 200, message: 5000 };

export function validate(body: unknown): { data: ContactPayload } | { error: string } {
  if (typeof body !== 'object' || body === null) return { error: 'Invalid body.' };
  const b = body as Record<string, unknown>;
  const name = typeof b.name === 'string' ? b.name.trim() : '';
  const email = typeof b.email === 'string' ? b.email.trim() : '';
  const message = typeof b.message === 'string' ? b.message.trim() : '';
  const website = typeof b.website === 'string' ? b.website : '';

  if (!name || name.length > MAX.name) return { error: 'Name is required.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > MAX.email) return { error: 'A valid email is required.' };
  if (message.length < 10 || message.length > MAX.message) return { error: 'Message must be 10–5000 characters.' };
  return { data: { name, email, message, website } };
}

/* Best-effort per-instance rate limit: 5 messages per IP per hour. */
const HOUR = 3_600_000;
const hits = new Map<string, number[]>();
export function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < HOUR);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) for (const [k, v] of hits) if (v.every((t) => now - t > HOUR)) hits.delete(k);
  return recent.length > 5;
}

let transporter: Transporter | null = null;
let transportKey = '';

function getTransport(): Transporter | null {
  const user = process.env.MAIL_USER;
  if (!user) return null;

  // Rebuild the transport whenever the credentials change (e.g. you edit
  // .env.local while the dev server is running).
  const key = [user, process.env.MAIL_APP_PASSWORD, process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_REFRESH_TOKEN].join('|');
  if (transporter && key === transportKey) return transporter;
  transportKey = key;
  transporter = null;

  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REFRESH_TOKEN) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      pool: true,
      maxConnections: 1,
      auth: {
        type: 'OAuth2',
        user,
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
      },
    });
    return transporter;
  }

  const pass = process.env.MAIL_APP_PASSWORD;
  if (!pass) return null;
  transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    // one pooled connection sends both the notification and the auto-reply
    pool: true,
    maxConnections: 1,
    auth: { user, pass: pass.replace(/\s+/g, '') }, // Google shows app passwords in groups of 4
  });
  return transporter;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function ownerHtml(d: ContactPayload) {
  return `<div style="font-family:ui-monospace,Consolas,monospace;background:#1b211e;color:#e9e3cc;padding:24px">
  <p style="color:#45c07a;margin:0 0 16px">&gt; INCOMING TRANSMISSION · AYUSH_OS</p>
  <p style="margin:0 0 6px"><b style="color:#869384">FROM:</b> ${esc(d.name)} &lt;${esc(d.email)}&gt;</p>
  <p style="margin:0 0 18px"><b style="color:#869384">SENT:</b> ${new Date().toUTCString()}</p>
  <pre style="white-space:pre-wrap;background:#141916;border-left:3px solid #45c07a;padding:14px;margin:0">${esc(d.message)}</pre>
  <p style="color:#869384;margin:18px 0 0">Reply directly to this mail to answer ${esc(d.name)}.</p>
</div>`;
}

function replyHtml(d: ContactPayload) {
  return `<div style="font-family:ui-monospace,Consolas,monospace;background:#1b211e;color:#e9e3cc;padding:24px">
  <p style="color:#45c07a;margin:0 0 16px">&gt; MESSAGE RECEIVED</p>
  <p style="margin:0 0 12px">Hi ${esc(d.name)}, your message reached AYUSH_OS. I read everything and usually reply within a couple of days.</p>
  <p style="color:#869384;margin:0 0 6px">YOUR MESSAGE:</p>
  <pre style="white-space:pre-wrap;background:#141916;border-left:3px solid #45c07a;padding:14px;margin:0 0 18px">${esc(d.message)}</pre>
  <p style="margin:0">— Ayush Raj</p>
</div>`;
}

export async function sendContactMail(payload: ContactPayload, ip = 'unknown'): Promise<SendResult> {
  if (payload.website) return { ok: true }; // honeypot filled: pretend success, send nothing
  if (rateLimited(ip)) return { ok: false, status: 429, error: 'Too many messages. Try again later.' };

  const transport = getTransport();
  const user = process.env.MAIL_USER;
  if (!transport || !user) return { ok: false, status: 503, error: 'Mail is not configured on the server.' };

  const to = process.env.CONTACT_TO || user;
  const subject = `AYUSH_OS · message from ${payload.name}`;
  const text = `From: ${payload.name} <${payload.email}>\n\n${payload.message}`;

  try {
    await transport.sendMail({
      from: `"AYUSH_OS" <${user}>`,
      to,
      replyTo: `"${payload.name}" <${payload.email}>`,
      subject,
      text,
      html: ownerHtml(payload),
    });
  } catch (e) {
    console.error('[contact] send failed:', e);
    return { ok: false, status: 502, error: 'Could not send the message.' };
  }

  if (process.env.CONTACT_AUTOREPLY !== 'off') {
    try {
      await transport.sendMail({
        from: `"Ayush Raj" <${user}>`,
        to: payload.email,
        subject: 'Message received · AYUSH_OS',
        text: `Hi ${payload.name},\n\nYour message reached AYUSH_OS. I read everything and usually reply within a couple of days.\n\nYour message:\n${payload.message}\n\n— Ayush Raj`,
        html: replyHtml(payload),
      });
    } catch (e) {
      console.error('[contact] auto-reply failed (message still delivered):', e);
    }
  }

  return { ok: true };
}
