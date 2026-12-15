// updater.js - tự tải zip từ manifest online, kiểm tra sha256, rồi đưa vào importer có sẵn (tự phân loại theo TÊN FILE)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { classifyZipName, isRemovedLangName } = require('./importer');

const TIMEOUT_MS = 20000;            // chờ server phản hồi tối đa 20s
const MAX_FILE = 300 * 1024 * 1024;  // khớp giới hạn zip trong importer.js

/**
 * manifestUrl : link raw tới manifest.json
 * stateFile   : file lưu trạng thái đã cài (nằm trong userData, riêng từng máy)
 * tmpDir      : thư mục tạm để tải về
 * importPaths : (paths[]) => kết quả của data:import (hàm import có sẵn trong main.js)
 * onEvent     : (ev) => gửi tiến độ cho giao diện
 * hasData     : ({region,lang,kind}|{special}) => true nếu thư mục đích của file zip đó vẫn còn dữ liệu trên máy (được phép trả Promise)
 * beforeCheck : () => dọn cache xác minh, gọi ngay đầu mỗi đợt check (mặc định không làm gì)
 * classify    : dò đích từ TÊN FILE. Mặc định classifyZipName (pack Electro Cat); luồng collab
 *               truyền hàm riêng vì tên zip của nó là tên vùng, không theo quy ước đặt tên pack.
 */
