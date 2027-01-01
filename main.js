const { app, BrowserWindow, ipcMain, shell, dialog, screen, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { pathToFileURL, fileURLToPath } = require('url');
const {
  REGION_IDS, LANG_DIRS, REGION_DIRS, KIND_DIRS, SPECIAL_KINDS,
  UNOFFICIAL_ID, UNOFFICIAL_AA_ID, isUnoffId, LOCAL_KIND, NAME_RE, kindsForRegion,
} = require('./regions');
const { SPECIAL_ID, OTHER_ID, README_RE, classifyZipName, readZip, extractZip, extractRar } = require('./importer');
const { needsMigration, markMigrated, resolveZip } = require('./trust');
const { createUpdater } = require('./updater');
const { scanCollabVerified, readTrusted, readCollabTrusted, saveManifest } = require('./integrity');
const { verifyEntries } = require('./verify');
const { ingestGacha, restoreRegions } = require('./gacha');
const { isInside, writeInto, listDir, packDirName, relPackFile } = require('./main/fs-utils');
const { createSlicerController } = require('./main/slicer');
const { registerUniHandlers } = require('./main/uni');
const { createScanner, GACHA_KIND_RE, safeSeg } = require('./main/scanner');
const { createMigrations } = require('./main/migrations');

// Tắt GPU compositing (app 2D nhẹ): giảm ~200–400 MB RAM gpu-process & không chiếm VRAM khi mở song song Genshin
if (typeof app.disableHardwareAcceleration === 'function') app.disableHardwareAcceleration();

// Chỉ cho chạy MỘT bản Electro Cat: mở lần 2 thì bản đó tự thoát, bản đang chạy được đưa lên trước.
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
else app.on('second-instance', () => {
  if (!win || win.isDestroyed()) return;
  if (win.isMinimized()) win.restore(); else if (!win.isVisible()) win.show();
  win.focus();
});

// Bản cài đặt (NSIS): dữ liệu nằm trong userData để KHÔNG bị xóa khi app tự cập nhật / gỡ cài.
// ELECTROCAT_DATA_DIR: cho phép chạy thử với một thư mục dữ liệu tạm (nghiệm thu).
const DATA_DIR = process.env.ELECTROCAT_DATA_DIR
  || (app.isPackaged ? path.join(app.getPath('userData'), 'data') : path.join(__dirname, 'data'));
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch {}
const DATA_DIR_NEW = path.join(path.dirname(DATA_DIR), 'data-new');
try { fs.mkdirSync(DATA_DIR_NEW, { recursive: true }); } catch {}

// Cây collab GachaTool nằm NGOÀI data/, CÙNG CẤP với data/ để không đụng luồng sync + verify + sign chính thức.
const GACHA_DIR_NAME = 'Data-Collab';
const GACHA_ROOT = process.env.ELECTROCAT_COLLAB_DIR
  || path.join(path.dirname(DATA_DIR), GACHA_DIR_NAME);
try { fs.mkdirSync(GACHA_ROOT, { recursive: true }); } catch {}

const DIR_TARGET_MAP = new Map();
const normDirKey = (p) => { const r = path.resolve(p); return process.platform === 'win32' ? r.toLowerCase() : r; };
for (const root of [DATA_DIR, DATA_DIR_NEW]) {
  for (const lang of Object.keys(LANG_DIRS)) {
    for (const region of REGION_IDS) {
      for (const kind of kindsForRegion(region)) {
        const dir = path.join(root, LANG_DIRS[lang], REGION_DIRS[lang][region], KIND_DIRS[lang][kind]);
        DIR_TARGET_MAP.set(normDirKey(dir), { region, lang, kind });
      }
    }
  }
}

const isGachaPath = (kdir) => !!kdir && isInside(GACHA_ROOT, kdir);
// Các thư mục cho phép nhiều gói .zip chính thức cùng nằm song song (mỗi gói 1 thư mục con riêng)
const isLocalKindDir = (kdir) => {
  const t = DIR_TARGET_MAP.get(normDirKey(kdir));
  return !!t && (t.kind === LOCAL_KIND || (t.region === 'FrostMoon' && t.kind === 'oculi'));
};

// Thư mục chứa file theo (vùng, ngôn ngữ, loại); trả về null nếu tham số không hợp lệ
function kindDirOf(region, lang, kind, rootOverride) {
  if (!NAME_RE.test(String(region))) return null;
  const base = rootOverride || activeDataDir();
  if (region === SPECIAL_ID) return SPECIAL_KINDS.includes(kind) ? path.join(base, region, kind) : null;
  if (region === OTHER_ID) return NAME_RE.test(String(kind)) ? path.join(base, OTHER_ID, kind) : null;
  if (isUnoffId(region)) return NAME_RE.test(String(kind)) ? path.join(DATA_DIR, region, kind) : null;
  // Thế giới GachaTool: `lang` là tên "bản" (5.0 / Narukami / Toàn vùng), chỉ nhận khi thư mục đã tồn tại.
  if (!/^[a-z]{2}$/.test(String(lang)) && safeSeg(lang) && GACHA_KIND_RE.test(String(kind))) {
    const g = path.join(GACHA_ROOT, region, lang, kind);
    if (fs.existsSync(g)) return g;
  }
  if (!/^[a-z]{2}$/.test(String(lang)) || !kindsForRegion(region).includes(kind)) return null;
  const lDir = LANG_DIRS[lang] || lang;
  const rDir = (REGION_DIRS[lang] && REGION_DIRS[lang][region]) || region;
  const kDir = (KIND_DIRS[lang] && KIND_DIRS[lang][kind]) || kind;
  return path.join(base, lDir, rDir, kDir);
}

// Target mà manifest PHẢI khai báo cho thư mục kdir
function targetOfDir(kdir) {
  const mapped = DIR_TARGET_MAP.get(normDirKey(kdir));
  if (mapped) return mapped;
  if (isGachaPath(kdir)) { const g = path.relative(GACHA_ROOT, kdir).split(path.sep); return { region: g[0], lang: 'vi', edition: g[1] }; }
  const root = isInside(DATA_DIR_NEW, kdir) ? DATA_DIR_NEW : DATA_DIR;
  const p = path.relative(root, kdir).split(path.sep);
  if (p[0] === SPECIAL_ID) return { special: p[1] };
  if (p[0] === OTHER_ID) return { other: p[1] };
  return { region: p[0], lang: p[1], kind: p[2] };
}

// Target của một thư mục pack đặc sản: thư mục con không có trong map -> lấy của thư mục loại chứa nó
function targetOfPackDir(dir) {
  return DIR_TARGET_MAP.get(normDirKey(dir)) || DIR_TARGET_MAP.get(normDirKey(path.dirname(dir))) || targetOfDir(dir);
}

let win;
let localMig = null;

// ===================== Settings, state & thông tin cơ bản =====================
const SETTINGS_FILE = path.join(app.getPath('userData'), 'settings.json');
function loadSettings() { try { return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')); } catch { return {}; } }
function saveSettings(o) { fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true }); fs.writeFileSync(SETTINGS_FILE, JSON.stringify(o, null, 2)); }
const targetName = () => loadSettings().target || 'waypoints.json';
let dataChannel = loadSettings().dataChannel === 'new' ? 'new' : 'old';
const activeDataDir = () => (dataChannel === 'new' ? DATA_DIR_NEW : DATA_DIR);

const STATE_FILE = path.join(app.getPath('userData'), 'installed.json');
const STATE_FILE_NEW = path.join(app.getPath('userData'), 'installed-new.json');
function loadState() { try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return {}; } }
function saveMigrated() { try { fs.writeFileSync(STATE_FILE, JSON.stringify(markMigrated(loadState()), null, 2)); } catch {} }

