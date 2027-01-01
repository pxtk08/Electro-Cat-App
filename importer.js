// importer.js - đọc file .zip (không cần thư viện ngoài) và phân loại theo tên: vùng / ngôn ngữ / loại
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SPECIAL_ID = 'TeleportOculi';
const OTHER_ID = 'Other'; // Mục đặc biệt không thuộc vùng: mora, material, ...

// Sub-kind của OTHER_ID - thêm loại mới vào đây khi cần, NAME_RE phải khớp [A-Za-z0-9_-]
// Thứ tự quan trọng: pattern được kiểm tra từ trên xuống, loại khớp trước sẽ được chọn
const OTHER_KINDS = ['tele', 'oculi', 'mora', 'material', 'fishing', 'reroll', 'misc'];
const OTHER_PATTERNS = [
  ['tele',       /teleport|\btele\b|diem tele/],
  ['oculi',      /oculus|oculi|than dong|crimson agate|ma nao do tham|lumenspar|luu minh tinh thach|mnemonic cluster|khoi ky uc|spirit carp|ca chep thuong linh|key sigil|an khoa|plume of purifying light|tinh quang vu/],
  ['mora',       /\bmora\b/],
  ['material',   /\b(material|nguyen lieu|ascension|talent|weapon mat)\b/],
  ['fishing',    /\bfishing\b/],
  ['reroll',     /(?:^|[^a-z0-9])reroll(?:[^a-z0-9]|$)/],
  ['misc',       /\b(misc|miscellaneous)\b/],
]; // thêm ['loại_mới', /pattern/] để mở rộng

// ---- Bảng nhận diện. Khi thêm vùng mới vào REGIONS trong index.html, nhớ thêm vào đây ----
// Mỗi vùng liệt kê cách viết ở mọi ngôn ngữ (vi/en/zh/ja/pt/ru). So khớp tự bỏ dấu,
// chữ thường và ký tự đặc biệt (xem squash) nên không cần chuẩn hoá tay.
const REGION_ALIASES = {
  Mondstadt: ['mondstadt', '蒙德', 'モンド', 'Мондштадт'],
  Dragonspine: ['dragonspine', 'Long Tích Tuyết Sơn', '龙脊雪山', 'ドラゴンスパイン', 'Espinha do Dragão', 'Драконий хребет', 'Драконьего хребта'],
  Liyue: ['liyue', '璃月', 'Ли Юэ'],
  Inazuma: ['inazuma', '稻妻', '稲妻', 'Инадзума', 'Инадзумы'],
  Sumeru: ['sumeru', '须弥', 'スメール', 'Сумеру'],
  Fontaine: ['fontaine', '枫丹', 'フォンテーヌ', 'Фонтейн'],
  Natlan: ['natlan', '纳塔', 'ナタ', 'Натлан'],
  NodKrai: ['nodkrai', '挪德卡莱', 'ナド・クライ', 'Нод-Край', 'Нод-Края'],
  Snezhnaya: ['snezhnaya', '至冬', 'スネージナヤ', 'Снежная', 'Снежной'],
  Enkanomiya: ['enkanomiya', 'Энканомия', 'Энканомии', '渊下宫', '淵下宮'],
  Chasm: ['chasm', 'vucdasau', 'khumongam', '层岩巨渊', '層岩巨淵', 'Despenhadeiro', 'Разлом', 'Разлома'],
  WindrestPeak: ['windrestpeak', 'nuigiolang', '风息山', '風止みの山', 'Pico do Repouso do Vento', 'Пик ветров', 'Пика ветров'], // vùng mới: nhớ thêm 'WindrestPeak' vào REGIONS trong index.html
  ChenyuVale: ['chenyuvale', 'tramngoccoc', 'Долина Чэньюй', 'Долины Чэньюй', 'Vale Chenyu', '沉玉谷', '沈玉の谷'],
  SeaOfBygoneEras: ['seaofbygoneeras', 'bienkynguyencu', '旧日之海', '往日の海', 'Mar Antigo', 'Mar das Eras Passadas', 'Море древности', 'Моря древности'],
  AncientSacredMountain: ['ancientsacredmountain', 'nuithanhvienco', '远古圣山', '古の聖山', 'Montanha Sagrada Antiga', 'Montanha Sagrada Ancestral', 'Древняя Священная гора', 'Древней Священной горы'],
  TempleOfSpace: ['templeofspace', 'thandienkhonggian', 'Храм Пространства', 'Храма Пространства', 'Templo do Espaço', '空之神殿', '空間の神殿', '空の神殿'],
  FrostMoon: ['frostmoon', 'suongnguyet', 'Морозная Луна', 'Морозной Луны', 'Lua Gélida', 'Lua Gelada', '霜月', 'dunann', 'dunanna', 'hosau', '杜南纳', 'ドゥナンナ', 'Дунанн', 'Дунанна']
};

