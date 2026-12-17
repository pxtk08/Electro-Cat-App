/* màn khởi động: lấy theme đã lưu + log kiểu terminal bám theo các bước khởi động thật */
(()=>{ const t0=performance.now(); let done=0, tm="dark", ac="#ff8fbf", bgWait=0, bgSrc="";
  const rm=matchMedia("(prefers-reduced-motion: reduce)").matches, LINE=rm?0:100, MIN=rm?0:800, START=0;   // LINE: ms giữa 2 dòng log · MIN: thời gian hiện tối thiểu (ms)
  let isCol=false;
  try{ const s=JSON.parse(localStorage.getItem("ecTheme")||"{}"), B={tim:"#0a0b10",den:"#07080b",xanh:"#0b1220"}, r=document.documentElement.style;
    const sp=document.getElementById("splash");
    if(s.mode==="light"){ r.setProperty("--sp-bg","#f6f7fb"); r.setProperty("--sp-t","#121520"); r.setProperty("--k2","#5b21b6"); r.setProperty("--k1","#8b5cf6"); r.setProperty("--k3","#a78bfa"); r.setProperty("--k4","#c4b5fd"); if(sp) sp.classList.add("light"); } else if(B[s.bg]) r.setProperty("--sp-bg",B[s.bg]);
    if(/^#[0-9a-f]{6}$/i.test(s.c)){ r.setProperty("--sp-c",s.c); ac=s.c; }
    if(["light","auto","time"].includes(s.mode)) tm=s.mode;
    { const im=(window.api&&api.bgData)||localStorage.getItem("ecThemeImg"); if(im&&!s.xo){ bgSrc=im; bgWait=1; } }   // có ảnh nền tùy chọn → chờ giải mã xong mới tắt màn khởi động
    r.background=r.getPropertyValue("--sp-bg")||"#0a0b10";
    /* Tạo thanh ngang nhịp tim điện tâm đồ (ECG) khớp chính xác màu accent và độ tương phản sáng/tối */
    const dimHex=(h)=>{ const n=parseInt(h.slice(1),16), f=v=>Math.max(0,Math.round(v*.72)).toString(16).padStart(2,"0"); return "#"+f((n>>16)&255)+f((n>>8)&255)+f(n&255); };
    const mkEcg=(col,lt,c)=>{
      const ec=lt?dimHex(c):c, vl=lt?"#6d47d9":"#b993ff", vp=lt?"#5c38c9":"#c39bff", ice=lt?"#2478cc":"#7cc8ff", mid=lt?"#1c243b":"#ffffff", w=document.createElement("div");
      w.className="sp-ecg"; w.setAttribute("aria-hidden","true");
      if(!col){
        const d="M 0 32 L 46 32 C 51 32 54 27 59 27 C 64 27 66 32 70 32 L 76 32 L 81 38 L 88 9 L 95 46 L 100 32 C 105 32 108 25.5 114 25.5 C 120 25.5 123 32 128 32 L 312 32 C 317 32 320 27.5 325 27.5 C 330 27.5 332 32 336 32 L 341 32 L 346 38 L 353 11 L 360 45 L 365 32 C 370 32 373 26 379 26 C 385 26 388 32 394 32 L 440 32";
        w.innerHTML=`<svg viewBox="0 0 440 64" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="spEcgB" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${ec}" stop-opacity="0"/><stop offset="22%" stop-color="${ec}" stop-opacity="0.92"/><stop offset="50%" stop-color="${mid}" stop-opacity="0.72"/><stop offset="78%" stop-color="${vl}" stop-opacity="0.92"/><stop offset="100%" stop-color="${vl}" stop-opacity="0"/></linearGradient><linearGradient id="spEcgP" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${ec}"/><stop offset="50%" stop-color="${mid}"/><stop offset="100%" stop-color="${vp}"/></linearGradient></defs><path class="sp-ecg-base" d="${d}" stroke="url(#spEcgB)"/><path class="sp-ecg-glow" d="${d}" pathLength="100" stroke="url(#spEcgP)"/><path class="sp-ecg-core" d="${d}" pathLength="100" stroke="url(#spEcgP)"/></svg>`;
      } else {
        const dL="M 0 32 L 24 32 C 28 32 31 27.5 35.5 27.5 C 40 27.5 42.5 32 46 32 L 51 32 L 56 38 L 63 9 L 70 46 L 75 32 C 79.5 32 82.5 26 88 26 C 93.5 26 96.5 32 101 32 L 280 32";
        const dR="M 560 32 L 536 32 C 532 32 529 27.5 524.5 27.5 C 520 27.5 517.5 32 514 32 L 509 32 L 504 38 L 497 9 L 490 46 L 485 32 C 480.5 32 477.5 26 472 26 C 466.5 26 463.5 32 459 32 L 280 32";
        w.innerHTML=`<svg viewBox="0 0 560 64" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="spEcgL" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="${ec}"/><stop offset="68%" stop-color="${ec}"/><stop offset="100%" stop-color="${mid}"/></linearGradient><linearGradient id="spEcgR" x1="1" y1="0" x2="0" y2="0"><stop offset="0%" stop-color="${ice}"/><stop offset="68%" stop-color="${ice}"/><stop offset="100%" stop-color="${mid}"/></linearGradient></defs><path class="sp-ecg-base" d="${dL}" stroke="url(#spEcgL)"/><path class="sp-ecg-base" d="${dR}" stroke="url(#spEcgR)"/><path class="sp-ecg-glow" d="${dL}" pathLength="100" stroke="url(#spEcgL)"/><path class="sp-ecg-core" d="${dL}" pathLength="100" stroke="url(#spEcgL)"/><path class="sp-ecg-glow" d="${dR}" pathLength="100" stroke="url(#spEcgR)"/><path class="sp-ecg-core" d="${dR}" pathLength="100" stroke="url(#spEcgR)"/></svg>`;
      }
      return w;
    };
    const stg=sp&&sp.querySelector(".sp-stage"), tit=sp&&sp.querySelector("b");
    isCol=localStorage.getItem("ecCollab")==="true";
    if(stg) stg.insertBefore(mkEcg(isCol, s.mode==="light", ac), stg.firstChild);
    /* Bản Collab đang bật -> thêm medallion Gachatool + dấu × kính mờ + nhãn Collab Edition */
    if(isCol && sp && stg && tit){
      sp.classList.add("collab");
      const x=document.createElement("span"); x.className="sp-x"; x.setAttribute("aria-hidden","true");
      x.innerHTML='<i class="sp-xf"></i><i class="sp-xw"></i><svg viewBox="0 0 24 24"><path d="M17 7 7 17"/><path d="m7 7 10 10"/></svg>';
      const gt=document.createElement("div"); gt.className="ring gt";
      gt.innerHTML='<i class="sp-ao" aria-hidden="true"></i><i class="sp-ai" aria-hidden="true"></i><img class="ava" src="img/ava-gt.jpg" alt="">';
      stg.append(x, gt);
      const tag=document.createElement("span"); tag.className="sp-tag"; tag.textContent="Collab Edition";
      tit.parentNode.insertBefore(tag, tit);
      tit.innerHTML='Electro Cat<em class="spx">×</em><span>Gachatool</span>';
    }
  }catch(e){}   // nền html tối ngay từ khung đầu, không để Chromium vẽ nền trắng
  const spEl=document.getElementById("splash"); if(spEl) spEl.classList.add("sp-ready");
  const Q=[]; let busy=0, shown=0, loaded=document.readyState==="complete", want=0, started=0;
  const mk=(c,x)=>{ const e=document.createElement("span"); e.className=c; e.textContent=x; return e; };
  const pump=()=>{ const b=document.getElementById("splashLog"); if(busy||!Q.length||!b) return; const w=START-(performance.now()-t0); if(w>0){ if(!pump.t) pump.t=setTimeout(()=>{ pump.t=0; pump(); },w); return; } busy=1; const [t,st,ms]=Q.shift(), d=document.createElement("div");
    d.append(mk("p",""),mk("t",t),mk("d",""),mk("s",st+" "+ms+"ms")); b.insertBefore(d,b.lastChild); while(b.children.length>7) b.firstChild.remove(); shown++;
    setTimeout(()=>{ busy=0; pump(); },LINE); };
  window.splashLog=(t,st)=>{ if(started) return; const ms=Math.round(performance.now()-t0); Q.push([t,st||"ok",ms]); pump(); };
  const fin=()=>{ if(done) return; done=1; window._bgPre=null; const e=document.getElementById("splash"), ok=()=>document.documentElement.classList.add("bgok"), un=()=>document.documentElement.style.removeProperty("background"); if(!e){ ok(); un(); return; }
    const go2=()=>{ ok(); e.classList.add("out"); setTimeout(()=>{ e.remove(); un(); },600); };
    if(rm){ go2(); return; }
    /* Clean Descend: mờ terminal + nhịp tim, hạ logo xuống chính tâm (~540ms), giữ một khoảng tĩnh (~540ms) rồi mới mở hẳn vào app */
    e.classList.add("fin");
    setTimeout(go2, 1080); };
  const go=()=>{ if(started||!want||!loaded||bgWait) return;
    if(isCol){
      splashLog("ready","✓"); splashLog("sync collab bridge","⚡"); splashLog("electro-cat × gachatool online","✓");
    } else {
      splashLog("ready","✓"); splashLog("arm lightning","⚡"); splashLog("electro-cat online","✓");
    }
    started=1;
    /* hiện ĐỦ các dòng log đã có (không cắt ngang), rồi giữ thêm một nhịp ngắn để đọc dòng cuối.
       Chỉ đếm số dòng có sẵn lúc app báo xong -> dòng đến sau (vd. "scan data files") không làm splash chờ thêm. */
    const need=shown+Q.length;
    const chk=()=>{ if(shown<need||busy) return setTimeout(chk,50); setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(fin)),Math.max(240,MIN-(performance.now()-t0))); }; chk(); };
  window.addEventListener("load",()=>{ splashLog("load assets"); loaded=true; go(); });
  window.splashHide=()=>{ want=1; go(); };
  setTimeout(()=>document.documentElement.classList.add("bgok"),6000);   // phòng hờ: luôn hiện ảnh nền
  if(isCol){
    splashLog("boot electro-cat × gachatool");
  } else {
    splashLog("boot electro-cat");
  }
  splashLog("read theme · "+tm+" · "+ac);
  try{ const n=navigator, cr=(n.userAgent.match(/Chrome\/(\d+)/)||[])[1], mem=n.deviceMemory;   // các dòng log lấy từ thông số máy thật
    splashLog("spawn renderer · chromium "+(cr||"?"));
    splashLog("probe cpu · "+(n.hardwareConcurrency||"?")+" threads"+(mem?" · "+mem+"GB":""));
    splashLog("viewport "+innerWidth+"×"+innerHeight+" @"+(devicePixelRatio||1)+"x");
    splashLog("locale · "+(isCol?"vi · collab":(n.language||"vi")));
    splashLog("mount local storage");
    splashLog(isCol?"link gachatool catalog":"charge capacitors","▰▰▰▰▰");
    splashLog((isCol?"tune dual accent · ":"tune accent · ")+ac); }catch(e){}
  if(bgWait){ const I=window._bgPre=new Image(), ok=()=>{ if(!bgWait) return; bgWait=0; splashLog("decode background image"); document.documentElement.classList.add("bgok"); requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.style.removeProperty("background"))); go(); };   // splash đục hẳn · gỡ nền html tạm sau khung hình đầu (nền này đang che #bgImg)   // nạp trước + giải mã ảnh nền để lúc hiện không bị trễ
    I.src=bgSrc; (I.decode?I.decode():Promise.resolve()).catch(()=>{}).then(ok); setTimeout(ok,4000); }
  setTimeout(fin,9000);   // chốt an toàn: lỗi gì cũng không kẹt ở màn khởi động
})();
