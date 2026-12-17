// main/uni.js - quản lý thư mục uni + nút "Dùng" / "Hoàn tác" (IPC uni:*)
const fs = require('fs');
const path = require('path');
const { UNOFFICIAL_ID } = require('../regions');
const { isInside, safeCopy, safeWrite, relPackFile } = require('./fs-utils');

function registerUniHandlers({
  app,
  dialog,
  shell,
  ipcMain,
  loadSettings,
  saveSettings,
  targetName,
  kindDirOf,
  isGachaPath,
  targetOfPackDir,
  readTrusted,
  getWin,
}) {
  function dirInfo(dir) {
    let exists = false, hasTarget = false, jsonFiles = [];
    try {
      exists = fs.statSync(dir).isDirectory();
      if (exists) {
        const names = fs.readdirSync(dir);
        jsonFiles = names.filter((n) => /\.json$/i.test(n)).slice(0, 8);
        hasTarget = names.some((n) => n.toLowerCase() === targetName().toLowerCase());
      }
    } catch {}
    return { dir, exists, hasTarget, jsonFiles, target: targetName() };
  }

  ipcMain.handle('uni:get', () => { const s = loadSettings(); return s.uniDir ? dirInfo(s.uniDir) : { dir: null, exists: false }; });

  // Tự tìm thư mục tên "uni" ở các ổ đĩa và thư mục quen thuộc
  ipcMain.handle('uni:detect', () => {
    const found = new Set();
    if (process.platform === 'win32') for (let c = 67; c <= 90; c++) found.add(String.fromCharCode(c) + ':\\uni');
    for (const k of ['home', 'desktop', 'documents', 'downloads']) { try { found.add(path.join(app.getPath(k), 'uni')); } catch {} }
    return [...found].map(dirInfo).filter((i) => i.exists);
  });

  ipcMain.handle('uni:browse', async () => {
    const r = await dialog.showOpenDialog(getWin(), {
      title: 'Chọn thư mục uni', properties: ['openDirectory'],
      defaultPath: process.platform === 'win32' ? 'C:\\' : app.getPath('home')
    });
    if (r.canceled || !r.filePaths[0]) return null;
    return dirInfo(r.filePaths[0]);
  });

  ipcMain.handle('uni:set', (_e, dir) => {
    dir = String(dir);
    const info = dirInfo(dir);
    if (!info.exists) return { error: 'Thư mục không tồn tại.' };
    try { fs.accessSync(dir, fs.constants.W_OK); }
    catch { return { error: 'Không có quyền ghi vào thư mục này (thử mở launcher bằng Run as administrator).' }; }
    const st = loadSettings(); st.uniDir = dir; saveSettings(st);
    return info;
  });

  let lastUse = null;
  function pruneBackups(bdir, keep = 10) {
    try { fs.readdirSync(bdir).sort().slice(0, -keep).forEach((n) => fs.rmSync(path.join(bdir, n), { force: true })); } catch {}
  }

  // "Dùng": sao lưu waypoint cũ trong uni rồi thay bằng file đã chọn
  ipcMain.handle('uni:use', (_e, region, lang, kind, file) => {
    const st = loadSettings();
    if (!st.uniDir) return { error: 'Chưa chọn thư mục uni.' };
    const kdir = kindDirOf(region, lang, kind);
    if (!kdir) return { error: 'Tham số không hợp lệ.' };
    // file = 'ten.json' hoặc '<tên pack>/ten.json' (đặc sản nằm trong thư mục con riêng)
    const parts = relPackFile(file);
    if (!parts) return { error: 'Tham số không hợp lệ.' };
    const base = parts[parts.length - 1];
    if (!/\.json$/i.test(base)) return { error: 'Chỉ file .json mới dùng được làm waypoint.' };
    const pdir = path.join(kdir, ...parts.slice(0, -1));
    const src = path.join(pdir, base);
    if (!isInside(kdir, src) || !fs.existsSync(src)) return { error: 'Không tìm thấy file: ' + src };
    // Mục chính thức: đọc + xác minh hash MỘT LẦN, rồi ghi chính buffer đó (không đọc lại → chặn đổi file giữa chừng)
    let trustedBuf = null;
    // Mục không chính thức và thế giới GachaTool vốn không có chữ ký -> chép thẳng file đã tìm thấy (đã chặn thư mục ngoài data/).
    if (region !== UNOFFICIAL_ID && !isGachaPath(kdir)) {
      trustedBuf = readTrusted(pdir, base, targetOfPackDir(pdir));
      if (!trustedBuf) return { error: 'File chưa được xác minh (không khớp chữ ký chính thức).' };
    }
    if (!dirInfo(st.uniDir).exists) return { error: 'Thư mục uni không còn tồn tại.' };
    const targetPath = path.join(st.uniDir, targetName());
    try {
      let backup = null;
      if (fs.existsSync(targetPath)) {
        const bdir = path.join(st.uniDir, '_electrocat_backup');
        fs.mkdirSync(bdir, { recursive: true });
        backup = path.join(bdir, new Date().toISOString().replace(/[:.]/g, '-') + '_' + targetName());
        fs.copyFileSync(targetPath, backup);
        pruneBackups(bdir);
      }
      if (trustedBuf) safeWrite(targetPath, trustedBuf); else safeCopy(src, targetPath);
      lastUse = { targetPath, backup };
      return { ok: true };
    } catch (err) { return { error: 'Lỗi: ' + err.message }; }
  });

  ipcMain.handle('uni:undo', () => {
    if (!lastUse) return { error: 'Không có gì để hoàn tác.' };
    try {
      if (lastUse.backup) safeCopy(lastUse.backup, lastUse.targetPath);
      else fs.rmSync(lastUse.targetPath, { force: true });
      lastUse = null; return { ok: true };
    } catch (err) { return { error: err.message }; }
  });

  ipcMain.handle('uni:open', () => {
    const st = loadSettings();
    if (!st.uniDir || !dirInfo(st.uniDir).exists) return { error: 'Chưa chọn thư mục uni.' };
    if (shell && typeof shell.openPath === 'function') shell.openPath(st.uniDir);
    return { ok: true, dir: st.uniDir };
  });

  return { dirInfo, pruneBackups };
}

module.exports = { registerUniHandlers };
