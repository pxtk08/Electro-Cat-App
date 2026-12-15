const { app, BrowserWindow, ipcMain, shell, dialog, screen } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL, fileURLToPath } = require('url');
const { SPECIAL_ID, OTHER_ID, OTHER_KINDS, REGION_ALIASES, README_RE, classifyZipName, readZip, extractZip, extractRar } = require('./importer');
const { needsMigration, markMigrated, resolveZip } = require('./trust');
const { createUpdater } = require('./updater');
const { scanVerified, readTrusted, saveManifest, loadTrusted } = require('./integrity');
const { sha256, verifyEntries } = require('./verify');
const { ingestGacha, restoreRegions } = require('./gacha');

// Chỉ cho chạy MỘT bản Electro Cat: mở lần 2 thì bản đó tự thoát, bản đang chạy được đưa lên trước.
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
else app.on('second-instance', () => {
  if (!win || win.isDestroyed()) return;
  if (win.isMinimized()) win.restore(); else if (!win.isVisible()) win.show();
  win.focus();
});

// Bản cài đặt (NSIS): dữ liệu nằm trong userData để KHÔNG bị xóa khi app tự cập nhật / gỡ cài
// (cùng chỗ với installed.json và settings.json). Khi chạy dev: nằm cạnh main.js.
// ELECTROCAT_DATA_DIR: cho phép chạy thử với một thư mục dữ liệu tạm (bài nghiệm thu test-local-subdir.js).
const DATA_DIR = process.env.ELECTROCAT_DATA_DIR
  || (app.isPackaged ? path.join(app.getPath('userData'), 'data') : path.join(__dirname, 'data'));
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch {}

// Loại file: tong = file tổng (Unsplit), le = file chia lẻ (Split), local = đặc sản địa phương (1 pack / 1 đặc sản), cu = file cũ (định dạng trước đây)
const KINDS = ['tong', 'le', 'tele', 'oculi', 'mora', 'local']; // 'cu' đã ngừng hỗ trợ
// Loại riêng của từng vùng (ngoài KINDS): Snezhnaya = Giọt Cảnh Ánh Sinh, Sumeru = Tịnh Quang Vũ (khớp REGION_ONLY_KINDS trong verify.js)
const REGION_EXTRA_KINDS = { Snezhnaya: ['wingdrop'], Sumeru: ['plume'] };
const kindsForRegion = (r) => KINDS.concat(REGION_EXTRA_KINDS[r] || []);
const REGION_IDS = [
  'Mondstadt', 'Dragonspine', 'WindrestPeak', 'Liyue', 'Inazuma', 'Sumeru', 'Fontaine', 'Natlan', 'NodKrai', 'Snezhnaya',
  'Enkanomiya', 'Chasm', 'ChenyuVale', 'SeaOfBygoneEras', 'AncientSacredMountain', 'TempleOfSpace', 'FrostMoon'
];
const LANG_DIRS = {
  vi: 'Tiếng Việt',
  en: 'English',
  ru: 'Русский',
  pt: 'Português',
  zh: '简体中文',
  ja: '日本語',
};
const REGION_DIRS = {
  vi: { Mondstadt: 'Mondstadt', Dragonspine: 'Long Tích Tuyết Sơn', Liyue: 'Liyue', Inazuma: 'Inazuma', Sumeru: 'Sumeru', Fontaine: 'Fontaine', Natlan: 'Natlan', NodKrai: 'Nod-Krai', Snezhnaya: 'Snezhnaya', Enkanomiya: 'Enkanomiya', Chasm: 'Vực Đá Sâu', WindrestPeak: 'Núi Gió Lặng', ChenyuVale: 'Trầm Ngọc Cốc', SeaOfBygoneEras: 'Biển Kỷ Nguyên Cũ', AncientSacredMountain: 'Núi Thánh Viễn Cổ', TempleOfSpace: 'Thần Điện Không Gian', FrostMoon: 'Sương Nguyệt' },
  en: { Mondstadt: 'Mondstadt', Dragonspine: 'Dragonspine', Liyue: 'Liyue', Inazuma: 'Inazuma', Sumeru: 'Sumeru', Fontaine: 'Fontaine', Natlan: 'Natlan', NodKrai: 'Nod-Krai', Snezhnaya: 'Snezhnaya', Enkanomiya: 'Enkanomiya', Chasm: 'The Chasm', WindrestPeak: 'Windrest Peak', ChenyuVale: 'Chenyu Vale', SeaOfBygoneEras: 'Sea of Bygone Eras', AncientSacredMountain: 'Ancient Sacred Mountain', TempleOfSpace: 'Temple of Space', FrostMoon: 'Frost Moon' },
  ru: { Mondstadt: 'Мондштадт', Dragonspine: 'Драконий хребет', Liyue: 'Ли Юэ', Inazuma: 'Инадзума', Sumeru: 'Сумеру', Fontaine: 'Фонтейн', Natlan: 'Натлан', NodKrai: 'Нод-Край', Snezhnaya: 'Снежная', Enkanomiya: 'Энканомия', Chasm: 'Разлом', WindrestPeak: 'Пик ветров', ChenyuVale: 'Долина Чэньюй', SeaOfBygoneEras: 'Море древности', AncientSacredMountain: 'Древняя Священная Гора', TempleOfSpace: 'Храм Пространства', FrostMoon: 'Морозная Луна' },
  pt: { Mondstadt: 'Mondstadt', Dragonspine: 'Espinha do Dragão', Liyue: 'Liyue', Inazuma: 'Inazuma', Sumeru: 'Sumeru', Fontaine: 'Fontaine', Natlan: 'Natlan', NodKrai: 'Nod-Krai', Snezhnaya: 'Snezhnaya', Enkanomiya: 'Enkanomiya', Chasm: 'Despenhadeiro', WindrestPeak: 'Pico do Repouso do Vento', ChenyuVale: 'Vale Chenyu', SeaOfBygoneEras: 'Mar das Eras Passadas', AncientSacredMountain: 'Montanha Sagrada Ancestral', TempleOfSpace: 'Templo do Espaço', FrostMoon: 'Lua Gélida' },
  zh: { Mondstadt: '蒙德', Dragonspine: '龙脊雪山', Liyue: '璃月', Inazuma: '稻妻', Sumeru: '须弥', Fontaine: '枫丹', Natlan: '纳塔', NodKrai: '挪德卡莱', Snezhnaya: '至冬', Enkanomiya: '渊下宫', Chasm: '层岩巨渊', WindrestPeak: '风息山', ChenyuVale: '沉玉谷', SeaOfBygoneEras: '旧日之海', AncientSacredMountain: '远古圣山', TempleOfSpace: '空之神殿', FrostMoon: '霜月' },
  ja: { Mondstadt: 'モンド', Dragonspine: 'ドラゴンスパイン', Liyue: '璃月', Inazuma: '稲妻', Sumeru: 'スメール', Fontaine: 'フォンテーヌ', Natlan: 'ナタ', NodKrai: 'ナド・クライ', Snezhnaya: 'スネージナヤ', Enkanomiya: '淵下宮', Chasm: '層岩巨淵', WindrestPeak: '風止みの山', ChenyuVale: '沈玉の谷', SeaOfBygoneEras: '往日の海', AncientSacredMountain: '古の聖山', TempleOfSpace: '空間の神殿', FrostMoon: '霜月' },
};
const KIND_DIRS = {
  vi: { tong: 'File tổng', le: 'File chia lẻ', tele: 'Điểm tele', oculi: 'Thần đồng', mora: 'Rương Mora', wingdrop: 'Giọt Cảnh Ánh Sinh', plume: 'Tịnh Quang Vũ', local: 'Đặc sản địa phương' },
  en: { tong: 'Master files', le: 'Split files', tele: 'Teleport', oculi: 'Oculi', mora: 'Mora Chests', wingdrop: 'Shadow Wingdrops', plume: 'Plume of Purifying Light', local: 'Local Specialties' },
  ru: { tong: 'Общие файлы', le: 'Раздельные файлы', tele: 'Телепорт', oculi: 'Очи', mora: 'Ящики Моры', wingdrop: 'Тенекрылая капля', plume: 'Оперенье очищающего света', local: 'Местные диковинки' },
  pt: { tong: 'Arquivos completos', le: 'Arquivos divididos', tele: 'Teleporte', oculi: 'Olhos', mora: 'Baús de Mora', wingdrop: 'Gota de Asas Sombrias', plume: 'Plumas da Luz Purificadora', local: 'Especialidades Locais' },
  zh: { tong: '整合文件', le: '拆分文件', tele: '传送锚点', oculi: '神瞳', mora: '摩拉宝箱', wingdrop: '影生翼滴', plume: '净光翎', local: '地方特产' },
  ja: { tong: '統合ファイル', le: '分割ファイル', tele: 'ワープポイント', oculi: '神の目', mora: 'モラ宝箱', wingdrop: '翼影の雫', plume: '浄光の羽根', local: '特産品' },
};
const DIR_TARGET_MAP = new Map();
const normDirKey = (p) => { const r = path.resolve(p); return process.platform === 'win32' ? r.toLowerCase() : r; };
for (const lang of Object.keys(LANG_DIRS)) {
  for (const region of REGION_IDS) {
    for (const kind of kindsForRegion(region)) {
      const dir = path.join(DATA_DIR, LANG_DIRS[lang], REGION_DIRS[lang][region], KIND_DIRS[lang][kind]);
      DIR_TARGET_MAP.set(normDirKey(dir), { region, lang, kind });
    }
  }
}
// Mục đặc biệt "Điểm tele và thần đồng" không chia theo vùng/ngôn ngữ: data/TeleportOculi/<tele|oculi>/
const SPECIAL_KINDS = ['tele', 'oculi'];
// Mục Other: file không thuộc vùng (mora, material, ...): data/Other/<kind>/ - sub-kind lấy từ OTHER_KINDS
const NAME_RE = /^[A-Za-z0-9_-]+$/;
// Mục "File không chính thức": data/Unofficial/<id vùng đất | Other>/<file>.json - người dùng tự phân loại, không chia theo ngôn ngữ
const UNOFFICIAL_ID = 'Unofficial';

