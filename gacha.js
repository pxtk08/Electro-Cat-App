/**
 * gacha.js - chuẩn hoá pack THÔ tải từ gachatool.com vào cây dữ liệu collab của app.
 *
 *   Data-Collab/<Vùng>/<Bản>/<loại>/<Tên hiển thị>.json      (nằm NGOÀI data/, cạnh thư mục data)
 *
 * Pack thô của gachatool.com có cấu trúc thư mục tự do, ví dụ:
 *   Toàn Bộ Inazuma/3. Nhiệm Vụ Thế Giới/Narukami/Day 1 · Mở nhiệm vụ/waypoints.json
 *   5.0/Rương/Đảo Lempo/Combat Chest.json
 * Tên THƯ MỤC mang toàn bộ thông tin (bản / khu / loại / tên mục), file bên trong thường
 * chỉ là waypoints.json -> đọc cây thư mục, không đọc tên file.
 *
 * KHÔNG sign, KHÔNG đụng verify.js / integrity.js / trust.js: thế giới GachaTool là dữ liệu
 * không chính thức, app liệt kê thẳng các thư mục (scanKind(kdir, true)).
 *
 * Nhận .zip / .rar / THƯ MỤC. File .json lẻ BỊ TỪ CHỐI (code 'loose'): mục "FILE LẺ" trên web lưu
 * mọi file cùng tên 'waypoints.json' và trong file không có gì ngoài toạ độ -> không suy ra được gì.
 *
 * Only .json arrays are written; every path segment is sanitised and the target region must be
 * one of the app's known REGION_IDS, so a pack can never write outside the Data-Collab root.
 */
const fs = require('fs');
const path = require('path');
const { classifyZipName, readZip } = require('./importer');
const { verifyEntries, sha256 } = require('./verify');
const { saveManifest } = require('./integrity');

const MAX_ONE = 20 * 1024 * 1024;    // một file .json
const MAX_TOTAL = 300 * 1024 * 1024; // tổng một gói (chặn zip bomb)
const MAX_FILES = 4000;              // số file tối đa trong một gói
const ORDER_FILE = '_order.meta';
const ONLINE_FILE = '_online.meta'; // danh sách file thuộc gói tải online của vùng -> chỉ dọn file thừa do kho đổi/xóa, KHÔNG đụng file người dùng tự thả
// hai file phụ trợ của một thư mục loại (main.js đặt tên GACHA_META_RE) - gacha.js tự giữ bản riêng
// để không phải nhập ngược thứ từ tiến trình chính
const META_RE = /^_(?:order|titles)\.meta$/;