const POINTS_FILE = path.join(app.getPath('userData'), 'points-cache.json');
const JSON_MAX = 20 * 1024 * 1024;
const ANY_MAX = 100 * 1024 * 1024;
const VIEW_EXT = new Set(['.json', '.txt', '.md', '.log']);

const { noteUi, makeSlicer, idleWait, UI_PAUSE_MAX } = createSlicerController({
  isWindowAlive: () => !!(win && !win.isDestroyed()),
});

const scanner = createScanner({
  dataDir: DATA_DIR,
  getDataDir: activeDataDir,
  gachaRoot: GACHA_ROOT,
  pointsFile: POINTS_FILE,
  kindDirOf,
  isGachaPath,
  isLocalKindDir,
  targetOfDir,
  makeSlicer,
  getWin: () => win,
  getLocalMig: () => localMig,
});

ipcMain.on('get-data-base', (e) => { e.returnValue = pathToFileURL(activeDataDir()).href + '/'; });
ipcMain.on('get-collab-info', (e) => { e.returnValue = { base: pathToFileURL(GACHA_ROOT).href + '/', name: GACHA_DIR_NAME }; });
ipcMain.on('get-app-version', (e) => { e.returnValue = app.getVersion(); });
ipcMain.on('channel:get', (e) => { e.returnValue = dataChannel; });
ipcMain.handle('channel:set', (_e, ch) => {
  const next = ch === 'new' ? 'new' : 'old';
  if (next !== dataChannel) {
    dataChannel = next;
    const st = loadSettings();
    st.dataChannel = next;
    saveSettings(st);
    scanner.resetLastScan();
    scanner.clearVerifyCache();
  }
  return { channel: dataChannel, dataBase: pathToFileURL(activeDataDir()).href + '/' };
});
ipcMain.on('ui:beat', noteUi);

// Ảnh nền tùy chọn: lưu thành file trong userData
const BG_FILE = path.join(app.getPath('userData'), 'bg-image.bin');
const bgMime = (b) => (b[0] === 0x89 && b[1] === 0x50) ? 'image/png' : (b[0] === 0x52 && b[1] === 0x49) ? 'image/webp' : 'image/jpeg';
ipcMain.on('bg:get', (e) => { try { const b = fs.readFileSync(BG_FILE); e.returnValue = b.length ? 'data:' + bgMime(b) + ';base64,' + b.toString('base64') : ''; } catch { e.returnValue = ''; } });
ipcMain.handle('bg:set', async (_e, url) => {
  try {
    const mt = /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(url || ''));
    if (!mt) return false;
    const buf = Buffer.from(mt[1], 'base64');
    if (!buf.length || buf.length > 20 * 1024 * 1024) return false;
    await fs.promises.writeFile(BG_FILE, buf);
    return true;
  } catch { return false; }
});
ipcMain.handle('bg:clear', async () => { try { await fs.promises.unlink(BG_FILE); } catch {} return true; });

registerUniHandlers({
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
  getChannel: () => dataChannel,
  getWin: () => win,
});

ipcMain.handle('data:scan', scanner.handleScan);

// ===================== Kéo thả / nhập dữ liệu & bóc bundle =====================
let migrationPending = false;
function closeMigration() { if (migrationPending) { migrationPending = false; saveMigrated(); } }

