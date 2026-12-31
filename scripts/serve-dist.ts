import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist', 'portfolio', 'browser');
const host = '127.0.0.1';
const port = Number(process.env['E2E_PORT'] || 4173);

const mimeTypes: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
};

async function resolveFile(urlPath: string): Promise<{ filePath: string; status: number }> {
  const decoded = decodeURIComponent(urlPath.split('?')[0] || '/');
  const relative = decoded.replace(/^\/+/, '');
  const candidate = path.resolve(distDir, relative);

  if (!candidate.startsWith(distDir)) {
    return { filePath: path.join(distDir, '404.html'), status: 404 };
  }

  try {
    const info = await stat(candidate);
    if (info.isFile()) {
      return { filePath: candidate, status: 200 };
    }
    if (info.isDirectory()) {
      const indexFile = path.join(candidate, 'index.html');
      const indexInfo = await stat(indexFile);
      if (indexInfo.isFile()) {
        return { filePath: indexFile, status: 200 };
      }
    }
  } catch {
  }

  return { filePath: path.join(distDir, '404.html'), status: 404 };
}

const server = http.createServer(async (req, res) => {
  const { filePath, status } = await resolveFile(req.url || '/');
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(status, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
  createReadStream(filePath).pipe(res);
});

server.listen(port, host, () => {
  console.log(`Static dist server listening on http://${host}:${port}`);
});