// ---------- tiện ích tên (khớp tools/normalize-collab.js của bản collab) ----------
const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim();
// "1. Điểm dịch chuyển" -> "Điểm dịch chuyển"; nhưng "5.0"/"7.2" là phiên bản -> giữ nguyên
const stripNo = (s) => {
  const t = String(s).trim();
  if (/^\d+(\.\d+)+$/.test(t)) return t;
  return t.replace(/^\s*\d+\s*[.)\-:]\s*/, '').trim();
};
const cleanSeg = (s) => String(s).replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
const safeFile = (s) => cleanSeg(String(s).replace(/[<>:"/\\|?*]/g, '-')).replace(/[.\s]+$/, '').slice(0, 120) || 'khong-ten';
const JUNK = [/^từng (phiên bản|map)$/i, /^file\s*-\s*update/i];
const VER = /^\d+(\.\d+)+$/;
// tên file không mang nghĩa gì -> lấy tên thư mục làm nhãn (đúng như pack gốc của gachatool.com)
const GENERIC = /^(waypoints?|points?|data|file|danh s[áa]ch|\d+)$/i;
const KIND_OTHER = 'khac';

// ---------- bảng loại ----------
// [kind, [từ khoá đã bỏ dấu], tên hiển thị]. Loại hẹp đứng trước, 7 loại chính đứng sau
// ("Rương Mora" phải ra chest chứ không ra mora).
const KINDS = [
  ['wingdrop', ['giot canh anh sinh', 'giot canh anh'], 'Giọt Cảnh Ảnh Sinh'],
  ['plume', ['tinh quang vu'], 'Tịnh Quang Vũ'],
  ['manhvo', ['manh vo ki uc'], 'Mảnh vỡ kí ức'],
  ['luuminh', ['luu minh tinh thach'], 'Lưu Minh Tinh Thạch'],
  ['laothach', ['lao thach'], 'Lão Thạch'],
  ['botthanhhoa', ['bot thanh hoa'], 'Bột thánh hóa'],
  ['huyenthoai', ['huyen thoai dia phuong'], 'Huyền thoại địa phương'],
  ['cached', ['ca chep thuong linh'], 'Cá chép thương linh'],
  ['dongda', ['dong da lon'], 'Đống đá lớn'],
  ['dathanhchuong', ['da thanh chuong'], 'Đá thánh chương'],
  ['khutuvuc', ['khu tu vuc'], 'Khu tử vực'],
  ['aranara', ['76 con aranara', 'con aranara'], '76 con Aranara'],
  ['asha', ['asha'], 'Asha'],
  ['monetoo', ['monetoo'], 'Monetoo'],
  ['giotmuc', ['giot muc'], 'Giọt mực'],
  ['phongan', ['phong an'], 'Phong Ấn'],
  ['ankhoa', ['an khoa'], 'Ấn khóa'],
  ['dialinh', ['dia linh'], 'Địa linh'],
  ['loilinh', ['loi linh'], 'Lôi linh'],
  ['hoalinh', ['hoa linh'], 'Hỏa linh'],
  ['manao', ['ma nao'], 'Mã não đỏ thẫm'],
  ['tele', ['diem dich chuyen', 'diem tele', 'teleport'], 'Điểm dịch chuyển'],
  ['oculi', ['than dong'], 'Thần đồng'],
  ['chest', ['ruong'], 'Rương'],
  ['puzzle', ['giai do'], 'Giải đố'],
  ['challenge', ['khieu chien'], 'Khiêu chiến'],
  ['seelie', ['tien linh'], 'Tiên linh'],
  ['quest', ['nhiem vu'], 'Nhiệm vụ'],
  ['mora', ['mora'], 'Mora'],
];
const KIND_NAME = Object.fromEntries(KINDS.map(([k, , n]) => [k, n]));
// So khớp "chứa" trên từng đoạn: "Mở ấn khóa" vẫn ra ankhoa. An toàn nhờ luật
// "đoạn khớp ĐẦU TIÊN tính từ gốc": loại luôn nằm nông hơn tên nhiệm vụ lá.
const matchKind = (seg) => {
  const f = fold(stripNo(seg));
  for (const [kind, words] of KINDS) if (words.some((w) => f.includes(w))) return kind;
  return null;
};

/**
 * Suy (bản, khu, loại, nhãn) từ các đoạn đường dẫn của một file trong pack.
 * `segs` đã bỏ thư mục gốc của pack và KHÔNG gồm phần mở rộng .json.
 */
function normalizeRel(segs, packRegion) {
  const s = segs.map(cleanSeg).filter(Boolean)
    .filter((x) => !JUNK.some((re) => re.test(x)))
    .filter((x) => fold(stripNo(x)) !== fold(packRegion));   // bỏ đoạn lặp lại tên vùng
  const k = s.findIndex((x) => matchKind(x));
  if (k < 0) {
    // không nhận ra loại: dồn hết vào "Toàn vùng"/khac, nhãn = đoạn cuối (hoặc đoạn duy nhất)
    const name = s.length ? stripNo(s[s.length - 1]) : '';
    return { edition: 'Toàn vùng', subs: s.slice(0, -1).map(stripNo).filter(Boolean), kind: KIND_OTHER, name: name || 'Khác' };
  }
  const kind = matchKind(s[k]);
  const pre = s.slice(0, k).map(stripNo).filter(Boolean);
  const rest = s.slice(k + 1).map(stripNo).filter(Boolean);
  const name = rest.length ? rest[rest.length - 1] : (KIND_NAME[kind] || stripNo(s[k]));
  // "Bản" = cấp chọn đầu tiên trong app: đoạn phiên bản (5.0 / 7.2) nếu có,
  // không thì tên map/khu vực (Narukami, Cao Nguyên Trăng...), không có gì -> "Toàn vùng".
  let edition = 'Toàn vùng', preSubs = [];
  const vi = pre.findIndex((x) => VER.test(x));
  if (vi >= 0) { edition = pre[vi]; preSubs = pre.filter((_, i) => i !== vi); }
  else if (pre.length) { edition = pre[pre.length - 1]; preSubs = pre.slice(0, -1); }
  const subs = preSubs.concat(rest.length ? rest.slice(0, -1) : []).filter(Boolean);
  return { edition, subs, kind, name: name || KIND_NAME[kind] || 'Khác' };
}

// ---------- đọc gói thô ----------
/** mọi entry của zip kèm đường dẫn gốc (readZip đã trả name đầy đủ, phân tách bằng '/') */
function readZipEntries(file) {
  return readZip(file).filter((e) => !e.isDir && /\.json$/i.test(e.name))
    .map((e) => ({ name: e.name, data: e.read(MAX_ONE) }));
}
/** bản sao nguyên vẹn của Data-Collab/<Vùng>: lấy thêm hai file phụ trợ để khu + thứ tự không bị mất */
function readTreeEntries(file) {
  const out = [];
  let total = 0;
  for (const e of readZip(file)) {
    if (e.isDir) continue;
    const base = e.name.split('/').filter(Boolean).pop() || '';
    if (!/\.json$/i.test(base) && !META_RE.test(base)) continue;
    if (out.length >= MAX_FILES || total >= MAX_TOTAL) break;
    let buf;
    try { buf = e.read(MAX_ONE); } catch { continue; }
    if (!buf || buf.length > MAX_ONE) continue;
    total += buf.length;
    out.push({ name: e.name.split('/').filter(Boolean).join('/'), data: buf });
  }
  return out;
}
/** .rar: tự giải nén để GIỮ LẠI đường dẫn thư mục (extractZip của importer làm phẳng tên file) */
async function readRarEntries(file) {
  let unrar;
  try { unrar = require('node-unrar-js'); } catch { throw Object.assign(new Error('Thiếu node-unrar-js'), { code: 'norar' }); }
  const buf = fs.readFileSync(file);
  const u8 = new Uint8Array(buf);
  let ex = null, lastErr;
  for (const d of [u8, u8.buffer.slice(0, u8.byteLength)]) {
    try { ex = await unrar.createExtractorFromData({ data: d }); break; } catch (e) { lastErr = e; }
  }
  if (!ex) throw Object.assign(new Error((lastErr && lastErr.message) || 'bad'), { code: /password/i.test(String(lastErr && lastErr.message)) ? 'encrypted' : 'bad' });
  const out = [];
  for (const f of ex.extract({ files: (h) => !h.flags.directory }).files) {
    const name = String((f.fileHeader || {}).name).replace(/\\/g, '/');
    if (!/\.json$/i.test(name)) continue;
    const x = f.extraction;
    const d = x && (x instanceof Uint8Array ? x : x.data);
    if (!d) continue;
    const data = Buffer.from(d);
    if (data.length > MAX_ONE) continue;
    out.push({ name, data });
  }
  return out;
}
/** thư mục: gom .json với đường dẫn tương đối so với chính thư mục đó */
function readDirEntries(dir) {
  const out = [];
  let total = 0;
  const walk = (d, pre) => {
    let es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of es) {
      if (out.length >= MAX_FILES || total >= MAX_TOTAL) return;
      const full = path.join(d, e.name);
      if (e.isDirectory()) { walk(full, pre + e.name + '/'); continue; }
      if (!e.isFile() || !/\.json$/i.test(e.name) || e.name === ORDER_FILE) continue;
      let st; try { st = fs.statSync(full); } catch { continue; }
      if (st.size > MAX_ONE || total + st.size > MAX_TOTAL) continue;
      let buf; try { buf = fs.readFileSync(full); } catch { continue; }
      total += buf.length;
      out.push({ name: pre + e.name, data: buf });
    }
  };
  walk(dir, '');
  return out;
}

// Bỏ đúng MỘT thư mục gốc chung khi mọi file đều nằm dưới cùng một thư mục cha
function stripRoot(entries) {
  const firsts = new Set(entries.map((e) => e.name.split('/')[0]));
  if (firsts.size !== 1) return '';
  const root = [...firsts][0];
  return entries.every((e) => e.name.includes('/')) ? root : '';
}

/** Lớp cha chung của MỘT THƯ MỤC được thả có phải "tên pack" để bỏ đi không.
 *  Bản thân thư mục thả vào đã là pack -> các con của nó là NỘI DUNG ('5.2', 'Rương'...), không phải
 *  tên pack. Chỉ cắt khi lớp ấy trùng tên thư mục (người dùng thả thư mục mẹ) hoặc nghe ra tên vùng
 *  ('Toàn Bộ Inazuma') - tức đúng là cái tên gói mà trang tải về đặt. */
function dirRootCut(packName, entries, regionIds) {
  const r = stripRoot(entries);
  if (!r) return '';
  if (r.toLowerCase() === String(packName).toLowerCase()) return r;
  return guessRegion([r], null, regionIds || []) ? r : '';
}

// Vùng đất của pack: dò tên zip/thư mục theo importer; không ra thì dùng vùng đang mở trong app
function guessRegion(names, fallback, regionIds) {
  for (const n of names) {
    const stem = String(n || '').replace(/\.(zip|rar)$/i, '').trim();
    if (!stem) continue;
    // ép '(vi)' để classifyZipName không báo thiếu ngôn ngữ (bảng của importer vốn đa ngôn ngữ)
    const c = classifyZipName(stem + ' (vi).rar');
    if (c && !c.error && c.region && regionIds.includes(c.region)) return c.region;
  }
  return regionIds.includes(fallback) ? fallback : null;
}

// Gộp thứ tự vào _order.meta hiện có (không xoá mục cũ, không đụng file ký nào)
function mergeOrder(dir, patch) {
  const f = path.join(dir, ORDER_FILE);
  let base = {};
  try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j && typeof j === 'object') base = j; } catch {}
  let changed = false;
  for (const k in patch) if (!Object.prototype.hasOwnProperty.call(base, k)) { base[k] = patch[k]; changed = true; }
  if (!changed) return;
  const tmp = f + '.' + process.pid + '.tmp';
  try { fs.writeFileSync(tmp, JSON.stringify(base, null, 1), 'utf8'); fs.renameSync(tmp, f); }
  catch { try { fs.rmSync(tmp, { force: true }); } catch {} }
}