const BUNDLE_MAX_ITEMS = 200;
const BUNDLE_MAX_ONE = 100 * 1024 * 1024;
const BUNDLE_MAX_ALL = 300 * 1024 * 1024;
const zipSafeName = (s) => {
  const stem = path.basename(String(s)).replace(/\.(zip|rar)$/i, '');
  return (stem.replace(/[<>:"|?*\x00-\x1f/\\]/g, '_').trim() || 'pack') + '.zip';
};

// Nhận diện bundle web (zip không ký, không .json, chứa 1..200 zip con) để bóc đúng MỘT tầng
function bundleOf(entries) {
  const inners = [];
  for (const e of entries) {
    if (e.isDir || /(^|\/)(__MACOSX|\.)/.test(e.name)) continue;
    if (/\.json$/i.test(e.name)) return null;
    if (/\.zip$/i.test(e.name)) inners.push(e);
  }
  if (!inners.length || inners.length > BUNDLE_MAX_ITEMS) return null;
  return inners;
}

function expandBundle(inners) {
  let root;
  try { root = fs.mkdtempSync(path.join(app.getPath('temp'), 'electrocat-bundle-')); }
  catch { return null; }
  const paths = [];
  let sum = 0, overflow = false;
  for (let i = 0; i < inners.length; i++) {
    let buf;
    try { buf = inners[i].read(BUNDLE_MAX_ONE); } catch { continue; }
    sum += buf.length;
    if (sum > BUNDLE_MAX_ALL) { overflow = true; break; }
    const dir = path.join(root, String(i));
    const file = path.join(dir, zipSafeName(inners[i].name));
    try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, buf); paths.push(file); } catch {}
  }
  if (!paths.length) { try { fs.rmSync(root, { recursive: true, force: true }); } catch {} return overflow ? { error: 'toobig' } : null; }
  return { paths, root, overflow };
}

function importPaths(region, lang, kind, paths, opts = {}) {
  const res = { added: [], updated: [], failed: [], zips: [], zipFailed: [], bundled: [] };
  let migrationUsed = false;
  const list = Array.isArray(paths) ? paths : [];
  const manual = isUnoffId(region);
  const unoffDest = manual ? region : UNOFFICIAL_ID;
  const hasLoose = manual || list.some((p) => !/\.zip$/i.test(String(p)));
  const looseDir = kindDirOf(region, lang, kind);
  if (hasLoose && !looseDir) return { error: 'Tham số không hợp lệ.' };

  const queue = list.map(String);
  const innerZip = new Set(), tmpRoots = new Set();
  const curTarget = targetName();
  const canReuseOfficialOut = curTarget.toLowerCase() === 'waypoints.json';

  for (let qi = 0; qi < queue.length; qi++) {
    const p = queue[qi];
    const name = path.basename(p);
    try {
      if (!name || !fs.statSync(p).isFile()) { res.failed.push(name || p); continue; }
      const ext = path.extname(name).toLowerCase();

      if (ext === '.zip') {
        if (!opts.officialOnly && !innerZip.has(p)) {
          let inners = null;
          try { const es = readZip(p); inners = verifyEntries(es) ? null : bundleOf(es); } catch { inners = null; }
          if (inners) {
            const got = expandBundle(inners);
            if (got && got.error) { res.zipFailed.push({ zip: name, code: got.error }); continue; }
            if (got) {
              if (got.overflow) res.zipFailed.push({ zip: name, code: 'toobig' });
              tmpRoots.add(got.root);
              res.bundled.push({ zip: name, inner: got.paths.length });
              for (const q of got.paths) innerZip.add(q);
              queue.splice(qi + 1, 0, ...got.paths);
              continue;
            }
          }
        }

        let c = classifyZipName(name), asManual = false, dest = null;
        if (manual) { if (c.error) { c = { region, lang: null, kind }; asManual = true; } else c.redirected = true; }
        if (c.error) { res.zipFailed.push({ zip: name, code: c.error }); continue; }

        if (!asManual) {
          const isMigration = opts.officialOnly === true && needsMigration(loadState());
          if (isMigration) migrationUsed = true;
          dest = resolveZip(p, readZip, extractZip, isMigration);
          if (dest.error) { res.zipFailed.push({ zip: name, code: 'read_error' }); continue; }
          if (!dest.official && opts.officialOnly) { res.zipFailed.push({ zip: name, code: 'unsigned' }); continue; }
          if (!dest.official) {
            c = { region: unoffDest, lang: null, kind: manual ? kind : 'Other' };
            asManual = true;
          } else if (!dest.migrated) {
            if (dest.special) { c = { other: dest.special }; }
            else if (dest.other) { c = { other: dest.other }; }
            else { c = { region: dest.region, lang: dest.lang, kind: dest.kind }; }
          }
        }

        const destDir = asManual ? (kindDirOf(unoffDest, '', c.kind || 'Other') || looseDir)
          : c.special ? kindDirOf(OTHER_ID, '', c.special, opts.rootDir)
          : c.other   ? kindDirOf(OTHER_ID, '', c.other, opts.rootDir)
          : kindDirOf(c.region, c.lang, c.kind, opts.rootDir);

        // Antiaddict Unofficial: giữ nguyên .zip split để không làm phẳng 100 điểm lẻ thành 100 dòng
        if (asManual && unoffDest === UNOFFICIAL_AA_ID && destDir) {
          const st = writeInto(destDir, name, fs.readFileSync(p));
          res.zips.push({ zip: name, region: unoffDest, lang: null, kind: c.kind || 'Other', added: st === 'added' ? 1 : 0, updated: st === 'updated' ? 1 : 0, redirected: !!c.redirected });
          continue;
        }

        // Tái sử dụng payload đã giải nén trong resolveZip (tránh giải nén & JSON.parse lại lần 2 cho zip chính thức)
        let ex;
        if (!asManual && dest && dest.out && canReuseOfficialOut) {
          ex = dest.out;
        } else {
          try { ex = extractZip(p, [curTarget], { all: asManual }); }
          catch (err) { res.zipFailed.push({ zip: name, code: err.code || 'bad' }); continue; }
        }
        if (!ex.jsons.length) { res.zipFailed.push({ zip: name, code: 'empty' }); continue; }

        let wdir = destDir;
        if (!asManual && isLocalKindDir(destDir)) {
          const sub = packDirName(ex.title || path.basename(name, path.extname(name)));
          if (sub) wdir = path.join(destDir, sub);
        }

        const r = { zip: name, region: (c.special || c.other) ? OTHER_ID : c.region, lang: c.lang || null, kind: c.special || c.other || c.kind, added: 0, updated: 0, redirected: !!c.redirected };
        if (!asManual) {
          const keep = new Set(ex.jsons.map((f) => f.name.toLowerCase()));
          for (const e of listDir(wdir)) {
            if (e.isFile() && e.name.toLowerCase().endsWith('.json') && !keep.has(e.name.toLowerCase())) {
              try { fs.rmSync(path.join(wdir, e.name), { force: true }); } catch {}
            }
          }
        }
        for (const f of ex.jsons) r[writeInto(wdir, f.name, f.data)]++;
        if (ex.readme) {
          for (const e of listDir(wdir)) if (e.isFile() && README_RE.test(e.name)) { try { fs.rmSync(path.join(wdir, e.name), { force: true }); } catch {} }
          writeInto(wdir, ex.readme.name, ex.readme.data);
        }
        if (!asManual) scanner.setPackTitle(wdir, ex);
        if (!asManual && dest && dest.manifestBuf && dest.sigBuf) {
          saveManifest(wdir, dest.manifestBuf, dest.sigBuf);
        }
        res.zips.push(r);
        continue;
      }

      const isJson = ext === '.json';
      // Khóa cứng: Mục chính thức KHÔNG nhận file rời trực tiếp -> tự định tuyến sang Unofficial
      let targetDir = looseDir;
      let looseRedirected = false;
      if (!manual) {
        const unoffKind = (region && NAME_RE.test(region) && region !== SPECIAL_ID && region !== OTHER_ID) ? region : 'Other';
        targetDir = kindDirOf(unoffDest, '', unoffKind);
        looseRedirected = true;
      }
      if (!targetDir) { res.failed.push(name); continue; }
      if (fs.statSync(p).size > (manual ? ANY_MAX : JSON_MAX)) { res.failed.push(name); continue; }
      if (isJson) {
        try { JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); } catch { res.failed.push(name); continue; }
      }
      const st = writeInto(targetDir, name, fs.readFileSync(p));
      res[st].push(looseRedirected ? (name + ' -> ' + unoffDest + '/' + ((region && NAME_RE.test(region) && region !== SPECIAL_ID && region !== OTHER_ID) ? region : 'Other')) : name);
    } catch { res.failed.push(name); }
  }
  for (const r of tmpRoots) { try { fs.rmSync(r, { recursive: true, force: true }); } catch {} }
  if (migrationUsed) migrationPending = true;
  return res;
}

