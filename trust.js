// trust.js - quản lý "migration lần đầu" và quyết định zip nào được import vào đâu.
// Phụ thuộc: verify.js (kiểm tra chữ ký), không phụ thuộc electron.
//
// Luồng hoạt động:
//   1. Lần chạy đầu tiên SAU khi cập nhật lên phiên bản có hệ thống ký:
//      App đọc các file chính thức CŨ (chưa có chữ ký) và ghi marker migrated_v2
//      vào installed.json để không "cho qua" lại lần sau.
//   2. Từ lần chạy tiếp theo: zip PHẢI có chữ ký hợp lệ mới vào thư mục chính thức.
//      Zip không có chữ ký (hoặc chữ ký sai) → chuyển sang Unofficial/Other.
//   3. Updater tải zip từ GitHub → luôn có chữ ký (sign-pack.js đã ký) → được vào chính thức.

const path = require('path');
const { verifyEntries, matchesOutput, MANIFEST_NAME, SIG_NAME } = require('./verify');

// ─── Hằng số ───────────────────────────────────────────────────────────────
const MIGRATION_KEY = 'migrated_v2';   // key trong stateFile báo đã xong migration
const UNOFFICIAL_REGION = 'Unofficial';
const OTHER_KIND = 'Other';

// ─── Migration lần đầu ─────────────────────────────────────────────────────

/**
 * Kiểm tra xem migration lần đầu đã chạy chưa.
 * stateObj: object đã được JSON.parse từ installed.json (hoặc {}).
 */
function needsMigration(stateObj) {
  return !stateObj || !stateObj[MIGRATION_KEY];
}

/**
 * Đánh dấu migration hoàn tất vào state object (caller tự lưu file).
 * Trả về state object đã được cập nhật.
 */
function markMigrated(stateObj) {
  return Object.assign({}, stateObj, { [MIGRATION_KEY]: true });
}

// ─── Quyết định đích của zip ────────────────────────────────────────────────

/**
 * Phân tích zip entries để lấy manifest đã ký và xác minh output khớp.
 *
 * @param {Array}  entries  - kết quả của importer.readZip (mảng {name, isDir, read})
 * @param {Object} out      - kết quả của importer.extractZip / buildFromEntries
 *                           (có dạng { jsons:[{name,data}], readme, skipped })
 * @returns {{ ok: true, manifest: Object, manifestBuf: Buffer, sigBuf: Buffer } | { ok: false, reason: string }}
 */
function checkSignature(entries, out) {
  // Bước 1: tìm manifest + sig trong entries và xác minh chữ ký Ed25519
  const verified = verifyEntries(entries);
  if (!verified) return { ok: false, reason: 'no_sig' };   // không có sig / sai chữ ký

  // Bước 2: kiểm tra danh sách file trong output KHỚP CHÍNH XÁC với manifest
  if (!matchesOutput(verified.manifest, out)) {
    return { ok: false, reason: 'mismatch' };               // hash không khớp
  }

  return {
    ok: true,
    manifest: verified.manifest,
    manifestBuf: verified.manifestBuf,
    sigBuf: verified.sigBuf
  };
}

/**
 * Quyết định thư mục đích cho một zip dựa trên kết quả kiểm tra chữ ký.
 *
 * Trả về một trong các dạng:
 *   { official: true,  region, lang, kind, manifestBuf, sigBuf }   - đích chính thức theo vùng
 *   { official: true,  special, manifestBuf, sigBuf }              - đích TeleportOculi
 *   { official: true,  other, manifestBuf, sigBuf }                - đích Other (mora, material, ...)
 *   { official: false, region: 'Unofficial', kind: 'Other', reason } - không chính thức
 *
 * @param {Array}   entries  - entries từ readZip (cần để trích xuất manifest/sig)
 * @param {Object}  out      - output từ extractZip (jsons + readme)
 * @param {boolean} isMigration - true khi đang chạy migration lần đầu (bỏ qua yêu cầu sig)
 */
function resolveDestination(entries, out, isMigration = false) {
  if (isMigration) {
    // Migration: zip đã ký vẫn đi đường bình thường (để lưu manifest); zip cũ chưa ký → cho qua một lần.
    if (checkSignature(entries, out).ok) return resolveDestination(entries, out, false);
    return { official: true, migrated: true };
  }

  const result = checkSignature(entries, out);
  if (!result.ok) {
    // Không có chữ ký hợp lệ → Unofficial/Other
    return { official: false, region: UNOFFICIAL_REGION, kind: OTHER_KIND, reason: result.reason };
  }

  // Có chữ ký hợp lệ → đọc đích từ manifest
  const t = result.manifest.target;
  const base = {
    official: true,
    manifest: result.manifest,
    manifestBuf: result.manifestBuf,
    sigBuf: result.sigBuf
  };

  if (t.special) {
    return Object.assign(base, { special: t.special });
  }
  if (t.other) {
    return Object.assign(base, { other: t.other });
  }
  return Object.assign(base, { region: t.region, lang: t.lang, kind: t.kind });
}

/**
 * Wrapper tiện dụng: nhận zip FILE PATH, tự đọc + phân tích + trả về destination.
 * Dùng trong main.js để thay thế / bổ sung cho classifyZipName.
 *
 * @param {string}   zipPath
 * @param {Function} readZipFn    - importer.readZip
 * @param {Function} extractZipFn  - importer.extractZip
 * @param {boolean}  isMigration
 */
function resolveZip(zipPath, readZipFn, extractZipFn, isMigration = false) {
  try {
    const entries = readZipFn(zipPath);
    const out = extractZipFn(zipPath, [], {});
    const dest = resolveDestination(entries, out, isMigration);
    if (dest && dest.official) dest.out = out; // tái dùng kết quả giải nén ở main.js, tránh đọc zip hai lần
    return dest;
  } catch (err) {
    return { error: err.message || String(err) };
  }
}

// ─── Xuất ───────────────────────────────────────────────────────────────────
module.exports = {
  MIGRATION_KEY,
  UNOFFICIAL_REGION,
  OTHER_KIND,
  MANIFEST_NAME,
  SIG_NAME,
  needsMigration,
  markMigrated,
  checkSignature,
  resolveDestination,
  resolveZip,
};