// ── Thế giới GachaTool (trứng phục sinh × gachatool.com) ────────────────────────────────
// Data-Collab/<Vùng>/<Bản>/<loại>/<file>.json - cây collab nằm NGOÀI data/, CÙNG CẤP với thư mục
// data (dev: ElectroCat/Data-Collab · bản cài: %APPDATA%/ElectroCat/Data-Collab). Tách hẳn ra riêng để
// luồng sync + verify + sign vốn quét cả data/ không bao giờ đụng tới, và người dùng dễ sao lưu/copy
// cả bộ collab mà không lẫn với dữ liệu chính thức. "Bản" = phiên bản (5.0 / 6.3) hoặc tên khu
// (Narukami, Cao Nguyên Trăng, Toàn vùng) - khác hẳn tầng "ngôn ngữ" của dữ liệu chính thức.
// Bộ này KHÔNG có chữ ký: app liệt kê mọi file như cách vẫn làm với mục Không chính thức,
// không đi qua verify.js / integrity.js / trust.js (chúng giữ nguyên, không nới lỏng gì thêm).
const GACHA_DIR_NAME = 'Data-Collab';
// ELECTROCAT_COLLAB_DIR: nghiệm thu trỏ cây collab sang thư mục tạm, khỏi đụng bộ dữ liệu thật.
const GACHA_ROOT = process.env.ELECTROCAT_COLLAB_DIR
  || path.join(path.dirname(DATA_DIR), GACHA_DIR_NAME);
try { fs.mkdirSync(GACHA_ROOT, { recursive: true }); } catch {}
// một đoạn đường dẫn đơn lẻ an toàn: không rỗng, không '.'/'..', không chứa dấu phân cách
const safeSeg = (s) => !!s && s !== '.' && s !== '..' && !/[\\/]/.test(String(s));
// tên thư mục "loại" của GachaTool: chữ thường, không trùng mã ngôn ngữ 2 chữ cái (nên phân biệt được với lang)
const GACHA_KIND_RE = /^[a-z][a-z0-9_-]*$/;
// file phụ trợ của GachaTool (thứ tự gốc + tên hiển thị): chỉ để sắp xếp/hiển thị, không phải waypoint
const GACHA_META_RE = /^_(?:order|titles)\.meta$/;
// thuộc thế giới GachaTool = nằm trong Data-Collab (so thẳng với GACHA_ROOT, không đi qua data/)
const isGachaPath = (kdir) => !!kdir && isInside(GACHA_ROOT, kdir);

// Thư mục chứa file theo (vùng, ngôn ngữ, loại); trả về null nếu tham số không hợp lệ
function kindDirOf(region, lang, kind) {
  if (!NAME_RE.test(String(region))) return null;
  if (region === SPECIAL_ID) return SPECIAL_KINDS.includes(kind) ? path.join(DATA_DIR, region, kind) : null;
  if (region === OTHER_ID) return NAME_RE.test(String(kind)) ? path.join(DATA_DIR, OTHER_ID, kind) : null;
  if (region === UNOFFICIAL_ID) return NAME_RE.test(String(kind)) ? path.join(DATA_DIR, region, kind) : null;
  // Thế giới GachaTool: `lang` là tên "bản" (5.0 / Narukami / Toàn vùng), không phải mã ngôn ngữ.
  // Chỉ nhận khi thư mục đã tồn tại -> không thể dùng tên bản để tạo đường dẫn tuỳ ý.
  if (!/^[a-z]{2}$/.test(String(lang)) && safeSeg(lang) && GACHA_KIND_RE.test(String(kind))) {
    const g = path.join(GACHA_ROOT, region, lang, kind);
    if (fs.existsSync(g)) return g;
  }
  if (!/^[a-z]{2}$/.test(String(lang)) || !kindsForRegion(region).includes(kind)) return null;
  const lDir = LANG_DIRS[lang] || lang;
  const rDir = (REGION_DIRS[lang] && REGION_DIRS[lang][region]) || region;
  const kDir = (KIND_DIRS[lang] && KIND_DIRS[lang][kind]) || kind;
  return path.join(DATA_DIR, lDir, rDir, kDir);
}

// Thư mục loại của thế giới GachaTool mà một pack thô được phép ghi vào nằm trong gacha.js
// (gachaKindDir của riêng nó): vùng phải thuộc REGION_IDS, mọi đoạn đường dẫn đều được kiểm lại.

let win;

// Kiểm tra p nằm TRONG thư mục dir (không khớp nhầm "data_evil"; không phân biệt hoa/thường trên Windows)
function isInside(dir, p) {
  const norm = (x) => { const r = path.resolve(x); return process.platform === 'win32' ? r.toLowerCase() : r; };
  const d = norm(dir), t = norm(p);
  return t === d || t.startsWith(d + path.sep);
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
// Target mà manifest PHẢI khai báo cho thư mục kdir (suy ra từ đường dẫn tương đối trong data/ hoặc map đa ngôn ngữ)
function targetOfDir(kdir) {
  const mapped = DIR_TARGET_MAP.get(normDirKey(kdir));
  if (mapped) return mapped;
  // cây collab nằm ngoài data/ -> phải suy target từ GACHA_ROOT, không từ DATA_DIR
  if (isGachaPath(kdir)) { const g = path.relative(GACHA_ROOT, kdir).split(path.sep); return { region: g[0], lang: 'vi', edition: g[1] }; }   // manifest v2 (thế giới GachaTool)
  const p = path.relative(DATA_DIR, kdir).split(path.sep);
  if (p[0] === SPECIAL_ID) return { special: p[1] };
  if (p[0] === OTHER_ID) return { other: p[1] };
  return { region: p[0], lang: p[1], kind: p[2] };
}
// Danh sách file đã xác minh trong thư mục loại. Với 'local', mỗi pack nằm trong thư mục con nên
// tên trả về có dạng "<tên pack>/waypoints.json" (file phẳng kiểu cũ vẫn nhận để không ai bị mất dữ liệu).
// async: một thư mục 'local' chứa hàng chục pack, mỗi pack là một lần verify + băm. Nếu làm trọn một mạch
// thì riêng lời gọi này ngốn vài trăm ms liên tục của main process -> đúng lúc người dùng kéo cửa sổ là bị giật.
// Cách xác minh KHÔNG đổi (vẫn scanVerified của integrity.js), chỉ thêm nhịp nhường giữa các pack.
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

// ===== Đặc sản địa phương: MỖI pack nằm trong một thư mục con riêng của loại 'local' =====
// Mọi pack đều khai báo file tên waypoints.json (đúng tên trong chữ ký, không được đổi) nên để chung
// một thư mục thì chúng ghi đè nhau. Thư mục con chỉ là "kệ" chứa cặp file+manifest, không nằm trong
// manifest hay chữ ký -> cách xác minh giữ nguyên, chỉ thêm một tầng đường dẫn.
const LOCAL_KIND = 'local';
const isLocalKindDir = (kdir) => (DIR_TARGET_MAP.get(normDirKey(kdir)) || {}).kind === LOCAL_KIND;
// Target của một thư mục pack: thư mục con không có trong map -> lấy của thư mục loại chứa nó
function targetOfPackDir(dir) {
  return DIR_TARGET_MAP.get(normDirKey(dir)) || DIR_TARGET_MAP.get(normDirKey(path.dirname(dir))) || targetOfDir(dir);
}
// Tên thư mục con hợp lệ từ tên hiển thị của pack (râu ký tự Windows không dùng được); '' = không dùng được
function packDirName(s) {
  const n = String(s || '').replace(/[<>:"|?*\\/\x00-\x1f]/g, ' ').trim().slice(0, 80).replace(/[. ]+$/, '');
  return n && n !== '.' && n !== '..' ? n : '';
}
// 'waypoints.json' -> ['waypoints.json']; 'Glaze Lily/waypoints.json' -> ['Glaze Lily', 'waypoints.json']; sai -> null
function relPackFile(name) {
  const s = String(name || '');
  if (!s || s.length > 240 || s.includes('\\') || s.includes('\0')) return null;
  const parts = s.split('/');
  // chỉ tối đa 1 tầng; mỗi tầng phải là tên thật app tự đặt ra (không '.'/'..'/ký tự Windows cấm)
  if (parts.length > 2 || !parts.every((p) => p && !/^\.+$/.test(p) && packDirName(p) === p)) return null;
  return parts;
}

// Tên hiển thị gợi ý (lấy từ tên thư mục trong zip khi zip chỉ có 1 waypoint tên chung): lưu cạnh dữ liệu trong _titles.meta = { "file.json": "tên" }.
// Chỉ để HIỂN THỊ (không đổi tên file, không nằm trong chữ ký); người dùng vẫn đổi tên tay được như cũ.
const TITLES_FILE = '_titles.meta';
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

// Thứ tự hiển thị + "khu" của các file trong MỘT thư mục loại của GachaTool (không thuộc bất kỳ chữ ký nào):
// _order.meta = { "file.json": 3 } hoặc { "file.json": {"o":3,"a":"Đảo Lempo"} } - "o" = số thứ tự gốc trong
// pack thô, "a" = khu/đảo (tầng thư mục giữa "bản" và "loại") -> renderer dựng hàng chip lọc theo khu.
// Cũng cache theo dấu vân tay file y như _titles.meta: data:scan quét 254 thư mục loại mỗi lần.
const ORDER_FILE = '_order.meta';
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
        out[k] = { o, ...(a ? { a } : {}) };
      }
      if (!Object.keys(out).length) out = null;
    }
  } catch { out = null; }
  if (orderCache.size > 4000) orderCache.clear();
  orderCache.set(dir, { sig, o: out });
  return out;
}

// Giới hạn dung lượng khi import
const JSON_MAX = 20 * 1024 * 1024;
const ANY_MAX = 100 * 1024 * 1024; // mục không chính thức: mọi loại file, tối đa 100MB/file
// Chỉ cho "Xem" các đuôi an toàn; file khác chỉ được hiện trong thư mục, không bị mở
const VIEW_EXT = new Set(['.json', '.txt', '.md', '.log']);

