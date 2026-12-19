// updater.js - tự tải zip từ manifest online, kiểm tra sha256, rồi đưa vào importer có sẵn (tự phân loại theo TÊN FILE)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { classifyZipName, isRemovedLangName } = require('./importer');

const TIMEOUT_MS = 20000;            // chờ server phản hồi tối đa 20s
const MAX_FILE = 300 * 1024 * 1024;  // khớp giới hạn zip trong importer.js
const CONCURRENCY = 6;               // tải song song tối đa 6 file cùng lúc (tránh nghẽn round-trip mạng & vẫn lịch sự với GitHub)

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
function createUpdater({ manifestUrl, stateFile, tmpDir, importPaths, onEvent = () => {}, hasData = () => true, beforeCheck = () => {}, classify = classifyZipName, getAutoOpts = () => ({}), getHeaders = null, onClockSkew = null, stallTimeoutMs = 30000 }) {
  let busy = false;

  const loadState = () => { try { return JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch { return {}; } };
  const saveState = (s) => { fs.mkdirSync(path.dirname(stateFile), { recursive: true }); fs.writeFileSync(stateFile, JSON.stringify(s, null, 2)); };

  async function http(url, opts = {}) {
    if (!/^https:\/\//i.test(url)) throw new Error('Chỉ chấp nhận link https');
    const ctl = opts.ctl || new AbortController();
    let onExtAbort = null;
    if (!opts.ctl && opts.signal) {
      if (opts.signal.aborted) ctl.abort(opts.signal.reason);
      else {
        onExtAbort = () => ctl.abort(opts.signal.reason);
        opts.signal.addEventListener('abort', onExtAbort, { once: true });
      }
    }
    const t = setTimeout(() => ctl.abort(new Error('Quá thời gian kết nối')), TIMEOUT_MS);
    try {
      const headers = typeof getHeaders === 'function' ? (getHeaders(url) || undefined) : undefined;
      const r = await fetch(url, { signal: ctl.signal, cache: 'no-store', headers, ...(headers ? { redirect: 'error' } : {}) });
      if (r.url && !/^https:\/\//i.test(r.url)) throw new Error('Chỉ chấp nhận link https');
      if (r.status === 403 && !opts._skewRetried && typeof onClockSkew === 'function') {
        const srvDate = r.headers && typeof r.headers.get === 'function' ? r.headers.get('date') : null;
        if (onClockSkew(srvDate)) {
          clearTimeout(t);
          return http(url, { ...opts, _skewRetried: true });
        }
      }
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r;
    } catch (e) {
      if (onExtAbort) opts.signal.removeEventListener('abort', onExtAbort);
      if (ctl.signal.aborted && ctl.signal.reason instanceof Error) throw ctl.signal.reason;
      throw e;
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
    const ctl = new AbortController();
    const r = await http(manifestUrl + sep + 't=' + Date.now(), { ctl }); // t=... để tránh bị cache
    let t = null;
    let m;
    try {
      m = await Promise.race([
        r.json(),
        new Promise((_, rej) => {
          t = setTimeout(() => {
            const err = new Error('Kết nối bị treo (quá thời gian chờ dữ liệu)');
            ctl.abort(err);
            rej(err);
          }, TIMEOUT_MS);
        }),
      ]);
    } finally { clearTimeout(t); }
    if (!m || !Array.isArray(m.files)) throw new Error('manifest không hợp lệ');
    return m.files.filter((f) => f && typeof f.path === 'string' && !f.path.includes('..')
      && !/^[/\\]/.test(f.path)
      && /^[0-9a-f]{64}$/i.test(f.sha256 || '') && /\.zip$/i.test(f.path)
      && !isRemovedLangName(f.path))   // bỏ file tiếng Hàn / Hindi (app đã gỡ 2 ngôn ngữ này)
      .map((f) => ({
        ...f,
        sha256: f.sha256.toLowerCase(),
        replaces: Array.isArray(f.replaces) ? f.replaces.filter((p) => typeof p === 'string' && !p.includes('..') && !/^[/\\]/.test(p)) : []
      }));
  }

  async function download(f, dest, onProgress) {
    const ctl = new AbortController();
    const r = await http(fileUrl(f.path), { ctl });
    const total = Number(r.headers.get('content-length')) || f.size || 0;
    if (total > MAX_FILE) { ctl.abort(); throw new Error('File quá lớn'); }
    const hash = crypto.createHash('sha256');
    const out = fs.createWriteStream(dest);
    let writeErr = null;
    out.on('error', (err) => { writeErr = writeErr || err; });
    let got = 0, stallTimer = null, stallErr = null;
    // Bọc từng lần chờ (iter.next / drain) bằng timer riêng -> bộ nhớ O(1) dù file tải có hàng chục nghìn chunk
    const withStall = (promise) => {
      promise.catch(() => {}); // tránh unhandledRejection nếu timer nổ trước
      return new Promise((res, rej) => {
        stallTimer = setTimeout(() => {
          stallErr = new Error('Kết nối bị treo (quá thời gian chờ dữ liệu)');
          ctl.abort(stallErr);
          rej(stallErr);
        }, stallTimeoutMs);
        promise.then(
          (v) => { clearTimeout(stallTimer); stallTimer = null; res(v); },
          (err) => { clearTimeout(stallTimer); stallTimer = null; rej(err); }
        );
      });
    };
    let iter = null;
    try {
      const getIter = r.body && (r.body[Symbol.asyncIterator] || r.body[Symbol.iterator]);
      if (typeof getIter !== 'function') throw new Error('Phản hồi không có dữ liệu');
      iter = getIter.call(r.body);
      while (true) {
        const next = await withStall(Promise.resolve(iter.next()));
        if (next.done) break;
        const chunk = next.value;
        got += chunk.length;
        if (got > MAX_FILE) throw new Error('File quá lớn');
        if (writeErr) throw writeErr;
        hash.update(chunk);
        if (!out.write(chunk)) {
          await withStall(new Promise((res, rej) => {
            const onDrain = () => { out.off('error', onErr); res(); };
            const onErr = (err) => { out.off('drain', onDrain); rej(err); };
            out.once('drain', onDrain);
            out.once('error', onErr);
          }));
        }
        onProgress(got, total);
      }
      if (writeErr) throw writeErr;
      await new Promise((res, rej) => {
        const onErr = (err) => rej(err);
        out.once('error', onErr);
        out.end((err) => { out.off('error', onErr); err ? rej(err) : res(); });
      });
    } catch (e) {
      // Giữ lý do abort TRƯỚC khi tự gọi ctl.abort(), tránh DOMException("This operation was aborted") đè mất lỗi gốc
      const priorAbortErr = ctl.signal.aborted && ctl.signal.reason instanceof Error ? ctl.signal.reason : null;
      if (!ctl.signal.aborted) ctl.abort();
      if (iter && typeof iter.return === 'function') { try { Promise.resolve(iter.return()).catch(() => {}); } catch {} }
      out.destroy();
      if (!out.closed) {
        await new Promise((res) => {
          const done = () => { clearTimeout(tm); res(); };
          const tm = setTimeout(done, 200);
          out.once('close', done);
        });
      }
      throw stallErr || priorAbortErr || e;
    } finally {
      clearTimeout(stallTimer);
    }
    return hash.digest('hex');
  }

  /**
   * mode: 'update'  (mặc định) = chỉ cập nhật các file đã từng tải qua app
   *       'missing' = tải thêm file mới / còn thiếu theo ngôn ngữ mặc định (lang) + file chung, và vẫn cập nhật file đã cài
   *       'all'     = tải tất cả file trong manifest
   *       [paths]   = chỉ tải các file được chọn (dùng cho màn hình chọn vùng/ngôn ngữ)
   * auto: true = kiểm tra tự động (khi mở app / mỗi 24h): ở mode 'update' không tải lại file người dùng đã xóa;
   *       ở mode 'missing' (người dùng bật tự động tải file mới/còn thiếu) sẽ tự kéo đủ file cho ngôn ngữ mặc định.
   */
  const matchLang = (f, wantLang) => {
    if (!wantLang) return true;
    let c = {};
    try { c = classify(path.basename(f.path)) || {}; } catch {}
    return !c.lang || c.lang === wantLang;
  };
  async function check({ mode = 'update', auto = false, lang = null } = {}) {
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
        const wantMissing = mode === 'missing' && matchLang(f, lang);
        if (missing && auto && !wantMissing) continue;                  // tự động thường: tôn trọng việc người dùng đã xóa
        if (st.files[f.path] === f.sha256 && !missing) continue;        // đã mới nhất
        if (mode === 'all' || wantMissing) todo.push(f);
        else if (Array.isArray(mode)) { if (mode.includes(f.path)) todo.push(f); }
        else if (installed) todo.push(f);                               // 'update': chỉ file đã cài (kể cả dưới tên cũ)
      }
      console.log('[sync] manifest ' + files.length + ' mục, xác minh ' + nPresent + ' thư mục (' + (Date.now() - tCheck) + 'ms), cần tải ' + todo.length);

      const retired = new Set();   // khóa tên cũ đã được thay bằng tên mới
      if (todo.length) {
        const activePct = new Map(), activeNames = new Map();
        let nextIdx = 0, doneCount = 0, lastName = path.basename(todo[0].path);
        let lastEmit = 0, lastSave = Date.now(), unsaved = 0;
        let importChain = Promise.resolve();

        const emitProg = (force) => {
          const now = Date.now();
          if (!force && now - lastEmit < 50) return;
          lastEmit = now;
          let sum = doneCount;
          for (const v of activePct.values()) sum += v;
          const total = todo.length;
          const clamped = Math.min(total, Math.max(0, sum));
          const index = Math.min(total, Math.floor(clamped) + 1);
          const percent = clamped >= total ? 100 : Math.round((clamped - Math.floor(clamped)) * 100);
          const names = [...activeNames.values()];
          onEvent({ phase: 'downloading', name: names.length ? names.join(', ') : lastName, index, total, percent });
        };

        // Nối importPaths + cập nhật state tuần tự để KHÔNG tranh chấp thư mục đích / installed.json dù tải mạng song song
        const runImport = (fn) => {
          const p = importChain.then(fn, fn);
          importChain = p.catch(() => {});
          return p;
        };

        const worker = async () => {
          while (true) {
            const i = nextIdx++;
            if (i >= todo.length) break;
            const f = todo[i];
            const name = path.basename(f.path);
            const dir = path.join(tmpDir, String(i));
            const tmp = path.join(dir, name); // giữ NGUYÊN tên file vì importer phân loại theo tên
            activePct.set(i, 0);
            activeNames.set(i, name);
            lastName = name;
            emitProg(true);
            try {
              fs.mkdirSync(dir, { recursive: true });
              const got = await download(f, tmp, (b, t) => {
                if (t) { activePct.set(i, Math.min(0.95, b / t)); emitProg(false); }
              });
              if (got !== f.sha256) throw new Error('Sai mã hash (file tải về bị lỗi hoặc manifest chưa cập nhật)');
              await runImport(async () => {
                const r = await importPaths([tmp]);   // luồng collab ghi bất đồng bộ (gacha.js), luồng thường trả object ngay
                const ok = r && !r.error && (r.zips.length + r.added.length + r.updated.length) > 0;
                if (!ok) throw new Error('Không nhận diện được tên file hoặc import thất bại');
                st.files[f.path] = got;
                oldPaths(f).forEach((p) => retired.add(p));
                result.updated.push(name);
                unsaved++;
                if (unsaved >= 8 || Date.now() - lastSave >= 400) {
                  saveState(st); // gộp ghi định kỳ để giảm I/O nhưng lỡ tắt app giữa chừng vẫn giữ tiến độ
                  unsaved = 0; lastSave = Date.now();
                }
              });
            } catch (e) {
              result.failed.push({ name, error: e.message });
            } finally {
              activePct.delete(i);
              activeNames.delete(i);
              doneCount++;
              emitProg(true);
              try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
            }
          }
        };

        const poolSize = Math.min(CONCURRENCY, todo.length);
        await Promise.all(Array.from({ length: poolSize }, worker));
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
          // vùng + loại + ngày: màn tải cần để chia khối và vẽ pill như trên web (pack collab chỉ có region)
          region: c.region || (c.special ? 'TeleportOculi' : c.other ? 'Other' : null),
          kind: c.kind || c.other || c.special || null,
          updated: f.updated || null,
          installed: installedIn(st, f) && ok, upToDate: st[f.path] === f.sha256 && ok
        });
      }
      return { files: out };
    } catch (e) { return { error: e.message }; }
  }

  // Kiểm tra ngay khi mở app, rồi lặp lại mỗi 24h nếu app vẫn đang mở.
  // Trả về promise của ĐỢT ĐẦU để chỗ gọi (main.js) xếp việc khác sau nó, không chạy song song.
  const runAuto = () => {
    let o = {};
    try { o = getAutoOpts() || {}; } catch {}
    return check({ mode: o.mode || 'update', lang: o.lang || null, auto: true }).catch(() => {});
  };
  function start() {
    const first = runAuto();
    const t = setInterval(runAuto, 24 * 60 * 60 * 1000);
    if (t.unref) t.unref();
    return first;
  }

  return { check, list, start };
}

module.exports = { createUpdater };
