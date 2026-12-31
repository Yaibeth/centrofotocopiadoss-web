import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');

const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

// In-memory cache for BCV official exchange rate (15-minute TTL)
const BCV_FALLBACK = {
  rate: 950.77,
  date: 'Referencial',
  source: 'fallback',
};
let bcvCache = { data: null, expiresAt: 0 };

async function fetchBcvRate() {
  const now = Date.now();
  if (bcvCache.data && now < bcvCache.expiresAt) {
    return bcvCache.data;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const response = await fetch('https://ve.dolarapi.com/v1/dolares/oficial', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);

    if (response.ok) {
      const json = await response.json();
      const rate = Number(json.promedio || json.venta || json.compra);
      if (Number.isFinite(rate) && rate > 0) {
        const data = {
          rate: Math.round(rate * 100) / 100,
          date: json.fechaActualizacion || new Date().toISOString(),
          source: 'bcv-live',
        };
        bcvCache = { data, expiresAt: now + 15 * 60 * 1000 };
        return data;
      }
    }
  } catch {
    // Fall back silently to last known or default BCV rate
  }

  return bcvCache.data || BCV_FALLBACK;
}

async function serveFile(res, filePath) {
  try {
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) return false;

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const data = await fs.readFile(filePath);

    const cacheControl =
      ext === '.html' || ext === '.css' || ext === '.js'
        ? 'no-cache'
        : 'public, max-age=86400';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
    return true;
  } catch {
    return false;
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);

  if (pathname === '/api/bcv') {
    const bcv = await fetchBcvRate();
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    });
    res.end(JSON.stringify(bcv));
    return;
  }

  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  const cleanRoute = pathname.replace(/\/+$/, '').toLowerCase();
  if (cleanRoute === '/imprimir') {
    const served = await serveFile(res, path.join(PUBLIC_DIR, 'imprimir.html'));
    if (served) return;
  }
  if (cleanRoute === '/catalogo' || cleanRoute === '/papeleria') {
    const served = await serveFile(res, path.join(PUBLIC_DIR, 'catalogo.html'));
    if (served) return;
  }

  // Prevent directory traversal
  const normalized = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const candidate = path.join(PUBLIC_DIR, normalized === '/' ? 'index.html' : normalized);

  if (candidate.startsWith(PUBLIC_DIR)) {
    const served = await serveFile(res, candidate);
    if (served) return;
  }

  // Clean URL SPA fallback
  const servedIndex = await serveFile(res, path.join(PUBLIC_DIR, 'index.html'));
  if (!servedIndex) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Centro Fotocopiado SS running at http://localhost:${PORT}`);
});
