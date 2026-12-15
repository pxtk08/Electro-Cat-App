// ElectroCat - công cụ chuẩn bị & phát hành bản mới
// Chạy: bấm đúp release-tool.bat (hoặc: node release-tool.js)
// Việc nó làm: đổi "version" trong package.json, thêm/sửa mục trong CHANGELOG của index.html,
// rồi (nếu bạn bấm) chạy "npm run release" với GitHub token nhập trực tiếp (không lưu vào đâu cả).
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { spawn, exec } = require('child_process');

const ROOT = __dirname;
const PKG = path.join(ROOT, 'package.json');
const LOCK = path.join(ROOT, 'package-lock.json');
const INDEX = [path.join(ROOT, 'renderer', 'js', 'app.js'), path.join(ROOT, 'renderer', 'index.html'), path.join(ROOT, 'index.html')].find(fs.existsSync);
const PAGE = path.join(ROOT, 'release-tool.html');
const KEY = crypto.randomBytes(16).toString('hex');   // chỉ trang do công cụ này mở mới gọi được API
const TYPES = ['new', 'imp', 'fix', 'rm'];
const LANGS = ['vi', 'en', 'ru', 'pt', 'zh', 'ja'];   // phải trùng mã ngôn ngữ app đang dùng
let busy = false, port = 0;

/* ---------- tiện ích file ---------- */
const readText = f => fs.readFileSync(f, 'utf8');
function writeAtomic(f, text) { const t = f + '.tmp'; fs.writeFileSync(t, text, 'utf8'); fs.renameSync(t, f); }
function readJson(f) {
  const text = readText(f), m = /^([ \t]+)"/m.exec(text);
  return { data: JSON.parse(text), indent: m ? m[1] : '  ', eol: text.endsWith('\n') ? '\n' : '' };
}
const writeJson = (f, o) => writeAtomic(f, JSON.stringify(o.data, null, o.indent) + o.eol);
const cmp = (a, b) => { const A = a.split('.').map(Number), B = b.split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (A[i] || 0) - (B[i] || 0); if (d) return d; } return 0; };

/* ---------- đọc / sửa CHANGELOG trong index.html (sửa tại chỗ, không đụng phần khác) ---------- */
function matchEnd(s, i) {   // vị trí dấu đóng ngoặc tương ứng với ngoặc mở ở i (bỏ qua chuỗi và comment)
  let depth = 0;
  for (; i < s.length; i++) {
    const c = s[i];
    if (c === '"' || c === "'" || c === '`') { i++; while (i < s.length && s[i] !== c) { if (s[i] === '\\') i++; i++; } continue; }
    if (c === '/' && s[i + 1] === '/') { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i + 2); if (i < 0) return -1; i++; continue; }
    if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { depth--; if (depth === 0) return i; }
  }
  return -1;
}
const evalJs = t => vm.runInNewContext('(' + t + ')', {}, { timeout: 1000 });
function parseChangelog(html) {
  const m = /const CHANGELOG\s*=\s*\[/.exec(html);
  if (!m) throw new Error('Không tìm thấy "const CHANGELOG = [" trong ' + INDEX);
  const start = m.index + m[0].length - 1, end = matchEnd(html, start);
  if (end < 0) throw new Error('CHANGELOG bị lỗi ngoặc, không đọc được.');
  const spans = [];
  for (let i = start + 1; i < end;) {
    if (html[i] === '{') { const e = matchEnd(html, i); if (e < 0) break; spans.push({ s: i, e, d: evalJs(html.slice(i, e + 1)) }); i = e + 1; } else i++;
  }
  return { start, end, spans };
}
const q = s => JSON.stringify(String(s)).replace(/<\//g, '<\\/');
function fmtEntry(v, date, items) {
  const body = items.map(it =>
    '    {t:' + q(it.t) + ', ' + LANGS.filter(l => it[l]).map(l => l + ':' + q(it[l])).join(',\n          ') + '}').join(',\n');
  return '  {v:' + q(v) + ', date:' + q(date) + ', items:[\n' + body + '\n  ]}';
}
function validate(b) {
  if (!/^\d+\.\d+\.\d+$/.test(b.version || '')) return 'Số phiên bản phải dạng 1.0.1';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || '')) return 'Ngày phải dạng 2026-11-09';
  if (!Array.isArray(b.items) || !b.items.length) return 'Cần ít nhất một dòng ghi chú';
  for (const [i, it] of b.items.entries()) {
    if (!TYPES.includes(it.t)) return 'Dòng ' + (i + 1) + ': loại không hợp lệ';
    if (!String(it.vi || '').trim()) return 'Dòng ' + (i + 1) + ': thiếu tiếng Việt';
  }
  return null;
}

