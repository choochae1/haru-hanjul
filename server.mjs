// 로컬 개발 서버. 실행: npm run dev (PORT 환경변수, 기본 4323)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), 'public');
const PORT = Number(process.env.PORT || 4323);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

http
  .createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url, 'http://x');
      const p = pathname === '/' ? '/index.html' : pathname;
      const body = await readFile(join(ROOT, p));
      res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(body);
    } catch {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    }
  })
  .listen(PORT, '127.0.0.1', () => console.log(`하루 한 줄 → http://localhost:${PORT}`));