/**
 * Ném danh sách đường dẫn (zip / rar / thư mục) vào Data-Collab.
 * @returns {added, updated, skipped, packs, failed}
 */
async function ingestGacha(opts = {}) {
  // Gốc cây collab do main.js tính (Data-Collab nằm cạnh data/, KHÔNG nằm trong data). Có opts.gachaRoot
  // thì dùng thẳng; fallback chỉ để gọi tay gacha.js mà không qua main.js.
  const gRoot = String(opts.gachaRoot || path.join(path.dirname(String(opts.dataDir)), 'Data-Collab'));
  const regionIds = Array.isArray(opts.regionIds) ? opts.regionIds : [];
  const list = Array.isArray(opts.paths) ? opts.paths : [];
  const res = { added: 0, updated: 0, skipped: 0, packs: [], failed: [] };

  // gom hết các mục cần ghi TRÚT khi mới đặt tên: trùng tên phải ghép tên khu vào (giữ nhãn duy nhất)
  const pending = [];
  for (const p of list) {
    const name = path.basename(String(p));
    try {
      const st = fs.statSync(p);
      let entries = [], packRegion = null;
      if (st.isDirectory()) {
        entries = readDirEntries(p);
        packRegion = guessRegion([name, path.basename(path.dirname(p))], opts.region, regionIds);
      } else if (st.isFile() && /\.zip$/i.test(name)) {
        entries = readZipEntries(p);
        packRegion = guessRegion([name], opts.region, regionIds);
      } else if (st.isFile() && /\.rar$/i.test(name)) {
        entries = await readRarEntries(p);
        packRegion = guessRegion([name], opts.region, regionIds);
      } else if (st.isFile() && /\.json$/i.test(name)) {
        /* File .json lẻ tải từ mục "FILE LẺ": server khai content-disposition cho MỌI file là
           'waypoints.json', bên trong chỉ có {color,name,x,y,z} với name = "Gachatool.com 1..N"
           -> không còn chút thông tin nào về Vùng/Bản/Loại/Khu. Nhận bừa vào thì chỉ đẻ ra mục rác
           "Toàn vùng › Khác › waypoints", nên từ chối thẳng và chỉ đường sang bản Full (đã kiểm chứng
           ngày 11-12-2026 bằng cách tải thật từ gachatool-com.gitbook.io). */
        res.failed.push({ name, code: 'loose' }); continue;
      } else { res.failed.push({ name, code: 'type' }); continue; }

      if (!packRegion) { res.failed.push({ name, code: 'region' }); continue; }
      if (!entries.length) { res.failed.push({ name, code: 'empty' }); continue; }

      // bỏ đúng một lớp thư mục gốc chung (chỉ bỏ khi là thư mục bọc pack, không cắt thư mục phiên bản '5.0' hay loại 'Rương')
      const rawRoot = stripRoot(entries);
      const root = st.isDirectory()
        ? dirRootCut(name, entries, regionIds)
        : (rawRoot && !VER.test(stripNo(rawRoot)) && !matchKind(rawRoot) ? rawRoot : '');
      // Một dòng thông báo cho mỗi gói: gói này được xếp vào những "bản"/loại nào, ghi bao nhiêu file
      const pack = { zip: name, region: packRegion, files: entries.length, editions: [], kinds: [], added: 0, updated: 0, skipped: 0 };
      res.packs.push(pack);
      for (const e of entries) {
        const parts = e.name.split('/').filter(Boolean);
        if (root && parts[0] === root) parts.shift();
        const stem = (parts.pop() || '').replace(/\.json$/i, '');
        const segs = parts.concat(GENERIC.test(fold(stem)) ? [] : [stem]);
        if (!segs.length) { res.skipped++; pack.skipped++; continue; }
        let arr;
        try { arr = JSON.parse(e.data.toString('utf8').replace(/^\uFEFF/, '')); } catch { res.skipped++; pack.skipped++; continue; }
        if (!Array.isArray(arr)) { res.skipped++; pack.skipped++; continue; }
        const n = normalizeRel(segs, packRegion);
        pending.push({ region: packRegion, source: name, src: e.name, points: arr.length, data: e.data, pack, ...n });
      }
    } catch (err) { res.failed.push({ name, code: (err && err.code) || 'bad' }); }
  }

  // ---------- đặt tên + ghi ----------
  // Ghi theo thứ tự ĐƯỜNG DẪN GỐC của pack (so sánh có số: '2' trước '10') thay theo thứ tự liệt kê của ô đĩa,
  // để số thứ tự trong _order.meta giống như người dùng thấy trên web và KHÔNG đổi giữa các lần nạp.
  pending.sort((a, b) => (a.region + '|' + a.edition + '|' + a.kind).localeCompare(b.region + '|' + b.edition + '|' + b.kind)
    || String(a.src).localeCompare(String(b.src), 'vi', { numeric: true, sensitivity: 'base' }));
  // Tên file PHẢI duy nhất trong (vùng, bản, loại): trùng tên trong cùng đợt thì ghép toàn bộ khu vào trước
  // tên (áp cho MỌI mục trùng, không chỉ mục sau) -> tên suy ra thuần từ cấu trúc thư mục, ném lại
  // đúng pack đó lần sau vẫn ra cùng tên mà không sinh file rác. Vẫn trùng nữa thì đánh số.
  const used = new Map();     // thư mục loại -> Set(tên file đã cấp trong đợt này)
  const clash = new Map();    // "vùng|bản|loại" -> Map(tên -> số lần)
  for (const q of pending) {
    const kk = q.region + '|' + q.edition + '|' + q.kind;
    if (!clash.has(kk)) clash.set(kk, new Map());
    const c = clash.get(kk), k = safeFile(q.name).toLowerCase();
    c.set(k, (c.get(k) || 0) + 1);
  }
  const seq = new Map();      // thư mục loại -> số thứ tự đã cấp cho _order.meta
  const orderPatch = new Map();
  for (const q of pending) {
    const dir = gachaKindDir(gRoot, regionIds, q.region, q.edition, q.kind);
    if (!dir) { res.failed.push({ name: q.source, code: 'bad_kind' }); continue; }
    if (q.pack) {
      if (!q.pack.editions.includes(q.edition)) q.pack.editions.push(q.edition);
      if (!q.pack.kinds.includes(q.kind)) q.pack.kinds.push(q.kind);
    }
    if (!used.has(dir)) used.set(dir, new Set());
    if (!seq.has(dir)) seq.set(dir, 0);
    if (!orderPatch.has(dir)) orderPatch.set(dir, {});
    const taken = used.get(dir);
    const dup = (clash.get(q.region + '|' + q.edition + '|' + q.kind).get(safeFile(q.name).toLowerCase()) || 0) > 1;
    let disp = dup && q.subs.length ? q.subs.join(' - ') + ' - ' + q.name : q.name;
    let base = safeFile(disp) + '.json';
    for (let i = 2; taken.has(base.toLowerCase()) && i <= 50; i++) base = safeFile(disp + ' (' + i + ')') + '.json';
    if (taken.has(base.toLowerCase())) { res.skipped++; if (q.pack) q.pack.skipped++; continue; }
    taken.add(base.toLowerCase());

    const full = path.join(dir, base);
    let was = false, same = false;
    try { const old = fs.readFileSync(full); was = true; same = old.equals(q.data); } catch {}
    if (same) { res.skipped++; if (q.pack) q.pack.skipped++; continue; }   // đã có y hệt -> không ghi lại
    const tmp = path.join(dir, base + '.' + process.pid + '.tmp');
    try { fs.writeFileSync(tmp, q.data); fs.renameSync(tmp, full); }
    catch { try { fs.rmSync(tmp, { force: true }); } catch {} res.skipped++; if (q.pack) q.pack.skipped++; continue; }
    res[was ? 'updated' : 'added']++;
    if (q.pack) q.pack[was ? 'updated' : 'added']++;

    const o = (seq.get(dir) || 0) + 1; seq.set(dir, o);
    const a = q.subs.length ? cleanSeg(q.subs[0]).slice(0, 120) : '';
    orderPatch.get(dir)[base] = { o, ...(a ? { a } : {}) };
  }
  for (const [dir, patch] of orderPatch) mergeOrder(dir, patch);
  return res;
}

