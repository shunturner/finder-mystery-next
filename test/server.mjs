// 手元で試すためのサーバー。REAL=1 を付けると、本物のGoogleにつなぐ。server/Code.gs をそのまま動かし、スプシとドライブの代わりだけをここで用意する（記録は止めると消える）
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import crypto from 'node:crypto';
const root = path.resolve(import.meta.dirname, '..'), port = +process.argv[2] || 8793;
const cell = (v) => (typeof v === 'string' ? (v.startsWith("'") ? v.slice(1) : v.startsWith('=') ? '#式が動いた' : v !== '' && !isNaN(v) ? +v : v) : v);
const sheets = {}, files = {}, props = {};
const mk = (n) => { const d = []; return sheets[n] = { d, setName(x) { sheets[x] = this; }, setFrozenRows() {}, appendRow(r) { d.push(r.map(cell)); }, getDataRange: () => ({ getValues: () => d.map((r) => [...r]) }),
  getRange: (r, c, h, w) => ({ setValues(v) { if (v.length !== h || v[0].length !== w) throw new Error('範囲が違う'); v[0].forEach((x, i) => { d[r - 1][c - 1 + i] = cell(x); }); } }) }; };
const book = { getId: () => 'book', getSheets: () => [mk('最初')], insertSheet: mk, getSheetByName: (n) => sheets[n] };
const ctx = vm.createContext({ console, Date, SpreadsheetApp: { create: () => book, openById: () => book, flush() {} }, Logger: { log: console.log },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperties: (o) => Object.assign(props, o) }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  DriveApp: { createFolder: () => ({ getId: () => 'folder' }), getFolderById: () => ({ createFile: (b) => { const id = crypto.randomUUID(); files[id] = b; return { getId: () => id, getUrl: () => `drive:${id}` }; } }), getFileById: (id) => ({ getBlob: () => ({ getBytes: () => files[id].bytes }) }) },
  Utilities: { getUuid: () => crypto.randomUUID(), formatDate: () => new Date(Date.now() + 324e5).toISOString().slice(0, 10), base64Decode: (s) => Buffer.from(s, 'base64'), base64Encode: (b) => b.toString('base64'), newBlob: (bytes, type, name) => ({ bytes, type, name }) },
  ContentService: { MimeType: { JSON: 1 }, createTextOutput: (s) => ({ s, setMimeType() { return this; } }) } });
vm.runInContext(fs.readFileSync(path.join(root, 'server/Code.gs'), 'utf8'), ctx); ctx.setup();
props.JOIN_CODE = '123456'; props.HOST_CODE = 'test-host'; // 手元だけのパスコード
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
let down = false;
http.createServer((q, r) => {
  const url = new URL(q.url, 'http://x');
  if (url.pathname === '/down') { down = url.search === '?1'; r.end(String(down)); return; }
  if (url.pathname === '/sheets') { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(sheets)); return; }
  if (q.method === 'POST') { let b = ''; q.on('data', (x) => { b += x; }); q.on('end', () => { if (down) { q.socket.destroy(); return; } const out = ctx.doPost({ postData: { contents: b } }).s; setTimeout(() => r.end(out), 300); }); return; }
  const f = path.join(root, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname));
  if (!f.startsWith(root + path.sep) || f.includes('/.git') || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' });
  r.end(url.pathname === '/content.js' ? fs.readFileSync(f, 'utf8').replace(/link: '[^']*'/, process.env.REAL ? '$&' : "link: '/api'") : fs.readFileSync(f));
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
