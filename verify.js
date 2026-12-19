// verify.js - kiểm tra chữ ký Ed25519 của gói dữ liệu chính thức (không phụ thuộc electron, dùng chung với sign-pack.js)
const crypto = require('crypto');
const path = require('path');
const { KINDS, REGION_IDS, REGION_ONLY_KINDS, NAME_RE, UNOFFICIAL_ID } = require('./regions');

// Tên 2 file nằm trong zip và trong thư mục dữ liệu. Đuôi KHÔNG phải .json nên app bản cũ bỏ qua, không nhập nhầm thành waypoint
const MANIFEST_NAME = '_official.manifest';
const SIG_NAME = '_official.sig';

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

let cachedKey; // undefined = chưa nạp, null = không có khóa hợp lệ
function publicKey() {
  if (cachedKey !== undefined) return cachedKey;
  try {
    const pem = require('./official-key').PUBLIC_KEY_PEM;
    cachedKey = pem ? crypto.createPublicKey(pem) : null;
  } catch { cachedKey = null; }
  return cachedKey;
}

function validManifest(m) {
  if (!m || m.v !== 1 || !m.target || !Array.isArray(m.files) || !m.files.length) return false;
  const t = m.target;
  const isCollab = !!(t.collab && !t.special && !t.other && !t.region && !t.lang && !t.kind);
  const okTarget = (t.special === 'tele' || t.special === 'oculi')
    || (t.other && NAME_RE.test(String(t.other)))  // Mục Other: mora, material, ...
    || (isCollab && REGION_IDS.includes(String(t.collab)))
    || (NAME_RE.test(String(t.region)) && t.region !== UNOFFICIAL_ID && t.region !== 'TeleportOculi' && t.region !== 'Other'
      && /^[a-z]{2}$/.test(String(t.lang)) && (KINDS.includes(t.kind) || REGION_ONLY_KINDS[t.kind] === t.region));
  if (!okTarget) return false;
  return m.files.every((f) => {
    if (!f || typeof f.name !== 'string' || !f.name || !/^[0-9a-f]{64}$/.test(String(f.sha256))) return false;
    if (/[\\]/.test(f.name) || f.name.startsWith('/') || f.name.endsWith('/')) return false;
    if (isCollab) {
      const segs = f.name.split('/');
      return segs.length === 3 && segs.every((s) => s && s !== '.' && s !== '..');
    }
    return f.name === path.basename(f.name) && !f.name.includes('/');
  });
}

/** Kiểm tra chữ ký của manifest. Trả về manifest đã phân tích, hoặc null nếu chữ ký sai / không có khóa / manifest hỏng */
function verifySigned(manifestBuf, sigBuf) {
  try {
    const key = publicKey();
    if (!key || !crypto.verify(null, manifestBuf, key, sigBuf)) return null;
    const m = JSON.parse(manifestBuf.toString('utf8'));
    return validManifest(m) ? m : null;
  } catch { return null; }
}

/** Tìm manifest + chữ ký ở gốc zip (entries lấy từ importer.readZip). Trả về { manifest, manifestBuf, sigBuf } hoặc null */
function verifyEntries(entries) {
  const m = entries.find((e) => !e.isDir && e.name === MANIFEST_NAME);
  const s = entries.find((e) => !e.isDir && e.name === SIG_NAME);
  if (!m || !s) return null;
  try {
    const manifestBuf = m.read(256 * 1024), sigBuf = s.read(1024);
    const manifest = verifySigned(manifestBuf, sigBuf);
    return manifest ? { manifest, manifestBuf, sigBuf } : null;
  } catch { return null; }
}

/** Nội dung mà importer giải ra (out.jsons + out.readme) phải KHỚP CHÍNH XÁC danh sách đã ký (đủ file, đúng hash) */
function matchesOutput(manifest, out) {
  const got = new Map(out.jsons.map((f) => [f.name.toLowerCase(), sha256(f.data)]));
  if (out.readme) got.set(out.readme.name.toLowerCase(), sha256(out.readme.data));
  if (got.size !== manifest.files.length) return false;
  return manifest.files.every((f) => got.get(f.name.toLowerCase()) === f.sha256);
}

module.exports = { MANIFEST_NAME, SIG_NAME, sha256, verifySigned, verifyEntries, matchesOutput };
