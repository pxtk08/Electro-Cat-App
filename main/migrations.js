// main/migrations.js - các bước dọn dẹp và di chuyển dữ liệu cũ một lần khi cập nhật app
const fs = require('fs');
const path = require('path');
const { KINDS, REGION_IDS, LANG_DIRS, REGION_DIRS, SPECIAL_KINDS, LOCAL_KIND, CU_DIR_NAMES, REMOVED_LANGS } = require('../regions');
const { SPECIAL_ID, OTHER_ID } = require('../importer');
const { loadTrusted } = require('../integrity');
const { sha256 } = require('../verify');
const { safeWrite, listDir, packDirName } = require('./fs-utils');

const LEGACY_SPECIAL_KEY = 'cleaned_special_v1';
const LOCAL_SUBDIR_KEY = 'local_subdirs_v1';

function createMigrations({
  dataDir,
  gachaDirName,
  stateFile,
  loadState,
  loadSettings,
  saveSettings,
  kindDirOf,
  targetOfDir,
  aliasKey,
  titlesOfDir,
  deleteTitlesCache,
  titlesFile,
  makeSlicer,
}) {
  // Xóa tất cả thư mục "File cũ" (kind cu) - đường mới (đã dịch) lẫn đường cũ - khi app cập nhật
  function removeLegacyCuDirs() {
    for (const lang of Object.keys(LANG_DIRS)) {
      for (const r of REGION_IDS) {
        const cuDir = path.join(dataDir, LANG_DIRS[lang], REGION_DIRS[lang][r], CU_DIR_NAMES[lang] || 'cu');
        try { if (fs.existsSync(cuDir)) fs.rmSync(cuDir, { recursive: true, force: true }); } catch {}
      }
    }
    for (const r of REGION_IDS) {
      for (const l of Object.keys(LANG_DIRS)) {
        const cuDir = path.join(dataDir, r, l, 'cu');
        try { if (fs.existsSync(cuDir)) fs.rmSync(cuDir, { recursive: true, force: true }); } catch {}
      }
    }
  }

  // Xóa dữ liệu tiếng Hàn / Hindi đã tải trước đây (2 ngôn ngữ này đã bị gỡ khỏi app).
  // Gồm thư mục theo cách đặt mới (data/<tên ngôn ngữ>/...), mã ngôn ngữ trần (data/ko) và cách đặt cũ (data/<vùng>/ko).
  function removeRemovedLangDirs() {
    const dirs = [];
    for (const [code, name] of Object.entries(REMOVED_LANGS)) {
      dirs.push(path.join(dataDir, name), path.join(dataDir, code));
      for (const r of REGION_IDS) dirs.push(path.join(dataDir, r, code));
    }
    for (const d of dirs) {
      try { if (fs.existsSync(d)) fs.rmSync(d, { recursive: true, force: true }); } catch {}
    }
  }

  // Dọn MỘT LẦN dữ liệu của mục "special" cũ (Điểm tele / Thần đồng / Rương Mora không chia theo vùng): data/TeleportOculi và data/Other/{tele,oculi,mora}.
  // Từ bản này các loại đó nằm trong tab riêng của từng vùng (tele / oculi / mora). Cờ trong installed.json giúp KHÔNG xóa lại
  // các gói tổng hợp "All ... For All Regions" mà updater cài về sau này vào đúng các thư mục Other đó.
  function removeLegacySpecialDirs() {
    if (loadState()[LEGACY_SPECIAL_KEY]) return;
    const dirs = [path.join(dataDir, SPECIAL_ID), ...['tele', 'oculi', 'mora'].map((k) => path.join(dataDir, OTHER_ID, k))];
    let ok = true;
    for (const d of dirs) {
      try { if (fs.existsSync(d)) fs.rmSync(d, { recursive: true, force: true }); } catch { ok = false; }
    }
    if (ok) { try { fs.mkdirSync(path.dirname(stateFile), { recursive: true }); fs.writeFileSync(stateFile, JSON.stringify(Object.assign({}, loadState(), { [LEGACY_SPECIAL_KEY]: true }), null, 2)); } catch {} }
  }

  function migrateDataDirs() {
    for (const r of REGION_IDS) {
      const oldR = path.join(dataDir, r);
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
    const specDir = path.join(dataDir, SPECIAL_ID);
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

  // Đổi chỗ cây collab (data/GachaTool -> Data-Collab): tên hiển thị người dùng đã đổi tay nằm trong
  // settings.json theo khoá mở đầu 'GachaTool/' -> đổi sang 'Data-Collab/' để không ai bị mất tên cũ.
  // Chạy MỘT lần lúc mở app, không đụng bất kỳ khoá nào của dữ liệu chính thức.
  function migrateCollabAliasKeys() {
    try {
      const st = loadSettings(); if (!st.names || typeof st.names !== 'object') return;
      const OLD = 'GachaTool/'; let n = 0;
      for (const k of Object.keys(st.names)) {
        if (!k.startsWith(OLD)) continue;
        const nk = gachaDirName + '/' + k.slice(OLD.length);
        if (!Object.prototype.hasOwnProperty.call(st.names, nk)) st.names[nk] = st.names[k];
        delete st.names[k]; n++;
      }
      if (n) saveSettings(st);
    } catch {}
  }

  // ── Dọn MỘT LẦN: pack đặc sản nằm phẳng trong thư mục loại -> chuyển vào thư mục con riêng ──
  // Chỉ dời file mà chính manifest trong thư mục đó chứng thực (khớp sha256), dời kèm manifest + chữ ký của nó;
  // tên thư mục lấy từ _titles.meta (tên thư mục trong zip), không có thì lấy tên file. Đổi luôn tên hiển thị
  // mà người dùng đã đặt (settings.json) sang đường dẫn mới. Cờ trong installed.json -> không chạy lại lần hai.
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
              try { safeWrite(path.join(pd, titlesFile), Buffer.from(JSON.stringify({ [e.name]: meta[e.name] }), 'utf8')); } catch {}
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
            const f = path.join(kdir, titlesFile);
            if (Object.keys(left).length) safeWrite(f, Buffer.from(JSON.stringify(left), 'utf8')); else fs.rmSync(f, { force: true });
          } catch {}
          deleteTitlesCache(kdir);
        }
      }
    }
    if (aliasChanged) { st.names = names; try { saveSettings(st); } catch {} }
    if (ok) { try { fs.mkdirSync(path.dirname(stateFile), { recursive: true }); fs.writeFileSync(stateFile, JSON.stringify(Object.assign(loadState(), { [LOCAL_SUBDIR_KEY]: true }), null, 2)); } catch {} }
    if (moved) console.log('[migrate] ' + moved + ' pack đặc sản đã chuyển vào thư mục con riêng');
  }

  return {
    removeLegacyCuDirs,
    removeRemovedLangDirs,
    removeLegacySpecialDirs,
    migrateDataDirs,
    migrateCollabAliasKeys,
    migrateLocalPacks,
  };
}

module.exports = { createMigrations };