/**
 * Tải ONLINE cho thế giới GachaTool. Khác ingestGacha: ở đây gói zip là BẢN SAO NGUYÊN VẸN của
 *   Data-Collab/<Vùng>/<Bản>/<loại>/{*.json, _order.meta, _titles.meta}
 * do pack-collab.js dựng ra từ chính cây đã chuẩn hoá, nên KHÔNG chạy normalizeRel (đường dẫn đã
 * là sự thật) - chỉ kiểm tra từng đoạn rồi đặt lại đúng chỗ. Không chữ ký: độ tin cậy đến từ sha256
 * trong manifest mà updater đã so trên đúng buffer vừa tải.
 *
 * Chỉ THÊM/THAY, không xoá: người dùng có thể đã ném thêm pack lẻ vào cùng thư mục loại.
 * @returns shape đủ để updater dùng chung với importPaths: { zips, added, updated, failed, skipped }
 */
function pruneOnlineRegion(gRoot, regionIds, region, curSet) {
  const rDir = path.join(gRoot, region);
  const metaPath = path.join(rDir, ONLINE_FILE);
  let prev = [];
  try {
    const j = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    if (Array.isArray(j)) prev = j.filter((x) => typeof x === 'string');
  } catch {}
  const removed = [];
  const checkDirs = new Set();
  for (const rel of prev) {
    if (curSet.has(rel)) continue;
    const parts = rel.split('/').filter(Boolean);
    if (parts.length !== 3) continue;
    const [ed, kd, file] = parts;
    if (!regionIds.includes(region) || !validEdition(ed) || !validKind(kd) || !safeTreeFile(file)) continue;
    const full = path.join(rDir, ed, kd, file);
    const back = path.relative(gRoot, full).split(path.sep);
    if (back.length !== 4 || back[0] !== region || back.includes('..')) continue;
    try {
      if (fs.existsSync(full) && fs.statSync(full).isFile()) {
        fs.rmSync(full, { force: true });
        removed.push(region + '/' + rel);
      }
      checkDirs.add(path.dirname(full));
    } catch {}
  }
  // Dọn thư mục loại / bản rỗng sau khi gỡ file cũ (rmdirSync chỉ xóa khi rỗng hoàn toàn -> không bao giờ chạm file người dùng tự thêm)
  for (const kDir of checkDirs) {
    try { fs.rmdirSync(kDir); } catch {}
    try { fs.rmdirSync(path.dirname(kDir)); } catch {}
  }
  const tmp = metaPath + '.' + process.pid + '.tmp';
  try { fs.writeFileSync(tmp, JSON.stringify([...curSet].sort(), null, 1), 'utf8'); fs.renameSync(tmp, metaPath); }
  catch { try { fs.rmSync(tmp, { force: true }); } catch {} }
  return removed;
}

