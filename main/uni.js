// main/uni.js - quản lý thư mục uni / teleports (Waku) + nút "Dùng" / "Hoàn tác" (IPC uni:*)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { isUnoffId, UNOFFICIAL_AA_ID } = require('../regions');
const { readZip } = require('../importer');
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
  getChannel = () => 'old',
  getWin,
}) {
  const normTool = (t) => (t === 'waku' ? 'waku' : 'uni');
  const isNewUni = (t) => normTool(t) === 'uni' && getChannel() === 'new';
  const settingKey = (t) => (normTool(t) === 'waku' ? 'wakuDir' : (isNewUni(t) ? 'uniDirNew' : 'uniDir'));
  const toolLabel = (t) => (normTool(t) === 'waku' ? 'teleports (Waku)' : (isNewUni(t) ? 'unicore\\teleports' : 'uni'));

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

  function detectWakuDirs() {
    const found = new Set();
    const addLauncherDir = (dir) => { if (dir) found.add(path.join(dir, 'teleports')); };
    if (process.platform === 'win32') {
      // 1. Registry: các bản WakuLauncher*.exe đã từng chạy trên máy (bất kể nằm ở thư mục nào)
      const regKeys = [
        'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\AppCompatFlags\\Compatibility Assistant\\Store',
        'HKCU\\Software\\Classes\\Local Settings\\Software\\Windows\\Shell\\MuiCache',
      ];
      for (const k of regKeys) {
        try {
          const out = execFileSync('reg', ['query', k], { encoding: 'utf8', windowsHide: true, timeout: 2000 });
          for (const line of out.split(/\r?\n/)) {
            const m = line.match(/([A-Za-z]:\\[^\r\n]*?WakuLauncher[^\r\n\\/:*?"<>|]*\.exe)/i);
            if (m) addLauncherDir(path.dirname(m[1]));
          }
        } catch {}
      }
      // 2. Tiến trình Waku đang chạy (nếu đọc được ExecutablePath)
      try {
        const out = execFileSync('powershell', [
          '-NoProfile', '-Command',
          "Get-CimInstance Win32_Process -Filter \"Name LIKE '%Waku%'\" -ErrorAction SilentlyContinue | Select-Object -ExpandProperty ExecutablePath"
        ], { encoding: 'utf8', windowsHide: true, timeout: 2500 });
        for (const line of out.split(/\r?\n/)) {
          const p = line.trim();
          if (p) addLauncherDir(path.dirname(p));
        }
      } catch {}
    }
    // 3. Quét nông các thư mục quen thuộc + gốc ổ đĩa và 1 tầng thư mục con
    const roots = [];
    for (const k of ['downloads', 'desktop', 'documents', 'home']) { try { roots.push(app.getPath(k)); } catch {} }
    if (process.platform === 'win32') for (let c = 67; c <= 90; c++) roots.push(String.fromCharCode(c) + ':\\');
    for (const r of roots) {
      try {
        if (!fs.statSync(r).isDirectory()) continue;
        found.add(path.join(r, 'teleports'));
        for (const ent of fs.readdirSync(r, { withFileTypes: true })) {
          if (ent.isDirectory()) found.add(path.join(r, ent.name, 'teleports'));
        }
      } catch {}
    }
    return [...found].map(dirInfo).filter((i) => i.exists);
  }

  ipcMain.handle('uni:get', (_e, tool) => {
    const s = loadSettings(), dir = s[settingKey(tool)];
    return dir ? dirInfo(dir) : { dir: null, exists: false };
  });

  // Tự tìm thư mục "uni" (bản cũ), "%LOCALAPPDATA%\unicore\teleports" (bản mới) hoặc "teleports" (Waku)
  ipcMain.handle('uni:detect', (_e, tool) => {
    if (normTool(tool) === 'waku') return detectWakuDirs();
    const found = new Set();
    const addNew = () => {
      if (process.env.LOCALAPPDATA) found.add(path.join(process.env.LOCALAPPDATA, 'unicore', 'teleports'));
      if (process.env.APPDATA) found.add(path.join(process.env.APPDATA, 'unicore', 'teleports'));
    };
    const addOld = () => {
      if (process.platform === 'win32') for (let c = 67; c <= 90; c++) found.add(String.fromCharCode(c) + ':\\uni');
      for (const k of ['home', 'desktop', 'documents', 'downloads']) { try { found.add(path.join(app.getPath(k), 'uni')); } catch {} }
    };
    if (getChannel() === 'new') { addNew(); addOld(); } else { addOld(); addNew(); }
    return [...found].map(dirInfo).filter((i) => i.exists);
  });

  ipcMain.handle('uni:browse', async (_e, tool) => {
    const r = await dialog.showOpenDialog(getWin(), {
      title: `Chọn thư mục ${toolLabel(tool)}`, properties: ['openDirectory'],
      defaultPath: process.platform === 'win32' ? 'C:\\' : app.getPath('home')
    });
    if (r.canceled || !r.filePaths[0]) return null;
    return dirInfo(r.filePaths[0]);
  });

  ipcMain.handle('uni:set', (_e, dir, tool) => {
    dir = String(dir);
    const info = dirInfo(dir);
    if (!info.exists) return { error: 'Thư mục không tồn tại.' };
    try { fs.accessSync(dir, fs.constants.W_OK); }
    catch { return { error: 'Không có quyền ghi vào thư mục này (thử mở launcher bằng Run as administrator).', code: 'perm' }; }
    const st = loadSettings(); st[settingKey(tool)] = dir; saveSettings(st);
    return info;
  });

  ipcMain.handle('uni:clear', (_e, tool) => {
    const st = loadSettings();
    delete st[settingKey(tool)];
    saveSettings(st);
    return { dir: null, exists: false };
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
    if (!/\.json$/i.test(base) && !(region === UNOFFICIAL_AA_ID && /\.zip$/i.test(base))) return { error: 'Chỉ file .json mới dùng được làm waypoint.' };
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
    } else if (!isUnoffId(region)) {
      trustedBuf = readTrusted(pdir, base, targetOfPackDir(pdir));
      if (!trustedBuf) return { error: 'File chưa được xác minh (không khớp chữ ký chính thức).' };
    }
    const packStem = parts.length > 1 ? parts[parts.length - 2] : base.replace(/\.json$/i, '');
    return { trustedBuf, src, base, packStem };
  }

  const WIN_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i;
  // Chuyển sang ASCII không dấu cho đường dẫn tạm Antiaddict (C++/ImGui dễ lỗi khi dán đường dẫn có dấu tiếng Việt)
  const toAscii = (raw) => String(raw || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\x20-\x7e]/g, '');
  function safeName(raw, fallback = 'waypoint', max = 100) {
    let s = toAscii(raw).replace(/[\r\n\t]+/g, ' ').replace(/[<>:"/\\|?*\x00-\x1f]/g, '').trim().replace(/ /g, '_').replace(/^[._]+|[._]+$/g, '');
    if (s.length > max) s = s.slice(0, max).replace(/[._]+$/g, '');
    if (!s || WIN_RESERVED.test(s)) s = fallback;
    return s;
  }

  function cleanFolder(raw, fallback = 'waypoints', max = 80) {
    let s = toAscii(raw).replace(/[\r\n\t]+/g, ' ').replace(/[<>:"/\\|?*\x00-\x1f]/g, '').trim();
    if (s.length > max) s = s.slice(0, max);
    s = s.replace(/[. ]+$/g, '');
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

  // "Dùng": sao lưu waypoint cũ trong uni / teleports rồi thay bằng file đã chọn
  ipcMain.handle('uni:use', (_e, region, lang, kind, file, tool) => {
    const st = loadSettings(), destDir = st[settingKey(tool)], lbl = toolLabel(tool);
    if (!destDir) return { error: `Chưa chọn thư mục ${lbl}.` };
    const r = resolveAndRead(region, lang, kind, file);
    if (r.error) return r;
    if (!dirInfo(destDir).exists) return { error: `Thư mục ${lbl} không còn tồn tại.` };
    const targetPath = path.join(destDir, targetName());
    try {
      let backup = null;
      if (fs.existsSync(targetPath)) {
        const bdir = path.join(destDir, '_electrocat_backup');
        fs.mkdirSync(bdir, { recursive: true });
        backup = path.join(bdir, new Date().toISOString().replace(/[:.]/g, '-') + '_' + targetName());
        fs.copyFileSync(targetPath, backup);
        pruneBackups(bdir);
      }
      if (r.trustedBuf) safeWrite(targetPath, r.trustedBuf); else safeCopy(r.src, targetPath);
      lastUse = { targetPath, backup };
      return { ok: true };
    } catch (err) { const code = /^(EPERM|EACCES|EROFS)$/i.test(err && err.code) ? 'perm' : /^(EBUSY|EAGAIN)$/i.test(err && err.code) ? 'busy' : ''; return { error: 'Lỗi: ' + err.message, code }; }
  });

  function extractAaZip(zipPath, destDir) {
    const entries = readZip(zipPath);
    let count = 0;
    fs.mkdirSync(destDir, { recursive: true });
    for (const e of entries) {
      if (e.isDir) continue;
      const rel = String(e.name || '').replace(/\\/g, '/').replace(/^\/+/, '');
      if (!rel || !/\.json$/i.test(rel) || rel.split('/').some((seg) => !seg || seg === '.' || seg === '..')) continue;
      const parts = rel.split('/').map((seg, i, a) => i < a.length - 1 ? cleanFolder(seg) : safeName(seg.replace(/\.json$/i, ''), 'waypoint') + '.json');
      const out = path.join(destDir, ...parts);
      if (!isInside(destDir, out)) continue;
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, e.read(20 * 1024 * 1024));
      count++;
    }
    if (!count) throw new Error('Không tìm thấy file .json hợp lệ trong .zip.');
    return count;
  }

  // Antiaddict: convert bộ đang chọn sang thư mục split tạm trong %TEMP%\electrocat-aa và copy đường dẫn vào clipboard
  ipcMain.handle('aa:use', (_e, region, lang, kind, file, label) => {
    const r = resolveAndRead(region, lang, kind, file);
    if (r.error) return r;
    try {
      const aaRoot = path.join(app.getPath('temp'), 'electrocat-aa');
      fs.rmSync(aaRoot, { recursive: true, force: true });
      const isZip = /\.zip$/i.test(r.base);
      const destDir = path.join(aaRoot, cleanFolder(label || (isZip ? r.base.replace(/\.zip$/i, '') : r.packStem)));
      const count = isZip ? extractAaZip(r.src, destDir) : writeSplitWaypoints(r.trustedBuf || fs.readFileSync(r.src), destDir);
      if (clipboard && typeof clipboard.writeText === 'function') clipboard.writeText(destDir);
      return { ok: true, dir: destDir, count };
    } catch (err) { const code = /^(EPERM|EACCES|EROFS)$/i.test(err && err.code) ? 'perm' : /^(EBUSY|EAGAIN)$/i.test(err && err.code) ? 'busy' : ''; return { error: 'Lỗi: ' + err.message, code }; }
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
          const isZip = /\.zip$/i.test(r.base);
          const base = cleanFolder(item.label || (isZip ? r.base.replace(/\.zip$/i, '') : r.packStem));
          let dirName = base, n = 2;
          while (seenSets.has(dirName.toLowerCase())) { dirName = `${base} (${n})`; n++; }
          seenSets.add(dirName.toLowerCase());
          const setDir = path.join(groupDir, dirName);
          count += isZip ? extractAaZip(r.src, setDir) : writeSplitWaypoints(r.trustedBuf || fs.readFileSync(r.src), setDir);
          sets++;
        } catch { skipped++; }
      }
      if (!sets) return { error: 'Không có bộ hợp lệ nào để gộp.' };
      if (clipboard && typeof clipboard.writeText === 'function') clipboard.writeText(groupDir);
      return { ok: true, dir: groupDir, sets, count, skipped };
    } catch (err) { const code = /^(EPERM|EACCES|EROFS)$/i.test(err && err.code) ? 'perm' : /^(EBUSY|EAGAIN)$/i.test(err && err.code) ? 'busy' : ''; return { error: 'Lỗi: ' + err.message, code }; }
  });

  ipcMain.handle('uni:undo', () => {
    if (!lastUse) return { error: 'Không có gì để hoàn tác.' };
    try {
      if (lastUse.backup) safeCopy(lastUse.backup, lastUse.targetPath);
      else fs.rmSync(lastUse.targetPath, { force: true });
      lastUse = null; return { ok: true };
    } catch (err) { return { error: err.message }; }
  });

  ipcMain.handle('uni:open', (_e, tool) => {
    const st = loadSettings(), destDir = st[settingKey(tool)], lbl = toolLabel(tool);
    if (!destDir || !dirInfo(destDir).exists) return { error: `Chưa chọn thư mục ${lbl}.` };
    if (shell && typeof shell.openPath === 'function') shell.openPath(destDir);
    return { ok: true, dir: destDir };
  });

  return { dirInfo, pruneBackups };
}

module.exports = { registerUniHandlers };
