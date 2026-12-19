// main/uni.js - quản lý thư mục uni + nút "Dùng" / "Hoàn tác" (IPC uni:*)
const fs = require('fs');
const path = require('path');
const { UNOFFICIAL_ID } = require('../regions');
const { isInside, safeCopy, safeWrite, relPackFile } = require('./fs-utils');

function registerUniHandlers({
  app,
  dialog,
  shell,
  clipboard,
  ipcMain,
  loadSettings,
  saveSettings,
  targetName,
  kindDirOf,
  isGachaPath,
  targetOfPackDir,
  readTrusted,
  readCollabTrusted,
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

  // Kiểm tra đường dẫn + xác minh chữ ký (mục chính thức), trả { trustedBuf, src, base, packStem } hoặc { error }
  function resolveAndRead(region, lang, kind, file) {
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
    // Mục không chính thức vốn không có chữ ký -> đọc thẳng file đã kiểm biên kdir.
    // Thế giới GachaTool và mục chính thức đều phải khớp chữ ký chính thức.
    let trustedBuf = null;
    if (isGachaPath(kdir)) {
      const rDir = path.dirname(path.dirname(kdir));
      const rel = `${path.basename(path.dirname(kdir))}/${path.basename(kdir)}/${base}`;
      trustedBuf = typeof readCollabTrusted === 'function' ? readCollabTrusted(rDir, rel, region) : null;
      if (!trustedBuf) return { error: 'File chưa được xác minh (không khớp chữ ký chính thức).' };
    } else if (region !== UNOFFICIAL_ID) {
      trustedBuf = readTrusted(pdir, base, targetOfPackDir(pdir));
      if (!trustedBuf) return { error: 'File chưa được xác minh (không khớp chữ ký chính thức).' };
    }
    const packStem = parts.length > 1 ? parts[parts.length - 2] : base.replace(/\.json$/i, '');
    return { trustedBuf, src, base, packStem };
  }

  const WIN_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i;
  function safeName(raw, fallback = 'waypoint', max = 100) {
    let s = String(raw || '').replace(/[\r\n\t]+/g, ' ').replace(/[<>:"/\\|?*\x00-\x1f]/g, '').trim().replace(/ /g, '_').replace(/^[._]+|[._]+$/g, '');
    if (s.length > max) s = s.slice(0, max).replace(/[._]+$/g, '');
    if (!s || WIN_RESERVED.test(s)) s = fallback;
    return s;
  }

  function cleanFolder(raw, fallback = 'waypoints') {
    const s = String(raw || '').replace(/[\r\n\t]+/g, ' ').replace(/[<>:"/\\|?*\x00-\x1f]/g, '').trim().replace(/[. ]+$/g, '');
    return (!s || WIN_RESERVED.test(s)) ? fallback : s;
  }

  function writeSplitWaypoints(buf, destDir) {
    const data = JSON.parse(buf.toString('utf8').replace(/^\uFEFF/, ''));
    const list = Array.isArray(data) ? data : (data && typeof data === 'object' && Array.isArray(data.position) ? [data] : null);
    if (!list || !list.length) throw new Error('File JSON không đúng định dạng waypoint.');
    fs.mkdirSync(destDir, { recursive: true });
    const seen = new Set();
    let count = 0;
    for (let i = 0; i < list.length; i++) {
      const pt = list[i];
      if (!pt || typeof pt !== 'object') continue;
      let label, desc, pos;
      if (Array.isArray(pt.position) && pt.position.length === 3) {
        label = String(pt.name || '');
        desc = String(pt.description || label);
        pos = pt.position.map(Number);
      } else {
        label = String(pt.name || '');
        desc = label;
        pos = [Number(pt.x), Number(pt.y), Number(pt.z)];
      }
      if (!pos.every(Number.isFinite)) continue;
      const base = safeName(label, `waypoint_${i + 1}`);
      let fn = `${base}.json`, n = 2;
      while (seen.has(fn.toLowerCase())) { fn = `${base}_${n}.json`; n++; }
      seen.add(fn.toLowerCase());
      fs.writeFileSync(path.join(destDir, fn), JSON.stringify({ description: desc, name: label, position: pos }, null, 4) + '\n', 'utf8');
      count++;
    }
    if (!count) throw new Error('Không có waypoint hợp lệ trong file.');
    return count;
  }

  // "Dùng": sao lưu waypoint cũ trong uni rồi thay bằng file đã chọn
  ipcMain.handle('uni:use', (_e, region, lang, kind, file) => {
    const st = loadSettings();
    if (!st.uniDir) return { error: 'Chưa chọn thư mục uni.' };
    const r = resolveAndRead(region, lang, kind, file);
    if (r.error) return r;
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
      if (r.trustedBuf) safeWrite(targetPath, r.trustedBuf); else safeCopy(r.src, targetPath);
      lastUse = { targetPath, backup };
      return { ok: true };
    } catch (err) { return { error: 'Lỗi: ' + err.message }; }
  });

  // Antiaddict: convert bộ đang chọn sang thư mục split tạm trong %TEMP%\electrocat-aa và copy đường dẫn vào clipboard
  ipcMain.handle('aa:use', (_e, region, lang, kind, file, label) => {
    const r = resolveAndRead(region, lang, kind, file);
    if (r.error) return r;
    try {
      const buf = r.trustedBuf || fs.readFileSync(r.src);
      const aaRoot = path.join(app.getPath('temp'), 'electrocat-aa');
      fs.rmSync(aaRoot, { recursive: true, force: true });
      const destDir = path.join(aaRoot, cleanFolder(label || r.packStem));
      const count = writeSplitWaypoints(buf, destDir);
      if (clipboard && typeof clipboard.writeText === 'function') clipboard.writeText(destDir);
      return { ok: true, dir: destDir, count };
    } catch (err) { return { error: 'Lỗi: ' + err.message }; }
  });

  // Antiaddict: gộp nhiều bộ vào 1 thư mục cha (nested folders -> mỗi thư mục con thành 1 set trong cùng collection)
  ipcMain.handle('aa:bundle', (_e, region, lang, kind, entries, groupLabel) => {
    if (!Array.isArray(entries) || !entries.length) return { error: 'Không có bộ nào để gộp.' };
    try {
      const aaRoot = path.join(app.getPath('temp'), 'electrocat-aa');
      fs.rmSync(aaRoot, { recursive: true, force: true });
      const groupDir = path.join(aaRoot, cleanFolder(groupLabel));
      const seenSets = new Set();
      let sets = 0, count = 0, skipped = 0;
      for (const item of entries) {
        if (!item || typeof item.file !== 'string') { skipped++; continue; }
        const r = resolveAndRead(region, lang, kind, item.file);
        if (r.error) { skipped++; continue; }
        try {
          const buf = r.trustedBuf || fs.readFileSync(r.src);
          const base = cleanFolder(item.label || r.packStem);
          let dirName = base, n = 2;
          while (seenSets.has(dirName.toLowerCase())) { dirName = `${base} (${n})`; n++; }
          seenSets.add(dirName.toLowerCase());
          const setDir = path.join(groupDir, dirName);
          count += writeSplitWaypoints(buf, setDir);
          sets++;
        } catch { skipped++; }
      }
      if (!sets) return { error: 'Không có bộ hợp lệ nào để gộp.' };
      if (clipboard && typeof clipboard.writeText === 'function') clipboard.writeText(groupDir);
      return { ok: true, dir: groupDir, sets, count, skipped };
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