ipcMain.on('get-data-base', (e) => { e.returnValue = pathToFileURL(DATA_DIR).href + '/'; });
// gốc riêng của cây collab (Data-Collab nằm ngoài data/): renderer cần cả URL lẫn tên thư mục để
// dựng khoá tên hiển thị + link "Xem" đúng chỗ, không tự hardcode hai lần.
ipcMain.on('get-collab-info', (e) => { e.returnValue = { base: pathToFileURL(GACHA_ROOT).href + '/', name: GACHA_DIR_NAME }; });
ipcMain.on('get-app-version', (e) => { e.returnValue = app.getVersion(); });

// Ảnh nền tùy chọn: lưu thành file trong userData (không còn nằm trong localStorage)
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

// ===================== Thư mục uni + nút "Dùng" =====================
const SETTINGS_FILE = path.join(app.getPath('userData'), 'settings.json'); // riêng cho từng máy
function loadSettings() { try { return JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')); } catch { return {}; } }
function saveSettings(o) { fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true }); fs.writeFileSync(SETTINGS_FILE, JSON.stringify(o, null, 2)); }
const targetName = () => loadSettings().target || 'waypoints.json'; // tên file waypoint trong thư mục uni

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
  const r = await dialog.showOpenDialog(win, {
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
// =====================================================================

// ===================== Nhịp nhường vòng lặp + biết người dùng đang tương tác =====================
// Trên Windows, lúc kéo/thả cửa sổ thì hệ điều hành chạy một vòng message MODAL ngay trên main thread.
// Electron cũng bơm message trên chính thread đó -> luồng chính đang bận việc nền (quét, xác minh, tải)
// thì message bị xếp hàng, cửa sổ giật theo chuột. Số đo trên dữ liệu thật: một đợt quét lạnh hết ~3,9s
// với từng đợt làm việc dài tới ~40ms, tức gần như KHÔNG có khe hở cho message -> cảm giác "khựng khựng",
// xong một lúc thì mượt (là lúc quét cuối cùng xong). Vì vậy ngoài việc cắt nhỏ, việc nền CÒN TỰ TẠM DỪNG
// khi nhận ra người dùng đang kéo cửa sổ, rồi chạy tiếp sau khi tay rời chuột.
// Không đổi chút nào về NỘI DUNG công việc, chỉ đổi THỜI ĐIỂM chạy.
const SLICE_MS = 8;         // ngân sách một burst của main process
const UI_QUIET = 400;       // ms: còn tương tác trong khoảng này thì coi như người dùng đang dùng app
const UI_PAUSE_MAX = 6000;  // ms: nhưng không nhịn vô hạn (kéo mãi cũng phải quét xong)
const IDLE_QUIET = 1600, IDLE_MAX = 20000;
let lastUiBeat = Date.now();
const noteUi = () => { lastUiBeat = Date.now(); };
const uiBusy = () => Date.now() - lastUiBeat < UI_QUIET;
// Bộ nhường việc: gọi `await slice()` sau mỗi đơn vị việc. Quá ngân sách thì trả luồng cho libuv;
// đang có tương tác thì ngồi chờ thêm (mỗi 120ms ngó lại), tối đa UI_PAUSE_MAX cho một đợt.
function makeSlicer() {
  let t0 = Date.now(), tPause = 0;
  return async () => {
    if (Date.now() - t0 > SLICE_MS) { await new Promise((r) => setImmediate(r)); t0 = Date.now(); }
    while (uiBusy() && (!tPause || Date.now() - tPause < UI_PAUSE_MAX)) {
      if (!tPause) tPause = Date.now();
      await new Promise((r) => setTimeout(r, 120));
    }
  };
}
// idleWait: việc nền NẶNG (đồng bộ dữ liệu, tải bản mới) đợi hẳn lúc im lặng ~1,6s, nhịn tối đa 20s
function idleWait() {
  return new Promise((res) => {
    const t0 = Date.now();
    const tick = () => (!win || win.isDestroyed() || Date.now() - lastUiBeat >= IDLE_QUIET || Date.now() - t0 >= IDLE_MAX)
      ? res() : setTimeout(tick, 150);
    tick();
  });
}

// ===================== Quét thư mục data + kéo thả file =====================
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
const listDir = (d) => { try { return fs.readdirSync(d, { withFileTypes: true }); } catch { return []; } };

// ── Cache cho data:scan (chạy mỗi lần cửa sổ lấy lại focus) ─────────────────────────────────────
// Trước đây mỗi lần quét: đọc + JSON.parse mọi file để đếm điểm, và xác minh chữ ký/sha256 lại từ đầu, tất cả đồng bộ
// trên main process. Giờ chỉ làm lại khi file thật sự đổi (so kích thước + thời gian sửa).
// Lưu ý: cache chỉ ảnh hưởng việc LIỆT KÊ. Nút "Dùng" (uni:use) vẫn đọc + xác minh lại hash ngay lúc dùng (readTrusted).
const pointsCache = new Map(); // đường dẫn file -> { sig, n }
const pointSig = (full) => { try { const s = fs.statSync(full); return s.size + ':' + s.mtimeMs + ':' + s.ctimeMs; } catch { return ''; } };
// Số điểm waypoint CHỈ ĐỂ HIỂN THỊ, không nằm trong bất kỳ quyết định tin cậy nào -> được lưu ra đĩa.
// Lý do: ~640 file json ≈ 33MB, đọc + parse lại hết mỗi lần mở app tốn ~2s trên main process, đúng lúc
// người dùng vừa thấy cửa sổ. File đổi cỡ/mtime/ctime thì sig lệch, tự tính lại; mục trỏ file đã mất bị bỏ khi ghi.
const POINTS_FILE = path.join(app.getPath('userData'), 'points-cache.json');
let diskPoints = null, pointsDirty = false, pointsTimer = 0;
function loadDiskPoints() {
  if (diskPoints) return;
  try {
    const j = JSON.parse(fs.readFileSync(POINTS_FILE, 'utf8'));
    diskPoints = j && typeof j === 'object' && !Array.isArray(j) && Object.keys(j).length <= 6000 ? j : {};
  } catch { diskPoints = {}; }
}
function flushPoints() {
  clearTimeout(pointsTimer); pointsTimer = 0;
  if (!pointsDirty || !diskPoints) return;
  const o = {};
  for (const k of Object.keys(diskPoints)) { try { if (fs.statSync(k).isFile()) o[k] = diskPoints[k]; } catch {} }
  pointsDirty = false; diskPoints = o;
  try { fs.writeFileSync(POINTS_FILE, JSON.stringify(o)); } catch {}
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
// Dọn cache XÁC MINH trước mỗi đợt kiểm tra cập nhật: kết quả của đợt trước KHÔNG được dùng lại,
// mỗi đợt đều verify lại chữ ký + băm lại hash từ đầu. Trong cùng một đợt, hàng chục zip trỏ về 1 thư mục
// -> chỉ phải xác minh 1 lần (đó là phần tiết kiệm). pointsCache KHÔNG dọn ở đây: nó chỉ là số điểm hiển thị,
// tự invalidate theo cỡ file + thời gian sửa, dọn nó sẽ bắt app đọc/parse lại toàn bộ .json không cần thiết.
// Cache chỉ sống trong RAM tiến trình, tắt app là mất; nút "Dùng" (uni:use) vẫn đọc + verify lại hash ngay lúc bấm.
// hasDataSlice cũng lập lại để đợt mới không dùng dở slicer của đợt cũ (ngân sách thời gian đã cạn).
function clearVerifyCache() { officialCache.clear(); hasDataSlice = makeSlicer(); }

// Trả về { files: {Vùng: {lang: {tong:[{file,points}], le:[...], cu:[...]}}}, readmes: {...} }
// Riêng mục TeleportOculi: files.TeleportOculi = { _: { tele:[...], oculi:[...] } }
// all = true (mục không chính thức): liệt kê mọi file; file không phải .json có points = null
// slice: bộ nhường vòng lặp dùng chung cho cả đợt quét (doScan truyền vào) -> không có thư mục nào bị đo
// thành một burst dài, kể cả thư mục 'local' hàng chục pack hay thư mục chia lẻ hàng trăm file.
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
  if (order) for (const r of rows) { const o = order[r.file]; if (o) { r.ord = o.o; if (o.a) r.area = o.a; } }
  if (!order) return rows.sort(byName);
  // có thứ tự gốc của pack (_order.meta) -> giữ nguyên nó, file chưa được đánh số xếp sau theo tên
  return rows.sort((a, b) => ((a.ord == null ? 1e9 : a.ord) - (b.ord == null ? 1e9 : b.ord)) || byName(a, b));
}
// Tìm file README trong 1 thư mục (nếu có)
function findReadme(dir) {
  const e = listDir(dir).find((x) => x.isFile() && README_RE.test(x.name));
  return e ? e.name : null;
}
// data:scan chạy ASYNC + chia nhỏ: trước đây quét đồng bộ ~1000 thư mục làm tiến trình chính đứng hình,
// nếu trùng lúc cửa sổ đang mở lại từ thu nhỏ thì khung hiện TRẮNG. Giờ cứ ~8ms lại nhường vòng lặp cho cửa sổ vẽ.
let scanInFlight = null, lastScan = null;
// (SLICE_MS + makeSlicer ở mục "Nhịp nhường vòng lặp" phía trên, dùng chung cho quét/di dời/kiểm tra cập nhật)
// Lần quét đầu tiên đã xong chưa -> việc nền đợi cái này để không hai đợt xác minh chồng lên nhau.
let markFirstScan;
const firstScanDone = new Promise((r) => { markFirstScan = r; });
// Migration pack đặc sản chạy SAU khi cửa sổ hiện (không chặn lúc mở); data:scan phải đợi nó xong
// để không liệt kê trạng thái nửa vời (một nửa pack đã dời, một nửa chưa).
let localMig = null;
ipcMain.handle('data:scan', async () => {
  if (localMig) await localMig;                                             // dời pack xong mới quét
  if (scanInFlight) return scanInFlight;                                   // đang quét thì dùng chung kết quả, không quét chồng
  if (lastScan && win && !win.isDestroyed() && (win.isMinimized() || !win.isVisible())) return lastScan; // đang thu nhỏ: không quét
  scanInFlight = doScan().then((r) => { lastScan = r; markFirstScan(); return r; }).finally(() => { scanInFlight = null; });
  return scanInFlight;
});
async function doScan() {
  const slice = makeSlicer();
  const files = {}, readmes = {}; // readmes: "Vùng|lang|loại" -> tên file README
  const unoffDir = path.join(DATA_DIR, UNOFFICIAL_ID);
  if (fs.existsSync(unoffDir)) {
    files[UNOFFICIAL_ID] = { _: {} };
    for (const l of listDir(unoffDir)) {
      if (l.isDirectory() && NAME_RE.test(l.name)) { await slice(); files[UNOFFICIAL_ID]._[l.name] = await scanKind(path.join(unoffDir, l.name), true, slice); }
    }
  }
  const otherDir = path.join(DATA_DIR, OTHER_ID);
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
  for (const rd of listDir(GACHA_ROOT)) {
    if (!rd.isDirectory() || !NAME_RE.test(rd.name)) continue;
    const rDir = path.join(GACHA_ROOT, rd.name);
    gFiles[rd.name] = {};
    for (const ed of listDir(rDir)) {
      if (!ed.isDirectory() || !safeSeg(ed.name)) continue;
      const eDir = path.join(rDir, ed.name);
      gFiles[rd.name][ed.name] = {};
      for (const kd of listDir(eDir)) {
        if (!kd.isDirectory() || !GACHA_KIND_RE.test(kd.name)) continue;
        await slice();
        const kdir = path.join(eDir, kd.name);
        gFiles[rd.name][ed.name][kd.name] = await scanKind(kdir, true, slice);
        const rm = findReadme(kdir); if (rm) gReadmes[`${rd.name}|${ed.name}|${kd.name}`] = rm;
      }
    }
  }
  return { files, readmes, worlds: { gacha: { files: gFiles, readmes: gReadmes } } };
}

// Ghi 1 file vào thư mục đích, trả về 'added' hoặc 'updated'
function writeInto(destDir, name, data) {
  fs.mkdirSync(destDir, { recursive: true });
  const dest = path.join(destDir, name);
  const existed = fs.existsSync(dest);
  const tmp = dest + '.' + process.pid + '.tmp';
  try { fs.writeFileSync(tmp, data); fs.renameSync(tmp, dest); }
  catch (err) { try { fs.rmSync(tmp, { force: true }); } catch {} throw err; }
  return existed ? 'updated' : 'added';
}

// Migration một lần: importPaths chỉ ĐÁNH DẤU đã dùng; cờ migrated_v2 được ghi sau khi cả đợt (kéo thả / sync) kết thúc,
// để updater (ghi installed.json) không ghi đè mất cờ và các zip trong cùng một đợt đều được hưởng migration.
let migrationPending = false;
function closeMigration() { if (migrationPending) { migrationPending = false; saveMigrated(); } }

// ===================== Bundle: zip chứa zip (web đóng gói nguyên thư mục) =====================
// Có trang tải về gom cả mục "Liyue/en/…" của kho dữ liệu thành MỘT zip, nên pack thật (đã ký)
// bị nằm LỒNG một tầng bên trong. Bản thân bundle không có chữ ký -> app không thể coi nó là pack
// chính thức, nhưng bên trong lại đúng là các pack đã ký. Vì vậy: zip nào KHÔNG có chữ ký hợp lệ ở gốc,
// KHÔNG có .json nào, mà có >=1 .zip con -> tạm bóc đúng MỘT tầng rồi đưa từng zip con qua
// ĐÚNG đường xử lý cũ (zip con vẫn phải tự có chữ ký hợp lệ mới vào mục chính thức; không có -> Unofficial
// y như cũ). Zip con KHÔNG được bóc tiếp, có giới hạn số gói + tổng cỡ, và thư mục tạm bị xóa cuối đợt.
// Không nới lỏng thêm bất kỳ quy tắc xác minh nào: verify.js / trust.js / integrity.js giữ nguyên.
const BUNDLE_MAX_ITEMS = 200;                // số zip con tối đa trong một bundle
const BUNDLE_MAX_ONE = 100 * 1024 * 1024;    // cỡ tối đa một zip con sau giải nén (khớp ANY_MAX của importer)
const BUNDLE_MAX_ALL = 300 * 1024 * 1024;    // tổng cỡ tối đa mọi zip con của một bundle
// Giữ ĐÚNG tên pack (app phân loại theo tên file), chỉ thay ký tự không hợp lệ trên Windows
const zipSafeName = (s) => {
  const stem = path.basename(String(s)).replace(/\.(zip|rar)$/i, '');
  return (stem.replace(/[<>:"|?*\x00-\x1f/\\]/g, '_').trim() || 'pack') + '.zip';
};
// Nhận diện bundle từ entries đã đọc (không giải nén gì): trả về danh sách zip con, hoặc null
function bundleOf(entries) {
  const inners = [];
  for (const e of entries) {
    if (e.isDir || /(^|\/)(__MACOSX|\.)/.test(e.name)) continue;
    if (/\.json$/i.test(e.name)) return null;   // có .json -> zip thường, giữ nguyên hành vi cũ
    if (/\.zip$/i.test(e.name)) inners.push(e);
  }
  if (!inners.length || inners.length > BUNDLE_MAX_ITEMS) return null;
  return inners;
}
// Viết các zip con ra thư mục tạm, MỖI gói một thư mục riêng để giữ nguyên tên file của nó
function expandBundle(inners) {
  let root;
  try { root = fs.mkdtempSync(path.join(app.getPath('temp'), 'electrocat-bundle-')); }
  catch { return null; } // %TEMP% ghi không được: coi như không phải bundle, đối xử như zip thường
  const paths = [];
  let sum = 0, overflow = false;
  for (let i = 0; i < inners.length; i++) {
    let buf;
    try { buf = inners[i].read(BUNDLE_MAX_ONE); } catch { continue; } // zip con hỏng/quá cỡ: bỏ nó, gói khác vẫn vào
    sum += buf.length;
    if (sum > BUNDLE_MAX_ALL) { overflow = true; break; }
    const dir = path.join(root, String(i));
    const file = path.join(dir, zipSafeName(inners[i].name));
    try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, buf); paths.push(file); } catch {}
  }
  if (!paths.length) { try { fs.rmSync(root, { recursive: true, force: true }); } catch {} return overflow ? { error: 'toobig' } : null; }
  return { paths, root, overflow };
}

// Kéo thả:
//  - .zip  -> tự giải nén và phân loại theo TÊN FILE (vùng / ngôn ngữ / loại), bỏ qua mục đang chọn
//  - .json -> data/<Vùng>/<lang>/<kind>/ (mục đang chọn)
// Trả về { added, updated, failed, zips:[{zip,region,lang,kind,special,added,updated}], zipFailed:[{zip,code}] }
function importPaths(region, lang, kind, paths, opts = {}) {
  const res = { added: [], updated: [], failed: [], zips: [], zipFailed: [], bundled: [] };
  let migrationUsed = false; // đã dùng quyền "migration một lần" (bỏ qua chữ ký) trong lần import này
  const list = Array.isArray(paths) ? paths : [];
  const manual = region === UNOFFICIAL_ID; // mục không chính thức: người dùng tự chọn tab, zip cũng vào thẳng tab đó
  const hasLoose = manual || list.some((p) => !/\.zip$/i.test(String(p)));
  const looseDir = kindDirOf(region, lang, kind);
  if (hasLoose && !looseDir) return { error: 'Tham số không hợp lệ.' };

  // Hàng đợi động: bóc bundle thì các zip con được cắm NGAY vào để đi qua đúng vòng xử lý bên dưới
  const queue = list.map(String);
  const innerZip = new Set(), tmpRoots = new Set();

  for (let qi = 0; qi < queue.length; qi++) {
    const p = queue[qi];
    const name = path.basename(p);
    try {
      if (!name || !fs.statSync(p).isFile()) { res.failed.push(name || p); continue; }
      const ext = path.extname(name).toLowerCase();

      if (ext === '.zip') {
        // ── Bundle web (zip không ký, không .json, toàn zip con) -> bóc đúng MỘT tầng ──
        // updater (opts.officialOnly) không đi đường này: file từ GitHub đã được so sha256 theo manifest.
        if (!opts.officialOnly && !innerZip.has(p)) {
          let inners = null;
          try { const es = readZip(p); inners = verifyEntries(es) ? null : bundleOf(es); } catch { inners = null; }
          if (inners) {
            const got = expandBundle(inners);
            if (got && got.error) { res.zipFailed.push({ zip: name, code: got.error }); continue; }
            if (got) {
              if (got.overflow) res.zipFailed.push({ zip: name, code: 'toobig' }); // phần vượt bị bỏ, phần đã bóc vẫn vào
              tmpRoots.add(got.root);
              res.bundled.push({ zip: name, inner: got.paths.length });
              for (const q of got.paths) innerZip.add(q);
              queue.splice(qi + 1, 0, ...got.paths);
              continue;
            }
          }
        }
        // ── Kiểm tra chữ ký (trust.js) ──────────────────────────────────────
        // Mục không chính thức (manual): zip tên chuẩn → tự redirect lên chính thức (giữ hành vi cũ).
        // Mục chính thức: zip BẮT BUỘC có chữ ký hợp lệ, nếu không → Unofficial/Other.
        // Migration lần đầu (isMigration): bỏ qua yêu cầu chữ ký một lần duy nhất.
        let c = classifyZipName(name), asManual = false, dest = null;
        if (manual) { if (c.error) { c = { region, lang: null, kind }; asManual = true; } else c.redirected = true; }
        if (c.error) { res.zipFailed.push({ zip: name, code: c.error }); continue; }

        // Kiểm tra chữ ký nếu đây là zip chính thức (không phải manual asManual)
        if (!asManual) {
          // Migration chỉ áp dụng cho import từ updater (opts.officialOnly), KHÔNG bao giờ cho kéo thả
          const isMigration = opts.officialOnly === true && needsMigration(loadState());
          if (isMigration) migrationUsed = true;
          dest = resolveZip(p, readZip, extractZip, isMigration);
          if (dest.error) { res.zipFailed.push({ zip: name, code: 'read_error' }); continue; }
          if (!dest.official && opts.officialOnly) { res.zipFailed.push({ zip: name, code: 'unsigned' }); continue; }
          if (!dest.official) {
            // Chữ ký sai / không có → Unofficial/Other
            c = { region: UNOFFICIAL_ID, lang: null, kind: manual ? kind : 'Other' }; // đang ở tab Unofficial thì giữ đúng tab đã chọn
            asManual = true;
          } else if (!dest.migrated) {
            // Chữ ký hợp lệ → dùng target từ manifest (đáng tin hơn tên file)
            if (dest.special) { c = { other: dest.special }; }
            else if (dest.other) { c = { other: dest.other }; }
            else { c = { region: dest.region, lang: dest.lang, kind: dest.kind }; }
          }
          // Nếu dest.migrated: dùng c từ classifyZipName như bình thường (migration mode)
          // Sau migration: đánh dấu ngay lần đầu (saveState đây dùng updater's stateFile; migration riêng)
        }

        const destDir = asManual ? (kindDirOf(UNOFFICIAL_ID, '', c.kind || 'Other') || looseDir)
          : c.special ? kindDirOf(OTHER_ID, '', c.special)
          : c.other   ? kindDirOf(OTHER_ID, '', c.other)
          : kindDirOf(c.region, c.lang, c.kind);

        let ex;
        try { ex = extractZip(p, [targetName()], { all: asManual }); }
        catch (err) { res.zipFailed.push({ zip: name, code: err.code || 'bad' }); continue; }
        if (!ex.jsons.length) { res.zipFailed.push({ zip: name, code: 'empty' }); continue; }

        // Đặc sản địa phương: mỗi pack một thư mục con riêng (tất cả đều khai báo 'waypoints.json',
        // chung một thư mục thì ghi đè nhau). Tên thư mục = tên hiển thị lấy từ thư mục trong zip.
        let wdir = destDir;
        if (!asManual && isLocalKindDir(destDir)) {
          const sub = packDirName(ex.title || path.basename(name, path.extname(name)));
          if (sub) wdir = path.join(destDir, sub);
        }

        const r = { zip: name, region: (c.special || c.other) ? OTHER_ID : c.region, lang: c.lang || null, kind: c.special || c.other || c.kind, added: 0, updated: 0, redirected: !!c.redirected };
        if (!asManual) { // dọn file .json cũ không còn trong zip chính thức mới (vd: đổi Chests.json -> Chest.json)
          const keep = new Set(ex.jsons.map((f) => f.name.toLowerCase()));
          for (const e of listDir(wdir)) {
            if (e.isFile() && e.name.toLowerCase().endsWith('.json') && !keep.has(e.name.toLowerCase())) {
              try { fs.rmSync(path.join(wdir, e.name), { force: true }); } catch {}
            }
          }
        }
        for (const f of ex.jsons) r[writeInto(wdir, f.name, f.data)]++;
        if (ex.readme) { // thay README cũ (kể cả khác đuôi) bằng README của zip mới
          for (const e of listDir(wdir)) if (e.isFile() && README_RE.test(e.name)) { try { fs.rmSync(path.join(wdir, e.name), { force: true }); } catch {} }
          writeInto(wdir, ex.readme.name, ex.readme.data);
        }
        if (!asManual) setPackTitle(wdir, ex); // tên hiển thị theo thư mục trong zip (nếu có)
        // Lưu manifest + chữ ký vào thư mục chính thức để chứng thực
        if (!asManual && dest && dest.manifestBuf && dest.sigBuf) {
          saveManifest(wdir, dest.manifestBuf, dest.sigBuf);
        }
        res.zips.push(r);
        continue;
      }

      const isJson = ext === '.json';
      // Khóa cứng: Mục chính thức KHÔNG nhận file rời (loose files) trực tiếp!
      // Mọi file rời thả vào mục chính thức sẽ tự động định tuyến sang Unofficial để tránh lách luật.
      let targetDir = looseDir;
      let looseRedirected = false;
      if (!manual) {
        const unoffKind = (region && NAME_RE.test(region) && region !== SPECIAL_ID && region !== OTHER_ID) ? region : 'Other';
        targetDir = kindDirOf(UNOFFICIAL_ID, '', unoffKind);
        looseRedirected = true;
      }
      if (!targetDir) { res.failed.push(name); continue; }
      if (fs.statSync(p).size > (manual ? ANY_MAX : JSON_MAX)) { res.failed.push(name); continue; }
      if (isJson) {
        try { JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); } catch { res.failed.push(name); continue; }
      }
      const st = writeInto(targetDir, name, fs.readFileSync(p));
      res[st].push(looseRedirected ? (name + ' -> Unofficial/' + ((region && NAME_RE.test(region) && region !== SPECIAL_ID && region !== OTHER_ID) ? region : 'Other')) : name);
    } catch { res.failed.push(name); }
  }
  // Zip con chỉ sống trong thư mục tạm: import xong là dọn sạch, không để rác trong %TEMP%
  for (const r of tmpRoots) { try { fs.rmSync(r, { recursive: true, force: true }); } catch {} }
  if (migrationUsed) migrationPending = true; // cờ được ghi ở closeMigration() khi cả đợt import/sync đã xong
  return res;
}
// .rar: giải nén bất đồng bộ (node-unrar-js), xử lý giống .zip. Các file còn lại đi qua importPaths như cũ
async function importRarFile(res, region, lang, kind, p) {
  const name = path.basename(String(p));
  try {
    if (!fs.statSync(p).isFile()) { res.failed.push(name); return; }
    const manual = region === UNOFFICIAL_ID;
    let c = classifyZipName(name);
    // File .rar KHÔNG THỂ có chữ ký Ed25519 hợp lệ -> luôn đưa vào mục Unofficial
    const unoffKind = (c.region && NAME_RE.test(c.region) && c.region !== SPECIAL_ID && c.region !== OTHER_ID)
      ? c.region : (manual ? kind : 'Other');
    const destDir = kindDirOf(UNOFFICIAL_ID, '', unoffKind);
    if (!destDir) { res.zipFailed.push({ zip: name, code: 'bad' }); return; }

    let ex;
    try { ex = await extractRar(p, [targetName()], { all: true }); }
    catch (err) { console.error('[rar]', name, err); res.zipFailed.push({ zip: name, code: err.code || 'bad' }); return; }
    if (!ex.jsons.length) { res.zipFailed.push({ zip: name, code: 'empty' }); return; }

    const r = { zip: name, region: UNOFFICIAL_ID, lang: null, kind: unoffKind, added: 0, updated: 0, redirected: !manual };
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
ipcMain.handle('data:import', async (_e, region, lang, kind, paths) => { try { if (localMig) await localMig; return await importWithRar(region, lang, kind, paths); } finally { closeMigration(); } });

// Ném pack THÔ của gachatool.com (zip / rar / thư mục) vào Data-Collab: gacha.js bóc
// cấu trúc thư mục thành Vùng -> Bản -> Loại. KHÔNG ký, KHÔNG xác minh, KHÔNG đụng cây dữ liệu chính thức.
ipcMain.handle('gacha:ingest', async (_e, region, paths) => {
  try { if (localMig) await localMig; return await ingestGacha({ dataDir: DATA_DIR, gachaRoot: GACHA_ROOT, regionIds: REGION_IDS, region, paths }); }
  finally { lastScan = null; }   // vừa ghi xong: lần quét kế phải thấy dữ liệu mới
});

// ===================== Đổi tên hiển thị (chỉ trong app, không đụng tới file thật) =====================
// Lưu trong settings.json (riêng từng máy): names = { "đường/dẫn/tương/đối/trong/data": "tên hiển thị" }
// File của thế giới collab KHÔNG nằm trong data/ -> khoá của chúng tính từ Data-Collab và mở đầu bằng
// chính tên thư mục ấy, khớp đúng relDir() của renderer (không ai bị mất tên đã đổi khi cây collab dời chỗ).
const aliasKey = (full) => isInside(GACHA_ROOT, full)
  ? GACHA_DIR_NAME + '/' + path.relative(GACHA_ROOT, full).split(path.sep).join('/')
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
// Chuyển tên hiển thị đã đổi sang đường dẫn mới khi file được di chuyển
function moveAlias(oldFull, newFull) {
  try {
    const st = loadSettings(), ok = aliasKey(oldFull), nk = aliasKey(newFull);
    if (st.names && Object.prototype.hasOwnProperty.call(st.names, ok)) { st.names[nk] = st.names[ok]; delete st.names[ok]; saveSettings(st); }
  } catch {}
}
// Đổi chỗ cây collab (data/GachaTool -> Data-Collab): tên hiển thị người dùng đã đổi tay nằm trong
// settings.json theo khoá mở đầu 'GachaTool/' -> đổi sang 'Data-Collab/' để không ai bị mất tên cũ.
// Chạy MỘT lần lúc mở app, không đụng bất kỳ khoá nào của dữ liệu chính thức.
(function migrateCollabAliasKeys() {
  try {
    const st = loadSettings(); if (!st.names || typeof st.names !== 'object') return;
    const OLD = 'GachaTool/'; let n = 0;
    for (const k of Object.keys(st.names)) {
      if (!k.startsWith(OLD)) continue;
      const nk = GACHA_DIR_NAME + '/' + k.slice(OLD.length);
      if (!Object.prototype.hasOwnProperty.call(st.names, nk)) st.names[nk] = st.names[k];
      delete st.names[k]; n++;
    }
    if (n) saveSettings(st);
  } catch {}
})();
ipcMain.handle('names:get', () => { const n = loadSettings().names; return n && typeof n === 'object' ? n : {}; });
ipcMain.handle('names:set', (_e, key, name) => {
  key = String(key); name = String(name == null ? '' : name).trim().slice(0, 120);
  if (!key.includes('/') || key.length > 400 || key.includes('..')) return { error: 'Tham số không hợp lệ.' };
  const st = loadSettings();
  const names = st.names && typeof st.names === 'object' ? st.names : {};
  if (name) names[key] = name; else delete names[key]; // tên rỗng = quay về tên gốc
  st.names = names; saveSettings(st);
  return { ok: true, names };
});

// Xóa file: chuyển vào Thùng rác (khôi phục được). kind = tong|le|cu|tele|oculi (hoặc tab của mục không chính thức)
// file có thể là '<tên pack>/waypoints.json' (đặc sản); xóa xong thì dọn thư mục pack đã trống
ipcMain.handle('data:delete', async (_e, region, lang, kind, files) => {
  if (localMig) await localMig; // đang dời pack thì chờ: xóa/trống thư mục giữa chừng dễ nhầm kết quả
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
      const canon = (region === SPECIAL_ID || region === OTHER_ID || region === UNOFFICIAL_ID)
        ? `${region}/${kind}/${name}` : `${region}/${lang}/${kind}/${name}`;
      dropAlias(full, canon);
    }
    catch { res.failed.push(name); }
  }
  return res;
});

// Thư mục pack đặc sản không còn file .json nào (vừa xóa file cuối) -> xóa nốt manifest/chữ ký rồi xóa thư mục
function removeEmptyPack(p) {
  try {
    const es = listDir(p);
    if (es.some((e) => e.isFile() && /\.json$/i.test(e.name) && !/\.\d+\.tmp$/.test(e.name))) return;
    for (const e of es) if (e.isFile()) { try { fs.rmSync(path.join(p, e.name), { force: true }); } catch {} }
    try { fs.rmdirSync(p); } catch {}
  } catch {}
}

// Di chuyển file giữa các tab của mục "File không chính thức" (chỉ trong mục này)
ipcMain.handle('data:move', (_e, fromKind, toKind, files) => {
  const from = kindDirOf(UNOFFICIAL_ID, '', fromKind), to = kindDirOf(UNOFFICIAL_ID, '', toKind);
  if (!from || !to || from === to || !Array.isArray(files) || files.length > 1000) return { error: 'Tham số không hợp lệ.' };
  const res = { moved: [], exists: [], failed: [] };
  for (const f of files) {
    const name = String(f), src = path.join(from, name), dest = path.join(to, name);
    try {
      if (!name || path.basename(name) !== name || !isInside(from, src) || !fs.statSync(src).isFile()) { res.failed.push(name); continue; }
      if (fs.existsSync(dest)) { res.exists.push(name); continue; } // không ghi đè file cùng tên
      fs.mkdirSync(to, { recursive: true });
      try { fs.renameSync(src, dest); }
      catch (err) { if (err.code !== 'EXDEV') throw err; fs.copyFileSync(src, dest); fs.rmSync(src, { force: true }); }
      moveAlias(src, dest);
      res.moved.push(name);
    } catch { res.failed.push(name); }
  }
  return res;
});

// Đọc file văn bản (README, .txt, .md, .log) để hiện trong app; tối đa 256 KB
const READ_EXT = new Set(['.txt', '.md', '.log']);
ipcMain.handle('data:read', (_e, region, lang, kind, file) => {
  const dir = kindDirOf(region, lang, kind);
  // file = 'README.txt' hoặc '<tên pack>/README.txt' (README của pack đặc sản nằm trong thư mục pack)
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

// Nút "Mở thư mục dữ liệu": mở đúng gốc của NGUỒN đang xem - data/ của Electro Cat, Data-Collab/ của GachaTool
// (cây collab nằm ngoài data/ nên nếu luôn mở data/ thì người dùng không còn đường tới nó chỉ bằng một click).
ipcMain.handle('data:open', (_e, collab) => { shell.openPath(collab ? GACHA_ROOT : DATA_DIR); return { ok: true }; });
// =====================================================================

function createWindow() {
  // Kích thước mặc định vừa vặn màn hình người dùng (tối đa 1280×820, tối thiểu 1080×680 nếu màn hình đủ lớn).
  // Ở ngưỡng tối thiểu này header, 7 tab Snezhnaya và tiêu đề dài đều hiển thị đủ không bị vỡ bố cục.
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
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  // Chặn thu nhỏ dưới ngưỡng tối thiểu và rung nhẹ cửa sổ để nhắc nhở người dùng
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
  // Kéo cửa sổ / đổi kích thước / thu phóng / gõ phím / lăn chuột = đang tương tác -> việc nền nhường
  for (const ev of ['move', 'resize', 'restore', 'minimize', 'maximize', 'focus', 'show']) win.on(ev, noteUi);
  win.webContents.on('before-input-event', noteUi);
  // Nút "Xem": mở file bằng chương trình mặc định của máy
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//i.test(url)) { shell.openExternal(url); return { action: 'deny' }; }
    if (url.startsWith('file:')) {
      try {
        const p = fileURLToPath(url);
        if ((isInside(DATA_DIR, p) || isInside(GACHA_ROOT, p)) && fs.existsSync(p)) {
          if (VIEW_EXT.has(path.extname(p).toLowerCase())) shell.openPath(p);
          else shell.showItemInFolder(p); // file lạ/.exe…: chỉ hiện trong thư mục, không mở (tránh bị chạy)
        }
      } catch {}
    }
    return { action: 'deny' };
  });
  // Chặn mọi kiểu zoom: chụm 2 ngón, Ctrl + lăn chuột, Ctrl +/-/0, và menu View > Zoom
  win.webContents.setVisualZoomLevelLimits(1, 1);
  win.webContents.on('zoom-changed', () => win.webContents.setZoomLevel(0));
  win.webContents.on('dom-ready', () => { win.webContents.setZoomFactor(1); }); // xóa mức zoom cũ mà Chromium đã nhớ từ trước
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && (input.control || input.meta) && ['+', '-', '=', '_', '0'].includes(input.key)) e.preventDefault();
  });
  if (app.isPackaged) win.removeMenu(); // bản cài đặt: bỏ menu ẩn (Alt) để không còn đường Zoom/F11 qua menu
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  // Chỉ hiện cửa sổ khi trang đã vẽ xong khung đầu (màn khởi động trong trang)
  // Windows hay lóe nền trắng của chính khung cửa sổ ngay lúc win.show(), trước khi khung hình đầu kịp lên → hiện cửa sổ ở độ trong suốt 0 rồi mờ dần vào
  const showWin = async () => {
    if (!win || win.isDestroyed() || win.isVisible()) return;
    win.setOpacity(0);
    win.show();
    // Quay video thấy: sau win.show() khung vẫn TRẮNG ~0.4s rồi mới sang tối → 160ms cũ không đủ, trắng bị mờ dần vào.
    // Giữ độ trong suốt 0 cho tới khi trang đã vẽ được vài khung hình THẬT khi cửa sổ đang hiện + chờ thêm SHOW_SETTLE.
    const SHOW_SETTLE = 500; // ms · còn lóe trắng thì tăng số này
    const t0 = Date.now();
    try {
      await Promise.race([
        win.webContents.executeJavaScript('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))'),
        new Promise(r => setTimeout(r, 1500))
      ]);
    } catch {}
    await new Promise(r => setTimeout(r, Math.max(0, SHOW_SETTLE - (Date.now() - t0))));
    if (!win || win.isDestroyed()) return;
    // hiệu ứng khởi động đã chạy lúc cửa sổ còn vô hình → chạy lại từ đầu để người dùng thấy trọn vẹn (bỏ qua nếu người dùng đã tắt Hoạt ảnh mở đầu)
    try { await win.webContents.executeJavaScript("document.documentElement.dataset.intro!=='off'&&document.getElementById('splash')&&document.getElementById('splash').getAnimations({subtree:true}).forEach(a=>{try{a.currentTime=0}catch(e){}})"); } catch {}
    let o = 0;
    const t = setInterval(() => {
      if (!win || win.isDestroyed()) return clearInterval(t);
      o = Math.min(1, o + 0.08);           // ~200ms mờ dần
      win.setOpacity(o);
      if (o >= 1) clearInterval(t);
    }, 16);
  };
  win.once('ready-to-show', showWin);

  // ── Chống lóe trắng khi mở lại từ thu nhỏ ──────────────────────────────────────────────
  // Windows phóng cửa sổ ra trước khi Chromium dựng lại khung hình → vài khung hình TRẮNG.
  // Cách làm giống lúc khởi động: thu nhỏ → đặt độ trong suốt 0 (lúc này cửa sổ vốn không thấy);
  // mở lại → chờ trang vẽ xong vài khung THẬT rồi mới mờ dần vào.
  let fadeTok = 0;
  const revealAfterPaint = async () => {
    if (!win || win.isDestroyed() || win.getOpacity() >= 1) return;
    const tok = ++fadeTok;
    try {
      await Promise.race([
        win.webContents.executeJavaScript('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1)))))'),
        new Promise(r => setTimeout(r, 700))
      ]);
    } catch {}
    await new Promise(r => setTimeout(r, 60)); // chờ GPU đưa khung vừa vẽ lên màn hình
    if (tok !== fadeTok || !win || win.isDestroyed()) return;
    let o = 0;
    const t = setInterval(() => {
      if (tok !== fadeTok || !win || win.isDestroyed()) return clearInterval(t);
      o = Math.min(1, o + 0.12);            // ~130ms mờ dần
      win.setOpacity(o);
      if (o >= 1) clearInterval(t);
    }, 16);
  };
  // Đợi hiệu ứng thu nhỏ của Windows chạy xong (~350ms) rồi mới đặt trong suốt 0, để không cắt ngang hiệu ứng co về thanh tác vụ
  win.on('minimize', () => {
    if (!win || win.isDestroyed()) return;
    const tok = ++fadeTok;
    setTimeout(() => { if (tok === fadeTok && win && !win.isDestroyed() && win.isMinimized()) { try { win.setOpacity(0); } catch {} } }, 350);
    // báo renderer biết cửa sổ đang thu nhỏ → không hiện đồng hồ dừng thời gian
    try { win.webContents.executeJavaScript("document.documentElement.dataset.wmin='on'"); } catch {}
  });
  win.on('restore', async () => {
    // xóa cờ minimize trước khi reveal (để wake() biết không phải đang thu nhỏ)
    try { win.webContents.executeJavaScript("document.documentElement.dataset.wmin=''"); } catch {}
    await revealAfterPaint();
  });
  setTimeout(showWin, 3000); // phòng khi ready-to-show không bắn thì vẫn hiện
}

