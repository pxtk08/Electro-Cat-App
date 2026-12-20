// regions.js - nguồn hằng số duy nhất cho vùng đất, ngôn ngữ và loại gói dữ liệu (không phụ thuộc electron)

// Loại file: tong = file tổng (Unsplit), le = file chia lẻ (Split), local = đặc sản địa phương (1 pack / 1 đặc sản)
const KINDS = ['tong', 'le', 'tele', 'oculi', 'mora', 'local']; // 'cu' đã ngừng hỗ trợ
// Loại riêng của từng vùng (ngoài KINDS): Snezhnaya = Giọt Cảnh Ánh Sinh, Sumeru = Tịnh Quang Vũ
const REGION_EXTRA_KINDS = { Snezhnaya: ['wingdrop'], Sumeru: ['plume'] };
const REGION_ONLY_KINDS = {};
for (const [region, extras] of Object.entries(REGION_EXTRA_KINDS)) {
  for (const kind of extras) REGION_ONLY_KINDS[kind] = region;
}
const kindsForRegion = (r) => KINDS.concat(REGION_EXTRA_KINDS[r] || []);

const REGION_IDS = [
  'Mondstadt', 'Dragonspine', 'WindrestPeak', 'Liyue', 'Inazuma', 'Sumeru', 'Fontaine', 'Natlan', 'NodKrai', 'Snezhnaya',
  'Enkanomiya', 'Chasm', 'ChenyuVale', 'SeaOfBygoneEras', 'AncientSacredMountain', 'TempleOfSpace', 'FrostMoon',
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

// Mục đặc biệt, mục không chính thức, đặc sản địa phương và khuôn tên hợp lệ
const SPECIAL_KINDS = ['tele', 'oculi'];
const UNOFFICIAL_ID = 'Unofficial';
const UNOFFICIAL_AA_ID = 'Unofficial_AA';
const isUnoffId = (r) => r === UNOFFICIAL_ID || r === UNOFFICIAL_AA_ID;
const LOCAL_KIND = 'local';
const NAME_RE = /^[A-Za-z0-9_-]+$/;

// Tên thư mục cũ đã ngừng hỗ trợ (dùng để dọn khi app cập nhật)
const CU_DIR_NAMES = {
  vi: 'File cũ', en: 'Legacy files', ru: 'Старые файлы',
  pt: 'Arquivos antigos', zh: '旧版文件', ja: '旧ファイル',
};
const REMOVED_LANGS = { ko: '한국어', hi: 'हिन्दी' };

module.exports = {
  KINDS,
  REGION_EXTRA_KINDS,
  REGION_ONLY_KINDS,
  kindsForRegion,
  REGION_IDS,
  LANG_DIRS,
  REGION_DIRS,
  KIND_DIRS,
  SPECIAL_KINDS,
  UNOFFICIAL_ID,
  UNOFFICIAL_AA_ID,
  isUnoffId,
  LOCAL_KIND,
  NAME_RE,
  CU_DIR_NAMES,
  REMOVED_LANGS,
};