async function importRarFile(res, region, lang, kind, p) {
  const name = path.basename(String(p));
  try {
    if (!fs.statSync(p).isFile()) { res.failed.push(name); return; }
    const manual = isUnoffId(region);
    const unoffDest = manual ? region : UNOFFICIAL_ID;
    const c = classifyZipName(name);
    // File .rar KHÔNG THỂ có chữ ký Ed25519 hợp lệ -> luôn đưa vào mục Unofficial
    const unoffKind = (c.region && NAME_RE.test(c.region) && c.region !== SPECIAL_ID && c.region !== OTHER_ID)
      ? c.region : (manual ? kind : 'Other');
    const destDir = kindDirOf(unoffDest, '', unoffKind);
    if (!destDir) { res.zipFailed.push({ zip: name, code: 'bad' }); return; }

    let ex;
    try { ex = await extractRar(p, [targetName()], { all: true }); }
    catch (err) { console.error('[rar]', name, err); res.zipFailed.push({ zip: name, code: err.code || 'bad' }); return; }
    if (!ex.jsons.length) { res.zipFailed.push({ zip: name, code: 'empty' }); return; }

    const r = { zip: name, region: unoffDest, lang: null, kind: unoffKind, added: 0, updated: 0, redirected: !manual };
    for (const f of ex.jsons) r[writeInto(destDir, f.name, f.data)]++;
    if (ex.readme) {
      for (const e of listDir(destDir)) if (e.isFile() && README_RE.test(e.name)) { try { fs.rmSync(path.join(destDir, e.name), { force: true }); } catch {} }
      writeInto(destDir, ex.readme.name, ex.readme.data);
    }
    res.zips.push(r);
  } catch { res.failed.push(name); }
}

async function importWithRar(region, lang, kind, paths) {
  const list = Array.isArray(paths) ? paths : [];
  const isRar = (p) => /\.rar$/i.test(String(p));
  const rars = list.filter(isRar);
  const res = rars.length === list.length && rars.length
    ? { added: [], updated: [], failed: [], zips: [], zipFailed: [] }
    : importPaths(region, lang, kind, list.filter((p) => !isRar(p)));
  if (res.error) return res;
  for (const p of rars) await importRarFile(res, region, lang, kind, p);
  return res;
}

ipcMain.handle('data:import', async (_e, region, lang, kind, paths) => {
  try { if (localMig) await localMig; return await importWithRar(region, lang, kind, paths); }
  finally { closeMigration(); }
});

ipcMain.handle('gacha:ingest', async (_e, _region, paths) => {
  try {
    if (localMig) await localMig;
    const list = Array.isArray(paths) ? paths.map(String) : [];
    const signedCollab = [], unsigned = [];
    for (const p of list) {
      let isSignedCollab = false;
      try {
        if (/\.zip$/i.test(p) && fs.statSync(p).isFile()) {
          const v = verifyEntries(readZip(p));
          if (v && v.manifest.target && REGION_IDS.includes(v.manifest.target.collab)) isSignedCollab = true;
        }
      } catch {}
      (isSignedCollab ? signedCollab : unsigned).push(p);
    }
    const res = signedCollab.length
      ? await restoreRegions({ gachaRoot: GACHA_ROOT, regionIds: REGION_IDS, paths: signedCollab })
      : { added: [], updated: [], removed: [], failed: [], zips: [], skipped: 0, identical: 0, rejected: 0 };
    if (unsigned.length) {
      const imp = await importWithRar(UNOFFICIAL_ID, '', 'Other', unsigned);
      res.unofficial = imp;
    }
    return res;
  }
  finally { scanner.resetLastScan(); }
});

// ===================== Đổi tên hiển thị, xóa, di chuyển & đọc file =====================
const aliasKey = (full) => isInside(GACHA_ROOT, full)
  ? GACHA_DIR_NAME + '/' + path.relative(GACHA_ROOT, full).split(path.sep).join('/')
  : isInside(DATA_DIR_NEW, full)
    ? path.relative(DATA_DIR_NEW, full).split(path.sep).join('/')
    : path.relative(DATA_DIR, full).split(path.sep).join('/');

function dropAlias(full, canonKey) {
  try {
    const st = loadSettings(), k = aliasKey(full);
    if (!st.names) return;
    let changed = false;
    if (Object.prototype.hasOwnProperty.call(st.names, k)) { delete st.names[k]; changed = true; }
    if (canonKey && Object.prototype.hasOwnProperty.call(st.names, canonKey)) { delete st.names[canonKey]; changed = true; }
    if (changed) saveSettings(st);
  } catch {}
}

function moveAlias(oldFull, newFull) {
  try {
    const st = loadSettings(), ok = aliasKey(oldFull), nk = aliasKey(newFull);
    if (st.names && Object.prototype.hasOwnProperty.call(st.names, ok)) { st.names[nk] = st.names[ok]; delete st.names[ok]; saveSettings(st); }
  } catch {}
}