// Tên ngôn ngữ ghi rõ trong tên file (ưu tiên số 1 khi dò ngôn ngữ)
const LANG_PATTERNS = [
  ['vi', /\b(vietnamese|tieng viet|vn|vi)\b/],
  ['en', /\b(english|tieng anh|en)\b/],
  ['ru', /\b(russian|tieng nga|ru)\b/],
  ['pt', /\b(portuguese|tieng bo dao nha|pt)\b/],
  ['zh', /\b(chinese|tieng trung|zhongwen|zh|cn)\b/],
  ['ja', /\b(japanese|tieng nhat|nihongo|ja|jp)\b/],
];

// Từ khoá Thần Đồng ở mọi ngôn ngữ (so khớp sau khi squash)
const OCULI_WORDS = ['oculus', 'oculi', 'than dong', 'crimson agate', 'ma nao do tham',
  'lumenspar', 'luu minh tinh thach', '流明晶石', 'Espato Lúmen', 'Светоносный кристалл', 'Светоносные кристаллы', 'Светоносных кристаллов',
  'mnemonic cluster', 'khoi ky uc', '技忆团块', 'メモリークラスター', 'Conjunto Mnemônico', 'Conjuntos Mnemônicos', 'Мнемонический кластер', 'Мнемонические кластеры', 'Мнемонических кластеров',
  'spirit carp', 'ca chep thuong linh', '苍灵鲤', '蒼霊の鯉', 'Carpa Espiritual', 'Carpas Espirituais', 'Духовный карп', 'Духовные карпы', 'Духовных карпов',
  'key sigil', 'an khoa', '键纹', '鍵紋', 'Padrão de Chave', 'Padrões de Chave', 'Знак-ключ', 'Знаки-ключи', 'Знаков-ключей',
  '神瞳', '玉髓', '神の瞳', '玉髄', 'Calcedônia Carmesim', 'Ágata Carmesim',
  'окул', 'агат'];
// Giọt Cảnh Ánh Sinh (Snezhnaya) ở 6 ngôn ngữ -> kind 'wingdrop' (tab riêng, chỉ áp dụng cho Snezhnaya)
const WINGDROP_WORDS = ['shadow wingdrop', 'asas sombrias', 'giot canh anh sinh', 'тенекрыл', '影生翼滴', '翼影の雫'];
// Tịnh Quang Vũ (Sumeru) ở 6 ngôn ngữ -> kind 'plume' (tab riêng, chỉ áp dụng cho Sumeru)
const PLUME_WORDS = ['plume of purifying light', 'tinh quang vu', '净光翎', '浄光の羽根', 'Plumas da Luz Purificadora', 'Оперенье очищающего света'];

// Dò ngôn ngữ theo hệ chữ khi tên file không ghi rõ tên ngôn ngữ. 稲 髄 浄 層 淵 鉱 鍵 là chữ Hán tiếng Nhật (khác Giản thể 稻 髓 净 层 渊 矿 键)
const SCRIPT_LANGS = [
  ['ru', /\p{Script=Cyrillic}/u],
  ['ja', /[\p{Script=Hiragana}\p{Script=Katakana}稲髄浄層淵鉱鍵]|統合|^全(?!部)/u]
];
// Từ khoá Latin nhận diện ngôn ngữ (so trên tên file đã bỏ dấu)
const LANG_WORDS = [
  ['vi', /than dong|toan bo|tinh quang vu|giot canh anh sinh|ma nao|luu minh tinh thach|khoi ky uc|ca chep thuong linh|an khoa|vuc da sau|khu mo ngam|tram ngoc coc|than dien khong gian|long tich tuyet son|nui thanh vien co|bien ky nguyen cu/],
  ['pt', /\bcomplet[oa]s?\b|calcedonia|agata carmesim|espato lumen|conjuntos? mnemonicos?|carpas? espiritua(?:l|is)|padr(?:ao|oes) de chave|despenhadeiro|vale chenyu|templo do espaco|espinha do dragao|\bplumas\b|asas sombrias|montanha sagrada antiga|\bmar antigo\b|culus d[eoa]\b/],
  ['en', /\bfull\b|crimson agate|lumenspar|mnemonic cluster|spirit carp|key sigil|plume of purifying light|shadow wingdrop/]
];

