/**
 * POST /api/contact  ->  delivers the CONTACT.EXE form by mail.
 * Runs as a serverless function on Vercel (and locally through the Vite dev
 * middleware in vite.config.ts, which calls the same handler logic).
 */
import { sendContactMail, validate } from './_mail';

interface ApiRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}
interface ApiResponse {
  status: (code: number) => ApiResponse;
  setHeader: (k: string, v: string) => void;
  json: (body: unknown) => void;
}

function clientIp(req: ApiRequest): string {
  const fwd = req.headers['x-forwarded-for'];
  const raw = Array.isArray(fwd) ? fwd[0] : fwd;
  return raw?.split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON.' });
    }
  }

  const parsed = validate(body);
  if ('error' in parsed) return res.status(400).json({ error: parsed.error });

  const result = await sendContactMail(parsed.data, clientIp(req));
  if (!result.ok) return res.status(result.status).json({ error: result.error });
  return res.status(200).json({ ok: true });
}