const migrations = createMigrations({
  dataDir: DATA_DIR,
  gachaDirName: GACHA_DIR_NAME,
  stateFile: STATE_FILE,
  loadState,
  loadSettings,
  saveSettings,
  kindDirOf,
  targetOfDir,
  aliasKey,
  titlesOfDir: scanner.titlesOfDir,
  deleteTitlesCache: scanner.deleteTitlesCache,
  titlesFile: scanner.TITLES_FILE,
  makeSlicer,
});
migrations.migrateCollabAliasKeys();

ipcMain.handle('names:get', () => { const n = loadSettings().names; return n && typeof n === 'object' ? n : {}; });
ipcMain.handle('names:set', (_e, key, name) => {
  key = String(key); name = String(name == null ? '' : name).trim().slice(0, 120);
  if (!key.includes('/') || key.length > 400 || key.includes('..')) return { error: 'Tham số không hợp lệ.' };
  const st = loadSettings();
  const names = st.names && typeof st.names === 'object' ? st.names : {};
  if (name) names[key] = name; else delete names[key];
  st.names = names; saveSettings(st);
  return { ok: true, names };
});

function removeEmptyPack(p) {
  try {
    const es = listDir(p);
    if (es.some((e) => e.isFile() && /\.json$/i.test(e.name) && !/\.\d+\.tmp$/.test(e.name))) return;
    for (const e of es) if (e.isFile()) { try { fs.rmSync(path.join(p, e.name), { force: true }); } catch {} }
    try { fs.rmdirSync(p); } catch {}
  } catch {}
}

ipcMain.handle('data:delete', async (_e, region, lang, kind, files) => {
  if (localMig) await localMig;
  const dir = kindDirOf(region, lang, kind);
  if (!dir || !Array.isArray(files) || files.length > 1000) return { error: 'Tham số không hợp lệ.' };
  const res = { deleted: [], failed: [] };
  for (const f of files) {
    const parts = relPackFile(f);
    const name = String(f);
    const full = parts ? path.join(dir, ...parts) : '';
    if (!parts || !isInside(dir, full) || !fs.existsSync(full)) { res.failed.push(name); continue; }
    try {
      await shell.trashItem(full);
      res.deleted.push(name);
      if (parts.length === 2) removeEmptyPack(path.dirname(full));
      const canon = (region === SPECIAL_ID || region === OTHER_ID || isUnoffId(region))
        ? `${region}/${kind}/${name}` : `${region}/${lang}/${kind}/${name}`;
      dropAlias(full, canon);
    } catch { res.failed.push(name); }
  }
  if (res.deleted.length) {
    // Dọn thư mục loại / bản rỗng bên Data-Collab khi đã xóa hết file (bỏ _order.meta/_titles.meta mồ côi)
    if (isGachaPath(dir)) {
      try {
        const left = listDir(dir);
        if (left.every((e) => e.isFile() && (/^_(?:order|titles)\.meta$/.test(e.name) || /\.\d+\.tmp$/.test(e.name)))) {
          for (const e of left) { try { fs.rmSync(path.join(dir, e.name), { force: true }); } catch {} }
          try { fs.rmdirSync(dir); } catch {}
          try { fs.rmdirSync(path.dirname(dir)); } catch {}
        }
      } catch {}
    }
    scanner.resetLastScan();
  }
  return res;
});

ipcMain.handle('data:move', (_e, fromKind, toKind, files, region) => {
  const uid = isUnoffId(region) ? region : UNOFFICIAL_ID;
  const from = kindDirOf(uid, '', fromKind), to = kindDirOf(uid, '', toKind);
  const sameDir = from && to && (process.platform === 'win32' ? from.toLowerCase() === to.toLowerCase() : from === to);
  if (!from || !to || sameDir || !Array.isArray(files) || files.length > 1000) return { error: 'Tham số không hợp lệ.' };
  const res = { moved: [], exists: [], failed: [] };
  for (const f of files) {
    const name = String(f), src = path.join(from, name), dest = path.join(to, name);
    try {
      if (!name || path.basename(name) !== name || !isInside(from, src) || !fs.statSync(src).isFile()) { res.failed.push(name); continue; }
      if (fs.existsSync(dest)) { res.exists.push(name); continue; }
      fs.mkdirSync(to, { recursive: true });
      try { fs.renameSync(src, dest); }
      catch (err) { if (err.code !== 'EXDEV') throw err; fs.copyFileSync(src, dest); fs.rmSync(src, { force: true }); }
      moveAlias(src, dest);
      res.moved.push(name);
    } catch { res.failed.push(name); }
  }
  return res;
});

const READ_EXT = new Set(['.txt', '.md', '.log']);
ipcMain.handle('data:read', (_e, region, lang, kind, file) => {
  const dir = kindDirOf(region, lang, kind);
  const parts = relPackFile(file);
  if (!dir || !parts) return { error: 'Tham số không hợp lệ.' };
  const name = parts[parts.length - 1];
  const full = path.join(dir, ...parts);
  if (!isInside(dir, full) || !(READ_EXT.has(path.extname(name).toLowerCase()) || README_RE.test(name))) return { error: 'Không đọc được loại file này.' };
  try {
    const st = fs.statSync(full);
    if (!st.isFile()) return { error: 'Không tìm thấy file.' };
    if (st.size > 256 * 1024) return { error: 'File quá lớn để xem trong app (tối đa 256 KB).' };
    const buf = fs.readFileSync(full);
    const text = (buf[0] === 0xff && buf[1] === 0xfe ? buf.toString('utf16le') : buf.toString('utf8')).replace(/^\uFEFF/, '');
    return { name: String(file), text };
  } catch { return { error: 'Không đọc được file.' }; }
});

ipcMain.handle('data:open', (_e, collab) => { shell.openPath(collab ? GACHA_ROOT : activeDataDir()); return { ok: true }; });