// Bỏ dấu tiếng Việt, về chữ thường
const fold = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
// Chuẩn hoá để so khớp: giữ chữ và dấu kết hợp của MỌI hệ chữ (dakuten Nhật…),
// chỉ bỏ khoảng trắng/ký tự đặc biệt. KHÔNG dùng [^a-z0-9] vì sẽ xoá sạch chữ phi-Latin.
const norm = (s) => fold(s).normalize('NFC');
const squash = (s) => norm(s).replace(/[^\p{L}\p{M}\p{N}]/gu, '');

// Từ khoá LOẠI file ở mọi ngôn ngữ (so khớp sau khi squash). Tên file không còn hậu tố ngôn ngữ nên kind phải nhận ra từ chính tên bản địa hoá.
const MORA_WORDS = ['mora', '摩拉', 'モラ', 'моры', 'мора'];
const TELE_WORDS = ['teleport', 'diem dich chuyen', '传送锚点', '傳送錨點', 'ワープポイント', 'телепорт'];
// tong = bản gộp (Unsplit/Combinada/Bản Gộp/объединённая/संयुक्त/統合/合并/통합); le = bản chia (Split/Separada/Bản Chia/раздельная/विभाजित/分割/분할)
const TONG_WORDS = ['unsplit', 'combinada', 'ban gop', 'объединённая', '統合', '合并', '合併'];
const LE_WORDS = ['split ver', 'separada', 'ban chia', 'раздельная', '分割'];

const REGION_KEYS = Object.entries(REGION_ALIASES).map(([id, a]) => [id, a.map(squash)]);
const OCULI_KEYS = OCULI_WORDS.map(squash), WINGDROP_KEYS = WINGDROP_WORDS.map(squash), PLUME_KEYS = PLUME_WORDS.map(squash);
const MORA_KEYS = MORA_WORDS.map(squash), TELE_KEYS = TELE_WORDS.map(squash), TONG_KEYS = TONG_WORDS.map(squash), LE_KEYS = LE_WORDS.map(squash);

// ---- Đặc sản địa phương (Local Specialties) ----
// 63 mục, mỗi mục 1 pack, tên ở 6 ngôn ngữ. Nguồn duy nhất: _standard/local-specialties.tsv -> local-items.json
// (sinh lại bằng _standard/build_local_items.py). Tên file chỉ cần "<Tên đặc sản> (<mã ngôn ngữ>).zip":
// vùng suy ra từ chính tên đặc sản nên KHÔNG cần ghi tên vùng trong tên file.
let LOCAL_ITEMS = null;
function localItems() {
  if (LOCAL_ITEMS) return LOCAL_ITEMS;
  LOCAL_ITEMS = [];
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(__dirname, 'local-items.json'), 'utf8'));
    LOCAL_ITEMS = (raw.items || [])
      .filter((it) => it && it.region && it.names)
      .map((it) => ({ region: it.region, keys: [...new Set(Object.values(it.names).map(squash).filter(Boolean))] }));
  } catch { LOCAL_ITEMS = []; } // thiếu/hỏng file: coi như chưa có tính năng, app vẫn chạy bình thường
  return LOCAL_ITEMS;
}
/** Các đặc sản có tên (đã squash) nằm trong tên file; >1 nghĩa là tên file gộp nhiều đặc sản -> không đoán được vùng */
function matchLocalItems(cp) {
  return localItems().filter((it) => it.keys.some((k) => cp.includes(k)));
}

/** Tên file/đường dẫn của ngôn ngữ đã bị gỡ (tiếng Hàn, tiếng Hindi) - dùng để bỏ qua trong manifest và dọn trạng thái cũ */
const REMOVED_LANG_RES = [/\b(korean|tieng han|hangugeo|ko|kr|hindi|tieng hindi|hi)\b/, /[\u1100-\u11FF\uAC00-\uD7AF\u0900-\u097F]/];
function isRemovedLangName(name) {
  const s = String(name), f = fold(s);
  return REMOVED_LANG_RES[0].test(f) || REMOVED_LANG_RES[1].test(s);
}

