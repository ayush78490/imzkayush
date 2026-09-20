import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Runs the /api/contact serverless function inside `vite dev`, so the contact
 * form behaves the same locally as it does on Vercel. Credentials are read
 * from .env.local (gitignored) — never from the client.
 */
function contactApi(mode: string): Plugin {
  const readEnv = () => Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return {
    name: 'contact-api-dev',
    apply: 'serve',
    configureServer(server) {
      const env = readEnv();
      const how = env.GOOGLE_REFRESH_TOKEN ? 'OAuth2' : env.MAIL_APP_PASSWORD ? 'app password' : null;
      server.config.logger.info(
        how
          ? `  \x1b[32m➜\x1b[39m  \x1b[1mmail\x1b[22m:    ${env.MAIL_USER} via ${how}`
          : `  \x1b[33m➜\x1b[39m  \x1b[1mmail\x1b[22m:    not configured — set MAIL_USER + MAIL_APP_PASSWORD in .env.local`,
      );
      server.middlewares.use('/api/contact', async (req, res) => {
        readEnv(); // pick up .env.local edits without restarting the server
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const raw = Buffer.concat(chunks).toString('utf8');

        const { default: handler } = await server.ssrLoadModule('/api/contact.ts');
        await handler(
          { method: req.method, body: raw, headers: req.headers, socket: req.socket },
          {
            status(code: number) {
              res.statusCode = code;
              return this;
            },
            setHeader: (k: string, v: string) => res.setHeader(k, v),
            json(body: unknown) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(body));
            },
          },
        );
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), contactApi(mode)],
}));
