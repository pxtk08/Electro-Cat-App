/* ===== Động học giao diện nhẹ (0% CPU khi nhàn rỗi) ===== */
(() => {
  const R = document.documentElement;
  const rmMatch = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motionOk = () => R.dataset.motion !== "off" && R.dataset.xo !== "on" && !rmMatch();
  const slideOk = () => motionOk() && R.dataset.sfx !== "off";
  const byId = id => document.getElementById(id);
  const micro = typeof queueMicrotask === "function" ? queueMicrotask : fn => Promise.resolve().then(fn);
  const attached = n => !!(n && n.parentNode && n.isConnected !== false);

  /* ---- 1. API dùng chung cho app.js & theme.js ---- */
  function openEl(el) {
    if (!el) return;
    clearTimeout(el._ct);
    el._ct = 0;
    el.classList.remove("closing");
    el.hidden = false;
  }

  function closeEl(el, done) {
    if (!el) return;
    const cb = typeof done === "function" ? done : null;
    if (el.hidden) { if (cb) cb(); return; }
    clearTimeout(el._ct);
    el._ct = 0;
    if (!motionOk()) {
      el.classList.remove("closing");
      el.hidden = true;
      if (cb) cb();
      return;
    }
    el.classList.add("closing");
    const ms = el.id === "syncView"
      ? 370
      : (el.classList.contains("modal") || /^(modal|dlg|upd|news|ecWelcome)$/.test(el.id)) ? 330 : 165;
    el._ct = setTimeout(() => {
      el._ct = 0;
      el.hidden = true;
      el.classList.remove("closing");
      if (cb) cb();
    }, ms);
  }

  function pulseRow(row) {
    if (!row || !motionOk()) return;
    row.classList.remove("used-pulse");
    void row.offsetWidth;
    row.classList.add("used-pulse");
    clearTimeout(row._upt);
    row._upt = setTimeout(() => {
      row._upt = 0;
      row.classList.remove("used-pulse");
    }, 1120);
  }

  /* ---- Tiện ích FLIP cho thanh trượt pill (.tabind / .sysegind) ---- */
  const readRect = el => ({ l: el.offsetLeft, t: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
  const sameRect = (a, b) => !!(a && b && a.l === b.l && a.t === b.t && a.w === b.w && a.h === b.h);
  const applyRect = (el, r) => {
    const s = el.style;
    s.transform = `translate3d(${r.l}px,${r.t}px,0)`;
    s.width = r.w + "px";
    s.height = r.h + "px";
    s.opacity = "1";
  };

  function placeInd(ind, prev, dst, glide, rafBox) {
    if (rafBox.id) { cancelAnimationFrame(rafBox.id); rafBox.id = 0; }
    ind.style.transition = "none";
    if (glide && prev && !sameRect(prev, dst)) {
      applyRect(ind, prev);
      void ind.offsetWidth;
      rafBox.id = requestAnimationFrame(() => {
        rafBox.id = 0;
        if (!attached(ind)) return;
        ind.style.transition = "";
        applyRect(ind, dst);
      });
    } else {
      applyRect(ind, dst);
      void ind.offsetWidth;
      ind.style.transition = "";
    }
  }

  /* ---- 2. Thanh trượt tab chính (#tabs -> .tabind) ---- */
  const tabs = byId("tabs");
  const tabInd = document.createElement("i");
  tabInd.className = "tabind";
  tabInd.setAttribute("aria-hidden", "true");
  const tabRaf = { id: 0 };
  let tabPrev = null, tabTitle = "", tabGen = 0, tabsObs = null;

  const curTitle = () => {
    const el = byId("title");
    return el ? el.textContent || "" : "";
  };
  const tabsOk = () => !!(tabs && slideOk() && !tabs.classList.contains("ubar") && !tabs.classList.contains("edbar"));

  // theme.js lắng nghe childList trên #tabs và xoá #tabrow > .delall khi #tabs đổi; giữ lại .delall khi tự chèn/gỡ .tabind
  const directDelAll = tb => {
    if (!tb || !tb.children) return null;
    for (let i = 0; i < tb.children.length; i++) {
      if (tb.children[i].classList && tb.children[i].classList.contains("delall")) return tb.children[i];
    }
    return null;
  };
  const mutateTabs = fn => {
    const tb = byId("tabrow"), del = directDelAll(tb), gen = tabGen;
    fn();
    if (tabsObs) tabsObs.takeRecords();
    if (del && tb) {
      micro(() => {
        if (gen === tabGen && !attached(del) && attached(tb) && !directDelAll(tb) && !tabs.querySelector(".delall")) {
          tb.appendChild(del);
        }
      });
    }
  };

  function clearTabsInd() {
    if (tabRaf.id) { cancelAnimationFrame(tabRaf.id); tabRaf.id = 0; }
    if (tabs) tabs.removeAttribute("data-tind");
    if (tabInd.parentNode) mutateTabs(() => tabInd.remove());
    tabPrev = null;
    tabTitle = "";
  }

  function syncTabs(instant) {
    if (!tabs) return;
    const on = tabsOk() ? tabs.querySelector("button.on:not(.delall)") : null;
    if (!on || !on.offsetWidth) { clearTabsInd(); return; }
    tabs.setAttribute("data-tind", "");
    if (tabInd.parentNode !== tabs) mutateTabs(() => tabs.prepend(tabInd));
    const dst = readRect(on);
    const title = curTitle();
    const glide = !instant && !!tabPrev && title === tabTitle;
    placeInd(tabInd, tabPrev, dst, glide, tabRaf);
    tabPrev = dst;
    tabTitle = title;
  }

  if (tabs) {
    const captureTabPrev = e => {
      if (!tabsOk() || !tabs.hasAttribute("data-tind")) return;
      const hit = e.target && e.target.closest && e.target.closest("button:not(.delall)");
      if (!hit) return;
      const on = tabs.querySelector("button.on:not(.delall)");
      if (on && on.offsetWidth) {
        tabPrev = readRect(on);
        tabTitle = curTitle();
      }
    };
    tabs.addEventListener("pointerdown", captureTabPrev, true);
    tabs.addEventListener("click", captureTabPrev, true);

    if (typeof MutationObserver === "function") {
      tabsObs = new MutationObserver(ms => {
        const real = ms.some(m => {
          for (const n of m.addedNodes) if (n !== tabInd && !(n.classList && n.classList.contains("tabind"))) return true;
          for (const n of m.removedNodes) if (n !== tabInd && !(n.classList && n.classList.contains("tabind"))) return true;
          return false;
        });
        if (!real) return;
        tabGen++;
        syncTabs(false);
      });
      tabsObs.observe(tabs, { childList: true, subtree: false });
    }

    if (typeof ResizeObserver === "function") {
      let lastBox = "";
      new ResizeObserver(entries => {
        const cr = entries && entries[0] && entries[0].contentRect;
        if (cr) {
          const box = Math.round(cr.width) + "x" + Math.round(cr.height);
          if (box === lastBox) return;
          lastBox = box;
        }
        syncTabs(true);
      }).observe(tabs);
    }
  }

  /* ---- 3. Thanh trượt pill ngôn ngữ trong kho tải (#syncView .sylg -> .sysegind) ---- */
  const syncView = byId("syncView");
  const syInd = document.createElement("i");
  syInd.className = "sysegind";
  syInd.setAttribute("aria-hidden", "true");
  const syRaf = { id: 0 };
  let syPrev = null, syLastOn = null, syObs = null;

  function clearSyInd(sylg) {
    if (syRaf.id) { cancelAnimationFrame(syRaf.id); syRaf.id = 0; }
    if (sylg) sylg.removeAttribute("data-tind");
    if (syInd.parentNode) { syInd.remove(); if (syObs) syObs.takeRecords(); }
    syPrev = null;
    syLastOn = null;
  }

  function syncSyLang(instant) {
    if (!syncView || syncView.hidden) { clearSyInd(syncView && syncView.querySelector(".sylg")); return; }
    const sylg = syncView.querySelector(".sylg");
    if (!sylg) { clearSyInd(null); return; }
    const on = slideOk() ? sylg.querySelector(".syseg.on") : null;
    if (!on || !on.offsetWidth) { clearSyInd(sylg); return; }
    sylg.setAttribute("data-tind", "");
    if (syInd.parentNode !== sylg) {
      sylg.prepend(syInd);
      if (syObs) syObs.takeRecords();
    }
    const dst = readRect(on);
    placeInd(syInd, syPrev, dst, !instant && !!syPrev, syRaf);
    syPrev = dst;
    syLastOn = on;
  }

  if (syncView) {
    const captureSyPrev = e => {
      if (syncView.hidden || !slideOk()) return;
      const hit = e.target && e.target.closest && e.target.closest(".syseg");
      if (!hit) return;
      const sylg = syncView.querySelector(".sylg");
      if (!sylg || !sylg.hasAttribute("data-tind")) return;
      const on = sylg.querySelector(".syseg.on");
      if (on && on.offsetWidth) syPrev = readRect(on);
    };
    syncView.addEventListener("pointerdown", captureSyPrev, true);
    syncView.addEventListener("click", captureSyPrev, true);

    if (typeof MutationObserver === "function") {
      syObs = new MutationObserver(ms => {
        if (syncView.hidden) { clearSyInd(syncView.querySelector(".sylg")); return; }
        let relevant = false;
        for (const m of ms) {
          if (m.type === "attributes") {
            if (m.target === syncView && m.attributeName === "hidden") relevant = true;
            continue;
          }
          const t = m.target;
          if (t && (t.id === "syncProg" || (t.closest && t.closest("#syncProg")))) continue;
          for (const n of m.addedNodes) if (n !== syInd && !(n.classList && n.classList.contains("sysegind"))) { relevant = true; break; }
          if (relevant) break;
          for (const n of m.removedNodes) if (n !== syInd && !(n.classList && n.classList.contains("sysegind"))) { relevant = true; break; }
          if (relevant) break;
        }
        if (!relevant) return;
        const sylg = syncView.querySelector(".sylg");
        const on = sylg && sylg.querySelector(".syseg.on");
        if (sylg && syInd.parentNode === sylg && sylg.hasAttribute("data-tind") && on === syLastOn && slideOk()) return;
        syncSyLang(false);
      });
      syObs.observe(syncView, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    }

    if (typeof ResizeObserver === "function") {
      let lastSyBox = "";
      new ResizeObserver(entries => {
        if (syncView.hidden) return;
        const cr = entries && entries[0] && entries[0].contentRect;
        if (cr) {
          const box = Math.round(cr.width) + "x" + Math.round(cr.height);
          if (box === lastSyBox) return;
          lastSyBox = box;
        }
        syncSyLang(true);
      }).observe(syncView);
    }
  }

  /* ---- 4. Trễ xếp tầng suy giảm đều cho toàn bộ danh sách (#list) ---- */
  const list = byId("list");
  function staggerList() {
    if (!list) return;
    const rows = list.querySelectorAll(".row");
    rows.forEach((r, i) => r.style.setProperty("--d", Math.round(210 * (1 - Math.exp(-i * 0.24))) + "ms"));
  }
  if (list && typeof MutationObserver === "function") {
    new MutationObserver(staggerList).observe(list, { childList: true });
  }

  /* ---- 4b. Thanh trượt pill gọn cho Cũ/Mới (#chSw), GachaTool/ElectroCat (.wseg), và bộ lọc GachaTool (.awrap/.gwrap) ---- */
  function attachPill(getBox, btnSel, indCls) {
    const ind = document.createElement("i");
    ind.className = indCls;
    ind.setAttribute("aria-hidden", "true");
    const raf = { id: 0 };
    let prev = null, lastBox = null;
    const sync = (instant) => {
      const box = getBox();
      if (!box || box.hidden) {
        if (raf.id) { cancelAnimationFrame(raf.id); raf.id = 0; }
        if (box) box.removeAttribute("data-pind");
        if (ind.parentNode) ind.remove();
        prev = null; lastBox = null; return;
      }
      const on = slideOk() ? box.querySelector(btnSel) : null;
      if (!on || !on.offsetWidth) {
        if (raf.id) { cancelAnimationFrame(raf.id); raf.id = 0; }
        box.removeAttribute("data-pind");
        if (ind.parentNode) ind.remove();
        prev = null; return;
      }
      const sameBox = box === lastBox;
      box.setAttribute("data-pind", "");
      if (ind.parentNode !== box) box.prepend(ind);
      const dst = readRect(on);
      placeInd(ind, sameBox ? prev : null, dst, !instant && sameBox && !!prev, raf);
      prev = dst; lastBox = box;
    };
    const capture = (e) => {
      const box = getBox();
      if (!box || !box.hasAttribute("data-pind") || !box.contains(e.target)) return;
      const on = box.querySelector(btnSel);
      if (on && on.offsetWidth) prev = readRect(on);
    };
    document.addEventListener("pointerdown", capture, true);
    document.addEventListener("click", capture, true);
    return sync;
  }

  const syncChPill = attachPill(() => byId("chSw"), "button.on", "pillind chind");
  const syncWorldPill = attachPill(() => document.querySelector("#langs .wseg"), "button.on", "pillind wind");
  const syncAreaPill = attachPill(() => document.querySelector("#afilter .awrap"), "button.on", "pillind find");
  const syncKindPill = attachPill(() => document.querySelector("#kfilter .gwrap"), "button.on", "pillind find");

  if (typeof MutationObserver === "function") {
    const chSw = byId("chSw");
    if (chSw) new MutationObserver(() => syncChPill(false)).observe(chSw, { attributes: true, subtree: true, attributeFilter: ["class", "hidden"] });
    const langs = byId("langs");
    if (langs) new MutationObserver(ms => {
      if (ms.some(m => [...m.addedNodes, ...m.removedNodes].some(n => !(n.classList && n.classList.contains("pillind"))))) syncWorldPill(false);
    }).observe(langs, { childList: true, subtree: true });
    const af = byId("afilter"), kf = byId("kfilter");
    const watchFilter = (el, fn) => {
      if (!el) return;
      new MutationObserver(ms => {
        if (ms.some(m => [...m.addedNodes, ...m.removedNodes].some(n => !(n.classList && n.classList.contains("pillind"))))) fn(false);
      }).observe(el, { childList: true, subtree: true });
    };
    watchFilter(af, syncAreaPill);
    watchFilter(kf, syncKindPill);
  }

  /* ---- Đồng bộ khi đổi chế độ / giảm chuyển động / mật độ / phóng to ---- */
  function syncIndicators(instant) {
    syncTabs(!!instant);
    syncSyLang(!!instant);
    syncChPill(!!instant);
    syncWorldPill(!!instant);
    syncAreaPill(!!instant);
    syncKindPill(!!instant);
  }

  if (typeof MutationObserver === "function") {
    new MutationObserver(ms => {
      if (ms.every(m => m.oldValue !== undefined && m.target.getAttribute(m.attributeName) === m.oldValue)) return;
      syncIndicators(true);
    }).observe(R, {
      attributes: true,
      attributeOldValue: true,
      attributeFilter: ["data-motion", "data-xo", "data-sfx", "data-dens", "data-mode", "style"]
    });
  }

  const rmMQ = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (rmMQ && rmMQ.addEventListener) rmMQ.addEventListener("change", () => syncIndicators(true));

  /* Đồng bộ ban đầu ngay sau khi app.js & theme.js đã dựng DOM */
  staggerList();
  syncIndicators(true);

  window.ecMotion = { openEl, closeEl, pulseRow, syncIndicators };
})();