/** Dò ngôn ngữ từ tên file: tên ngôn ngữ ghi rõ -> hệ chữ -> chỉ chữ Hán -> từ khoá Latin. '' nếu mơ hồ */
function detectLang(base, f) {
  let ls = LANG_PATTERNS.filter(([, re]) => re.test(f)).map(([l]) => l);
  if (ls.length) return ls.length === 1 ? ls[0] : '';
  ls = SCRIPT_LANGS.filter(([, re]) => re.test(base)).map(([l]) => l);
  if (ls.length) return ls.length === 1 ? ls[0] : '';
  if (/\p{Script=Han}/u.test(base)) return 'zh';
  ls = LANG_WORDS.filter(([, re]) => re.test(f)).map(([l]) => l);
  if (ls.length) return ls.length === 1 ? ls[0] : '';
  return /oculus|oculi/.test(f) ? 'en' : '';
}

/**
 * Phân loại theo tên file zip.
 * Trả về { other: string } | { region, lang, kind:'tong'|'le'|'tele'|'oculi'|'mora'|'wingdrop'|'plume'|'local' } | { error:'ambiguous'|'item'|'region'|'lang' }
 *  - "Unsplit Ver." -> tong (file tổng)   - "Split Ver." -> le (file chia lẻ)   - không ghi gì -> le
 *  - tên đặc sản địa phương (vd "Valberry (en)") -> local, vùng lấy từ từ điển đặc sản
 * Tên file có thể ở bất kỳ ngôn ngữ nào (vi/en/zh/ja/pt/ru); bảng nhận diện ở trên.
 */
function classifyZipName(zipName) {
  const base = path.basename(String(zipName)).replace(/\.(zip|rar)$/i, '');
  const f = fold(base);
  const cp = squash(base);

  const hit = REGION_KEYS.filter(([, a]) => a.some((k) => cp.includes(k))).map(([id]) => id);

  // Đặc sản địa phương: nếu tên ghi rõ vùng (vd "Cor Lapis - The Chasm (en)") thì dùng vùng đó, ngược lại suy vùng mặc định từ từ điển đặc sản
  const items = matchLocalItems(cp);
  if (items.length > 1) return { error: 'item' };
  if (items.length === 1) {
    if (hit.length > 1) return { error: 'region' };
    const region = hit.length === 1 ? hit[0] : items[0].region;
    const lang = detectLang(base, f);
    if (lang) return { region, lang, kind: 'local' };
    return { error: 'lang' }; // đã biết vùng, chỉ thiếu mã ngôn ngữ
  }

  const isOculi = OCULI_KEYS.some((k) => cp.includes(k));
  const isWing = WINGDROP_KEYS.some((k) => cp.includes(k)), isPlume = PLUME_KEYS.some((k) => cp.includes(k));
  const isTele = /teleport|\btele\b|diem tele/.test(f) || TELE_KEYS.some((k) => cp.includes(k));
  if ((isOculi || isWing || isPlume) && isTele) return { error: 'ambiguous' };

  // Vùng đất: nếu tên file có vùng đất + ngôn ngữ rõ ràng thì ưu tiên xếp vào vùng đó
  const lang = detectLang(base, f);
  if (hit.length === 1 && lang) {
    // Không ghi gì (vd "1. Chest", "1. ... Quest File") -> 'le': file lẻ. KHÔNG dùng 'cu' (app đã bỏ kind này, kindDirOf trả null).
    // Giọt Cảnh Ánh Sinh chỉ thuộc Snezhnaya, Tịnh Quang Vũ chỉ thuộc Sumeru (và tên không nhắc thêm oculus); còn lại gộp vào 'oculi' như cũ
    const kind = (isWing && !isOculi && hit[0] === 'Snezhnaya') ? 'wingdrop' : (isPlume && !isOculi && hit[0] === 'Sumeru') ? 'plume'
      : (isOculi || isWing || isPlume) ? 'oculi' : isTele ? 'tele' : (/\bmora\b/.test(f) || MORA_KEYS.some((k) => cp.includes(k))) ? 'mora'
      : TONG_KEYS.some((k) => cp.includes(k)) ? 'tong' : LE_KEYS.some((k) => cp.includes(k)) ? 'le' : 'le';
    return { region: hit[0], lang, kind };
  }

  // Mục Other: file tổng hợp mọi vùng (tele, oculi, mora, material, boss, ...)
  for (const [kind, re] of OTHER_PATTERNS) {
    if (re.test(f)) return { other: kind };
  }

  if (hit.length !== 1) return { error: 'region' };
  return { error: 'lang' };
}