// ===================== Cửa sổ chính =====================
function createWindow() {
  const wa = screen.getPrimaryDisplay().workArea;
  const W = Math.min(1280, Math.max(Math.min(1120, wa.width), Math.round(wa.width * 0.84)));
  const H = Math.min(820, Math.max(Math.min(700, wa.height), Math.round(wa.height * 0.86)));
  const MIN_W = Math.min(1080, wa.width), MIN_H = Math.min(680, wa.height);
  win = new BrowserWindow({
    width: W, height: H,
    x: wa.x + Math.round((wa.width - W) / 2),
    y: wa.y + Math.round((wa.height - H) / 2),
    useContentSize: true,
    minWidth: Math.max(320, MIN_W - 2), minHeight: Math.max(240, MIN_H - 2),
    resizable: true, maximizable: true, fullscreenable: true,
    backgroundColor: '#18121f', show: false, autoHideMenuBar: true, title: 'Electro Cat - By pxtk.08',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });

  // Chặn thu nhỏ dưới ngưỡng tối thiểu và rung nhẹ cửa sổ để nhắc người dùng
  let shakeTimer = null, lastShake = 0;
  const shakeWindow = () => {
    const now = Date.now();
    if (now - lastShake < 700 || !win || win.isDestroyed() || win.isMaximized() || win.isFullScreen()) return;
    lastShake = now;
    if (shakeTimer) { clearInterval(shakeTimer); shakeTimer = null; }
    const [x0, y0] = win.getPosition();
    const offsets = [-8, 8, -6, 6, -3, 3, 0];
    let i = 0;
    shakeTimer = setInterval(() => {
      if (!win || win.isDestroyed() || win.isMaximized() || win.isFullScreen() || i >= offsets.length) {
        clearInterval(shakeTimer); shakeTimer = null; return;
      }
      win.setPosition(x0 + offsets[i++], y0);
    }, 24);
  };
  win.on('will-resize', (e, newBounds) => {
    if (win.isMaximized() || win.isFullScreen()) return;
    const b = win.getBounds(), cb = win.getContentBounds();
    const minOuterW = MIN_W + (b.width - cb.width);
    const minOuterH = MIN_H + (b.height - cb.height);
    if (newBounds.width < minOuterW || newBounds.height < minOuterH) {
      e.preventDefault();
      shakeWindow();
    }
  });
  win.on('closed', () => { if (shakeTimer) { clearInterval(shakeTimer); shakeTimer = null; } });
  for (const ev of ['move', 'resize', 'restore', 'minimize', 'maximize', 'focus', 'show']) win.on(ev, noteUi);
  win.webContents.on('before-input-event', noteUi);

  // Không cho renderer tự điều hướng sang trang ngoài (ví dụ khi kéo thả link/file lạ)
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) { shell.openExternal(url); return { action: 'deny' }; }
    if (url.startsWith('file:')) {
      try {
        const p = fileURLToPath(url);
        if ((isInside(DATA_DIR, p) || isInside(DATA_DIR_NEW, p) || isInside(GACHA_ROOT, p)) && fs.existsSync(p)) {
          if (VIEW_EXT.has(path.extname(p).toLowerCase())) shell.openPath(p);
          else shell.showItemInFolder(p); // file lạ/.exe…: chỉ hiện trong thư mục, không mở
        }
      } catch {}
    }
    return { action: 'deny' };
  });

  // Chặn mọi kiểu zoom
  win.webContents.setVisualZoomLevelLimits(1, 1);
  win.webContents.on('zoom-changed', () => win.webContents.setZoomLevel(0));
  win.webContents.on('dom-ready', () => { win.webContents.setZoomFactor(1); });
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && (input.control || input.meta) && ['+', '-', '=', '_', '0'].includes(input.key)) e.preventDefault();
  });
  if (app.isPackaged) win.removeMenu();
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // Chống lóe nền trắng của Windows lúc hiện cửa sổ và khi mở lại từ thu nhỏ
  const showWin = async () => {
    if (!win || win.isDestroyed() || win.isVisible()) return;
    win.setOpacity(0);
    win.show();
    const SHOW_SETTLE = 500;
    const t0 = Date.now();
    try {
      await Promise.race([
        win.webContents.executeJavaScript('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))'),
        new Promise((r) => setTimeout(r, 1500))
      ]);
    } catch {}
    await new Promise((r) => setTimeout(r, Math.max(0, SHOW_SETTLE - (Date.now() - t0))));
    if (!win || win.isDestroyed()) return;
    try { await win.webContents.executeJavaScript("document.documentElement.dataset.intro!=='off'&&document.getElementById('splash')&&document.getElementById('splash').getAnimations({subtree:true}).forEach(a=>{try{a.currentTime=0}catch(e){}})"); } catch {}
    let o = 0;
    const t = setInterval(() => {
      if (!win || win.isDestroyed()) return clearInterval(t);
      o = Math.min(1, o + 0.08);
      win.setOpacity(o);
      if (o >= 1) clearInterval(t);
    }, 16);
  };
  win.once('ready-to-show', showWin);

  let fadeTok = 0;
  const revealAfterPaint = async () => {
    if (!win || win.isDestroyed() || win.getOpacity() >= 1) return;
    const tok = ++fadeTok;
    try {
      await Promise.race([
        win.webContents.executeJavaScript('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))'),
        new Promise((r) => setTimeout(r, 700))
      ]);
    } catch {}
    await new Promise((r) => setTimeout(r, 60));
    if (tok !== fadeTok || !win || win.isDestroyed()) return;
    let o = 0;
    const t = setInterval(() => {
      if (tok !== fadeTok || !win || win.isDestroyed()) return clearInterval(t);
      o = Math.min(1, o + 0.12);
      win.setOpacity(o);
      if (o >= 1) clearInterval(t);
    }, 16);
  };
  win.on('minimize', () => {
    if (!win || win.isDestroyed()) return;
    const tok = ++fadeTok;
    setTimeout(() => { if (tok === fadeTok && win && !win.isDestroyed() && win.isMinimized()) { try { win.setOpacity(0); } catch {} } }, 350);
    try { win.webContents.executeJavaScript("document.documentElement.dataset.wmin='on'"); } catch {}
  });
  win.on('restore', async () => {
    try { win.webContents.executeJavaScript("document.documentElement.dataset.wmin=''"); } catch {}
    await revealAfterPaint();
  });
  setTimeout(showWin, 3000);
}

