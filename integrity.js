// integrity.js - xác minh file trong thư mục dữ liệu chính thức lúc quét và lúc dùng.
// Phụ thuộc: verify.js. Không phụ thuộc electron.
//
// Mỗi thư mục chính thức chứa một hoặc nhiều cặp manifest/sig:
//   _official.<id>.manifest + _official.<id>.sig   (id = 8 ký tự đầu sha256 của manifest)
// Cũng chấp nhận tên cũ _official.manifest / _official.sig.
// Một file .json chỉ "đáng tin" nếu: nằm trong manifest có chữ ký hợp lệ, manifest đó có target
// khớp với thư mục đang quét (nếu truyền `expected`), và sha256 của file khớp.

const fs = require('fs');
const path = require('path');
const { MANIFEST_NAME, SIG_NAME, sha256, verifySigned } = require('./verify');

const MANIFEST_RE = /^_official(?:\.([0-9a-f]{8}))?\.manifest$/;
const sigNameFor = (manifestName) => manifestName.replace(/\.manifest$/, '.sig');
const TARGET_KEYS = ['special', 'other', 'region', 'lang', 'kind', 'collab'];

/** target trong manifest có đúng là thư mục này không. expected có dạng {special}|{other}|{region,lang,kind} */
function targetMatches(t, expected) {
  if (!expected) return true;
  if (TARGET_KEYS.every((k) => (t[k] || null) === (expected[k] || null))) return true;
  // Tương thích manifest cũ: { special: 'tele'|'oculi' } khớp với { other: 'tele'|'oculi' }
  if ((expected.other === 'tele' || expected.other === 'oculi') && t.special === expected.other && !t.other && !t.region) return true;
  return false;
}

// cache băm file theo mtime + ctime + size (ctime không đặt lại được bằng touch thông thường)
const hashCache = new Map(); // fullPath -> { mtimeMs, ctimeMs, size, hash }
function hashFile(full) {
  const st = fs.statSync(full);
  const c = hashCache.get(full);
  if (c && c.mtimeMs === st.mtimeMs && c.ctimeMs === st.ctimeMs && c.size === st.size) return c.hash;
  const hash = sha256(fs.readFileSync(full));
  if (hashCache.size > 5000) hashCache.clear();
  hashCache.set(full, { mtimeMs: st.mtimeMs, ctimeMs: st.ctimeMs, size: st.size, hash });
  return hash;
}

/** Đọc mọi manifest hợp lệ (và đúng target) trong thư mục. Trả về { allowed: Map(tên lowercase -> Set(sha256)), manifests } */
function loadTrusted(dir, expected) {
  const allowed = new Map();
  const manifests = [];
  let names;
  try { names = fs.readdirSync(dir); } catch { return { allowed, manifests }; }
  for (const n of names) {
    if (!MANIFEST_RE.test(n)) continue;
    try {
      const manifestBuf = fs.readFileSync(path.join(dir, n));
      const sigBuf = fs.readFileSync(path.join(dir, sigNameFor(n)));
      const m = verifySigned(manifestBuf, sigBuf);
      if (!m || !targetMatches(m.target, expected)) continue;
      manifests.push({ file: n, manifest: m });
      for (const f of m.files) {
        const k = f.name.toLowerCase();
        if (!allowed.has(k)) allowed.set(k, new Set());
        allowed.get(k).add(f.sha256);
      }
    } catch { /* manifest hỏng hoặc thiếu sig → bỏ qua */ }
  }
  return { allowed, manifests };
}

/** Danh sách .json đã xác minh trong thư mục (dùng trong data:scan). File lạ bị ẩn. Dùng cache. */
function scanVerified(dir, expected) {
  const trusted = loadTrusted(dir, expected);
  if (!trusted.manifests.length) return [];
  let names;
  try { names = fs.readdirSync(dir); } catch { return []; }
  return names.filter((n) => {
    if (!n.toLowerCase().endsWith('.json')) return false;
    const set = trusted.allowed.get(n.toLowerCase());
    try { return !!set && set.has(hashFile(path.join(dir, n))); } catch { return false; }
  });
}

/**
 * Dùng cho uni:use: đọc file MỘT LẦN (không dùng cache), kiểm tra hash trên chính buffer đó.
 * Trả về Buffer nếu đáng tin, null nếu không. Caller phải ghi chính buffer này, không đọc lại file.
 */
function readTrusted(dir, fileName, expected) {
  try {
    const set = loadTrusted(dir, expected).allowed.get(fileName.toLowerCase());
    if (!set) return null;
    const buf = fs.readFileSync(path.join(dir, fileName));
    return set.has(sha256(buf)) ? buf : null;
  } catch { return null; }
}

/** Lưu manifest + sig của zip đã ký vào thư mục đích (gọi sau khi ghi file xong). */
function saveManifest(dir, manifestBuf, sigBuf) {
  fs.mkdirSync(dir, { recursive: true });
  const id = sha256(manifestBuf).slice(0, 8);
  const mName = `_official.${id}.manifest`;
  const write = (name, buf) => {
    const tmp = path.join(dir, name + '.tmp');
    fs.writeFileSync(tmp, buf);
    fs.renameSync(tmp, path.join(dir, name));
  };
  write(sigNameFor(mName), sigBuf);
  write(mName, manifestBuf);
  pruneStale(dir);
}

/** Xóa manifest cũ mà không còn file nào trong thư mục khớp nữa (do bị thay bằng bản cập nhật). */
function pruneStale(dir) {
  const { manifests } = loadTrusted(dir);
  if (manifests.length < 2) return;
  for (const { file, manifest } of manifests) {
    const alive = manifest.files.some((f) => {
      try { return hashFile(path.join(dir, f.name)) === f.sha256; } catch { return false; }
    });
    if (!alive) {
      for (const n of [file, sigNameFor(file)]) { try { fs.unlinkSync(path.join(dir, n)); } catch {} }
    }
  }
}

/** Danh sách tương đối (<edition>/<kind>/<file> lowercase) của .json đã xác minh trong Data-Collab/<Vùng>. */
function scanCollabVerified(rDir, region) {
  const out = new Set();
  const trusted = loadTrusted(rDir, { collab: region });
  if (!trusted.manifests.length) return out;
  for (const [rel, set] of trusted.allowed) {
    if (!rel.endsWith('.json')) continue;
    const parts = rel.split('/');
    if (parts.length !== 3) continue;
    try {
      const full = path.join(rDir, ...parts);
      if (set.has(hashFile(full))) out.add(rel);
    } catch {}
  }
  return out;
}

/** Đọc một file trong Data-Collab/<Vùng> MỘT LẦN (không cache), chỉ trả Buffer nếu khớp chữ ký + sha256. */
function readCollabTrusted(rDir, relPath, region) {
  try {
    const clean = String(relPath).replace(/\\/g, '/');
    const parts = clean.split('/');
    if (parts.length !== 3 || parts.some((p) => !p || p === '.' || p === '..')) return null;
    const set = loadTrusted(rDir, { collab: region }).allowed.get(clean.toLowerCase());
    if (!set) return null;
    const buf = fs.readFileSync(path.join(rDir, ...parts));
    return set.has(sha256(buf)) ? buf : null;
  } catch { return null; }
}

module.exports = { loadTrusted, scanVerified, scanCollabVerified, readTrusted, readCollabTrusted, saveManifest, pruneStale, targetMatches, MANIFEST_NAME, SIG_NAME };