/**
 * Phân loại khi TÊN FILE không đủ thông tin (vd "2. Combat Chest.zip" chỉ có số thứ tự + loại, không có vùng/ngôn ngữ).
 * Vùng lấy từ tên THƯ MỤC chứa zip; ngôn ngữ dò từ tên thư mục + tên các zip cùng thư mục (vd tiếng Nhật chỉ rõ khi có kana
 * ở file anh em). Kind là 'le' - giống các file "1. ... Quest File" cùng thư mục. Chỉ dùng khi classifyZipName báo lỗi region/lang.
 */
function classifyWithContext(zipName, folderName, siblingNames = []) {
  const own = classifyZipName(zipName);
  if (!own.error || own.error === 'ambiguous') return own;
  const ctx = [folderName, ...siblingNames].join(' ');
  const lang = detectLang(ctx, fold(ctx));
  const cp = squash(folderName);
  const hit = REGION_KEYS.filter(([, a]) => a.some((k) => cp.includes(k))).map(([id]) => id);
  // Đặc sản: ưu tiên vùng ghi trong tên file -> vùng thư mục cha -> vùng mặc định của đặc sản; lấy ngôn ngữ từ thư mục / file anh em
  if (own.error === 'lang' || own.error === 'region') {
    const bcp = squash(path.basename(String(zipName)).replace(/\.(zip|rar)$/i, ''));
    const items = matchLocalItems(bcp);
    if (items.length > 1) return { error: 'item' };
    if (items.length === 1) {
      const bhit = REGION_KEYS.filter(([, a]) => a.some((k) => bcp.includes(k))).map(([id]) => id);
      if (bhit.length > 1) return { error: 'region' };
      const region = bhit.length === 1 ? bhit[0] : (hit.length === 1 ? hit[0] : items[0].region);
      return lang ? { region, lang, kind: 'local' } : { error: 'lang' };
    }
  }
  if (hit.length !== 1) return own; // thư mục cũng không cho biết vùng -> giữ nguyên lỗi
  return lang ? { region: hit[0], lang, kind: 'le' } : { error: 'lang' };
}

// ---- Đọc zip (chỉ hỗ trợ kiểu nén Stored và Deflate, không hỗ trợ zip64/mã hóa) ----
const MAX_ZIP = 300 * 1024 * 1024;
const MAX_ENTRIES = 5000;

const UTF8_STRICT = new TextDecoder('utf-8', { fatal: true });
const CP437_HI = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■\u00a0';

function decodeCp437(buf) {
  let s = '';
  for (let i = 0; i < buf.length; i++) s += buf[i] < 0x80 ? String.fromCharCode(buf[i]) : CP437_HI[buf[i] - 0x80];
  return s;
}

// PKWARE APPNOTE 4.6.9: Info-ZIP Unicode Path Extra Field (0x7075) carries exact UTF-8 when bit 11 is unset (e.g. WinRAR/DOS OEM zips)
function unicodePathFromExtra(nameBuf, extra) {
  if (!extra || extra.length < 9) return null;
  let crc = null;
  for (let p = 0; p + 4 <= extra.length;) {
    const id = extra.readUInt16LE(p);
    const sz = extra.readUInt16LE(p + 2);
    if (p + 4 + sz > extra.length) break;
    if (id === 0x7075 && sz >= 5 && extra[p + 4] === 1) {
      if (crc === null) crc = zlib.crc32(nameBuf) >>> 0;
      if (extra.readUInt32LE(p + 5) === crc) {
        try { return UTF8_STRICT.decode(extra.subarray(p + 9, p + 4 + sz)); } catch {}
      }
    }
    p += 4 + sz;
  }
  return null;
}

function decodeName(buf, flags, extra, localExtra) {
  if (flags & 0x800) return buf.toString('utf8');
  const up = unicodePathFromExtra(buf, extra);
  if (up !== null) return up;
  try { return UTF8_STRICT.decode(buf); } catch {}
  const lup = unicodePathFromExtra(buf, localExtra);
  if (lup !== null) return lup;
  // shortcut: fallback CP437 per ZIP spec; non-CP437 OEM zips lacking 0x7075 extra field would need codepage sniffing
  return decodeCp437(buf);
}

