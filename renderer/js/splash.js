/* màn khởi động: lấy theme đã lưu + log kiểu terminal bám theo các bước khởi động thật */
(()=>{ const t0=performance.now(); let done=0, tm="dark", ac="#ff8fbf", bgWait=0, bgSrc="";
  const rm=matchMedia("(prefers-reduced-motion: reduce)").matches, LINE=rm?0:100, MIN=rm?0:800, START=0;   // LINE: ms giữa 2 dòng log · MIN: thời gian hiện tối thiểu (ms)
  try{ const s=JSON.parse(localStorage.getItem("ecTheme")||"{}"), B={tim:"#18121f",den:"#09090c",xanh:"#0d1420"}, r=document.documentElement.style;
    if(s.mode==="light"){ r.setProperty("--sp-bg","#f7f2fb"); r.setProperty("--sp-t","#2a1633"); r.setProperty("--k2","#5b21b6"); r.setProperty("--k1","#8b5cf6"); r.setProperty("--k3","#a78bfa"); r.setProperty("--k4","#c4b5fd"); r.setProperty("--vg","none"); } else if(B[s.bg]) r.setProperty("--sp-bg",B[s.bg]);
    if(/^#[0-9a-f]{6}$/i.test(s.c)){ r.setProperty("--sp-c",s.c); ac=s.c; }
    if(["light","auto","time"].includes(s.mode)) tm=s.mode;
    { const im=(window.api&&api.bgData)||localStorage.getItem("ecThemeImg"); if(im&&!s.xo){ bgSrc=im; bgWait=1; } }   // có ảnh nền tùy chọn → chờ giải mã xong mới tắt màn khởi động
    r.background=r.getPropertyValue("--sp-bg")||"#18121f"; }catch(e){}   // nền html tối ngay từ khung đầu, không để Chromium vẽ nền trắng
  const Q=[]; let busy=0, shown=0, loaded=document.readyState==="complete", want=0, started=0;
  const mk=(c,x)=>{ const e=document.createElement("span"); e.className=c; e.textContent=x; return e; };
  const pump=()=>{ const b=document.getElementById("splashLog"); if(busy||!Q.length||!b) return; const w=START-(performance.now()-t0); if(w>0){ if(!pump.t) pump.t=setTimeout(()=>{ pump.t=0; pump(); },w); return; } busy=1; const [t,st,ms]=Q.shift(), d=document.createElement("div");
    d.append(mk("p",">"),mk("t",t),mk("d",""),mk("s",st+" "+ms+"ms")); b.insertBefore(d,b.lastChild); while(b.children.length>6) b.firstChild.remove(); shown++;
    setTimeout(()=>{ busy=0; pump(); },LINE); };
  window.splashLog=(t,st)=>{ const ms=Math.round(performance.now()-t0); Q.push([t,st||"ok",ms]); pump(); };
  const fin=()=>{ if(done) return; done=1; window._bgPre=null; const e=document.getElementById("splash"), ok=()=>document.documentElement.classList.add("bgok"), un=()=>document.documentElement.style.removeProperty("background"); if(!e){ ok(); un(); return; } const go2=()=>{ ok(); e.classList.add("out"); setTimeout(()=>{ e.remove(); un(); },600); };
    go2(); };   // ảnh nền mờ dần lên cùng lúc splash mờ đi · gỡ nền html tạm để theme tự quản lý nền như cũ
  const go=()=>{ if(started||!want||!loaded||bgWait) return; started=1; splashLog("ready","✓"); splashLog("arm lightning","⚡"); splashLog("electro-cat online","✓");
    /* hiện ĐỦ các dòng log đã có (không cắt ngang), rồi giữ thêm một nhịp ngắn để đọc dòng cuối.
       Chỉ đếm số dòng có sẵn lúc app báo xong -> dòng đến sau (vd. "scan data files") không làm splash chờ thêm. */
    const need=Q.length;
    const chk=()=>{ if(shown<need||busy) return setTimeout(chk,50); setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(fin)),Math.max(350,MIN-(performance.now()-t0))); }; chk(); };
  window.addEventListener("load",()=>{ splashLog("load assets"); loaded=true; go(); });
  window.splashHide=()=>{ want=1; go(); };
  setTimeout(()=>document.documentElement.classList.add("bgok"),6000);   // phòng hờ: luôn hiện ảnh nền
  splashLog("boot electro-cat"); splashLog("read theme · "+tm+" · "+ac);
  try{ const n=navigator, cr=(n.userAgent.match(/Chrome\/(\d+)/)||[])[1], mem=n.deviceMemory;   // các dòng log thêm cho ngầu: số liệu lấy từ máy thật
    splashLog("spawn renderer · chromium "+(cr||"?"));
    splashLog("probe cpu · "+(n.hardwareConcurrency||"?")+" threads"+(mem?" · "+mem+"GB":""));
    splashLog("viewport "+innerWidth+"×"+innerHeight+" @"+(devicePixelRatio||1)+"x");
    splashLog("locale · "+(n.language||"vi"));
    splashLog("mount local storage");
    splashLog("charge capacitors","▰▰▰▰▰");
    splashLog("tune accent · "+ac); }catch(e){}
  if(bgWait){ const I=window._bgPre=new Image(), ok=()=>{ if(!bgWait) return; bgWait=0; splashLog("decode background image"); document.documentElement.classList.add("bgok"); requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.style.removeProperty("background"))); go(); };   // splash đục hẳn · gỡ nền html tạm sau khung hình đầu (nền này đang che #bgImg)   // nạp trước + giải mã ảnh nền để lúc hiện không bị trễ
    I.src=bgSrc; (I.decode?I.decode():Promise.resolve()).catch(()=>{}).then(ok); setTimeout(ok,4000); }
  setTimeout(fin,9000);   // chốt an toàn: lỗi gì cũng không kẹt ở màn khởi động
})();