// ===================== Tự tải / cập nhật dữ liệu từ GitHub =====================
const MANIFEST_URL = 'https://raw.githubusercontent.com/pxtk08/Electro-Cat-App-Data/main/manifest.json';
// ─── Migration helper (dùng cùng stateFile với updater) ───────────────────────
const STATE_FILE = path.join(app.getPath('userData'), 'installed.json');
function loadState() { try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return {}; } }
function saveMigrated() { try { fs.writeFileSync(STATE_FILE, JSON.stringify(markMigrated(loadState()), null, 2)); } catch {} }
// ─────────────────────────────────────────────────────────────────────────────

const updater = createUpdater({
  manifestUrl: MANIFEST_URL,
  stateFile: path.join(app.getPath('userData'), 'installed.json'),
  tmpDir: path.join(app.getPath('temp'), 'electrocat-dl'),
  importPaths: (paths) => importPaths(null, null, null, paths, { officialOnly: true }), // file từ GitHub PHẢI có chữ ký (trừ lần migration đầu)
  hasData: async (c) => { // thư mục đích của zip còn file .json nào không (để biết người dùng đã xóa tay hay chưa)
    const dir = (c.special || c.other) ? kindDirOf(OTHER_ID, '', c.special || c.other) : kindDirOf(c.region, c.lang, c.kind);
    // async + slicer riêng: thư mục 'local' nhiều pack không bị đo trọn trong một burst dài
    return !!dir && (await scanOfficialCached(dir, hasDataSlice)).length > 0; // chỉ tính file đã xác minh, file lạ paste vào không được coi là còn dữ liệu
  },
  beforeCheck: clearVerifyCache, // dọn cache xác minh trước mỗi đợt check -> không giữ kết quả qua các đợt
  onEvent: (ev) => { if (ev && ev.phase === 'done') closeMigration(); if (win && !win.isDestroyed()) win.webContents.send('sync:event', ev); }
});
/* ── Luồng tải RIÊNG của thế giới GachaTool ────────────────────────────────────────────
   Cùng repo dữ liệu nhưng khác hết mọi thứ còn lại: manifest Collab/manifest.json, mỗi gói là
   bản sao NGUYÊN VẸN của Data-Collab/<Vùng> (Collab/<Vùng>.zip), trạng thái cài đặt ghi ở
   installed-collab.json. Tách hẳn để không khi nào ghi nhầm xuống data/ (luồng chính thức vốn
   quét + verify cả cây data/), và để người dùng chọn đúng những vùng họ cần trong 17 vùng.
   KHÔNG chữ ký: độ tin cậy là sha256 của manifest được tính trên đúng buffer vừa tải (updater.js). */