/** Trả về danh sách [{ name, isDir, read(maxBytes) }]; ném lỗi có .code nếu zip hỏng/không hỗ trợ */
function readZip(file) {
  const fail = (code, msg) => Object.assign(new Error(msg || code), { code });
  const st = fs.statSync(file);
  if (st.size > MAX_ZIP) throw fail('toobig');
  const buf = fs.readFileSync(file);

  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 65535); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw fail('bad', 'Không phải file zip hợp lệ');

  const total = buf.readUInt16LE(eocd + 10);
  const cdOffset = buf.readUInt32LE(eocd + 16);
  if (total === 0xffff || cdOffset === 0xffffffff) throw fail('zip64', 'Zip64 chưa được hỗ trợ');
  if (total > MAX_ENTRIES) throw fail('toobig');

  const entries = [];
  let pos = cdOffset;
  for (let n = 0; n < total; n++) {
    if (pos + 46 > buf.length || buf.readUInt32LE(pos) !== 0x02014b50) throw fail('bad');
    const flags = buf.readUInt16LE(pos + 8);
    const method = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOff = buf.readUInt32LE(pos + 42);
    if (pos + 46 + nameLen + extraLen + commentLen > buf.length) throw fail('bad');
    const nameBuf = buf.subarray(pos + 46, pos + 46 + nameLen);
    const extraBuf = extraLen ? buf.subarray(pos + 46 + nameLen, pos + 46 + nameLen + extraLen) : null;
    let localExtra = null;
    if (!(flags & 0x800) && localOff + 30 <= buf.length && buf.readUInt32LE(localOff) === 0x04034b50) {
      const lNameLen = buf.readUInt16LE(localOff + 26), lExtraLen = buf.readUInt16LE(localOff + 28);
      if (lExtraLen && localOff + 30 + lNameLen + lExtraLen <= buf.length) {
        localExtra = buf.subarray(localOff + 30 + lNameLen, localOff + 30 + lNameLen + lExtraLen);
      }
    }
    const name = decodeName(nameBuf, flags, extraBuf, localExtra).replace(/\\/g, '/');
    pos += 46 + nameLen + extraLen + commentLen;

    entries.push({
      name,
      isDir: name.endsWith('/'),
      read(maxBytes) {
        if (flags & 1) throw fail('encrypted', 'File zip có mật khẩu');
        if (localOff + 30 > buf.length || buf.readUInt32LE(localOff) !== 0x04034b50) throw fail('bad');
        const start = localOff + 30 + buf.readUInt16LE(localOff + 26) + buf.readUInt16LE(localOff + 28);
        const raw = buf.subarray(start, start + compSize);
        if (method === 0) {
          if (raw.length > maxBytes) throw fail('toobig');
          return raw;
        }
        if (method === 8) {
          try { return zlib.inflateRawSync(raw, { maxOutputLength: maxBytes }); }
          catch (e) { throw fail(/maxOutputLength|larger than/i.test(e.message) ? 'toobig' : 'bad', e.message); }
        }
        throw fail('method', 'Kiểu nén chưa được hỗ trợ');
      }
    });
  }
  return entries;
}

// README đi kèm zip: README, README.txt, README.md (mục chính thức giữ lại để người dùng đọc)
const README_RE = /^readme(\.(txt|md))?$/i;
const README_MAX = 256 * 1024;
const JSON_MAX = 20 * 1024 * 1024;
const TOTAL_MAX = 300 * 1024 * 1024;
const ANY_MAX = 100 * 1024 * 1024; // mục không chính thức: giới hạn mỗi file bất kỳ