function createUpdater({ manifestUrl, stateFile, tmpDir, importPaths, onEvent = () => {}, hasData = () => true, beforeCheck = () => {}, classify = classifyZipName }) {
  let busy = false;

  const loadState = () => { try { return JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch { return {}; } };
  const saveState = (s) => { fs.mkdirSync(path.dirname(stateFile), { recursive: true }); fs.writeFileSync(stateFile, JSON.stringify(s, null, 2)); };

  async function http(url) {
    if (!/^https:\/\//i.test(url)) throw new Error('Chỉ chấp nhận link https');
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try {
      const r = await fetch(url, { signal: ctl.signal, cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r;
    } finally { clearTimeout(t); }
  }

  // File zip này đã cài nhưng dữ liệu đã bị xóa khỏi máy? (đoán thư mục đích từ TÊN FILE, giống lúc import)
  // hasData có thể trả Promise (bên main nó phải đọc manifest + băm từng .json của thư mục đích).
  const present = async (f) => {
    try { const c = classify(path.basename(f.path)); return c.error ? true : !!(await hasData(c)); }
    catch { return true; }
  };

  // Đường dẫn cũ mà zip này thay thế (khi zip được đổi tên). Manifest do make-manifest.js ghi.
  const oldPaths = (f) => f.replaces || [];
  // Đã cài chưa? Tính cả trường hợp máy đang giữ zip dưới tên cũ.
  const installedIn = (st, f) => (f.path in st) || oldPaths(f).some((p) => p in st);

  // path trong manifest là đường dẫn tương đối so với vị trí manifest.json (có thể có dấu cách/tiếng Việt)
  const fileUrl = (rel) => new URL(rel.split('/').map(encodeURIComponent).join('/'), manifestUrl).href;

  async function readManifest() {
    const sep = manifestUrl.includes('?') ? '&' : '?';
    const m = await (await http(manifestUrl + sep + 't=' + Date.now())).json(); // t=... để tránh bị cache
    if (!m || !Array.isArray(m.files)) throw new Error('manifest không hợp lệ');
    return m.files.filter((f) => f && typeof f.path === 'string' && !f.path.includes('..')
      && /^[0-9a-f]{64}$/i.test(f.sha256 || '') && /\.zip$/i.test(f.path)
      && !isRemovedLangName(f.path))   // bỏ file tiếng Hàn / Hindi (app đã gỡ 2 ngôn ngữ này)
      .map((f) => ({
        ...f,
        sha256: f.sha256.toLowerCase(),
        replaces: Array.isArray(f.replaces) ? f.replaces.filter((p) => typeof p === 'string' && !p.includes('..')) : []
      }));
  }

  async function download(f, dest, onProgress) {
    const r = await http(fileUrl(f.path));
    const total = Number(r.headers.get('content-length')) || f.size || 0;
    if (total > MAX_FILE) throw new Error('File quá lớn');
    const hash = crypto.createHash('sha256');
    const out = fs.createWriteStream(dest);
    let got = 0;
    try {
      for await (const chunk of r.body) {
        got += chunk.length;
        if (got > MAX_FILE) throw new Error('File quá lớn');
        hash.update(chunk);
        if (!out.write(chunk)) await new Promise((res) => out.once('drain', res));
        onProgress(got, total);
      }
    } catch (e) { out.destroy(); throw e; }
    await new Promise((res, rej) => out.end((err) => (err ? rej(err) : res())));
    return hash.digest('hex');
  }

  /**
   * mode: 'update' (mặc định) = chỉ cập nhật các file đã từng tải qua app
   *       'all'    = tải tất cả file trong manifest
   *       [paths]  = chỉ tải các file được chọn (dùng cho màn hình chọn vùng/ngôn ngữ)
   * auto: true = kiểm tra tự động (khi mở app / mỗi 24h): KHÔNG tải lại file mà người dùng đã xóa khỏi máy.
   *       Bấm "Kiểm tra cập nhật" thủ công thì file đã xóa sẽ được tải lại.
   */
  async function check({ mode = 'update', auto = false } = {}) {
    if (busy) return { busy: true };
    busy = true;
    const result = { checked: false, updated: [], failed: [], error: null };
    try {
      onEvent({ phase: 'checking' });
      const tCheck = Date.now();
      try { beforeCheck(); } catch { /* dọn cache thất bại thì vẫn kiểm tra bình thường */ }
      const files = await readManifest();
      result.checked = true;
      const st = loadState();
      st.files = st.files || {};
      for (const k of Object.keys(st.files)) if (isRemovedLangName(k)) delete st.files[k]; // quên các file Hàn/Hindi đã cài trước đây

      // present() đọc manifest + băm hash từng .json của thư mục đích -> nặng nhất trong đợt kiểm tra.
      // Để trong .filter() như trước thì toàn bộ vòng kiểm tra chạy một mạch, cửa sổ đứng hình vài giây
      // (thường trùng lúc vừa mở app / vừa mở lại từ thu nhỏ -> khung trắng). Giờ là vòng async:
      // cứ ~8ms lại nhường vòng lặp cho cửa sổ vẽ, mỗi thư mục chỉ xác minh 1 lần trong 1 đợt,
      // và bản thân việc đo một thư mục nhiều pack cũng được cắt nhỏ (hasData nhận slicer ở main.js).
      const todo = [];
      let nPresent = 0, tSlice = Date.now();
      for (const f of files) {
        const installed = installedIn(st.files, f);
        let missing = false;
        if (installed) { nPresent++; missing = !(await present(f)); }   // chưa cài thì khỏi đo, đỡ đọc disk
        if (Date.now() - tSlice > 8) { await new Promise((r) => setImmediate(r)); tSlice = Date.now(); }
        if (missing && auto) continue;                          // tự động: tôn trọng việc người dùng đã xóa
        if (st.files[f.path] === f.sha256 && !missing) continue; // đã mới nhất
        if (mode === 'all') todo.push(f);
        else if (Array.isArray(mode)) { if (mode.includes(f.path)) todo.push(f); }
        else if (installed) todo.push(f);                       // 'update': chỉ file đã cài (kể cả dưới tên cũ)
      }
      console.log('[sync] manifest ' + files.length + ' mục, xác minh ' + nPresent + ' thư mục (' + (Date.now() - tCheck) + 'ms), cần tải ' + todo.length);

      const retired = new Set();   // khóa tên cũ đã được thay bằng tên mới
      for (let i = 0; i < todo.length; i++) {
        const f = todo[i];
        const name = path.basename(f.path);
        const dir = path.join(tmpDir, String(i));
        fs.mkdirSync(dir, { recursive: true });
        const tmp = path.join(dir, name); // giữ NGUYÊN tên file vì importer phân loại theo tên
        let lastPct = -1;
        try {
          onEvent({ phase: 'downloading', name, index: i + 1, total: todo.length, percent: 0 });
          const got = await download(f, tmp, (b, t) => {
            const pct = t ? Math.round((b * 100) / t) : null;
            if (pct !== lastPct) { lastPct = pct; onEvent({ phase: 'downloading', name, index: i + 1, total: todo.length, percent: pct }); }
          });
          if (got !== f.sha256) throw new Error('Sai mã hash (file tải về bị lỗi hoặc manifest chưa cập nhật)');
          const r = await importPaths([tmp]);   // luồng collab ghi bất đồng bộ (gacha.js), luồng thường trả object ngay
          const ok = r && !r.error && (r.zips.length + r.added.length + r.updated.length) > 0;
          if (!ok) throw new Error('Không nhận diện được tên file hoặc import thất bại');
          st.files[f.path] = got;
          oldPaths(f).forEach((p) => retired.add(p));
          saveState(st); // lưu ngay từng file, lỡ tắt app giữa chừng vẫn giữ tiến độ
          result.updated.push(name);
        } catch (e) {
          result.failed.push({ name, error: e.message });
        }
      }

      // Bỏ khóa tên cũ, nhưng chỉ khi không còn file nào (đang thất bại) cần nó để nhận ra "đã cài"
      const stillNeeded = new Set(
        files.filter((f) => !(st.files[f.path] === f.sha256)).flatMap(oldPaths)
      );
      for (const p of retired) if (!stillNeeded.has(p)) delete st.files[p];

      st.lastCheck = Date.now();
      saveState(st);
    } catch (e) {
      result.error = e.message; // thường là mất mạng: im lặng bỏ qua, lần sau thử lại
    } finally {
      try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
      busy = false;
      onEvent({ phase: 'done', ...result });
    }
    return result;
  }

  // Danh sách file trong manifest + trạng thái (cho màn hình chọn file tải)
  async function list() {
    try {
      const files = await readManifest();
      const st = loadState().files || {};
      // hasData giờ async -> phải đo từng file theo thứ tự manifest (dùng vòng for thay cho .map đồng bộ).
      // Nếu bỏ quên `await` thì `!!Promise` luôn đúng -> màn chọn file báo sai "đã cài / mới nhất"
      // cho cả những thư mục người dùng đã xóa tay.
      const out = [];
      for (const f of files) {
        let c = {};
        try { c = classify(path.basename(f.path)) || {}; } catch {}
        const ok = c.error ? true : !!(await hasData(c));
        out.push({
          path: f.path, name: path.basename(f.path), size: f.size || 0,
          lang: c.lang || null,
          installed: installedIn(st, f) && ok, upToDate: st[f.path] === f.sha256 && ok
        });
      }
      return { files: out };
    } catch (e) { return { error: e.message }; }
  }

  // Kiểm tra ngay khi mở app, rồi lặp lại mỗi 24h nếu app vẫn đang mở.
  // Trả về promise của ĐỢT ĐẦU để chỗ gọi (main.js) xếp việc khác sau nó, không chạy song song.
  function start() {
    const first = check({ auto: true }).catch(() => {});
    const t = setInterval(() => check({ auto: true }).catch(() => {}), 24 * 60 * 60 * 1000);
    if (t.unref) t.unref();
    return first;
  }

  return { check, list, start };
}

module.exports = { createUpdater };
