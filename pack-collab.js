/**
 * pack-collab.js - đóng gói cây Data-Collab thành 17 gói zip (MỖI VÙNG MỘT GÓI) + manifest cho
 * luồng "Tải dữ liệu collab" của app (main.js: collabUpdater).
 *
 *   Data-Collab/Snezhnaya/7.0/challenge/….json   ->   Collab/Snezhnaya.zip  (giữ nguyên <Vùng>/ ở gốc)
 *   Collab/manifest.json                          ->   { files:[{path:"Snezhnaya.zip", size, sha256, updated}] }
 *
 * Đường dẫn trong manifest là TƯƠNG ĐỐI SO VỚI chính manifest.json (updater.js: new URL(rel, manifestUrl)),
 * nên mục chỉ ghi "Snezhnaya.zip", không kèm "Collab/".
 *
 * Cách dùng:
 *   node pack-collab.js                       # gói vào _data-push/Collab
 *   node pack-collab.js --out <thư mục>      # gói nơi khác
 *   node pack-collab.js --only Natlan,Snezhnaya
 * Sau đó commit cả thư mục Collab/ lên repo dữ liệu (Electro-Cat-App-Data).
 *
 * KHÔNG ký: dữ liệu collab là dữ liệu không chính thức của gachatool.com, độ tin cậy đến từ sha256
 * trong manifest được tính trên đúng buffer vừa tải xuống. verify.js / trust.js không đụng tới.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');

const ROOT = __dirname;
const gacha = require('./gacha');   // dung chung khuan kiem tra ten voi luc khoi phuc
const arg = (name) => { const i = process.argv.indexOf('--' + name); return i > 0 ? process.argv[i + 1] : null; };

// REGION_IDS lấy thẳng từ main.js để khỏi bảo trì hai bản danh sách
const src = fs.readFileSync(path.join(ROOT, 'main.js'), 'utf8');
const m = src.match(/const REGION_IDS = \[([\s\S]*?)\];/);
const REGION_IDS = m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : [];
if (!REGION_IDS.length) { console.error('Không đọc được REGION_IDS từ main.js'); process.exit(1); }

const SRC = arg('src') || process.env.ELECTROCAT_COLLAB_DIR || path.join(ROOT, 'Data-Collab');
const OUT = arg('out') || path.join(ROOT, '_data-push', 'Collab');
const ONLY = (arg('only') || '').split(',').map((s) => s.trim()).filter(Boolean);
if (!fs.existsSync(SRC)) { console.error('Không thấy cây collab: ' + SRC); process.exit(1); }

/* ---------- tự ghi zip, KHÔNG dùng 7za ----------
   7za chỉ bật cờ UTF-8 (0x800) khi tên không biểu diễn được bằng CP437. Với entry kiểu
   "Snezhnaya/Toàn vùng/monetoo/Monetoo.json" thì toàn bộ ký tự đều nằm trong CP437 nên nó ghi
   theo kiểu DOS, không ghi cờ. importer.js:decodeName() gặp chuỗi đó -> thử UTF-8 nghiêm ngặt thất bại
   -> fallback latin1 -> "To\u0085n v\u0097ng" (ký tự điều khiển), khôi phục ra tên vùng/bản rác.
   Nên ở đây ghi tay: mọi tên luôn là UTF-8 + luôn bật cờ 0x800.
   Định dạng: không zip64, không mã hoá, method 8 (deflate), fallback 0 (store) khi deflate không nhỏ hơn.
   Timestamp cố định 1980-01-01 -> cùng nội dung cho ra từng byte giống nhau, manifest giữ được ngày cũ. */
const CRC = (() => { const t = new Int32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c; } return t; })();
const crc32 = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const DSTAMP = { time: 0, date: 1 };   // 1980-01-01 00:00:00 (giờ DOS)

