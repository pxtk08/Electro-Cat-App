// main/fs-utils.js - tiện ích thao tác file và chuẩn hóa đường dẫn gói (dùng chung trong main/)
const fs = require('fs');
const path = require('path');

// Kiểm tra p nằm TRONG thư mục dir (không khớp nhầm "data_evil"; không phân biệt hoa/thường trên Windows)
function isInside(dir, p) {
  const norm = (x) => { const r = path.resolve(x); return process.platform === 'win32' ? r.toLowerCase() : r; };
  const d = norm(dir), t = norm(p);
  const prefix = d.endsWith(path.sep) ? d : d + path.sep;
  return t === d || t.startsWith(prefix);
}

// Ghi file an toàn: chép sang file tạm cùng thư mục rồi đổi tên, tránh để chương trình khác đọc phải file dở dang
function safeCopy(src, dest) {
  const tmp = dest + '.' + process.pid + '.tmp';
  try {
    fs.copyFileSync(src, tmp);
    fs.renameSync(tmp, dest);
  } catch (err) {
    try { fs.rmSync(tmp, { force: true }); } catch {}
    throw err;
  }
}

// Ghi buffer ra file an toàn (file tạm rồi đổi tên). Dùng khi đã xác minh hash trên chính buffer này.
function safeWrite(dest, data) {
  const tmp = dest + '.' + process.pid + '.tmp';
  try { fs.writeFileSync(tmp, data); fs.renameSync(tmp, dest); }
  catch (err) { try { fs.rmSync(tmp, { force: true }); } catch {} throw err; }
}

// Ghi 1 file vào thư mục đích, trả về 'added' hoặc 'updated'
function writeInto(destDir, name, data) {
  fs.mkdirSync(destDir, { recursive: true });
  const dest = path.join(destDir, name);
  const existed = fs.existsSync(dest);
  safeWrite(dest, data);
  return existed ? 'updated' : 'added';
}

const listDir = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }); } catch { return []; } };

// Tên thư mục con hợp lệ từ tên hiển thị của pack (rào ký tự Windows không dùng được); '' = không dùng được
function packDirName(s, maxLen = 80) {
  const n = String(s || '').replace(/[<>:"|?*\\/\x00-\x1f]/g, ' ').trim().slice(0, maxLen).replace(/[. ]+$/, '');
  return n && n !== '.' && n !== '..' ? n : '';
}

// 'waypoints.json' -> ['waypoints.json']; 'Glaze Lily/waypoints.json' -> ['Glaze Lily', 'waypoints.json']; sai -> null
function relPackFile(name) {
  const s = String(name || '');
  if (!s || s.length > 240 || s.includes('\\') || s.includes('\0')) return null;
  const parts = s.split('/');
  // chỉ tối đa 1 tầng; thư mục con tối đa 80 ký tự (packDirName), tên file tối đa 160 (khớp safeTreeFile của gacha.js)
  if (parts.length > 2) return null;
  return parts.every((p, i) => {
    const lim = i === parts.length - 1 ? 160 : 80;
    return p && !/^\.+$/.test(p) && packDirName(p, lim) === p;
  }) ? parts : null;
}

module.exports = { isInside, safeCopy, safeWrite, writeInto, listDir, packDirName, relPackFile };