const COLLAB_MANIFEST_URL = process.env.ELECTROCAT_COLLAB_MANIFEST
  || 'https://raw.githubusercontent.com/pxtk08/Electro-Cat-App-Data/main/Collab/manifest.json';
// Data-Collab/<vùng> còn file .json nào không (dừng ngay ở file đầu tiên cho nhẹ)
function collabRegionHasData(region) {
  if (!REGION_IDS.includes(String(region))) return false;
  const stack = [path.join(GACHA_ROOT, String(region))];
  while (stack.length) {
    const d = stack.pop();
    let es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
    for (const e of es) {
      if (e.isDirectory()) stack.push(path.join(d, e.name));
      else if (e.isFile() && /\.json$/i.test(e.name)) return true;
    }
  }
  return false;
}
const collabUpdater = createUpdater({
  manifestUrl: COLLAB_MANIFEST_URL,
  stateFile: path.join(app.getPath('userData'), 'installed-collab.json'),
  tmpDir: path.join(app.getPath('temp'), 'electrocat-collab-dl'),
  importPaths: (paths) => restoreRegions({ gachaRoot: GACHA_ROOT, regionIds: REGION_IDS, paths }),
  classify: (n) => ({ region: String(n).replace(/\.zip$/i, '') }),  // zip collab đặt theo TÊN VÙNG, không theo quy ước pack
  hasData: async (c) => collabRegionHasData(c && c.region),
  // đánh dấu collab trên mọi sự kiện để giao diện không vẽ tiến độ của luồng này lên luồng kia
  onEvent: (ev) => { if (win && !win.isDestroyed()) win.webContents.send('sync:event', Object.assign({}, ev, { collab: true })); }
});
// collab = true -> hỏi/trả lời danh sách 17 vùng của Data-Collab; thiếu -> luồng Electro Cat như cũ
ipcMain.handle('sync:check', (_e, mode, collab) => (collab ? collabUpdater : updater).check({ mode }));
ipcMain.handle('sync:list', (_e, collab) => (collab ? collabUpdater : updater).list());
// =====================================================================

