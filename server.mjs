/* ============================================================
 * server.mjs — TikTok 达人营销情报工作台的公网只读 Web 服务
 *
 * 职责：
 *  1. 用同一个端口提供静态前端（index.html / css / js）
 *  2. 提供同域名只读 JSON API：/api/health、/api/data
 *  3. 从 Supabase 读取最新 REAL 快照；不可用则回退本地 data/live.json
 *  4. 严格读取 Render 注入的 PORT 环境变量
 *
 * 安全边界：
 *  - 只读：不写文件、不回写任何平台、不启动采集、不调用外部 AI
 *  - 不内置任何 Key；Supabase 只读 anon key 仅从环境变量读取
 *  - 禁止路径穿越，静态文件限定在项目目录内
 *  - 不提供任何写入/刷新接口，公网无法触发采集或写库
 * ============================================================ */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const DATA_FILE = path.join(ROOT, 'data', 'live.json');

function normalizeSupabaseUrl(raw) {
  try { return new URL(raw).origin; } catch (_) { return ''; }
}
const SUPABASE_URL_RAW = process.env.SUPABASE_URL || '';
const SUPABASE_URL = normalizeSupabaseUrl(SUPABASE_URL_RAW);
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';
const CACHE_MS = 60_000;
let cache = { at: 0, payload: null, source: null };
let lastSupabaseError = null;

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

function isValidPayload(p) {
  return !!(p && Array.isArray(p.videos) && p.videos.length && p.meta && p.meta.update_status);
}

function readLocalPayload() {
  try {
    const p = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    return isValidPayload(p) ? p : null;
  } catch (_) {
    return null;
  }
}

/* 只读 Supabase：取最新一条 workbench_snapshots.payload。
 * 任何异常（未配置 / 超时 / 表不存在 / RLS 拒绝 / 数据无效）都回退本地快照。 */
async function fetchSupabasePayload() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    lastSupabaseError = 'not_configured';
    return null;
  }
  const url = SUPABASE_URL + '/rest/v1/workbench_snapshots?select=payload&order=collected_at.desc&limit=1';
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const r = await fetch(url, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + SUPABASE_ANON_KEY
      },
      signal: controller.signal
    });
    if (!r.ok) {
      lastSupabaseError = 'http_' + r.status;
      return null;
    }
    const rows = await r.json();
    const payload = rows && rows[0] && rows[0].payload;
    if (!isValidPayload(payload)) {
      lastSupabaseError = 'invalid_payload';
      return null;
    }
    lastSupabaseError = null;
    return payload;
  } catch (_) {
    lastSupabaseError = controller.signal.aborted ? 'timeout' : 'request_failed';
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function getLiveData(force = false) {
  if (!force && cache.payload && Date.now() - cache.at < CACHE_MS) return cache;
  const remote = await fetchSupabasePayload();
  if (remote) {
    cache = { at: Date.now(), payload: remote, source: 'supabase' };
  } else {
    cache = { at: Date.now(), payload: readLocalPayload(), source: 'local-snapshot' };
  }
  return cache;
}

const server = http.createServer(async (req, res) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (_) {
    return sendJson(res, 400, { ok: false, error: 'bad request' });
  }

  if (pathname === '/api/health') {
    /* 主动刷新一次，避免 health 只反映旧缓存、掩盖当前真实读取状态。 */
    const result = await getLiveData(true);
    return sendJson(res, 200, {
      ok: true,
      service: 'tiktok-intel-workbench',
      mode: 'public-readonly',
      data_source: result.source,
      supabase_configured: !!(SUPABASE_URL && SUPABASE_ANON_KEY),
      /* 只返回存在性/类型，不返回任何 URL / Key 值，避免泄露凭证。 */
      supabase_url_present: !!SUPABASE_URL_RAW,
      supabase_url_valid: !!SUPABASE_URL,
      supabase_key_present: !!SUPABASE_ANON_KEY,
      supabase_error: lastSupabaseError,
      time: new Date().toISOString()
    });
  }

  if (pathname === '/api/data') {
    const result = await getLiveData();
    if (!result.payload) return sendJson(res, 503, { ok: false, error: 'real data unavailable' });
    const body = JSON.stringify(result.payload);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
      'X-Data-Source': result.source
    });
    res.end(body);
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
  console.log('supabase configured: ' + (!!(SUPABASE_URL && SUPABASE_ANON_KEY)));
});
