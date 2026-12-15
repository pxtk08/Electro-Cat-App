// main/slicer.js - nhịp nhường vòng lặp + tạm dừng việc nền khi người dùng đang tương tác cửa sổ

// Trên Windows, lúc kéo/thả cửa sổ thì hệ điều hành chạy một vòng message MODAL ngay trên main thread.
// Electron cũng bơm message trên chính thread đó -> luồng chính đang bận việc nền (quét, xác minh, tải)
// thì message bị xếp hàng, cửa sổ giật theo chuột. Ngoài việc cắt nhỏ, việc nền tự tạm dừng khi nhận ra
// người dùng đang tương tác, rồi chạy tiếp sau khi tay rời chuột.
function createSlicerController({
  isWindowAlive = () => true,
  sliceMs = 8,
  uiQuiet = 400,
  uiPauseMax = 6000,
  idleQuiet = 1600,
  idleMax = 20000,
} = {}) {
  let lastUiBeat = Date.now();
  const noteUi = () => { lastUiBeat = Date.now(); };
  const uiBusy = () => Date.now() - lastUiBeat < uiQuiet;

  // Bộ nhường việc: gọi `await slice()` sau mỗi đơn vị việc. Quá ngân sách thì trả luồng cho libuv;
  // đang có tương tác thì ngồi chờ thêm (mỗi 120ms ngó lại), tối đa uiPauseMax cho một đợt.
  function makeSlicer() {
    let t0 = Date.now(), tPause = 0;
    return async () => {
      if (Date.now() - t0 > sliceMs) { await new Promise((r) => setImmediate(r)); t0 = Date.now(); }
      while (uiBusy() && (!tPause || Date.now() - tPause < uiPauseMax)) {
        if (!tPause) tPause = Date.now();
        await new Promise((r) => setTimeout(r, 120));
      }
    };
  }

  // idleWait: việc nền NẶNG (đồng bộ dữ liệu, tải bản mới) đợi hẳn lúc im lặng ~1,6s, nhịn tối đa 20s
  function idleWait() {
    return new Promise((res) => {
      const t0 = Date.now();
      const tick = () => (!isWindowAlive() || Date.now() - lastUiBeat >= idleQuiet || Date.now() - t0 >= idleMax)
        ? res() : setTimeout(tick, 150);
      tick();
    });
  }

  return { noteUi, uiBusy, makeSlicer, idleWait, UI_PAUSE_MAX: uiPauseMax };
}

module.exports = { createSlicerController };
