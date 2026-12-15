import { readFileSync } from 'node:fs';
import { initState, respond } from '../public/mock-api.js';

export function installMock(server) {
  const state = initState(
    JSON.parse(readFileSync(new URL('../public/initial.json', import.meta.url))),
  );
  server.middlewares.use(async (req, res, next) => {
    if (!req.url.startsWith('/api/')) return next();
    try {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const request = new Request(new URL(req.url, 'http://localhost'), {
        method: req.method,
        headers: req.headers,
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      });
      const response = await respond(request, state);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (e) {
      console.error(e);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Mock 服务异常' }));
    }
  });
}
