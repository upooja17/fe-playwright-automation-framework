import http from 'http';
import fs from 'fs';
import path from 'path';

let server: http.Server | undefined;
let baseUrl: string | undefined;

const mimeTypes: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function getContentType(filePath: string): string {
  return mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

function sanitizePath(requestPath: string, rootDir: string): string {
  const normalizedPath = path.normalize(requestPath).replace(/^\/+/, '');
  const resolvedPath = path.resolve(rootDir, normalizedPath);
  if (!resolvedPath.startsWith(rootDir)) {
    return rootDir;
  }
  return resolvedPath;
}

export async function startServer(rootDir: string, port = 3000): Promise<string> {
  if (server) {
    return baseUrl!;
  }

  server = http.createServer((req, res) => {
    if (!req.url) {
      res.statusCode = 400;
      res.end('Bad request');
      return;
    }

    const parsedUrl = new URL(req.url, `http://localhost:${port}`);
    let pathname = parsedUrl.pathname;

    if (pathname === '/') {
      pathname = '/login.html';
    }

    const filePath = sanitizePath(pathname, rootDir);
    fs.stat(filePath, (err, stats) => {
      if (err) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }

      if (stats.isDirectory()) {
        const indexPath = path.join(filePath, 'index.html');
        fs.stat(indexPath, (indexErr, indexStats) => {
          if (indexErr || !indexStats.isFile()) {
            res.statusCode = 404;
            res.end('Not found');
            return;
          }
          streamFile(indexPath, res);
        });
        return;
      }

      streamFile(filePath, res);
    });
  });

  await new Promise<void>((resolve, reject) => {
    server!.listen(port, '127.0.0.1', () => resolve());
    server!.on('error', reject);
  });

  const address = server!.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to determine server address');
  }

  baseUrl = `http://127.0.0.1:${address.port}`;
  return baseUrl;
}

function streamFile(filePath: string, res: http.ServerResponse) {
  const mimeType = getContentType(filePath);
  res.writeHead(200, { 'Content-Type': mimeType });
  const stream = fs.createReadStream(filePath);
  stream.pipe(res);
  stream.on('error', () => {
    res.statusCode = 500;
    res.end('Internal server error');
  });
}

export async function stopServer(): Promise<void> {
  if (!server) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    server!.close((err) => {
      if (err) {
        reject(err);
      } else {
        resolve();
      }
    });
  });

  server = undefined;
  baseUrl = undefined;
}

export function getAppBaseUrl(): string {
  if (!baseUrl) {
    throw new Error('Application server has not been started yet');
  }
  return baseUrl;
}