// ===================== Tự cập nhật chính app (electron-updater + GitHub Releases) =====================
let appUpdState = null, appUpdUiReady = false, appAutoUpdater = null;
const sendAppUpd = (ev) => { appUpdState = ev; if (win && !win.isDestroyed()) win.webContents.send('appupdate:event', ev); };
ipcMain.handle('appupdate:state', () => { appUpdUiReady = true; return appUpdState; }); // giao diện báo "tôi đã sẵn sàng" + lấy trạng thái hiện tại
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
  if (!app.isPackaged) return; // chạy dev (npm start) thì bỏ qua
  let autoUpdater;
  try { ({ autoUpdater } = require('electron-updater')); }
  catch (e) { console.error('[app-update] thiếu electron-updater (chạy npm install):', e.message); return; } // thiếu thư viện thì app vẫn chạy bình thường
  appAutoUpdater = autoUpdater;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true; // chưa bấm khởi động lại thì tự cài khi người dùng tắt app
  autoUpdater.on('error', (e) => console.error('[app-update]', e && e.message)); // mất mạng...: im lặng, lần sau thử lại
  autoUpdater.on('update-available', (info) => sendAppUpd({ phase: 'available', version: info.version }));
  let lastPct = -1;
  autoUpdater.on('download-progress', (p) => {
    const pct = Math.round(p.percent || 0);
    if (pct !== lastPct) { lastPct = pct; sendAppUpd({ phase: 'progress', version: appUpdState && appUpdState.version, percent: pct }); }
  });
  autoUpdater.on('update-downloaded', async (info) => {
    if (appUpdUiReady && win && !win.isDestroyed()) { sendAppUpd({ phase: 'ready', version: info.version }); return; } // hộp thoại vẽ trong giao diện
    if (!win || win.isDestroyed()) return;
    const T = FALLBACK_DLG[(app.getLocale() || 'en').slice(0, 2).toLowerCase()] || FALLBACK_DLG.en;
    const r = await dialog.showMessageBox(win, { // dự phòng: giao diện chưa sẵn sàng thì dùng hộp gốc của Windows (đa ngôn ngữ theo hệ thống)
      type: 'info', buttons: [T.now, T.later], defaultId: 0, cancelId: 1,
      title: T.title, message: T.msg.replace('{v}', info.version), detail: T.detail
    });
    if (r.response === 0) autoUpdater.quitAndInstall();
  });
  const check = () => { if (appUpdState && appUpdState.phase === 'ready') return; autoUpdater.checkForUpdates().catch(() => {}); }; // đã tải xong thì thôi, tránh hiện lại hộp thoại
  check();
  setInterval(check, 6 * 60 * 60 * 1000).unref(); // app mở lâu thì cứ 6 giờ kiểm tra lại
}
// =====================================================================