function makeZip(file, items) {
  const chunks = [], central = [];
  let off = 0;
  for (const it of items) {
    const nm = Buffer.from(it.name, 'utf8');
    const def = zlib.deflateRawSync(it.data, { level: 9 });
    const useDef = def.length < it.data.length;
    const body = useDef ? def : it.data;
    const crc = crc32(it.data);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6);
    lh.writeUInt16LE(useDef ? 8 : 0, 8); lh.writeUInt16LE(DSTAMP.time, 10); lh.writeUInt16LE(DSTAMP.date, 12);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(body.length, 18); lh.writeUInt32LE(it.data.length, 22);
    lh.writeUInt16LE(nm.length, 26); lh.writeUInt16LE(0, 28);
    chunks.push(lh, nm, body);
    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6); cd.writeUInt16LE(0x0800, 8);
    cd.writeUInt16LE(useDef ? 8 : 0, 10); cd.writeUInt16LE(DSTAMP.time, 12); cd.writeUInt16LE(DSTAMP.date, 14);
    cd.writeUInt32LE(crc, 16); cd.writeUInt32LE(body.length, 20); cd.writeUInt32LE(it.data.length, 24);
    cd.writeUInt16LE(nm.length, 28); cd.writeUInt32LE(0, 38); cd.writeUInt32LE(off, 42);
    central.push(Buffer.concat([cd, nm]));
    off += lh.length + nm.length + body.length;
  }
  const cdBuf = Buffer.concat(central);
  const eo = Buffer.alloc(22);
  eo.writeUInt32LE(0x06054b50, 0); eo.writeUInt16LE(items.length, 8); eo.writeUInt16LE(items.length, 10);
  eo.writeUInt32LE(cdBuf.length, 12); eo.writeUInt32LE(off, 16);
  fs.writeFileSync(file, Buffer.concat([...chunks, cdBuf, eo]));
}

/** cây <vùng>/... -> [{ name:'<vùng>/...', data }] , sắp xếp theo tên cho gói tái lập được */
function collect(region) {
  const out = [];
  const walk = (d, rel) => {
    for (const x of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const r = rel ? rel + '/' + x.name : x.name;
      if (x.isDirectory()) { walk(path.join(d, x.name), r); continue; }
      if (!x.isFile()) continue;
      out.push({ name: region + '/' + r, data: fs.readFileSync(path.join(d, x.name)) });
    }
  };
  walk(path.join(SRC, region), '');
  return out;
}

const dirs = fs.readdirSync(SRC, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
const unknown = dirs.filter((d) => !REGION_IDS.includes(d));
if (unknown.length) console.warn('! Bỏ ' + unknown.length + ' thư mục không phải vùng đất của app: ' + unknown.join(', '));
const targets = dirs.filter((d) => REGION_IDS.includes(d) && (!ONLY.length || ONLY.includes(d)));

fs.mkdirSync(OUT, { recursive: true });
console.log('Nguồn : ' + SRC + '\nĐích  : ' + OUT + '\n');

for (const region of targets) {
  const zip = path.join(OUT, region + '.zip');
  const items = collect(region);
  if (!items.length) { console.error('x ' + region + ': thư mục rỗng, không gói'); continue; }
  // báo ngay từ lúc gói nếu app sẽ bỏ qua entry nào (restoreRegions không báo lỗi cho file bị khuôn từ chối)
  const bad = items.filter((it) => it.name.split('/').length !== 4 || !gacha.safeTreeFile(it.name.split('/').pop()));
  if (bad.length) console.warn('! ' + region + ': ' + bad.length + ' file se KHONG duoc khoi phuc: ' + bad.slice(0, 4).map((b) => b.name).join(', '));
  try { makeZip(zip, items); }
  catch (e) { console.error('x ' + region + ': ' + (e && e.message)); continue; }
  console.log('+ ' + region.padEnd(22) + String(items.length).padStart(4) + ' file -> ' + Math.round(fs.statSync(zip).size / 1024) + ' KB');
}

// ---------- manifest (giữ ngày cũ cho vùng không đổi nội dung) ----------
const MF = path.join(OUT, 'manifest.json');
let old = null;
try { old = JSON.parse(fs.readFileSync(MF, 'utf8')); } catch {}
const oldMap = new Map(((old && old.files) || []).map((f) => [f.path, f]));
const now = new Date().toISOString();
const files = fs.readdirSync(OUT).filter((f) => /\.zip$/i.test(f)).sort().map((f) => {
  const buf = fs.readFileSync(path.join(OUT, f));
  const sum = crypto.createHash('sha256').update(buf).digest('hex');
  const prev = oldMap.get(f);
  const changed = !prev || prev.sha256 !== sum;
  if (!prev) console.log('+ mới:  ' + f); else if (changed) console.log('~ đổi:  ' + f);
  return { path: f, size: buf.length, sha256: sum, updated: changed ? now : (prev.updated || (old && old.version) || now) };
});
const gone = [...oldMap.keys()].filter((p) => !files.some((f) => f.path === p));
for (const p of gone) console.log('- xoá:  ' + p);

fs.writeFileSync(MF, JSON.stringify({ version: now, files }, null, 2));
console.log('\nĐã ghi ' + MF + ' với ' + files.length + ' gói (' + Math.round(files.reduce((a, f) => a + f.size, 0) / 1024) + ' KB tổng).');
console.log('Bước tiếp: copy thư mục Collab/ vào repo dữ liệu rồi commit + push.');
