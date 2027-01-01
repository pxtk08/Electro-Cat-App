// main/scanner.js - quét thư mục dữ liệu, cache số điểm, cache xác minh và metadata hiển thị
const fs = require('fs');
const path = require('path');
const { REGION_IDS, LANG_DIRS, kindsForRegion, UNOFFICIAL_ID, UNOFFICIAL_AA_ID, NAME_RE } = require('../regions');
const { OTHER_ID, OTHER_KINDS, README_RE } = require('../importer');
const { scanVerified, scanCollabVerified } = require('../integrity');
const { safeWrite, listDir, packDirName } = require('./fs-utils');

// Tên hiển thị gợi ý (lấy từ tên thư mục trong zip khi zip chỉ có 1 waypoint tên chung): lưu cạnh dữ liệu trong _titles.meta = { "file.json": "tên" }.
// Chỉ để HIỂN THỊ (không đổi tên file, không nằm trong chữ ký); người dùng vẫn đổi tên tay được như cũ.
const TITLES_FILE = '_titles.meta';
const ORDER_FILE = '_order.meta';
// file phụ trợ của GachaTool (thứ tự gốc + tên hiển thị): chỉ để sắp xếp/hiển thị, không phải waypoint
const GACHA_META_RE = /^_(?:order|titles)\.meta$/;
// tên thư mục "loại" của GachaTool: chữ thường, không trùng mã ngôn ngữ 2 chữ cái (nên phân biệt được với lang)
const GACHA_KIND_RE = /^[a-z][a-z0-9_-]*$/;
// một đoạn đường dẫn đơn lẻ an toàn: không rỗng, không '.'/'..', không chứa dấu phân cách
const safeSeg = (s) => !!s && s !== '.' && s !== '..' && !/[\\/]/.test(String(s));

// CHỈ đọc file gọn hơn MAX_POINTS_BYTES rồi mới parse: mục "File Không Chính Thức" liệt kê MỌI .json
// (không qua chữ ký), nên một file vài GB thả vào đó làm main process kẹt cứng lúc quét + RAM nhảy vọt.
// Quá cỡ -> trả null ("không đếm được"), giao diện đã có sẵn đường xử lý null như file không phải .json.
const MAX_POINTS_BYTES = 8 * 1024 * 1024;
function countPoints(full) {
  try {
    const st = fs.statSync(full);
    if (!st.isFile() || st.size > MAX_POINTS_BYTES) return null;
    const j = JSON.parse(fs.readFileSync(full, 'utf8'));
    if (Array.isArray(j)) return j.length;
    for (const k of ['points', 'waypoints', 'data']) if (Array.isArray(j[k])) return j[k].length;
    return 0;
  } catch { return 0; }
}

function setPackTitle(dir, ex) {
  const f = path.join(dir, TITLES_FILE);
  try {
    if (ex.title && ex.jsons.length === 1) safeWrite(f, Buffer.from(JSON.stringify({ [ex.jsons[0].name]: ex.title }), 'utf8'));
    else fs.rmSync(f, { force: true });
  } catch {}
}

function readTitles(dir) {
  try { const j = JSON.parse(fs.readFileSync(path.join(dir, TITLES_FILE), 'utf8')); return j && typeof j === 'object' ? j : null; } catch { return null; }
}

// Tìm file README trong 1 thư mục (nếu có)
function findReadme(dir) {
  const e = listDir(dir).find((x) => x.isFile() && README_RE.test(x.name));
  return e ? e.name : null;
}

// "Dấu vân tay" của thư mục: tên + kích thước + mtime + ctime của mọi mục (gồm cả manifest/chữ ký) -> đổi gì cũng đổi dấu.
// Quét thêm MỘT tầng thư mục con (thư mục pack đặc sản): sửa file bên trong mà không đụng thư mục cha thì dấu vẫn đổi.
// ctime (thời gian ghi) không đặt lại được bằng touch/utimes thông thường -> sửa lén nội dung mà giữ nguyên tên, cỡ,
// mtime vẫn bị phát hiện, cache không thể bị qua mặt (giống cách hashFile trong integrity.js).
function dirFingerprint(kdir) {
  const parts = [];
  const walk = (dir, pre) => {
    for (const e of listDir(dir)) {
      if (parts.length > 4000) return;
      try {
        const s = fs.statSync(path.join(dir, e.name));
        parts.push(pre + e.name + ':' + s.size + ':' + s.mtimeMs + ':' + s.ctimeMs);
        if (e.isDirectory() && !pre) walk(path.join(dir, e.name), e.name + '/');
      } catch {}
    }
  };
  walk(kdir, '');
  return parts.sort().join('|');
}