async function restoreRegions(opts = {}) {
  const gRoot = String(opts.gachaRoot || path.join(path.dirname(String(opts.dataDir)), 'Data-Collab'));
  const regionIds = Array.isArray(opts.regionIds) ? opts.regionIds : [];
  const list = Array.isArray(opts.paths) ? opts.paths : [];
  const res = { added: [], updated: [], removed: [], failed: [], zips: [], skipped: 0, identical: 0, rejected: 0 };

  for (const p of list) {
    const name = path.basename(String(p));
    const row = { zip: name, region: '', files: 0, added: 0, updated: 0, removed: 0, skipped: 0, identical: 0, rejected: 0 };
    // hai kiểu "không ghi" khác hẳn nhau: rej() = entry rác/bị chặn (phải báo cho người gói biết),
    // sameAs() = máy đã có y hệt rồi (hoàn toàn bình thường khi tải lại cùng nội dung)
    const rej = () => { res.rejected++; row.rejected++; res.skipped++; row.skipped++; };
    const sameAs = () => { res.identical++; row.identical++; res.skipped++; row.skipped++; };
    try {
      if (!/\.zip$/i.test(name) || !fs.statSync(p).isFile()) { res.failed.push(name); continue; }
      const rawEntries = readZip(p);
      const verified = verifyEntries(rawEntries);
      const collabRegion = verified && verified.manifest.target && verified.manifest.target.collab;
      if (!collabRegion || !regionIds.includes(collabRegion)) { res.failed.push(name); continue; }

      const entries = [];
      let total = 0;
      for (const e of rawEntries) {
        if (e.isDir) continue;
        const base = e.name.split('/').filter(Boolean).pop() || '';
        if (!/\.json$/i.test(base) && !META_RE.test(base)) continue;
        if (entries.length >= MAX_FILES || total >= MAX_TOTAL) break;
        let buf;
        try { buf = e.read(MAX_ONE); } catch { continue; }
        if (!buf || buf.length > MAX_ONE) continue;
        total += buf.length;
        entries.push({ name: e.name.split('/').filter(Boolean).join('/'), data: buf });
      }
      if (!entries.length) { res.failed.push(name); continue; }

      const gotMap = new Map();
      let prefixOk = true;
      for (const e of entries) {
        if (!e.name.startsWith(collabRegion + '/')) { prefixOk = false; break; }
        gotMap.set(e.name.slice(collabRegion.length + 1).toLowerCase(), sha256(e.data));
      }
      if (!prefixOk || gotMap.size !== verified.manifest.files.length
        || !verified.manifest.files.every((f) => gotMap.get(f.name.toLowerCase()) === f.sha256)) {
        res.failed.push(name); continue;
      }

      let wrote = 0;
      const curByRegion = new Map();
      const track = (reg, rel) => {
        if (!curByRegion.has(reg)) curByRegion.set(reg, new Set());
        curByRegion.get(reg).add(rel);
      };
      for (const e of entries) {
        const parts = e.name.split('/').filter(Boolean);
        // zip phải tự nói nó là vùng nào: đoạn đầu tiên trùng REGION_IDS của app (chặn vùng lạ)
        const region = parts[0];
        if (parts.length !== 4 || !regionIds.includes(region)) { rej(); continue; }
        const dir = gachaKindDir(gRoot, regionIds, region, parts[1], parts[2]);
        const file = parts[3];
        if (!dir || !safeTreeFile(file)) { rej(); continue; }
        // nội dung phải đọc được kiểu của nó: .json là MẢNG toạ độ, .meta là OBJECT - không thì bỏ,
        // đừng để một file rác làm hỏng cả danh sách của vùng
        try {
          const j = JSON.parse(e.data.toString('utf8').replace(/^\uFEFF/, ''));
          const wantArray = /\.json$/i.test(file);
          if (wantArray ? !Array.isArray(j) : !(j && typeof j === 'object' && !Array.isArray(j))) { rej(); continue; }
        } catch { rej(); continue; }

        const rel = parts[1] + '/' + parts[2] + '/' + file;
        const full = path.join(dir, file);
        let was = false, same = false;
        try { const old = fs.readFileSync(full); was = true; same = old.equals(e.data); } catch {}
        if (same) { track(region, rel); sameAs(); continue; }
        const tmp = path.join(dir, file + '.' + process.pid + '.tmp');
        try { fs.writeFileSync(tmp, e.data); fs.renameSync(tmp, full); }
        catch { try { fs.rmSync(tmp, { force: true }); } catch {} rej(); continue; }
        track(region, rel);
        (was ? res.updated : res.added).push(region + '/' + rel);
        row[was ? 'updated' : 'added']++;
        wrote++;
      }
      // không ghi gì AND không trùng gì = gói rác toàn bộ -> phải báo thất bại, đừng để updater ghi "đã cài"
      if (!wrote && !row.identical) { res.failed.push(name); continue; }
      saveManifest(path.join(gRoot, collabRegion), verified.manifestBuf, verified.sigBuf);
      // Chỉ dọn file cũ thuộc gói online khi gói mới đã nạp hợp lệ (tránh xóa nhầm khi zip lỗi)
      for (const [reg, curSet] of curByRegion) {
        const rm = pruneOnlineRegion(gRoot, regionIds, reg, curSet);
        if (rm.length) { res.removed.push(...rm); row.removed += rm.length; }
      }
      row.region = (entries[0].name.split('/')[0]) || '';
      row.files = entries.length;
      res.zips.push(row);
    } catch { res.failed.push(name); }
  }
  return res;
}
/* Tên file hợp lệ trong cây collab. KHÔNG dùng allowlist ký tự: gacha.js:ingestGacha sinh tên bằng
   safeFile(), vốn chỉ thay ký tự Windows cấm và gom khoảng trắng -> tên thật vẫn còn dấu phẩy, ngoặc vuông,
   dấu chấm than... ("Đá, dưa và kẻ buôn saurian.json"). Allowlist cũ âm thầm BỎ QUA mấy file đó khi khôi
   phục, người dùng tải về thấy thiếu nhiệm vụ mà không có lỗi nào. Ở đây chặn đúng những gì nguy hiểm:
   ký tự điều khiển, dấu phân cách đường dẫn, NTFS stream, tên thiết bị dự phòng, đuôi ngoài .json/.meta. */