// ===================== Tự tải / cập nhật dữ liệu (Cloudflare Gateway hoặc GitHub fallback) =====================
function loadGatewayConfig() {
  let cfg = {};
  try { cfg = require('./gateway-secret.json') || {}; } catch {}
  const allowEnv = !app.isPackaged;
  const url = String((allowEnv && process.env.ELECTROCAT_GATEWAY_URL) || cfg.url || '').trim().replace(/\/+$/, '');
  const secret = String((allowEnv && process.env.ELECTROCAT_APP_SECRET) || cfg.secret || '').trim();
  try {
    if (url && secret && /^https:\/\//i.test(url)) return { url, origin: new URL(url).origin, secret };
  } catch {}
  return null;
}
const GATEWAY = loadGatewayConfig();
let gwClockOffsetSec = 0;
function syncGatewayClock(dateHdr) {
  const ms = dateHdr ? Date.parse(dateHdr) : NaN;
  if (!Number.isFinite(ms)) return false;
  const next = Math.round((ms - Date.now()) / 1000);
  if (Math.abs(next - gwClockOffsetSec) < 30) return false;
  gwClockOffsetSec = next;
  return true;
}
function gatewayHeaders(targetUrl) {
  if (!GATEWAY) return null;
  let u; try { u = new URL(targetUrl); } catch { return null; }
  if (u.origin !== GATEWAY.origin || !u.pathname.startsWith('/app/')) return null;
  let canonical;
  try { canonical = u.pathname.slice(5).split('/').map(decodeURIComponent).join('/'); } catch { return null; }
  const ts = String(Math.floor(Date.now() / 1000) + gwClockOffsetSec);
  const sig = crypto.createHmac('sha256', GATEWAY.secret).update(`${ts}:${canonical}`).digest('hex');
  return { 'X-EC-Ts': ts, 'X-EC-Sig': sig, 'X-EC-Ver': app.getVersion() };
}
const MANIFEST_URL = GATEWAY
  ? GATEWAY.url + '/app/manifest.json'
  : 'https://raw.githubusercontent.com/pxtk08/Electro-Cat-App-Data/main/manifest.json';
const MANIFEST_NEW_URL = GATEWAY
  ? GATEWAY.url + '/app/manifest-new.json'
  : 'https://raw.githubusercontent.com/pxtk08/Electro-Cat-App-Data/main/manifest-new.json';
const SYNC_LANGS = new Set(['vi', 'en', 'ru', 'pt', 'zh', 'ja']);
const readSyncConfig = () => {
  const st = loadSettings();
  return { autoMissing: st.autoSyncMissing !== false, lang: SYNC_LANGS.has(st.lang) ? st.lang : null };
};

const makeOfficialUpdater = (ch, manifestUrl, stateFile, rootDir, tmpName) => createUpdater({
  manifestUrl,
  getHeaders: gatewayHeaders,
  onClockSkew: syncGatewayClock,
  stateFile,
  tmpDir: path.join(app.getPath('temp'), tmpName),
  importPaths: (paths) => importPaths(null, null, null, paths, { officialOnly: true, rootDir }),
  hasData: async (c) => {
    const dir = (c.special || c.other) ? kindDirOf(OTHER_ID, '', c.special || c.other, rootDir) : kindDirOf(c.region, c.lang, c.kind, rootDir);
    return !!dir && (await scanner.scanOfficialCached(dir, scanner.getHasDataSlice())).length > 0;
  },
  getAutoOpts: () => {
    const cfg = readSyncConfig();
    return (cfg.autoMissing && cfg.lang) ? { mode: 'missing', lang: cfg.lang } : { mode: 'update' };
  },
  beforeCheck: scanner.clearVerifyCache,
  onEvent: (ev) => { if (ev && ev.phase === 'done' && ch === 'old') closeMigration(); if (win && !win.isDestroyed()) win.webContents.send('sync:event', Object.assign({}, ev, { channel: ch })); }
});

const updater = makeOfficialUpdater('old', MANIFEST_URL, STATE_FILE, DATA_DIR, 'electrocat-dl');
const newUpdater = makeOfficialUpdater('new', MANIFEST_NEW_URL, STATE_FILE_NEW, DATA_DIR_NEW, 'electrocat-dl-new');
const activeUpdater = () => (dataChannel === 'new' ? newUpdater : updater);

const COLLAB_MANIFEST_URL = (!app.isPackaged && process.env.ELECTROCAT_COLLAB_MANIFEST)
  || (GATEWAY ? GATEWAY.url + '/app/Collab/manifest.json' : 'https://raw.githubusercontent.com/pxtk08/Electro-Cat-App-Data/main/Collab/manifest.json');

function collabRegionHasData(region) {
  if (!REGION_IDS.includes(String(region))) return false;
  return scanCollabVerified(path.join(GACHA_ROOT, String(region)), String(region)).size > 0;
}

const collabUpdater = createUpdater({
  manifestUrl: COLLAB_MANIFEST_URL,
  getHeaders: gatewayHeaders,
  onClockSkew: syncGatewayClock,
  stateFile: path.join(app.getPath('userData'), 'installed-collab.json'),
  tmpDir: path.join(app.getPath('temp'), 'electrocat-collab-dl'),
  importPaths: (paths) => restoreRegions({ gachaRoot: GACHA_ROOT, regionIds: REGION_IDS, paths }),
  classify: (n) => ({ region: String(n).replace(/\.zip$/i, '') }),
  hasData: async (c) => collabRegionHasData(c && c.region),
  onEvent: (ev) => { if (win && !win.isDestroyed()) win.webContents.send('sync:event', Object.assign({}, ev, { collab: true })); }
});

ipcMain.handle('sync:check', (_e, mode, collab) => {
  if (collab) return collabUpdater.check({ mode });
  const up = activeUpdater();
  if (mode === 'missing') {
    const cfg = readSyncConfig();
    return up.check({ mode: cfg.lang ? 'missing' : 'update', lang: cfg.lang });
  }
  return up.check({ mode });
});
ipcMain.handle('sync:list', (_e, collab) => (collab ? collabUpdater : activeUpdater()).list());
ipcMain.handle('sync:config:get', () => readSyncConfig());
ipcMain.handle('sync:config:set', (_e, patch) => {
  if (!patch || typeof patch !== 'object') return readSyncConfig();
  const st = loadSettings();
  let changed = false;
  if (typeof patch.autoMissing === 'boolean' && st.autoSyncMissing !== patch.autoMissing) {
    st.autoSyncMissing = patch.autoMissing; changed = true;
  }
  if (typeof patch.lang === 'string' && SYNC_LANGS.has(patch.lang) && st.lang !== patch.lang) {
    st.lang = patch.lang; changed = true;
  }
  if (changed) saveSettings(st);
  return readSyncConfig();
});

// ===================== Tự cập nhật chính app (electron-updater) =====================
let appUpdState = null, appUpdUiReady = false, appAutoUpdater = null;
const sendAppUpd = (ev) => { appUpdState = ev; if (win && !win.isDestroyed()) win.webContents.send('appupdate:event', ev); };
ipcMain.handle('appupdate:state', () => { appUpdUiReady = true; return appUpdState; });
ipcMain.handle('appupdate:install', () => { if (appAutoUpdater) appAutoUpdater.quitAndInstall(); });

const FALLBACK_DLG = {
  vi: { now: 'Khởi động lại ngay', later: 'Để sau', title: 'Có bản cập nhật', msg: 'ElectroCat {v} đã tải xong.', detail: 'Khởi động lại để dùng bản mới. Chọn "Để sau" thì app sẽ tự cập nhật khi bạn tắt app.' },
  en: { now: 'Restart now', later: 'Later', title: 'Update available', msg: 'ElectroCat {v} has been downloaded.', detail: 'Restart to use the new version. Choose "Later" and the app will update when you close it.' },
  ru: { now: 'Перезапустить', later: 'Позже', title: 'Доступно обновление', msg: 'ElectroCat {v} загружен.', detail: 'Перезапустите, чтобы использовать новую версию. Если выбрать «Позже», приложение обновится при закрытии.' },
  pt: { now: 'Reiniciar agora', later: 'Depois', title: 'Atualização disponível', msg: 'ElectroCat {v} foi baixado.', detail: 'Reinicie para usar a nova versão. Se escolher "Depois", o app atualiza ao ser fechado.' },
  zh: { now: '立即重启', later: '稍后', title: '发现新版本', msg: 'ElectroCat {v} 已下载完成。', detail: '重启即可使用新版本。选择“稍后”将在关闭应用时自动更新。' },
  ja: { now: '今すぐ再起動', later: '後で', title: 'アップデート利用可能', msg: 'ElectroCat {v} のダウンロードが完了しました。', detail: '再起動して新バージョンを適用します。「後で」を選ぶと終了時に自動更新されます。' },
};

function setupAppUpdater() {
  if (!app.isPackaged) return;
  let autoUpdater;
  try { ({ autoUpdater } = require('electron-updater')); }
  catch (e) { console.error('[app-update] thiếu electron-updater (chạy npm install):', e.message); return; }
  appAutoUpdater = autoUpdater;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('error', (e) => console.error('[app-update]', e && e.message));
  autoUpdater.on('update-available', (info) => sendAppUpd({ phase: 'available', version: info.version }));
  let lastPct = -1;
  autoUpdater.on('download-progress', (p) => {
    const pct = Math.round(p.percent || 0);
    if (pct !== lastPct) { lastPct = pct; sendAppUpd({ phase: 'progress', version: appUpdState && appUpdState.version, percent: pct }); }
  });
  autoUpdater.on('update-downloaded', async (info) => {
    if (appUpdUiReady && win && !win.isDestroyed()) { sendAppUpd({ phase: 'ready', version: info.version }); return; }
    if (!win || win.isDestroyed()) return;
    const T = FALLBACK_DLG[(app.getLocale() || 'en').slice(0, 2).toLowerCase()] || FALLBACK_DLG.en;
    const r = await dialog.showMessageBox(win, {
      type: 'info', buttons: [T.now, T.later], defaultId: 0, cancelId: 1,
      title: T.title, message: T.msg.replace('{v}', info.version), detail: T.detail
    });
    if (r.response === 0) autoUpdater.quitAndInstall();
  });
  const check = () => { if (appUpdState && appUpdState.phase === 'ready') return; autoUpdater.checkForUpdates().catch(() => {}); };
  check();
  setInterval(check, 6 * 60 * 60 * 1000).unref();
}

// ===================== Khởi động & vòng đời app =====================
app.whenReady().then(() => {
  if (!gotLock) return;
  migrations.removeRemovedLangDirs();
  migrations.removeLegacySpecialDirs();
  migrations.migrateDataDirs();
  migrations.removeLegacyCuDirs();
  createWindow();
  localMig = migrations.migrateLocalPacks().catch(() => {});
  win.webContents.once('did-finish-load', () => { runBackgroundTasks(); });
});

let bgStarted = false;
async function runBackgroundTasks() {
  if (bgStarted) return;
  bgStarted = true;
  const orWait = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
  try { await localMig; } catch {}
  await orWait(scanner.firstScanDone, 8000);
  await idleWait();
  try { await activeUpdater().start(); } catch {}
  await idleWait();
  setupAppUpdater();
}

app.on('window-all-closed', () => app.quit());
app.on('before-quit', () => { try { scanner.flushPoints(); } catch {} });

// Chỉ dùng cho nghiệm thu (test-local-subdir.js)
module.exports = { __test: {
  DATA_DIR: () => DATA_DIR, GACHA_ROOT: () => GACHA_ROOT, isGachaPath,
  kindDirOf, targetOfDir, targetOfPackDir, relPackFile, packDirName, isLocalKindDir,
  scanOfficial: scanner.scanOfficial, scanKind: scanner.scanKind, dirFingerprint: scanner.dirFingerprint,
  importPaths, migrateLocalPacks: migrations.migrateLocalPacks, titlesOfDir: scanner.titlesOfDir,
  removeEmptyPack, pointsCached: scanner.pointsCached, flushPoints: scanner.flushPoints,
  makeSlicer, idleWait, noteUi, POINTS_FILE: () => POINTS_FILE, localMigP: () => localMig,
  updaterP: () => updater, UI_PAUSE_MAX: () => UI_PAUSE_MAX,
} };