// Đọc một mục CHANGELOG dán vào dạng JS/JSON ({v, date, items:[...]}, hoặc mảng items)
function parsePasted(t) {
  t = String(t || '').trim().replace(/^```[\w-]*\s*/, '').replace(/```\s*$/, '').trim()
    .replace(/^const\s+CHANGELOG\s*=\s*/, '').replace(/[;,\s]+$/, '');
  const d = evalJs(t);
  const e = Array.isArray(d) ? (d[0] && Array.isArray(d[0].items) ? d[0] : { items: d }) : d;
  if (!e || !Array.isArray(e.items)) throw new Error('Không thấy danh sách items trong nội dung dán vào.');
  return {
    v: typeof e.v === 'string' ? e.v : null, date: typeof e.date === 'string' ? e.date : null,
    items: e.items.filter(x => x && typeof x === 'object').map(it => {
      const o = { t: TYPES.includes(it.t) ? it.t : 'imp' };
      LANGS.forEach(l => { if (it[l]) o[l] = String(it[l]); });
      return o;
    })
  };
}

/* ---------- các thao tác ---------- */
function state() {
  const pkg = readJson(PKG).data, html = readText(INDEX), cl = parseChangelog(html);
  return { name: pkg.name, version: pkg.version, hasRelease: !!(pkg.scripts && pkg.scripts.release),
    changelog: cl.spans.map(x => x.d), index: path.relative(ROOT, INDEX), busy };
}
function save(b) {
  const err = validate(b); if (err) return { error: err };
  const pkg = readJson(PKG);
  if (cmp(b.version, pkg.data.version) < 0) return { error: 'Số phiên bản (' + b.version + ') thấp hơn bản hiện tại (' + pkg.data.version + ').' };
  const items = b.items.map(it => { const o = { t: it.t }; LANGS.forEach(l => { const v = String(it[l] || '').trim(); if (v) o[l] = v; }); return o; });
  let html = readText(INDEX); const cl = parseChangelog(html), entry = fmtEntry(b.version, b.date, items);
  const old = cl.spans.find(x => x.d && x.d.v === b.version);
  if (old) {
    const ls = html.lastIndexOf('\n', old.s) + 1, lead = /^[ \t]*$/.test(html.slice(ls, old.s)) ? ls : old.s;
    html = html.slice(0, lead) + (lead === old.s ? entry.trimStart() : entry) + html.slice(old.e + 1);
  }
  else html = html.slice(0, cl.start + 1) + '\n' + entry + (cl.spans.length ? ',' : '') + html.slice(cl.start + 1);
  parseChangelog(html);                       // thử đọc lại trước khi ghi, hỏng thì không ghi
  writeAtomic(INDEX, html);
  pkg.data.version = b.version; writeJson(PKG, pkg);
  if (fs.existsSync(LOCK)) { try { const l = readJson(LOCK); l.data.version = b.version; if (l.data.packages && l.data.packages['']) l.data.packages[''].version = b.version; writeJson(LOCK, l); } catch {} }
  return { ok: true, replaced: !!old };
}
function release(b, res) {
  if (busy) { res.writeHead(409); return res.end('Đang có một lần phát hành chạy rồi.'); }
  const token = String(b.token || '').trim();
  if (!token) { res.writeHead(400); return res.end('Chưa nhập GitHub token.'); }
  const s = state();
  if (!s.hasRelease) { res.writeHead(400); return res.end('package.json chưa có script "release".'); }
  if (b.version !== s.version) { res.writeHead(400); return res.end('Chưa lưu: package.json đang là ' + s.version + ', trên form là ' + b.version + '. Bấm "Lưu" trước.'); }
  if (!s.changelog.some(x => x && x.v === s.version)) { res.writeHead(400); return res.end('CHANGELOG chưa có ghi chú cho bản ' + s.version + '. Bấm "Lưu" trước.'); }
  busy = true;
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' });
  const mask = t => t.split(token).join('***');
  res.write('> npm run release  (bản ' + s.version + ')\n\n');
  const child = spawn('npm run release', { cwd: ROOT, shell: true, env: Object.assign({}, process.env, { GH_TOKEN: token }) });
  child.stdout.on('data', d => res.write(mask(d.toString())));
  child.stderr.on('data', d => res.write(mask(d.toString())));
  child.on('error', e => { busy = false; res.end('\nKhông chạy được: ' + e.message + '\n'); });
  child.on('close', code => {
    busy = false;
    res.end('\n[Kết thúc, mã thoát ' + code + ']\n' + (code === 0 ? 'Vào GitHub Releases và bấm Publish bản draft.\n' : 'Có lỗi, xem log ở trên.\n'));
  });
}