function createScanner({
  dataDir,
  getDataDir = () => dataDir,
  gachaRoot,
  pointsFile,
  kindDirOf,
  isGachaPath,
  isLocalKindDir,
  targetOfDir,
  makeSlicer,
  getWin,
  getLocalMig,
}) {
  // Bản đồ tên của thư mục, đọc lại chỉ khi _titles.meta đổi (data:scan quét hàng trăm thư mục pack mỗi lần)
  const titlesCache = new Map();
  function titlesOfDir(dir) {
    let st; try { st = fs.statSync(path.join(dir, TITLES_FILE)); } catch { return null; }
    const sig = st.size + ':' + st.mtimeMs, hit = titlesCache.get(dir);
    if (hit && hit.sig === sig) return hit.titles;
    const titles = readTitles(dir);
    if (titlesCache.size > 4000) titlesCache.clear();
    titlesCache.set(dir, { sig, titles });
    return titles;
  }
  const titleOf = (dir, file) => { const t = titlesOfDir(dir); return t && typeof t[file] === 'string' && t[file] ? t[file].slice(0, 120) : null; };
  const deleteTitlesCache = (dir) => titlesCache.delete(dir);

  // Thứ tự hiển thị + "khu" của các file trong MỘT thư mục loại của GachaTool (không thuộc bất kỳ chữ ký nào):
  // _order.meta = { "file.json": 3 } hoặc { "file.json": {"o":3,"a":"Đảo Lempo"} } - "o" = số thứ tự gốc trong
  // pack thô, "a" = khu/đảo (tầng thư mục giữa "bản" và "loại") -> renderer dựng hàng chip lọc theo khu.
  const orderCache = new Map();
  function readOrder(dir) {
    let st; try { st = fs.statSync(path.join(dir, ORDER_FILE)); } catch { return null; }
    const sig = st.size + ':' + st.mtimeMs, hit = orderCache.get(dir);
    if (hit && hit.sig === sig) return hit.o;
    let out = null;
    try {
      const j = JSON.parse(fs.readFileSync(path.join(dir, ORDER_FILE), 'utf8'));
      if (j && typeof j === 'object') {
        const clip = (s) => String(s).slice(0, 120);
        out = {};
        for (const k in j) {
          const v = j[k], o = typeof v === 'number' ? v : (v && typeof v === 'object' ? v.o : NaN);
          if (!Number.isFinite(o)) continue;
          const a = v && typeof v === 'object' && typeof v.a === 'string' ? clip(v.a) : '';
          const g = v && typeof v === 'object' && typeof v.g === 'string' ? clip(v.g) : '';
          const p = v && typeof v === 'object' && typeof v.p === 'string' ? clip(v.p) : '';
          out[k] = { o, ...(a ? { a } : {}), ...(g ? { g } : {}), ...(p ? { p } : {}) };
        }
        if (!Object.keys(out).length) out = null;
      }
    } catch { out = null; }
    if (orderCache.size > 4000) orderCache.clear();
    orderCache.set(dir, { sig, o: out });
    return out;
  }

  // ── Cache số điểm waypoint (RAM + đĩa) ───────────────────────────────────────────────────────
  // Số điểm waypoint CHỈ ĐỂ HIỂN THỊ, không nằm trong bất kỳ quyết định tin cậy nào -> được lưu ra đĩa.
  const pointsCache = new Map(); // đường dẫn file -> { sig, n }
  const pointSig = (full) => { try { const s = fs.statSync(full); return s.size + ':' + s.mtimeMs + ':' + s.ctimeMs; } catch { return ''; } };
  let diskPoints = null, pointsDirty = false, pointsTimer = 0;
  function loadDiskPoints() {
    if (diskPoints) return;
    try {
      const j = JSON.parse(fs.readFileSync(pointsFile, 'utf8'));
      diskPoints = j && typeof j === 'object' && !Array.isArray(j) && Object.keys(j).length <= 6000 ? j : {};
    } catch { diskPoints = {}; }
  }
  function flushPoints() {
    clearTimeout(pointsTimer); pointsTimer = 0;
    if (!pointsDirty || !diskPoints) return;
    const o = {};
    for (const k of Object.keys(diskPoints)) { try { if (fs.statSync(k).isFile()) o[k] = diskPoints[k]; } catch {} }
    pointsDirty = false; diskPoints = o;
    try { fs.writeFileSync(pointsFile, JSON.stringify(o)); } catch {}
  }
  // undefined = chưa có trong cache (caller phải đọc file); ngược lại là số chắc, kể cả null = file quá cỡ đếm được
  function pointsCached(full) {
    const sig = pointSig(full);
    if (!sig) return undefined;
    const hit = pointsCache.get(full);
    if (hit && hit.sig === sig) return hit.n;
    loadDiskPoints();
    const d = diskPoints[full];
    if (d && d.s === sig) { pointsCache.set(full, { sig, n: d.n }); return d.n; }
    return undefined;
  }
  function pointsCompute(full, sig) {
    const n = countPoints(full);
    if (sig) {
      if (pointsCache.size > 5000) pointsCache.clear();
      pointsCache.set(full, { sig, n });
      loadDiskPoints();
      diskPoints[full] = { s: sig, n };
      pointsDirty = true;
      if (!pointsTimer) { pointsTimer = setTimeout(flushPoints, 1500); if (pointsTimer.unref) pointsTimer.unref(); }
    }
    return n;
  }
  // Bản scanKind dùng: cache RAM -> cache đĩa -> (nhường vòng lặp) -> mới đọc file. Quét lại lần sau gần như chỉ stat.
  async function pointsOf(full, slice) {
    const c = pointsCached(full);
    if (c !== undefined) return c;
    if (slice) await slice();
    return pointsCompute(full, pointSig(full));
  }

  // Danh sách file đã xác minh trong thư mục loại. Với 'local', mỗi pack nằm trong thư mục con nên
  // tên trả về có dạng "<tên pack>/waypoints.json" (file phẳng kiểu cũ vẫn nhận để không ai bị mất dữ liệu).
  async function scanOfficial(kdir, slice) {
    const t = targetOfDir(kdir);
    const out = scanVerified(kdir, t);
    if (!isLocalKindDir(kdir)) return out;
    for (const e of listDir(kdir)) {
      if (!e.isDirectory()) continue;
      if (slice) await slice();
      for (const n of scanVerified(path.join(kdir, e.name), t)) out.push(e.name + '/' + n);
    }
    return out;
  }

  const officialCache = new Map(); // thư mục -> { fp, names }
  let hasDataSlice = makeSlicer(); // slicer riêng cho đợt kiểm tra cập nhật (reset mỗi đợt ở clearVerifyCache)
  async function scanOfficialCached(kdir, slice) {
    const fp = dirFingerprint(kdir); // lấy dấu TRƯỚC khi xác minh: nếu file đổi giữa chừng, lần sau dấu lệch và quét lại
    const hit = officialCache.get(kdir);
    if (hit && hit.fp === fp) return hit.names;
    const names = await scanOfficial(kdir, slice);
    officialCache.set(kdir, { fp, names });
    return names;
  }
  // Dọn cache XÁC MINH trước mỗi đợt kiểm tra cập nhật: kết quả của đợt trước KHÔNG được dùng lại.
  // hasDataSlice cũng lập lại để đợt mới không dùng dở slicer của đợt cũ (ngân sách thời gian đã cạn).
  function clearVerifyCache() { officialCache.clear(); hasDataSlice = makeSlicer(); }
  const getHasDataSlice = () => hasDataSlice;

  // Trả về danh sách file trong 1 thư mục loại.
  // all = true (mục không chính thức / GachaTool): liệt kê mọi file; file không phải .json có points = null.
  async function scanKind(kdir, all = false, slice = null) {
    const yieldLoop = slice || makeSlicer();
    // Mục chính thức (all=false): chỉ hiện .json có trong manifest đã ký và đúng sha256; file lạ bị ẩn
    const trusted = all ? null : new Set(await scanOfficialCached(kdir, yieldLoop));
    const gacha = all && isGachaPath(kdir);   // thế giới GachaTool: không ký, nhưng có _order.meta + _titles.meta
    const rows = [];
    const push = async (name, full, title, readme) => rows.push({ file: name,
      points: /\.json$/i.test(path.basename(name)) ? await pointsOf(full, yieldLoop) : (all ? null : 0),
      ...(title ? { title } : {}), ...(readme ? { readme } : {}) });
    const titles = (!all && trusted.size) || gacha ? titlesOfDir(kdir) : null;
    const order = gacha ? readOrder(kdir) : null;
    for (const e of listDir(kdir)) {
      if (!e.isFile()) continue;
      // all = true (mục không chính thức / GachaTool): mọi file đều hiện, trừ file tạm và các meta nội bộ
      if (all ? (/\.\d+\.tmp$/.test(e.name) || GACHA_META_RE.test(e.name)) : !trusted.has(e.name)) continue;
      const t = titles && titles[e.name];
      await push(e.name, path.join(kdir, e.name), typeof t === 'string' && t ? t.slice(0, 120) : null, null);
    }
    // Đặc sản: từng thư mục con là một pack -> file mang tên "<tên pack>/<tên file>" để mở lại đúng nơi nó nằm
    if (!all && trusted.size && isLocalKindDir(kdir)) {
      for (const e of listDir(kdir)) {
        if (!e.isDirectory()) continue;
        await yieldLoop(); // listDir + findReadme của một pack: nhường ở đây rồi mới đọc bên trong
        const sub = path.join(kdir, e.name), rm = findReadme(sub);
        for (const f of listDir(sub)) {
          if (!f.isFile() || !trusted.has(e.name + '/' + f.name)) continue;
          const t = titleOf(sub, f.name) || packDirName(e.name) || null; // không có _titles.meta thì lấy tên thư mục
          await push(e.name + '/' + f.name, path.join(sub, f.name), t ? t.slice(0, 120) : null, rm ? e.name + '/' + rm : null);
        }
      }
    }
    const byName = (a, b) => a.file.localeCompare(b.file, undefined, { numeric: true }); // 2. trước 10.
    if (order) for (const r of rows) { const o = order[r.file]; if (o) { r.ord = o.o; if (o.a) r.area = o.a; if (o.g) r.grp = o.g; if (o.p) r.sub = o.p; } }
    if (!order) return rows.sort(byName);
    // có thứ tự gốc của pack (_order.meta) -> giữ nguyên nó, file chưa được đánh số xếp sau theo tên
    return rows.sort((a, b) => ((a.ord == null ? 1e9 : a.ord) - (b.ord == null ? 1e9 : b.ord)) || byName(a, b));
  }

  async function doScan() {
    const slice = makeSlicer();
    const files = {}, readmes = {}; // readmes: "Vùng|lang|loại" -> tên file README
    for (const uid of [UNOFFICIAL_ID, UNOFFICIAL_AA_ID]) {
      const unoffDir = path.join(dataDir, uid);
      if (!fs.existsSync(unoffDir)) continue;
      files[uid] = { _: {} };
      for (const l of listDir(unoffDir)) {
        if (l.isDirectory() && NAME_RE.test(l.name)) { await slice(); files[uid]._[l.name] = await scanKind(path.join(unoffDir, l.name), true, slice); }
      }
    }
    const curDataDir = getDataDir();
    const otherDir = path.join(curDataDir, OTHER_ID);
    files[OTHER_ID] = { _: {} };
    const knownKinds = new Set(OTHER_KINDS);
    for (const sub of listDir(otherDir)) { if (sub.isDirectory() && NAME_RE.test(sub.name)) knownKinds.add(sub.name); }
    for (const k of knownKinds) {
      const kdir = path.join(otherDir, k);
      await slice();
      files[OTHER_ID]._[k] = await scanKind(kdir, false, slice);
      const rm = findReadme(kdir); if (rm) readmes[`${OTHER_ID}|_|${k}`] = rm;
    }
    for (const r of REGION_IDS) {
      files[r] = {};
      for (const l of Object.keys(LANG_DIRS)) {
        files[r][l] = {};
        for (const k of kindsForRegion(r)) {
          await slice();
          const kdir = kindDirOf(r, l, k);
          if (!kdir || !fs.existsSync(kdir)) { files[r][l][k] = []; continue; }
          files[r][l][k] = await scanKind(kdir, false, slice);
          const rm = findReadme(kdir); if (rm) readmes[`${r}|${l}|${k}`] = rm;
        }
      }
    }
    // ── Thế giới GachaTool: Vùng -> "bản" -> loại (cấu trúc khác hẳn cây ngôn ngữ của dữ liệu gốc) ──
    const gFiles = {}, gReadmes = {};
    for (const rd of listDir(gachaRoot)) {
      if (!rd.isDirectory() || !NAME_RE.test(rd.name)) continue;
      const rDir = path.join(gachaRoot, rd.name);
      const collabTrusted = scanCollabVerified(rDir, rd.name);
      gFiles[rd.name] = {};
      for (const ed of listDir(rDir)) {
        if (!ed.isDirectory() || !safeSeg(ed.name)) continue;
        const eDir = path.join(rDir, ed.name);
        gFiles[rd.name][ed.name] = {};
        for (const kd of listDir(eDir)) {
          if (!kd.isDirectory() || !GACHA_KIND_RE.test(kd.name)) continue;
          await slice();
          const kdir = path.join(eDir, kd.name);
          const allRows = await scanKind(kdir, true, slice);
          gFiles[rd.name][ed.name][kd.name] = allRows.filter((r) => collabTrusted.has(`${ed.name}/${kd.name}/${r.file}`.toLowerCase()));
          const rm = findReadme(kdir); if (rm) gReadmes[`${rd.name}|${ed.name}|${kd.name}`] = rm;
        }
      }
    }
    return { files, readmes, worlds: { gacha: { files: gFiles, readmes: gReadmes } } };
  }

  let scanInFlight = null, lastScan = null, scanGen = 0;
  let markFirstScan;
  const firstScanDone = new Promise((r) => { markFirstScan = r; });

  async function handleScan() {
    const localMig = getLocalMig ? getLocalMig() : null;
    if (localMig) await localMig;                                             // dời pack xong mới quét
    if (scanInFlight) return scanInFlight;                                   // đang quét thì dùng chung kết quả, không quét chồng
    const win = getWin ? getWin() : null;
    if (lastScan && win && !win.isDestroyed() && (win.isMinimized() || !win.isVisible())) return lastScan; // đang thu nhỏ: không quét
    const gen = scanGen;
    const p = doScan().then((r) => { if (gen === scanGen) lastScan = r; markFirstScan(); return r; }).finally(() => { if (scanInFlight === p) scanInFlight = null; });
    scanInFlight = p;
    return p;
  }
  const resetLastScan = () => { scanGen++; lastScan = null; scanInFlight = null; };

  return {
    TITLES_FILE,
    ORDER_FILE,
    GACHA_META_RE,
    GACHA_KIND_RE,
    safeSeg,
    setPackTitle,
    readTitles,
    titlesOfDir,
    titleOf,
    deleteTitlesCache,
    readOrder,
    countPoints,
    pointsCached,
    flushPoints,
    pointsOf,
    dirFingerprint,
    scanOfficial,
    scanOfficialCached,
    clearVerifyCache,
    getHasDataSlice,
    findReadme,
    scanKind,
    doScan,
    handleScan,
    resetLastScan,
    firstScanDone,
  };
}

module.exports = { createScanner, TITLES_FILE, ORDER_FILE, GACHA_META_RE, GACHA_KIND_RE, safeSeg };
