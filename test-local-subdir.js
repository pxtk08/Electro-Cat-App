// test-local-subdir.js - nghiệm thu "mỗi đặc sản địa phương một thư mục con" (chạy: node test-local-subdir.js)
// Nạp main.js THẬT với electron giả lập (Module._load), dữ liệu tạm ở TEMP, khóa ký tạm -> mọi bước
// xác minh chữ ký vẫn chạy đúng như app thật. Không đụng tới thư mục dữ liệu thật của người dùng.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const Module = require('module');
const crypto = require('crypto');

// ── khóa tạm: thay official-key.js để verify.js tin vào khóa của bài test này ──────────────────
const { privateKey, publicKey } = crypto.generateKeyPairSync('ed25519');
const PUB_PEM = publicKey.export({ type: 'spki', format: 'pem' }).toString();

// ── electron giả lập (chỉ những gì main.js dùng lúc nạp + lúc test gọi) ───────────────────────
const ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'electrocat-test-'));
const HANDLERS = new Map();
const inert = () => new Proxy(function () {}, {
  get: (_t, k) => (k === 'then' ? undefined : inert()),
  apply: () => inert(),
  set: () => true,
  construct: () => inert(),
});
const fakeApp = {
  isPackaged: false,
  getPath: (n) => (n === 'temp' ? path.join(ROOT, 'tmp') : path.join(ROOT, n)),
  getVersion: () => 'test',
  getLocale: () => 'en-US',
  requestSingleInstanceLock: () => true,
  on: () => {}, once: () => {}, quit: () => {},
  whenReady: () => Promise.resolve(),
};
const fakeElectron = {
  app: fakeApp,
  BrowserWindow: function () { return inert(); },
  ipcMain: { on: (ch, cb) => HANDLERS.set(ch, cb), handle: (ch, cb) => HANDLERS.set(ch, cb) },
  shell: {
    openPath: () => {}, openExternal: () => {}, showItemInFolder: () => {},
    trashItem: async (p) => { fs.rmSync(p, { force: true }); }, // "Thùng rác" của bài test = xóa hẳn
  },
  dialog: { showOpenDialog: async () => ({ canceled: true }), showMessageBox: async () => ({ response: 1 }) },
  screen: { getPrimaryDisplay: () => ({ workArea: { width: 1400, height: 900 } }) },
};
const realLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === 'electron') return fakeElectron;
  if (request === './official-key') return { PUBLIC_KEY_PEM: PUB_PEM };
  return realLoad.apply(this, arguments);
};

// ── zip tự dựng (STORE, không nén) ─────────────────────────────────────────────────────────────
const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function makeZip(file, entries) { // entries: [{name, data:Buffer}]
  const chunks = [], central = [];
  let off = 0;
  for (const e of entries) {
    const nm = Buffer.from(e.name, 'utf8'), data = e.data, crc = crc32(data);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(0, 8);
    lh.writeUInt32LE(crc, 14); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(data.length, 22);
    lh.writeUInt16LE(nm.length, 26); lh.writeUInt16LE(0, 28);
    chunks.push(lh, nm, data); off += lh.length + nm.length + data.length;
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt32LE(crc, 16); ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(data.length, 24);
    ch.writeUInt16LE(nm.length, 28); ch.writeUInt32LE(off - lh.length - nm.length - data.length, 42);
    central.push(ch, nm);
  }
  const cd = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); // số mục (readZip lấy số này để duyệt central dir)
  end.writeUInt16LE(cd.length, 12); end.writeUInt32LE(Buffer.concat(chunks).length, 16);
  fs.writeFileSync(file, Buffer.concat([Buffer.concat(chunks), cd, end]));
}
const packPath = path.join(ROOT, 'packs');
/** Dựng zip chính thức đã ký: <tên pack> (<lang>)/waypoints.json + _official.manifest + _official.sig */
function signedZip(itemName, lang, region, points) {
  fs.mkdirSync(packPath, { recursive: true });
  const folder = itemName + ' (' + lang + ')';
  const inner = folder + '/waypoints.json';
  const data = Buffer.from(JSON.stringify({ version: 1, points }), 'utf8');
  const manifest = Buffer.from(JSON.stringify({
    v: 1, target: { region, lang, kind: 'local' },
    files: [{ name: 'waypoints.json', sha256: crypto.createHash('sha256').update(data).digest('hex') }],
    signed_at: new Date().toISOString(),
  }, null, 2), 'utf8');
  const sig = Buffer.from(crypto.sign(null, manifest, privateKey));
  const file = path.join(packPath, folder + '.zip');
  makeZip(file, [{ name: inner, data }, { name: '_official.manifest', data: manifest }, { name: '_official.sig', data: sig }]);
  return file;
}