/* ---------- máy chủ cục bộ (chỉ 127.0.0.1) ---------- */
function body(req) {
  return new Promise((ok, no) => { let s = ''; req.on('data', d => { s += d; if (s.length > 1e6) { req.destroy(); no(new Error('quá lớn')); } }); req.on('end', () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { no(e); } }); });
}
const json = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };

const server = http.createServer(async (req, res) => {
  try {
    const host = (req.headers.host || '').toLowerCase();
    if (host !== '127.0.0.1:' + port && host !== 'localhost:' + port) { res.writeHead(403); return res.end('Forbidden'); }
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      return res.end(readText(PAGE).replace('__KEY__', KEY));
    }
    if (!req.url.startsWith('/api/') || req.headers['x-key'] !== KEY) { res.writeHead(404); return res.end('Not found'); }
    if (req.method === 'GET' && req.url === '/api/state') return json(res, 200, state());
    if (req.method !== 'POST') { res.writeHead(405); return res.end(); }
    const b = await body(req);
    if (req.url === '/api/save') { const r = save(b); return json(res, r.error ? 400 : 200, r); }
    if (req.url === '/api/parse') { try { return json(res, 200, parsePasted(b.text)); } catch (e) { return json(res, 400, { error: 'Không đọc được dạng JS/JSON: ' + e.message }); } }
    if (req.url === '/api/release') return release(b, res);
    if (req.url === '/api/quit') { json(res, 200, { ok: true }); return setTimeout(() => process.exit(0), 200); }
    res.writeHead(404); res.end('Not found');
  } catch (e) { if (!res.headersSent) json(res, 500, { error: e.message }); else res.end(); }
});

if (!INDEX) { console.error('Không tìm thấy renderer/js/app.js hoặc index.html cạnh file này.'); process.exit(1); }
if (!fs.existsSync(PKG)) { console.error('Không tìm thấy package.json cạnh file này.'); process.exit(1); }
server.listen(+process.env.PORT || 0, '127.0.0.1', () => {
  port = server.address().port;
  const url = 'http://127.0.0.1:' + port + '/';
  console.log('Công cụ phát hành đang chạy tại ' + url + '\n(Đóng cửa sổ này hoặc bấm "Thoát" trên trang để tắt.)');
  if (!process.env.NO_OPEN) exec(process.platform === 'win32' ? 'start "" "' + url + '"' : process.platform === 'darwin' ? 'open "' + url + '"' : 'xdg-open "' + url + '"');
});