const safeName = (s) => s.replace(/[<>:"|?*\x00-\x1f]/g, '_').trim();

/**
 * Giải nén zip và gom file cần dùng: chỉ lấy .json (mục chính thức); bỏ qua mọi thứ khác (thư mục...). README được giữ riêng.
 * Tên file được "làm phẳng" (chỉ lấy tên cuối), nên không thể ghi ra ngoài thư mục đích (zip-slip).
 * Nếu 2 file trong zip trùng tên (khác thư mục) thì thêm tên thư mục vào trước để không bị mất.
 * Trả về { jsons:[{name,data}], skipped:n, readme, title } (title = tên thư mục khi zip chỉ có 1 waypoint tên chung trong 1 thư mục, dùng làm tên hiển thị)
 */
// opts.all = true (mục không chính thức): KHÔNG lọc đuôi file, KHÔNG kiểm tra JSON
function extractZip(file, genericNames = [], opts = {}) {
  return buildFromEntries(readZip(file), genericNames, opts);
}

/** Đọc file .rar (cần thư viện node-unrar-js). Bất đồng bộ, kết quả giống extractZip */
async function extractRar(file, genericNames = [], opts = {}) {
  const fail = (code, msg) => Object.assign(new Error(msg || code), { code });
  if (fs.statSync(file).size > MAX_ZIP) throw fail('toobig');
  let unrar;
  try { unrar = require('node-unrar-js'); } catch { throw fail('norar', 'Thiếu thư viện node-unrar-js (chạy: npm install node-unrar-js)'); }
  const buf = fs.readFileSync(file);
  const u8 = new Uint8Array(buf);                       // bản 2.x
  const ab = u8.buffer.slice(0, u8.byteLength);         // bản 1.x (dự phòng)

  // Thử Uint8Array trước, không được thì thử ArrayBuffer
  let extractor, lastErr;
  for (const data of [u8, ab]) {
    try { extractor = await unrar.createExtractorFromData({ data }); break; }
    catch (e) { lastErr = e; }
  }
  if (!extractor) {
    console.error('[rar] createExtractorFromData lỗi:', lastErr);
    throw fail(/password/i.test(String(lastErr && lastErr.message)) ? 'encrypted' : 'bad', lastErr && lastErr.message);
  }

  const entries = [];
  try {
    const headers = [...extractor.getFileList().fileHeaders].filter((h) => !h.flags.directory);
    if (headers.length > MAX_ENTRIES) throw fail('toobig');
    if (headers.reduce((n, h) => n + (h.unpSize || 0), 0) > TOTAL_MAX) throw fail('toobig'); // chặn bom nén
    if (headers.some((h) => h.flags.encrypted)) throw fail('encrypted');

    let missing = 0;
    for (const f of extractor.extract({ files: (h) => !h.flags.directory }).files) {
      const hdr = f.fileHeader || {};
      const name = String(hdr.name).replace(/\\/g, '/');
      // bản 2.x: extraction chính là Uint8Array; bản 1.x: extraction.data
      const x = f.extraction;
      const d = x && (x instanceof Uint8Array ? x : x.data);
      let copy;
      if (d) copy = Buffer.from(d);                       // sao chép NGAY (view trỏ vào bộ nhớ wasm có thể bị ghi đè ở vòng sau)
      else if (!hdr.unpSize) copy = Buffer.alloc(0);      // file rỗng: không có data là bình thường
      else { // không lấy được nội dung: bỏ qua file này thay vì làm hỏng cả file rar
        if (missing++ < 3) console.warn('[rar] không có dữ liệu cho:', name, '| extraction =', f.extraction, '| unpSize =', hdr.unpSize);
        continue;
      }
      entries.push({
        name,
        isDir: false,
        read(maxBytes) {
          if (copy.length > maxBytes) throw fail('toobig');
          return copy;
        }
      });
    }
    if (missing) console.warn('[rar] tổng số file không có dữ liệu:', missing);
  } catch (e) {
    if (e && e.code) throw e;                            // lỗi đã có mã (toobig, encrypted...) thì giữ nguyên
    console.error('[rar] giải nén lỗi:', e);
    throw fail(/password/i.test(String(e && e.message)) ? 'encrypted' : 'bad', e && e.message);
  }
  return buildFromEntries(entries, genericNames, opts);
}

function buildFromEntries(allEntries, genericNames, opts) {
  const entries = allEntries.filter((e) => !e.isDir && !/(^|\/)(__MACOSX|\.DS_Store)(\/|$)/.test(e.name));
  const generic = new Set(['waypoints.json', ...genericNames.map((n) => String(n).toLowerCase())]);
  const dirOf = (e) => path.posix.dirname(e.name);

  // ---- Đặt tên file ----
  // File waypoint tên chung (waypoints.json) nằm trong thư mục con -> lấy TÊN THƯ MỤC làm tên ("03 · Chests.json").
  //  - Mục chính thức: chỉ áp dụng khi zip có từ 2 thư mục như vậy trở lên (giữ hành vi cũ).
  //  - Mục không chính thức (opts.all): áp dụng cho mọi thư mục con, kể cả khi chỉ có 1.
  // Tên bị trùng sẽ được kéo dài dần bằng tên thư mục cha ("Mondstadt - 03 · Chests.json") cho tới khi không còn trùng.
  const jsonsByDir = new Map();
  for (const e of entries) {
    if (path.posix.extname(e.name).toLowerCase() !== '.json') continue;
    const d = dirOf(e);
    jsonsByDir.set(d, (jsonsByDir.get(d) || []).concat(e));
  }
  const folderNamed = new Set();
  for (const [d, list] of jsonsByDir) {
    if (d !== '.' && list.length === 1 && generic.has(path.posix.basename(list[0].name).toLowerCase())) folderNamed.add(d);
  }
  // Zip chính thức chỉ có ĐÚNG 1 file waypoint tên chung (vd waypoints.json) nằm trong 1 thư mục: KHÔNG đổi tên file (giữ nguyên để khớp chữ ký/manifest),
  // chỉ trả về tên thư mục trong out.title để app dùng làm TÊN HIỂN THỊ thay cho "Waypoints".
  let title = null;
  if (!opts.all && folderNamed.size === 1 && [...jsonsByDir.values()].reduce((n, l) => n + l.length, 0) === 1) {
    title = path.posix.basename([...folderNamed][0]).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 120) || null;
  }
  if (!opts.all && folderNamed.size < 2) folderNamed.clear();

  const isJsonEntry = (e) => path.posix.extname(e.name).toLowerCase() === '.json';
  const isFolderNamed = (e) => isJsonEntry(e) && folderNamed.has(dirOf(e));
  const segsOf = (e) => (dirOf(e) === '.' ? [] : dirOf(e).split('/'));
  const nameAt = (e, k) => {
    const segs = segsOf(e);
    if (isFolderNamed(e)) return segs.slice(-k).join(' - ') + '.json';
    return segs.slice(Math.max(0, segs.length - (k - 1))).concat(path.posix.basename(e.name)).join(' - ');
  };
  const maxK = (e) => segsOf(e).length + (isFolderNamed(e) ? 0 : 1);

  const kept = opts.all ? entries : entries.filter(isJsonEntry);
  const level = new Map(kept.map((e) => [e, 1]));
  for (;;) {
    const groups = new Map();
    for (const e of kept) {
      const key = nameAt(e, level.get(e)).toLowerCase();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(e);
    }
    let changed = false;
    for (const g of groups.values()) {
      if (g.length < 2) continue;
      for (const e of g) if (level.get(e) < maxK(e)) { level.set(e, level.get(e) + 1); changed = true; }
    }
    if (!changed) break;
  }
  const names = new Map(kept.map((e) => [e, nameAt(e, level.get(e))]));

  const out = { jsons: [], skipped: 0, readme: null, title };
  // Mục chính thức: giữ lại 1 file README (ưu tiên cái nằm ở thư mục nông nhất) để hiện nút "README" cạnh nút Dùng
  if (!opts.all) {
    const cand = entries.filter((e) => README_RE.test(path.posix.basename(e.name)))
      .sort((a, b) => a.name.split('/').length - b.name.split('/').length || a.name.localeCompare(b.name));
    if (cand.length) {
      try {
        const ext = path.posix.extname(cand[0].name).toLowerCase() || '.txt';
        out.readme = { name: 'README' + ext, data: cand[0].read(README_MAX) };
      } catch {}
    }
  }
  const used = new Set();
  let budget = TOTAL_MAX;
  for (const e of entries) {
    const base = path.posix.basename(e.name);
    const ext = path.posix.extname(base).toLowerCase();
    const isJson = ext === '.json';
    if (!opts.all && !isJson) { out.skipped++; continue; }

    let name = names.get(e);
    name = safeName(name);
    if (!name || used.has(name.toLowerCase())) { out.skipped++; continue; }
    used.add(name.toLowerCase());

    const data = e.read(Math.min(opts.all ? ANY_MAX : JSON_MAX, budget));
    budget -= data.length;
    if (isJson && !opts.all) {
      try { JSON.parse(data.toString('utf8').replace(/^\uFEFF/, '')); } catch { out.skipped++; continue; }
    }
    out.jsons.push({ name, data }); // với opts.all, "jsons" chứa mọi loại file
  }
  return out;
}

module.exports = { SPECIAL_ID, OTHER_ID, OTHER_KINDS, OTHER_PATTERNS, REGION_ALIASES, README_RE, classifyZipName, isRemovedLangName, classifyWithContext, readZip, extractZip, extractRar };