// ── chạy main.js ───────────────────────────────────────────────────────────────────────────────
process.env.ELECTROCAT_DATA_DIR = path.join(ROOT, 'data');
fs.mkdirSync(path.join(ROOT, 'userData'), { recursive: true });
// đánh dấu đã qua migration chữ ký -> zip BẮT BUỘC có chữ ký hợp lệ mới vào được mục chính thức (đúng như bản thật)
fs.writeFileSync(path.join(ROOT, 'userData', 'installed.json'), JSON.stringify({ migrated_v2: true, local_subdirs_v1: true }));
const { __test: T } = require('./main.js');
const call = (ch, ...a) => HANDLERS.get(ch)(null, ...a);
const rel = (...p) => path.relative(process.env.ELECTROCAT_DATA_DIR, path.join(...p)).split(path.sep).join('/');

let pass = 0, fail = 0;
const eq = (name, got, want) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : '\n     got  ' + JSON.stringify(got) + '\n     want ' + JSON.stringify(want)));
  ok ? pass++ : fail++;
};
const LIYUE_LOCAL = () => T.kindDirOf('Liyue', 'en', 'local');

(async () => {
  // whenReady của main.js GIỜ chạy SAU khi cửa sổ hiện, và migration đặc sản là async -> có thể còn đang
  // chạy xen vào các bước dưới. local_subdirs_v1 đã đặt sẵn nên nó về ngay, nhưng vẫn chờ cho chắc.
  await T.localMigP();

  // 1) Tham số đường dẫn
  eq('relPackFile file phẳng', T.relPackFile('waypoints.json'), ['waypoints.json']);
  eq('relPackFile thư mục con', T.relPackFile('Glaze Lily (en)/waypoints.json'), ['Glaze Lily (en)', 'waypoints.json']);
  eq('relPackFile chặn ..', T.relPackFile('../../etc/passwd'), null);
  eq('relPackFile chặn 3 tầng', T.relPackFile('a/b/c.json'), null);
  eq('relPackFile chặn \\', T.relPackFile('a\\b.json'), null);
  eq('relPackFile chặn "." đứng riêng', T.relPackFile('./x.json'), null);
  eq('relPackFile chặn a/../b', T.relPackFile('a/../../b.json'), null);
  eq('relPackFile cho phép tên có ".." giữa', T.relPackFile('A..B/x.json'), ['A..B', 'x.json']);
  eq('packDirName giữ tiếng Việt', T.packDirName('Đặc Sản «Glion» (en)'), 'Đặc Sản «Glion» (en)');
  eq('packDirName rào ký tự Windows', T.packDirName('a<b>:c|d?e*'), 'a b  c d e');
  eq('packDirName chặn "..."', T.packDirName('...'), '');

  // 2) Import 2 pack đặc sản cùng vùng -> KHÔNG còn ghi đè nhau
  const z1 = signedZip('Glaze Lily', 'en', 'Liyue', [{ x: 1 }, { x: 2 }]);
  const z2 = signedZip('Moonfall Silver', 'en', 'Liyue', [{ x: 1 }]);
  const r = T.importPaths(null, null, null, [z1, z2], { officialOnly: true });
  eq('import 2 pack: không lỗi', [r.error || null, r.zipFailed], [null, []]);
  eq('import 2 pack: 2 file ghi vào 2 thư mục con',
    [fs.existsSync(path.join(LIYUE_LOCAL(), 'Glaze Lily (en)', 'waypoints.json')),
     fs.existsSync(path.join(LIYUE_LOCAL(), 'Moonfall Silver (en)', 'waypoints.json'))], [true, true]);
  eq('import: manifest nằm cùng thư mục pack',
    fs.readdirSync(path.join(LIYUE_LOCAL(), 'Glaze Lily (en)')).sort().every((n) => /^(_official\.[0-9a-f]{8}\.(manifest|sig)|waypoints\.json|_titles\.meta)$/.test(n)), true);

  // 3) Quét: thấy cả 2, tên hiển thị đúng, file lạ bị ẩn
  const rows = (await T.scanKind(LIYUE_LOCAL())).map((x) => [x.file, x.points, x.title]);
  eq('scanKind liệt kê cả 2 pack', rows.map((x) => x[0]), ['Glaze Lily (en)/waypoints.json', 'Moonfall Silver (en)/waypoints.json']);
  eq('scanKind đếm điểm từng pack', rows.map((x) => x[1]), [2, 1]);
  eq('scanKind lấy tên hiển thị từ thư mục trong zip', rows.map((x) => x[2]), ['Glaze Lily (en)', 'Moonfall Silver (en)']);
  fs.writeFileSync(path.join(LIYUE_LOCAL(), 'Glaze Lily (en)', 'zz-lan.vao.json'), '[{"x":9}]');
  eq('file lạ thả vào thư mục pack bị ẩn', (await T.scanKind(LIYUE_LOCAL())).map((x) => x.file).includes('Glaze Lily (en)/zz-lan.vao.json'), false);
  fs.rmSync(path.join(LIYUE_LOCAL(), 'Glaze Lily (en)', 'zz-lan.vao.json'));

  // 4) Sửa nội dung bên trong thư mục pack -> cache xác minh phải nhận ra
  const before = (await T.scanOfficial(LIYUE_LOCAL())).slice();
  const fp1 = T.dirFingerprint(LIYUE_LOCAL());
  fs.writeFileSync(path.join(LIYUE_LOCAL(), 'Glaze Lily (en)', 'waypoints.json'), JSON.stringify({ version: 1, points: [{ x: 5 }] }));
  eq('dấu vân tay đổi khi sửa file trong thư mục con', T.dirFingerprint(LIYUE_LOCAL()) !== fp1, true);
  eq('file đã sửa không còn được liệt kê là chính thức', (await T.scanOfficial(LIYUE_LOCAL())).includes('Glaze Lily (en)/waypoints.json'), false);
  eq('pack kia vẫn nguyên', await T.scanOfficial(LIYUE_LOCAL()), [before.find((x) => x.startsWith('Moonfall'))].filter(Boolean));
  fs.copyFileSync(path.join(packPath, 'Glaze Lily (en).zip'), z1); // khôi phục: import lại bản đúng
  T.importPaths(null, null, null, [z1], { officialOnly: true });
  eq('import lại đưa pack về trạng thái hợp lệ', (await T.scanOfficial(LIYUE_LOCAL())).length, 2);

  // 5) Nút "Dùng" (uni:use) với file trong thư mục con
  const uniDir = path.join(ROOT, 'uni');
  fs.mkdirSync(uniDir, { recursive: true });
  eq('uni:set nhận thư mục', !!(await call('uni:set', uniDir)).error, false);
  const use = await call('uni:use', 'Liyue', 'en', 'local', 'Moonfall Silver (en)/waypoints.json');
  eq('uni:use copy đúng file vào uni', [use.error || null, fs.existsSync(path.join(uniDir, 'waypoints.json'))], [null, true]);
  eq('uni:use ghi đúng nội dung đã xác minh',
    fs.readFileSync(path.join(uniDir, 'waypoints.json'), 'utf8'), JSON.stringify({ version: 1, points: [{ x: 1 }] }));
  eq('uni:use chặn đường dẫn ra ngoài', (await call('uni:use', 'Liyue', 'en', 'local', '..\\..\\uni\\waypoints.json')).error !== undefined, true);
  fs.writeFileSync(path.join(LIYUE_LOCAL(), 'Moonfall Silver (en)', 'waypoints.json'), '[]'); // nội dung khác hash đã ký
  eq('uni:use từ chối file đã bị sửa', (await call('uni:use', 'Liyue', 'en', 'local', 'Moonfall Silver (en)/waypoints.json')).error,
    'File chưa được xác minh (không khớp chữ ký chính thức).');
  await call('uni:use', 'Liyue', 'en', 'local', 'Glaze Lily (en)/waypoints.json'); // khôi phục file uni
  T.importPaths(null, null, null, [z2], { officialOnly: true });

  // 6) Xóa 1 pack: thư mục con trống được dọn sạch, pack kia còn nguyên
  const del = await call('data:delete', 'Liyue', 'en', 'local', ['Moonfall Silver (en)/waypoints.json']);
  eq('data:delete xóa file trong thư mục con', [del.deleted, del.failed], [['Moonfall Silver (en)/waypoints.json'], []]);
  eq('thư mục pack trống bị dọn kèm manifest', fs.existsSync(path.join(LIYUE_LOCAL(), 'Moonfall Silver (en)')), false);
  eq('pack còn lại không bị ảnh hưởng', await T.scanOfficial(LIYUE_LOCAL()), ['Glaze Lily (en)/waypoints.json']);

  // 7) Dọn MỘT LẦN các pack nằm phẳng kiểu cũ -> vào thư mục con riêng
  const oldDir = path.join(ROOT, 'old');
  fs.rmSync(LIYUE_LOCAL(), { recursive: true, force: true });
  fs.mkdirSync(oldDir, { recursive: true });
  // dựng lại nguyên trạng kiểu cũ: 2 file phẳng + manifest của pack nào ghi tên file của pack đó
  for (const [nm, pts] of [['Waypoints A.json', [{ x: 1 }]], ['Waypoints B.json', [{ x: 1 }, { x: 2 }]]]) {
    const data = Buffer.from(JSON.stringify({ version: 1, points: pts }));
    const manifest = Buffer.from(JSON.stringify({
      v: 1, target: { region: 'Liyue', lang: 'en', kind: 'local' },
      files: [{ name: nm, sha256: crypto.createHash('sha256').update(data).digest('hex') }],
    }, null, 2));
    const id = crypto.createHash('sha256').update(manifest).digest('hex').slice(0, 8);
    fs.writeFileSync(path.join(oldDir, nm), data);
    fs.writeFileSync(path.join(oldDir, `_official.${id}.manifest`), manifest);
    fs.writeFileSync(path.join(oldDir, `_official.${id}.sig`), crypto.sign(null, manifest, privateKey));
  }
  fs.writeFileSync(path.join(oldDir, '_titles.meta'), JSON.stringify({ 'Waypoints A.json': 'Glaze Lily (en)', 'Waypoints B.json': 'Noctilucous Jade (en)' }));
  // đường dẫn thật của loại 'local' phải trỏ tới đúng chỗ vừa dựng
  fs.mkdirSync(path.dirname(LIYUE_LOCAL()), { recursive: true });
  fs.renameSync(oldDir, LIYUE_LOCAL());
  // tên hiển thị người dùng đã đặt tay (key = đường dẫn cũ) phải đi theo file mới
  const settingsFile = path.join(ROOT, 'userData', 'settings.json');
  const oldKey = rel(LIYUE_LOCAL(), 'Waypoints A.json'), newKey = rel(LIYUE_LOCAL(), 'Glaze Lily (en)', 'Waypoints A.json');
  fs.writeFileSync(settingsFile, JSON.stringify({ uniDir, names: { [oldKey]: 'Tên Tự Đặt' } }));
  // app thật chạy migration ngay lúc mở (whenReady) -> xóa cờ để dựng lại đúng cảnh "đang có pack phẳng"
  const installedFile = path.join(ROOT, 'userData', 'installed.json');
  const st0 = JSON.parse(fs.readFileSync(installedFile, 'utf8')); delete st0.local_subdirs_v1;
  fs.writeFileSync(installedFile, JSON.stringify(st0));
  await T.migrateLocalPacks();
  const after = (await T.scanKind(LIYUE_LOCAL())).map((x) => [x.file, x.points, x.title]);
  eq('migration dời từng pack vào thư mục con', after.map((x) => x[0]),
    ['Glaze Lily (en)/Waypoints A.json', 'Noctilucous Jade (en)/Waypoints B.json']);
  eq('migration giữ nguyên số điểm', after.map((x) => x[1]), [1, 2]);
  eq('migration giữ tên hiển thị', after.map((x) => x[2]), ['Glaze Lily (en)', 'Noctilucous Jade (en)']);
  eq('migration không để file sót ở gốc', fs.readdirSync(LIYUE_LOCAL()).filter((n) => !fs.statSync(path.join(LIYUE_LOCAL(), n)).isDirectory()), []);
  eq('migration đổi luôn key tên tự đặt',
    JSON.parse(fs.readFileSync(settingsFile, 'utf8')).names[newKey], 'Tên Tự Đặt');
  const st = JSON.parse(fs.readFileSync(installedFile, 'utf8'));
  eq('migration ghi cờ chạy một lần', !!st.local_subdirs_v1, true);
  await T.migrateLocalPacks(); // chạy lại phải im lặng
  eq('migration không chạy lại lần hai', (await T.scanKind(LIYUE_LOCAL())).length, 2);

  // 8) README riêng của từng pack
  fs.writeFileSync(path.join(LIYUE_LOCAL(), 'Glaze Lily (en)', 'README.txt'), 'Huong dan Glaze Lily');
  const rowG = (await T.scanKind(LIYUE_LOCAL())).find((x) => x.file === 'Glaze Lily (en)/Waypoints A.json');
  eq('pack co README rieng -> row.readme nam trong thu muc pack', rowG && rowG.readme, 'Glaze Lily (en)/README.txt');
  const rd = await call('data:read', 'Liyue', 'en', 'local', 'Glaze Lily (en)/README.txt');
  eq('data:read doc duoc README trong thu muc pack', [rd.error || null, rd.text], [null, 'Huong dan Glaze Lily']);
  eq('data:read chan duong dan ra ngoai', (await call('data:read', 'Liyue', 'en', 'local', '../installed.json')).error !== undefined, true);

  // 9) data:scan qua IPC: cả vùng + không trùng key
  const scan = await call('data:scan');
  const li = ((scan.files.Liyue || {}).en || {}).local || [];
  eq('data:scan trả danh sách pack theo thư mục con', li.map((x) => x.file),
    ['Glaze Lily (en)/Waypoints A.json', 'Noctilucous Jade (en)/Waypoints B.json']);

  // 10) Số điểm được lưu ra đĩa (CHỈ để hiển thị) -> lần mở sau khỏi đọc + parse lại toàn bộ json
  const glazFile = path.join(LIYUE_LOCAL(), 'Glaze Lily (en)', 'Waypoints A.json');
  eq('điểm đã có trong cache RAM', T.pointsCached(glazFile), 1);
  T.flushPoints();
  eq('flush ghi points-cache.json vào userData', fs.existsSync(T.POINTS_FILE()), true);
  const disk = JSON.parse(fs.readFileSync(T.POINTS_FILE(), 'utf8'));
  eq('file đĩa chứa đúng số điểm của pack', disk[glazFile] && disk[glazFile].n, 1);
  fs.writeFileSync(glazFile, JSON.stringify({ version: 1, points: [{ x: 1 }, { x: 2 }] })); // đổi cả nội dung lẫn cỡ
  eq('file đổi -> cache điểm bị coi là cũ, phải tính lại', T.pointsCached(glazFile), undefined);

  // 11) Nhịp nhường vòng lặp: burst của main process phải ngắn để kéo cửa sổ không bị giật
  const s = T.makeSlicer();
  let beat = false; setTimeout(() => { beat = true; }, 5);
  await s();
  eq('còn ngân sách thời gian -> slicer không nhường thừa', beat, false);
  const tBurn = Date.now(); while (Date.now() - tBurn < 20) {} // giả làm một đợt băm/parse dài
  await s();
  eq('quá ngân sách -> slicer trả luồng cho vòng lặp', beat, true);
  const tIdle = Date.now(); T.noteUi(); await T.idleWait();
  eq('idleWait luôn trở về (không bao giờ nhịn vĩnh viễn)', Date.now() - tIdle < 21000, true);

  // 12) hasData BẤT ĐỒNG BỘ: màn "Tải / cập nhật dữ liệu" phải nhận ra thư mục người dùng đã xóa tay.
  // Stub fetch -> không cần mạng; manifest giả chỉ trỏ về đúng thư mục local của Liyue (en) dựng ở bước 7.
  const U = T.updaterP(), SHA = 'a'.repeat(64), fetches = [];
  global.fetch = async (url) => {
    fetches.push(String(url));
    return { ok: true, status: 200, headers: { get: () => '0' }, json: async () => ({ files: [{ path: 'packs/Glaze Lily (en).zip', sha256: SHA, size: 1234 }] }) };
  };
  const stF = JSON.parse(fs.readFileSync(installedFile, 'utf8'));
  stF.files = Object.assign({}, stF.files, { 'packs/Glaze Lily (en).zip': SHA }); // app từng tải zip này
  fs.writeFileSync(installedFile, JSON.stringify(stF));
  const pick = async () => (await U.list()).files.find((x) => x.path === 'packs/Glaze Lily (en).zip') || {};
  eq('sync:list: còn dữ liệu -> báo đã cài / mới nhất', [(await pick()).installed, (await pick()).upToDate], [true, true]);
  fs.rmSync(LIYUE_LOCAL(), { recursive: true, force: true }); // xóa tay cả thư mục đặc sản Liyue
  eq('sync:list: xóa dữ liệu rồi -> không còn báo đã cài (quên await là dính)', [(await pick()).installed, (await pick()).upToDate], [false, false]);
  const ck = await U.check({ auto: true });
  eq('sync:check tự động tôn trọng dữ liệu đã xóa', [ck.checked, ck.updated.length, ck.error], [true, 0, null]);
  eq('đợt tự động không tải file nào ngoài manifest', fetches.filter((u) => !/manifest\.json/.test(u)).length, 0);
  delete global.fetch;

  // 13) Đang tương tác (kéo cửa sổ) thì việc nền PHẢI nhường hẳn: slicer ngồi chờ kiểu hẹn giờ để
  // vòng lặp message của Windows thở được, nhưng chờ có giới hạn chứ không nhịn vô hạn.
  T.noteUi();
  let beats = 0; const pump = setInterval(() => { beats++; }, 5);
  const s13 = T.makeSlicer(), t13 = Date.now();
  await s13();
  const dt13 = Date.now() - t13;
  clearInterval(pump);
  eq('đang tương tác -> slicer ngồi chờ chứ không làm luôn', dt13 >= 300, true);
  eq('ngồi chờ mà vòng lặp vẫn chạy được (không chiếm thread)', beats > 30, true);
  eq('chờ trong khuôn khổ, không nhịn tới tận UI_PAUSE_MAX', dt13 < T.UI_PAUSE_MAX(), true);

  // 14) Bundle web (zip chứa zip): bóc ĐÚNG MỘT tầng, zip con vẫn phải tự chứng minh chữ ký như cũ
  fs.mkdirSync(path.join(ROOT, 'tmp'), { recursive: true }); // app thật thì %TEMP% luôn tồn tại
  const zSigned = signedZip('Glaze Lily', 'en', 'Liyue', [{ x: 1 }]);
  const zUnsigned = path.join(packPath, 'Glaze Lily (vi).zip');
  makeZip(zUnsigned, [{ name: 'Glaze Lily (vi)/waypoints.json', data: Buffer.from(JSON.stringify({ version: 1, points: [{ x: 9 }] }), 'utf8') }]);
  const bundleFile = path.join(packPath, 'Liyue-tele.zip');
  makeZip(bundleFile, [
    { name: 'Liyue/en/local/Glaze Lily (en).zip', data: fs.readFileSync(zSigned) },
    { name: 'Liyue/vi/local/Glaze Lily (vi).zip', data: fs.readFileSync(zUnsigned) },
  ]);
  const imp14 = await call('data:import', 'Liyue', 'en', 'local', [bundleFile]);
  eq('bundle được bóc 1 tầng + báo đúng số gói con', imp14.bundled, [{ zip: 'Liyue-tele.zip', inner: 2 }]);
  const z14 = Object.fromEntries((imp14.zips || []).map((z) => [z.zip, z]));
  eq('zip con ĐÃ KÝ -> vào đúng mục chính thức', z14['Glaze Lily (en).zip'] && z14['Glaze Lily (en).zip'].region, 'Liyue');
  eq('zip con ĐÃ KÝ -> đúng loại local', z14['Glaze Lily (en).zip'] && z14['Glaze Lily (en).zip'].kind, 'local');
  eq('zip con KHÔNG ký -> vẫn bị đẩy sang Unofficial/Other', [z14['Glaze Lily (vi).zip'] && z14['Glaze Lily (vi).zip'].region, z14['Glaze Lily (vi).zip'] && z14['Glaze Lily (vi).zip'].kind], ['Unofficial', 'Other']);
  eq('chỉ pack đã ký thành thư mục chính thức', (await T.scanOfficial(LIYUE_LOCAL())), ['Glaze Lily (en)/waypoints.json']);
  // Bóc thêm tầng nữa sẽ là đường tắt cho zip bomb -> zip con KHÔNG được bóc tiếp
  const outer = path.join(packPath, 'outer.zip');
  makeZip(outer, [{ name: 'nested/Liyue-tele.zip', data: fs.readFileSync(bundleFile) }]);
  const imp14b = await call('data:import', 'Liyue', 'en', 'local', [outer]);
  const z14b = Object.fromEntries((imp14b.zips || []).map((z) => [z.zip, z]));
  eq('bundle lồng bundle -> chỉ bóc tới tầng 1', [imp14b.bundled.length, imp14b.bundled[0].inner], [1, 1]);
  eq('zip con là bundle không bị bóc tiếp -> vào Unofficial', z14b['Liyue-tele.zip'] && z14b['Liyue-tele.zip'].region, 'Unofficial');
  eq('sau đợt lồng nhau, mục chính thức vẫn chỉ có 1 pack', (await T.scanOfficial(LIYUE_LOCAL())), ['Glaze Lily (en)/waypoints.json']);
  eq('thư mục tạm của bundle bị xóa sạch cuối đợt', fs.readdirSync(path.join(ROOT, 'tmp')).filter((n) => /electrocat-bundle/.test(n)), []);

  console.log(`\n${pass} passed, ${fail} failed  ·  data tạm: ${ROOT}`);
  fs.rmSync(ROOT, { recursive: true, force: true, maxRetries: 3 });
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('test crashed:', e); process.exit(2); });
