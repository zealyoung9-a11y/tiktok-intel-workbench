/* ============================================================
 * server.mjs — TikTok 达人营销情报工作台的公网只读 Web 服务
 *
 * 职责：
 *  1. 用同一个端口提供静态前端（index.html / css / js）
 *  2. 提供同域名只读 JSON API：/api/health、/api/data
 *  3. 严格读取 Render 注入的 PORT 环境变量
 *
 * 安全边界：
 *  - 只读：不写文件、不回写任何平台、不启动采集、不调用外部 AI
 *  - 不读取任何本地 API Key 或其他项目配置
 *  - 禁止路径穿越，静态文件限定在项目目录内
 * ============================================================ */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const DATA_FILE = path.join(ROOT, 'data', 'live.json');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*'
  });
  res.end(body);
}

function sendStatic(res, file) {
  let stat;
  try { stat = fs.statSync(file); } catch (_) { stat = null; }
  if (!stat || !stat.isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('not found');
    return;
  }
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': 'public, max-age=300'
  });
  fs.createReadStream(file).pipe(res);
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (_) {
    return sendJson(res, 400, { ok: false, error: 'bad request' });
  }

  if (pathname === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      service: 'tiktok-intel-workbench',
      mode: 'public-readonly',
      time: new Date().toISOString()
    });
  }

  if (pathname === '/api/data') {
    try {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(raw),
        'Cache-Control': 'no-store',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(raw);
    } catch (_) {
      sendJson(res, 500, { ok: false, error: 'real data unavailable' });
    }
    return;
  }

  if (pathname === '/api') {
    return sendJson(res, 200, { ok: true, endpoints: ['/api/health', '/api/data'] });
  }

  const rel = pathname === '/' ? '/index.html' : pathname;
  const file = path.resolve(ROOT, '.' + rel);
  if (!file.startsWith(ROOT)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('forbidden');
    return;
  }
  sendStatic(res, file);
});

server.listen(PORT, HOST, () => {
  console.log('tiktok-intel-workbench listening on ' + HOST + ':' + PORT);
  console.log('static root: ' + ROOT);
  console.log('api: /api/health, /api/data');
});