// Xóa tất cả thư mục "File cũ" (kind cu) - đường mới (đã dịch) lẫn đường cũ - khi app cập nhật
// Hardcode tên thư mục cu vì đã bị xóa khỏi KIND_DIRS
const CU_DIR_NAMES = {
  vi: 'File cũ', en: 'Legacy files', ru: 'Старые файлы',
  pt: 'Arquivos antigos', zh: '旧版文件', ja: '旧ファイル',
};
function removeLegacyCuDirs() {
  for (const lang of Object.keys(LANG_DIRS)) {
    for (const r of REGION_IDS) {
      const cuDir = path.join(DATA_DIR, LANG_DIRS[lang], REGION_DIRS[lang][r], CU_DIR_NAMES[lang] || 'cu');
      try { if (fs.existsSync(cuDir)) fs.rmSync(cuDir, { recursive: true, force: true }); } catch {}
    }
  }
  for (const r of REGION_IDS) {
    for (const l of Object.keys(LANG_DIRS)) {
      const cuDir = path.join(DATA_DIR, r, l, 'cu');
      try { if (fs.existsSync(cuDir)) fs.rmSync(cuDir, { recursive: true, force: true }); } catch {}
    }
  }
}

// Xóa dữ liệu tiếng Hàn / Hindi đã tải trước đây (2 ngôn ngữ này đã bị gỡ khỏi app).
// Gồm thư mục theo cách đặt mới (data/<tên ngôn ngữ>/...), mã ngôn ngữ trần (data/ko) và cách đặt cũ (data/<vùng>/ko).
const REMOVED_LANGS = { ko: '한국어', hi: 'हिन्दी' };
function removeRemovedLangDirs() {
  const dirs = [];
  for (const [code, name] of Object.entries(REMOVED_LANGS)) {
    dirs.push(path.join(DATA_DIR, name), path.join(DATA_DIR, code));
    for (const r of REGION_IDS) dirs.push(path.join(DATA_DIR, r, code));
  }
  for (const d of dirs) {
    try { if (fs.existsSync(d)) fs.rmSync(d, { recursive: true, force: true }); } catch {}
  }
}

// Dọn MỘT LẦN dữ liệu của mục "special" cũ (Điểm tele / Thần đồng / Rương Mora không chia theo vùng): data/TeleportOculi và data/Other/{tele,oculi,mora}.
// Từ bản này các loại đó nằm trong tab riêng của từng vùng (tele / oculi / mora). Cờ trong installed.json giúp KHÔNG xóa lại
// các gói tổng hợp "All ... For All Regions" mà updater cài về sau này vào đúng các thư mục Other đó.
const LEGACY_SPECIAL_KEY = 'cleaned_special_v1';
function removeLegacySpecialDirs() {
  if (loadState()[LEGACY_SPECIAL_KEY]) return;
  const dirs = [path.join(DATA_DIR, SPECIAL_ID), ...['tele', 'oculi', 'mora'].map((k) => path.join(DATA_DIR, OTHER_ID, k))];
  let ok = true;
  for (const d of dirs) {
    try { if (fs.existsSync(d)) fs.rmSync(d, { recursive: true, force: true }); } catch { ok = false; }
  }
  if (ok) { try { fs.writeFileSync(STATE_FILE, JSON.stringify(Object.assign({}, loadState(), { [LEGACY_SPECIAL_KEY]: true }), null, 2)); } catch {} }
}