const TREE_BAD = /[<>:"/\\|?*\u0000-\u001f\u007f]/;
const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i;
const safeTreeFile = (s) => {
  const n = String(s);
  if (!n || n.length > 160 || n.includes('..') || TREE_BAD.test(n) || RESERVED.test(n)) return false;
  if (/^[. ]/.test(n) || /[. ]$/.test(n)) return false;           // Windows không cho mở đầu/kết thúc bằng chấm hoặc cách
  if (/\s{2,}/.test(n)) return false;                             // đúng khuôn safeFile tạo ra, để hai bên không lệch tên
  return /\.json$/i.test(n) || META_RE.test(n);
};

const validEdition = (s) => /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} ._-]{0,59}$/u.test(String(s)) && !/^[. ]+$/.test(String(s)) && !/[\\/]/.test(String(s));
const validKind = (s) => /^[a-z][a-z0-9_-]{0,39}$/.test(String(s));

// Vùng phải nằm trong REGION_IDS của app (chặn pack tự tạo vùng đất lạ); tên đã được kiểm tra trong danh sách
// ấy nên đương nhiên vẫn nằm trong Data-Collab. ĐƯỢC PHÉP tạo thư mục vùng mới: bản cài đặt mở đầu với
// userData/data trống trơn, bắt vùng phải có sẵn thì không ném nổi pack nào vào.
function gachaKindDir(gRoot, regionIds, region, edition, kind) {
  if (!regionIds.includes(region)) return null;
  if (!validEdition(edition) || !validKind(kind)) return null;
  const d = path.join(gRoot, region, String(edition), String(kind));
  // chặn mọi đường vòng: đích phải nằm TRÚNG bên trong Data-Collab
  const rel = path.relative(gRoot, d).split(path.sep);
  if (rel.length !== 3 || rel[0] !== region || rel.includes('..')) return null;
  try { fs.mkdirSync(d, { recursive: true }); } catch { return null; }
  return d;
}

module.exports = { ingestGacha, restoreRegions, safeTreeFile, normalizeRel, matchKind, stripRoot, guessRegion, gachaKindDir, KINDS, KIND_NAME, GENERIC, ONLINE_FILE };
