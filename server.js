// Longtail Sentinel — zero-dependency Node server.
// Run: node server.js   (PORT env optional, default 3000)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { listTokens, lookupMint, liveMode } from './lib/coingecko.js';
import { scoreToken, agentBrief } from './lib/scoring.js';

const PORT = process.env.PORT || 3000;
const PUB = new URL('./public/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const json = (res, code, obj) => {
  res.writeHead(code, { 'content-type': 'application/json' });
  res.end(JSON.stringify(obj));
};

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/api/health')
      return json(res, 200, { ok: true, liveMode, service: 'longtail-sentinel' });

    if (url.pathname === '/api/tokens') {
      const { source, tokens, warning } = await listTokens();
      return json(res, 200, {
        source, warning: warning || null,
        tokens: tokens.map(t => ({ ...t, ...scoreToken(t) }))
          .sort((a, b) => b.total - a.total),
      });
    }

    if (url.pathname === '/api/lookup') {
      const mint = url.searchParams.get('mint') || '';
      const { source, token } = await lookupMint(mint.trim());
      const scored = scoreToken(token);
      return json(res, 200, { source, token: { ...token, ...scored }, brief: agentBrief(token, scored) });
    }

    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    if (!/^[\w.-]+$/.test(file)) return json(res, 400, { error: 'bad path' });
    const body = await readFile(join(PUB, file));
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'text/plain' });
    res.end(body);
  } catch (e) {
    json(res, e.code === 'ENOENT' ? 404 : 400, { error: String(e.message || e) });
  }
}).listen(PORT, () => console.log(`Longtail Sentinel on http://localhost:${PORT} (liveMode=${liveMode})`));