function migrateDataDirs() {
  for (const r of REGION_IDS) {
    const oldR = path.join(DATA_DIR, r);
    if (!fs.existsSync(oldR)) continue;
    for (const l of Object.keys(LANG_DIRS)) {
      const oldL = path.join(oldR, l);
      if (!fs.existsSync(oldL)) continue;
      for (const k of KINDS) {
        const oldK = path.join(oldL, k);
        const newK = kindDirOf(r, l, k);
        if (!newK || !fs.existsSync(oldK)) continue;
        try {
          fs.mkdirSync(newK, { recursive: true });
          for (const e of listDir(oldK)) {
            if (!e.isFile()) continue;
            const src = path.join(oldK, e.name), dest = path.join(newK, e.name);
            if (!fs.existsSync(dest)) {
              try { fs.renameSync(src, dest); }
              catch (err) { if (err.code !== 'EXDEV') throw err; fs.copyFileSync(src, dest); fs.rmSync(src, { force: true }); }
            } else {
              try { fs.rmSync(src, { force: true }); } catch {}
            }
          }
        } catch {}
      }
      // Xóa toàn bộ thư mục cũ của lang sau khi đã migrate - kể cả còn file thừa
      try { fs.rmSync(oldL, { recursive: true, force: true }); } catch {}
    }
    // Xóa thư mục region cũ nếu rỗng (tất cả lang đã được dọn)
    try { fs.rmSync(oldR, { recursive: true, force: true }); } catch {}
  }
  // Chuyển data/TeleportOculi/<tele|oculi> -> data/Other/<tele|oculi>
  const specDir = path.join(DATA_DIR, SPECIAL_ID);
  if (fs.existsSync(specDir)) {
    for (const k of SPECIAL_KINDS) {
      const oldK = path.join(specDir, k);
      const newK = kindDirOf(OTHER_ID, '', k);
      if (!newK || !fs.existsSync(oldK)) continue;
      try {
        fs.mkdirSync(newK, { recursive: true });
        for (const e of listDir(oldK)) {
          if (!e.isFile()) continue;
          const src = path.join(oldK, e.name), dest = path.join(newK, e.name);
          if (!fs.existsSync(dest)) {
            try { fs.renameSync(src, dest); }
            catch (err) { if (err.code !== 'EXDEV') throw err; fs.copyFileSync(src, dest); fs.rmSync(src, { force: true }); }
          } else {
            try { fs.rmSync(src, { force: true }); } catch {}
          }
        }
      } catch {}
    }
    try { fs.rmSync(specDir, { recursive: true, force: true }); } catch {}
  }
}

// ── Dọn MỘT LẦN: pack đặc sản nằm phẳng trong thư mục loại -> chuyển vào thư mục con riêng ──
// Chỉ dời file mà chính manifest trong thư mục đó chứng thực (khớp sha256), dời kèm manifest + chữ ký của nó;
// tên thư mục lấy từ _titles.meta (tên thư mục trong zip), không có thì lấy tên file. Đổi luôn tên hiển thị
// mà người dùng đã đặt (settings.json) sang đường dẫn mới. Cờ trong installed.json -> không chạy lại lần hai.
const LOCAL_SUBDIR_KEY = 'local_subdirs_v1';
async function migrateLocalPacks() {
  if (loadState()[LOCAL_SUBDIR_KEY]) return;
  let moved = 0, ok = true, aliasChanged = false;
  const slice = makeSlicer(); // băm từng file json là burst nặng nhất của vòng này -> xen nhịp nhường
  const st = loadSettings(), names = st.names && typeof st.names === 'object' ? st.names : {};
  for (const lang of Object.keys(LANG_DIRS)) {
    for (const region of REGION_IDS) {
      await slice();
      const kdir = kindDirOf(region, lang, LOCAL_KIND);
      if (!kdir || !fs.existsSync(kdir)) continue;
      let trust;
      try { trust = loadTrusted(kdir, targetOfDir(kdir)); } catch { ok = false; continue; }
      if (!trust.manifests.length) continue;
      const meta = titlesOfDir(kdir) || {};
      const movedKeys = [];
      for (const e of listDir(kdir)) {
        await slice();
        if (!e.isFile() || !/\.json$/i.test(e.name) || /\.\d+\.tmp$/.test(e.name)) continue;
        const src = path.join(kdir, e.name);
        let hash;
        try { hash = sha256(fs.readFileSync(src)); } catch { ok = false; continue; }
        const mine = trust.manifests.filter((m) => m.manifest.files.length === 1
          && m.manifest.files[0].name.toLowerCase() === e.name.toLowerCase() && m.manifest.files[0].sha256 === hash);
        if (!mine.length) continue; // file lạ không được manifest nào chứng thực: giữ nguyên chỗ cũ
        const sub = packDirName(meta[e.name] || path.basename(e.name, path.extname(e.name)));
        if (!sub) { ok = false; continue; }
        const pd = path.join(kdir, sub);
        try {
          fs.mkdirSync(pd, { recursive: true });
          // đã có pack trong thư mục con thì bản phẳng chỉ là trùng lặp -> bỏ, không di chuyển vào đó
          if (fs.existsSync(path.join(pd, e.name))) fs.rmSync(src, { force: true });
          else fs.renameSync(src, path.join(pd, e.name));
          if (meta[e.name]) { // mang tên hiển thị theo pack (giống hệt cách setPackTitle ghi lúc import)
            try { safeWrite(path.join(pd, TITLES_FILE), Buffer.from(JSON.stringify({ [e.name]: meta[e.name] }), 'utf8')); } catch {}
          }
          for (const m of mine) for (const n of [m.file, m.file.replace(/\.manifest$/, '.sig')]) {
            const from = path.join(kdir, n), to = path.join(pd, n);
            try { if (!fs.existsSync(from) || fs.existsSync(to)) fs.rmSync(from, { force: true }); else fs.renameSync(from, to); } catch {}
          }
          const mk = aliasKey(src), nk = aliasKey(path.join(pd, e.name));
          if (names[mk] !== undefined) { names[nk] = names[mk]; delete names[mk]; aliasChanged = true; }
          movedKeys.push(e.name);
          moved++;
        } catch { ok = false; }
      }
      // tên hiển thị đã sang _titles.meta của từng thư mục pack -> xóa các mục cũ ở thư mục loại
      if (movedKeys.length) {
        const left = Object.assign({}, titlesOfDir(kdir) || {});
        movedKeys.forEach((k) => delete left[k]);
        try {
          const f = path.join(kdir, TITLES_FILE);
          if (Object.keys(left).length) safeWrite(f, Buffer.from(JSON.stringify(left), 'utf8')); else fs.rmSync(f, { force: true });
        } catch {}
        titlesCache.delete(kdir);
      }
    }
  }
  if (aliasChanged) { st.names = names; try { saveSettings(st); } catch {} }
  if (ok) { try { fs.writeFileSync(STATE_FILE, JSON.stringify(Object.assign(loadState(), { [LOCAL_SUBDIR_KEY]: true }), null, 2)); } catch {} }
  if (moved) console.log('[migrate] ' + moved + ' pack đặc sản đã chuyển vào thư mục con riêng');
}

app.whenReady().then(() => {
  if (!gotLock) return; // bản thứ 2: đang thoát, không khởi tạo gì cả
  removeRemovedLangDirs(); // xóa dữ liệu Hàn/Hindi trước migrateDataDirs để không bị chuyển đi đâu
  removeLegacySpecialDirs(); // trước migrateDataDirs để dữ liệu special cũ bị xóa thay vì bị chuyển sang data/Other
  migrateDataDirs();
  removeLegacyCuDirs();
  createWindow();
  // Việc nền xếp SAU cửa sổ, đừng chặn lúc mở: dời pack đặc sản -> quét lần đầu -> lúc rảnh mới đồng bộ
  // dữ liệu -> lúc rảnh nữa mới kiểm tra/tải bản mới. Trước đây ba việc chồng hết vào ~3 giây đầu, đúng
  // lúc người dùng hay kéo thử cửa sổ nên bị khựng; dữ liệu: mỗi 24h, app: mỗi 6h (giữ nguyên như cũ).
  localMig = migrateLocalPacks().catch(() => {});
  win.webContents.once('did-finish-load', () => { runBackgroundTasks(); });
});
let bgStarted = false;
async function runBackgroundTasks() {
  if (bgStarted) return;
  bgStarted = true;
  const orWait = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
  try { await localMig; } catch {}          // quét/đồng bộ trên trạng thái pack đã ổn định
  await orWait(firstScanDone, 8000);        // không mở đợt xác minh thứ hai khi đợt đầu chưa xong
  await idleWait();
  try { await updater.start(); } catch {}   // dữ liệu trước (nhẹ, quyết định danh sách cần tải)
  await idleWait();
  setupAppUpdater();                        // rồi mới kiểm tra/tải installer -> không hai vụ tải chồng nhau
}
app.on('window-all-closed', () => app.quit());
app.on('before-quit', () => { try { flushPoints(); } catch {} }); // số điểm chỉ để hiển thị: mất lần ghi này thì lần sau tính lại

// Chỉ dùng cho nghiệm thu: test-local-subdir.js nạp main.js thật (electron giả lập) rồi gọi các hàm này.
// Không ảnh hưởng gì lúc app chạy bình thường (electron bỏ qua module.exports của file main).
module.exports = { __test: {
  DATA_DIR: () => DATA_DIR, GACHA_ROOT: () => GACHA_ROOT, isGachaPath,
  kindDirOf, targetOfDir, targetOfPackDir, relPackFile, packDirName, isLocalKindDir,
  scanOfficial, scanKind, dirFingerprint, importPaths, migrateLocalPacks, titlesOfDir, removeEmptyPack,
  pointsCached, flushPoints, makeSlicer, idleWait, noteUi, POINTS_FILE: () => POINTS_FILE, localMigP: () => localMig,
  updaterP: () => updater, UI_PAUSE_MAX: () => UI_PAUSE_MAX,
} };







