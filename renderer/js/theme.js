(()=>{
const KEY="ecTheme",IK="ecThemeImg",D={gr:1,c:"#ff8fbf",bg:"tim",r:16,z:100,aurora:1,motion:1,sfx:1,bgrun:0,tstp:1,xo:0,xc:"#22d3ee",mode:"dark",lt:"lav",blur:6,dim:70,ca2:40,dn:"normal",name:"",rc:1,uc:"#cfa261",gc:0,g1:"#ff8fbf",g2:"#c39bff",fs:100,hc:0,hp:0,hf:0,vw:"list",sw:248,sp:"l",lh:6,dh:18};
const BGS={tim:["#0a0b10","#11131b","#171a25","rgba(255,255,255,.095)"],den:["#06070a","#0d0e13","#13151d","rgba(255,255,255,.09)"],xanh:["#0a101b","#101827","#162033","rgba(148,179,224,.14)"]},LTS={lav:["#f5f6fa","#ffffff","#eef0f5","rgba(16,20,34,.09)","#141722","#5d657a"],paper:["#f4f5f7","#ffffff","#eef0f3","#dde1e7","#1c2330","#475163"],cream:["#faf6ef","#fffdf9","#f3ece0","#e5dac8","#2b2418","#5a4f40"],sage:["#f0f6f3","#ffffff","#e7f0eb","#d3e2da","#16261f","#455a50"]};
const { DFL, T, GR } = window.EC_THEME_DICTS;
const curFont=()=>DFL[lang()]||DFL.en;   // [tệp css, tên họ chữ] - không có lựa chọn thủ công nữa
const CL=["#ff8fbf","#c39bff","#6cb8ff","#4fe0b6","#ffb15c","#ff6b7a"];
const CU=["#cfa261","#b9a58b","#a3b59a","#9eacc9","#c9a0a0","#8fb3b8"];
const RP={
 NodKrai:{c:"#9FA8F2",c2:"#E8B4D6",d:["#10143A","#171C48","#1F2558","rgba(159,168,242,.22)","#EEF0FF","#A9AED8"],l:["#F1F2FB","#E4E6F6","#F9FAFE","#CDD0EA","#1E2147","#60658F"]},
 WindrestPeak:{c:"#5DCB6B",c2:"#F6C945",d:["#0A2330","#0F2E3F","#153A4F","rgba(93,203,107,.22)","#E9F8F1","#9CC5BD"],l:["#EAF6FB","#D5ECF5","#F6FBFD","#B7DCE8","#0C2A3A","#4A7686"]},
 Enkanomiya:{c:"#7C8FD8",c2:"#E9B44C",d:["#0E1322","#141A2E","#1B233D","rgba(124,143,216,.22)","#E8ECF8","#96A0C4"],l:["#EEF1F7","#DFE4F0","#F7F8FC","#C7CEE0","#1B2237","#5C6685"]},
 SeaOfBygoneEras:{c:"#43BDEB",c2:"#B79CF2",d:["#0A2A4A","#0F3459","#154068","rgba(67,189,235,.24)","#E8F6FF","#9CC4E0"],l:["#E8F5FC","#D4EAF6","#F5FBFE","#B9D9EA","#0B2A40","#4A7089"]},
 AncientSacredMountain:{c:"#E63946",c2:"#FF7D00",d:["#1F1A17","#28211D","#322922","rgba(230,57,70,.3)","#F5EBE6","#C9AFA3"],l:["#FDF6F0","#EEDCD2","#F5EBE6","rgba(230,57,70,.3)","#2B2D42","#6B5E5A"]},
 TempleOfSpace:{c:"#E5373F",c2:"#A08896",d:["#15070A","#1F0B10","#2B1017","rgba(229,55,63,.28)","#F8EBEC","#C9A5A9"],l:["#FBF1F1","#F2DEDF","#FFF9F9","#E3BDC0","#2B0D12","#7A5559"]},
 FrostMoon:{c:"#9DBFE4",c2:"#EFD99B",d:["#0B1018","#111822","#19212E","rgba(157,191,228,.2)","#EEF3F8","#9AA8B8"],l:["#F0F3F6","#E2E7ED","#F8FAFB","#C9D2DC","#1A222C","#5E6B78"]}
};
const RC={Mondstadt:"#5fd6c0",Dragonspine:"#9ad7ff",Liyue:"#f0b94d",Inazuma:"#b58cff",Sumeru:"#8fd14f",Fontaine:"#4fa8ff",Natlan:"#ff7a45",NodKrai:"#9FA8F2",Snezhnaya:"#8fa8ff",Enkanomiya:"#7C8FD8",Chasm:"#c9835a",WindrestPeak:"#5DCB6B",ChenyuVale:"#4fd1a1",SeaOfBygoneEras:"#43BDEB",AncientSacredMountain:"#E63946",TempleOfSpace:"#E5373F",FrostMoon:"#9DBFE4"};
const PS=[["Sakura",{c:"#ff8fbf",bg:"tim",mode:"dark",r:16,aurora:1}],["Cyber",{c:"#6cb8ff",bg:"xanh",mode:"dark",r:10,aurora:1}],["Mint",{c:"#4fe0b6",bg:"xanh",mode:"dark",r:20,aurora:1}],["Sunset",{c:"#ffb15c",bg:"tim",mode:"dark",r:18,aurora:1}],["OLED",{c:"#c39bff",bg:"den",mode:"dark",r:14,aurora:0}],["Daylight",{c:"#ff8fbf",bg:"tim",mode:"light",lt:"lav",r:16,aurora:1}],["Paper",{c:"#4f7cff",mode:"light",lt:"paper",r:12,aurora:0}],["Cream",{c:"#e0803c",mode:"light",lt:"cream",r:14,aurora:0}],["Sage",{c:"#2fb58a",mode:"light",lt:"sage",r:14,aurora:0}]];
Object.assign(T.vi,{grl:"Hiện lời chào"}); Object.assign(T.en,{grl:"Show greeting"}); Object.assign(T.ru,{grl:"Показывать приветствие"}); Object.assign(T.pt,{grl:"Mostrar saudação"});
Object.assign(T.zh,{grl:"显示问候语"}); Object.assign(T.ja,{grl:"挨拶を表示"});
Object.assign(T.vi,{sfx:"Hiệu ứng sidebar"}); Object.assign(T.en,{sfx:"Sidebar effects"}); Object.assign(T.ru,{sfx:"Эффекты боковой панели"}); Object.assign(T.pt,{sfx:"Efeitos da barra lateral"});
Object.assign(T.zh,{sfx:"侧边栏特效"}); Object.assign(T.ja,{sfx:"サイドバー効果"});
Object.assign(T.vi,{bgr:"Chạy hiệu ứng khi mất focus"}); Object.assign(T.en,{bgr:"Keep effects running when unfocused"}); Object.assign(T.ru,{bgr:"Анимации в фоне (без фокуса)"}); Object.assign(T.pt,{bgr:"Manter efeitos sem foco"});
Object.assign(T.zh,{bgr:"失焦时保持动画"}); Object.assign(T.ja,{bgr:"非フォーカス時も効果を維持"});
Object.assign(T.vi,{tstp:"Hiệu Ứng Dừng Thời Gian"}); Object.assign(T.en,{tstp:"Time-stop effect (clock when unfocused)"}); Object.assign(T.ru,{tstp:"Эффект остановки времени (часы без фокуса)"}); Object.assign(T.pt,{tstp:"Efeito de parada do tempo (relógio sem foco)"});
Object.assign(T.zh,{tstp:"时间停止特效（失焦时的时钟）"}); Object.assign(T.ja,{tstp:"時間停止エフェクト（非フォーカス時の時計）"});
Object.assign(T.vi,{xs:"Giao diện đơn sắc · tắt mọi hiệu ứng",xo:"⚡ Tối ưu cực hạn",xon:"⚡ Tối ưu cực hạn: ĐANG BẬT",xt1:"Đã bật tối ưu cực hạn",xt0:"Đã tắt tối ưu cực hạn"}); Object.assign(T.en,{xs:"Single-color UI · all effects off",xo:"⚡ Extreme optimization",xon:"⚡ Extreme optimization: ON",xt1:"Extreme optimization on",xt0:"Extreme optimization off"}); Object.assign(T.ru,{xs:"Одноцветный интерфейс · без эффектов",xo:"⚡ Экстремальная оптимизация",xon:"⚡ Экстремальная оптимизация: ВКЛ",xt1:"Экстремальная оптимизация включена",xt0:"Экстремальная оптимизация выключена"}); Object.assign(T.pt,{xs:"Visual monocromático · sem efeitos",xo:"⚡ Otimização extrema",xon:"⚡ Otimização extrema: LIGADA",xt1:"Otimização extrema ativada",xt0:"Otimização extrema desativada"});
Object.assign(T.zh,{xs:"单色界面 · 关闭所有特效",xo:"⚡ 极致优化",xon:"⚡ 极致优化：已开启",xt1:"已开启极致优化",xt0:"已关闭极致优化"});
Object.assign(T.ja,{xs:"単色UI・全エフェクトオフ",xo:"⚡ 極限最適化",xon:"⚡ 極限最適化：オン",xt1:"極限最適化をオンにしました",xt0:"極限最適化をオフにしました"});
Object.assign(T.vi,{tbs:["Màu & Nền","Bố cục","Hiệu ứng"],ch:"Tông màu",cl:"Độ sáng"}); Object.assign(T.en,{tbs:["Style","Layout","Effects"],ch:"Hue",cl:"Brightness"}); Object.assign(T.ru,{tbs:["Стиль","Макет","Эффекты"],ch:"Оттенок",cl:"Яркость"}); Object.assign(T.pt,{tbs:["Estilo","Layout","Efeitos"],ch:"Matiz",cl:"Brilho"});
Object.assign(T.zh,{tbs:["外观","布局","动效"],ch:"色相",cl:"亮度"}); Object.assign(T.ja,{tbs:["外観","レイアウト","効果"],ch:"色相",cl:"明るさ"});
const caEff=v=>Math.round(40+Math.min(100,Math.max(0,v))*.32), caOld=r=>{ r=Math.min(100,Math.max(40,+r||82)); return Math.round((r<=82?(r-40)/42*40:40+(r-82)/18*60)/5)*5; };
let st={...D},img=""; try{ const o=JSON.parse(localStorage.getItem(KEY)||"{}"); Object.assign(st,o); if(o.ca!=null&&o.ca2==null) st.ca2=caOld(o.ca); delete st.ca; img=(window.api&&api.bgData)||localStorage.getItem(IK)||""; }catch{}
const bgFail=(u)=>{ try{ localStorage.setItem(IK,u); }catch{} };
const bgPut=(u)=>{ try{ if(window.api&&api.bgSet) return api.bgSet(u).then(ok=>{ if(ok){ try{ localStorage.removeItem(IK); }catch{} } else bgFail(u); }).catch(()=>bgFail(u)); }catch{} bgFail(u); };   // lưu ảnh nền ra file (userData)
const bgDel=()=>{ try{ localStorage.removeItem(IK); }catch{} try{ window.api&&api.bgClear&&api.bgClear(); }catch{} };
if(img&&!(window.api&&api.bgData)) bgPut(img);   // chuyển ảnh cũ từ localStorage sang file
if(String(st.xc).toLowerCase()==="#ff2d3d") st.xc=D.xc; /* bỏ đỏ chói cũ -> cyan mặc định */
if(st.fm||st.f){ delete st.fm; delete st.f; }   /* bản cũ lưu font tự chọn theo từng ngôn ngữ; giờ font cố định */
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(st)); }catch{} };
/* ⚡ hiệu ứng "power-up" cho avatar khi BẬT tối ưu cực hạn (Web Animations API nên không bị luật animation:none của chế độ này chặn) */
window.avBoot=function(){
 const w=document.getElementById("avfx");
 if(!w||!w.animate||(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)) return;
 const col=(getComputedStyle(w).getPropertyValue("--pink")||"").trim()||"#22d3ee", lg=w.querySelector(".logo");
 const box=document.createElement("span"); box.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:7;overflow:visible"; w.appendChild(box);
 const mk=css=>{ const e=document.createElement("i"); e.style.cssText="position:absolute;display:block;"+css; box.appendChild(e); return e; };
 /* 1) tia sáng chớp từ tâm */
 mk("inset:-2px;border-radius:50%;background:radial-gradient(circle,#fff 0%,"+col+" 45%,transparent 70%);mix-blend-mode:screen")
  .animate([{opacity:.9,transform:"scale(.6)"},{opacity:0,transform:"scale(1.7)"}],{duration:520,easing:"ease-out",fill:"both"});
 /* 2) 2 sóng xung kích lan ra */
 [0,170].forEach(d=>mk("inset:0;border-radius:50%;border:3px solid "+col)
  .animate([{transform:"scale(1)",opacity:.95},{transform:"scale(3.6)",opacity:0,borderWidth:"1px"}],{duration:950,delay:d,easing:"cubic-bezier(.16,.84,.3,1)",fill:"both"}));
 /* 3) tia lửa bắn tỏa ra xung quanh */
 const N=14;
 for(let i=0;i<N;i++){
  const a=i/N*360+(i%2?7:-7), len=10+Math.random()*12, dist=36+Math.random()*26;
  mk("left:50%;top:50%;width:"+len+"px;height:2px;margin:-1px 0 0 -"+(len/2)+"px;border-radius:2px;background:linear-gradient(90deg,transparent,"+col+");box-shadow:0 0 6px "+col)
   .animate([{transform:"rotate("+a+"deg) translateX(14px) scaleX(.4)",opacity:1},{transform:"rotate("+a+"deg) translateX("+dist+"px) scaleX(1.3)",opacity:0}],{duration:620+Math.random()*300,delay:50,easing:"cubic-bezier(.1,.7,.3,1)",fill:"both"});
 }
 /* 4) avatar: thu nhỏ -> bật sáng -> giật glitch nhẹ -> về chuẩn */
 if(lg) lg.animate([
  {transform:"scale(.8)",filter:"brightness(.35) saturate(.4)"},
  {transform:"scale(1.24) translateX(-2px)",filter:"brightness(2.4) saturate(1.7)",offset:.22},
  {transform:"scale(1.1) translateX(3px)",filter:"brightness(1.7) hue-rotate(25deg)",offset:.34},
  {transform:"scale(1.15) translateX(-2px)",filter:"brightness(1.35)",offset:.46},
  {transform:"scale(1) translateX(0)",filter:"brightness(1)"}
 ],{duration:900,easing:"ease-out"});
 setTimeout(()=>box.remove(),1500);
};
const lang=()=>{ try{ return (typeof S!=="undefined"&&S.lang)||"vi"; }catch{ return "vi"; } };
const mq=matchMedia("(prefers-color-scheme: light)"), tmLight=()=>{ const h=new Date().getHours(); return st.lh<st.dh ? (h>=st.lh&&h<st.dh) : (h>=st.lh||h<st.dh); }, eff=()=>st.mode==="auto"?(mq.matches?"light":"dark"):st.mode==="time"?(tmLight()?"light":"dark"):st.mode;
function hsl(hex){ const n=parseInt(hex.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;
 let h=0,s=0; if(d){ s=d/(1-Math.abs(2*l-1)); h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4; h=(h*60+360)%360; }
 return {h,s:s*100,l:l*100,lum:.2126*r+.7152*g+.0722*b}; }
function hslHex(h,s,l){ h=((h%360)+360)%360; s=Math.max(0,Math.min(100,s))/100; l=Math.max(0,Math.min(100,l))/100; const c=(1-Math.abs(2*l-1))*s, x=c*(1-Math.abs((h/60)%2-1)), m=l-c/2; let r=0,g=0,b=0; if(h<60){r=c;g=x}else if(h<120){r=x;g=c}else if(h<180){g=c;b=x}else if(h<240){g=x;b=c}else if(h<300){r=x;b=c}else{r=c;b=x} return "#"+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,"0")).join(""); }
function safeHex(hex,dk){ if(!/^#[0-9a-f]{6}$/i.test(hex)) return D.c; const o=hsl(hex), mn=dk?46:34; return o.l<mn?hslHex(o.h,o.s,mn):hex; }
const bgd=document.createElement("div"); bgd.id="bgImg"; document.body.prepend(bgd);
/* Lời chào theo giờ + câu nhắn nhẹ mỗi ngày */
const GRS=Math.random();
const colOn=()=>{ try{ return (typeof S!=="undefined"&&!!S.collab)||document.documentElement.dataset.collab==="on"; }catch{ return false; } };
let qOff=0;
const HL_IC={
  m:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5v2.2M6.3 7.2l1.6 1.6M17.7 7.2l-1.6 1.6M7.5 15.5a4.5 4.5 0 0 1 9 0M3.5 15.5h17M7 19h10"/></svg>',
  n:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M18 6l-1.4 1.4M7.4 16.6 6 18"/></svg>',
  a:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M15.4 10.6a3.4 3.4 0 1 0-6.1-2.1M12 3.4v1.4M17.1 5.6l-1 1M7.3 18.8h8.1a3.4 3.4 0 0 0 .5-6.75A4.8 4.8 0 0 0 6.6 13a2.9 2.9 0 0 0 .7 5.8Z"/></svg>',
  e:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19.4 14.3A7.4 7.4 0 0 1 9.7 4.6a7.4 7.4 0 1 0 9.7 9.7Z"/><path d="M16.6 5.2v3M15.1 6.7h3"/></svg>',
  l:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14.5A7.2 7.2 0 0 1 9.5 5a7.2 7.2 0 1 0 9.5 9.5Z"/><circle cx="16.2" cy="6.2" r="1" fill="currentColor" stroke="none"/><circle cx="19" cy="9.2" r=".75" fill="currentColor" stroke="none"/></svg>'
};
function updGreet(swapQ){
  const g=document.getElementById("greet"), q=document.getElementById("quote"), box=document.getElementById("hello"), ic=document.getElementById("helloIc"), tm=document.getElementById("helloTm");
  if(!g||!q) return;
  const on=!!st.gr&&!colOn();
  g.hidden=!on; q.hidden=!on;
  if(!on) return;
  const L=GR[lang()]||GR.vi, d=new Date(), h=d.getHours(),
        k=h>=5&&h<11?"m":h>=11&&h<14?"n":h>=14&&h<18?"a":h>=18&&h<23?"e":"l",
        arr=L.g[k], nm=(st.name||"").trim(),
        raw=arr[Math.floor(GRS*arr.length)%arr.length];
  if(box&&box.dataset.tod!==k) box.dataset.tod=k;
  if(ic&&ic._k!==k){ ic._k=k; ic.innerHTML=HL_IC[k]||HL_IC.e; }
  if(tm) tm.textContent=String(h).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
  if(nm&&raw.includes("{n}")){
    const parts=raw.split("{n}");
    g.textContent="";
    g.append(document.createTextNode(parts[0]));
    const em=document.createElement("em"); em.className="hl-nm"; em.textContent=nm; g.append(em);
    if(parts[1]) g.append(document.createTextNode(parts[1]));
  }else{
    g.textContent=raw.replace(/,?\s*\{n\}/,"");
  }
  const day=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);
  const nextQ=L.q[(day+qOff)%L.q.length];
  if(q.textContent!==nextQ){
    q.textContent=nextQ;
    if(swapQ&&!st.xo&&st.motion){ q.classList.remove("swap"); void q.offsetWidth; q.classList.add("swap"); }
  }
}
{ const hb=document.getElementById("helloBtn"); if(hb) hb.addEventListener("click",()=>{ const L=GR[lang()]||GR.vi; qOff=(qOff+1)%L.q.length; updGreet(true); }); }
function apply(){
 const R=document.documentElement, hx=v=>/^#[0-9a-f]{6}$/i.test(v), e=st.xo?"dark":eff(), dk=e==="dark", pal=(!st.xo&&st.rc&&typeof S!=="undefined")?RP[S.region]:null, rcOn=!st.xo&&st.rc&&typeof S!=="undefined"&&RC[S.region], c=st.xo?safeHex(hx(st.xc)?st.xc:D.xc,true):pal?pal.c:rcOn?RC[S.region]:safeHex(hx(st.c)?st.c:D.c,dk), o=hsl(c), b=st.xo?[3.5,6,8.5,17].map(p=>`color-mix(in srgb,${c} ${p}%,#060606)`):pal?(e==="light"?pal.l:pal.d):e==="light"?(LTS[st.lt]||LTS.lav):(BGS[st.bg]||BGS.tim), s=R.style;
 s.setProperty("--pink",c); s.setProperty("--pink2",st.xo?c:pal?pal.c2:`hsl(${(o.h+315)%360} ${Math.min(o.s,90)}% ${Math.max(o.l,62)}%)`);
 s.removeProperty("--grad"); { const oc=o.lum>.45?"#2a1633":"#fff"; s.setProperty("--on",oc); s.setProperty("--xon",oc); }
 ["--bg","--panel","--card","--line"].forEach((k,i)=>s.setProperty(k,b[i])); if(e==="light"||pal){ s.setProperty("--text",b[4]); s.setProperty("--mute",b[5]); } else { s.removeProperty("--text"); s.removeProperty("--mute"); }
 if(pal) s.setProperty("--chip",`color-mix(in srgb,${c} 18%,${b[1]})`); else s.removeProperty("--chip");
 s.setProperty("--r",st.r+"px"); s.setProperty("--rb",Math.round(st.r*.7)+"px"); s.setProperty("--dim",st.dim+"%"); s.setProperty("--ca",caEff(st.ca2)+"%"); { const u=(1-caEff(st.ca2)/100)*.5; s.setProperty("--cg",Math.round(Math.min(.75,Math.max(0,(.5-u)/(1-u)))*100)); } if(st.z!==100) s.zoom=st.z/100; else s.removeProperty("zoom");
 R.dataset.xo=st.xo?"on":"off"; R.dataset.aurora=(st.aurora&&!st.xo)?"on":"off"; R.dataset.motion=(st.motion&&!st.xo)?"on":"off"; R.dataset.sfx=st.sfx?"on":"off"; R.dataset.bgrun=(st.bgrun&&!st.xo)?"on":"off"; R.dataset.tstp=(st.tstp&&!st.bgrun&&!st.xo)?"on":"off"; R.dataset.mode=e; R.dataset.img=img?"on":"off"; R.dataset.rp=pal?"on":"off"; R.dataset.hc=st.hc?"on":"off"; R.dataset.hp=st.hp?"on":"off"; R.dataset.hf=st.hf?"on":"off"; R.dataset.vw=st.vw==="grid"?"grid":"list"; R.dataset.sp=st.sp==="r"?"r":"l"; s.setProperty("--sw",st.sw+"px"); s.setProperty("--fs",st.fs/100); s.setProperty("--uc",st.xo?c:safeHex(hx(st.uc)?st.uc:D.uc,dk));
 { const [fid,fam]=curFont(), lk=(id)=>{ if(!document.getElementById("thfont-"+id)){ const l=document.createElement("link"); l.id="thfont-"+id; l.rel="stylesheet"; l.href="fonts/"+id+".css"; document.head.appendChild(l); } }; lk(fid); lk("inter"); s.setProperty("--ff",`"${fam}",Inter,system-ui,"Segoe UI",Roboto,sans-serif`); }   // font của ngôn ngữ đang xem + Inter cho chữ ngoài subset
 R.dataset.dens=(st.dn==="compact"||st.dn==="cozy")?st.dn:"normal";
 if(bgd._img!==(st.xo?"":img)){ bgd._img=(st.xo?"":img); bgd._iv=(bgd._iv||0)+1; bgd._baked=""; bgd.style.backgroundImage=(img&&!st.xo)?`url("${img}")`:"none"; }
  { const key=bgd._iv+"|"+st.blur, ok=bgd._baked===key;
    if(ok){ bgd.style.filter="none"; }                          // anh da bake dung key giu nguyen
    else if(!img||st.xo||!st.blur){ bgd._baked=""; bgd.style.filter="none"; bgd.style.backgroundImage=(img&&!st.xo)?`url("${img}")`:"none"; }
    else { clearTimeout(bgd._bt); bgd._bt=setTimeout(()=>bakeBg(key),250); } }
 try{ updGreet(); }catch{} }
function bakeBg(key){ if(!img||st.xo||bgd._iv+"|"+st.blur!==key) return;
 const I=new Image(); I.onload=()=>{ if(bgd._iv+"|"+st.blur!==key) return;
  try{ const iw=I.naturalWidth, ih=I.naturalHeight, k=Math.min(1,1280/iw), w=Math.round(iw*k), hh=Math.round(ih*k),
     s=Math.max((innerWidth+60)/w,(innerHeight+60)/hh), r=st.blur/s, pd=Math.ceil(r*2.5), c=document.createElement("canvas"); c.width=w; c.height=hh;
   const x=c.getContext("2d"); x.filter=`blur(${r}px)`; x.drawImage(I,-pd,-pd,w+2*pd,hh+2*pd);   // vẽ lố ra ngoài để mép không bị nhạt
   c.toBlob(b=>{ if(!b||bgd._iv+"|"+st.blur!==key) return; const u=URL.createObjectURL(b), J=new Image(); J.src=u;
    (J.decode?J.decode():Promise.resolve()).catch(()=>{}).then(()=>{ if(bgd._iv+"|"+st.blur!==key){ URL.revokeObjectURL(u); return; }
     const o=bgd._bu; bgd._bu=u; bgd._baked=key; bgd.style.backgroundImage=`url("${u}")`; bgd.style.filter="none"; if(o) setTimeout(()=>URL.revokeObjectURL(o),500); }); },"image/jpeg",.88);
  }catch(e){ bgd.style.filter=st.blur?`blur(${st.blur}px)`:"none"; } };
 I.src=img; }
apply(); (mq.addEventListener?mq.addEventListener("change",apply):0);
{ const _r=window.render; let _lr="", _ll="", _lc=colOn(); if(typeof _r==="function") window.render=function(tabOnly){ const x=_r.apply(this,arguments); if(!tabOnly){ try{ const reg=(typeof S!=="undefined"&&S.region)||"", lg=lang(), cl=colOn(); if((st.rc&&reg!==_lr)||lg!==_ll||cl!==_lc){ _lr=reg; _ll=lg; _lc=cl; apply(); } if(typeof pan!=="undefined"&&!pan.hidden) draw(); }catch(e){} } return x; }; }
setInterval(()=>{ if(st.mode==="time") apply(); else if(st.gr&&!colOn()) updGreet(); },60000);
const btn=document.createElement("button"); btn.className="gear"; btn.id="themeBtn"; btn.setAttribute("aria-label","Theme"); btn.title="Theme"; btn.innerHTML=`<svg class="hic" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42"/></svg>`;
const hr=document.querySelector(".hr"); hr.insertBefore(btn,hr.firstChild);
const pan=document.createElement("div"); pan.id="themePanel"; pan.hidden=true; document.body.appendChild(pan);
const fi=document.createElement("input"); fi.type="file"; fi.accept="image/*"; fi.hidden=true; document.body.appendChild(fi);
fi.onchange=()=>{ const f=fi.files[0]; if(!f) return; const u=URL.createObjectURL(f), im=new Image();
 im.onload=()=>{ const k=Math.min(1,1280/im.width), c=document.createElement("canvas"); c.width=im.width*k; c.height=im.height*k; c.getContext("2d").drawImage(im,0,0,c.width,c.height);
  img=c.toDataURL("image/jpeg",.75); URL.revokeObjectURL(u); bgPut(img); apply(); draw(); }; im.src=u; fi.value=""; };
const fj=document.createElement("input"); fj.type="file"; fj.accept=".json,application/json"; fj.hidden=true; document.body.appendChild(fj);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k), okImg=x=>typeof x==="string"&&x.length<4e6&&/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(x);
[fi,fj].forEach(x=>x.addEventListener("click",e=>e.stopPropagation()));
function doExport(){ const t=T[lang()]||T.vi, d={app:"electrocat-theme",v:1,st}; if(img) d.img=img;
 const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:"application/json"})); a.download="electrocat-theme.json"; a.addEventListener("click",e=>e.stopPropagation()); document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); toast(t.xok); }
fj.onchange=async()=>{ const f=fj.files[0]; fj.value=""; if(!f) return; const t=T[lang()]||T.vi;
 try{ if(f.size>8e6) throw 0; const d=JSON.parse(await f.text()); if(!d||d.app!=="electrocat-theme"||!d.st||typeof d.st!=="object") throw 0;
  const s=d.st, n={...D}, num=(k,a,b)=>{ const v=+s[k]; if(s[k]!=null&&Number.isFinite(v)) n[k]=Math.min(b,Math.max(a,v)); };
  if(/^#[0-9a-f]{6}$/i.test(s.c)) n.c=s.c; if(has(BGS,s.bg)) n.bg=s.bg; if(has(LTS,s.lt)) n.lt=s.lt;
  if(["dark","light","auto","time"].includes(s.mode)) n.mode=s.mode; if(["compact","normal","cozy"].includes(s.dn)) n.dn=s.dn; if(["list","grid"].includes(s.vw)) n.vw=s.vw; if(["l","r"].includes(s.sp)) n.sp=s.sp; ["uc","g1","g2","xc"].forEach(k=>{ if(/^#[0-9a-f]{6}$/i.test(s[k])) n[k]=s[k]; });
  num("r",6,28); num("z",90,115); num("fs",85,130); num("sw",200,320); num("lh",0,23); num("dh",0,23); num("blur",0,20); num("dim",20,95); if(s.ca2==null&&s.ca!=null) s.ca2=caOld(s.ca); num("ca2",0,100);
  ["aurora","motion","sfx","tstp","xo","rc","gc","hc","hp","hf","gr"].forEach(k=>{ if(k in s) n[k]=s[k]?1:0; });
  st=n; img=okImg(d.img)?d.img:"";
  if(img) bgPut(img); else bgDel();
  save(); apply(); draw(); toast(t.xin);
 }catch{ toast(t.xbad); } };
let thTab=0, cpKey="";
function draw(){
 const prevBody=pan.querySelector(".th-body"), sy=prevBody?prevBody.scrollTop:0;
 const t=T[lang()]||T.vi; btn.title=t.t; const dk=eff()==="dark";
 const col=colOn(), UN=(()=>{ try{ return !!isUnofficial(S.region); }catch{ return false; } })();
 const gOK=v=>/^#[0-9a-f]{6}$/i.test(v);
 const pBg=p=>p[1].mode==="light"?LTS[p[1].lt||"lav"][0]:BGS[p[1].bg||"tim"][0];
 const pOn=p=>{ const o=p[1]; if(st.rc||st.xo||st.mode!==o.mode||st.c.toLowerCase()!==o.c.toLowerCase()) return false; return o.mode==="light"?(st.lt||"lav")===(o.lt||"lav"):(st.bg||"tim")===(o.bg||"tim"); };
 const sw=CL.map(c=>`<button type="button" class="sw${c.toLowerCase()===st.c.toLowerCase()?" on":""}" data-c="${c}"${st.rc?" disabled":""} style="--sc:${c};background:${c}" aria-label="${c}"></button>`).join("");
 const tg=(k,l)=>`<label class="tg"><span>${l}</span><input type="checkbox" data-t="${k}" ${st[k]&&!(k==="tstp"&&st.bgrun)&&!(k==="gr"&&col)?"checked":""}${(k==="gc"&&st.rc)||(k==="tstp"&&st.bgrun)||(k==="gr"&&col)?" disabled":""}><i></i></label>`;
 const rg=(k,l,mn,mx,sp,u)=>`<div class="th-sl"><div class="th-sl-hd"><span>${l}</span><b>${st[k]}${u}</b></div><input type="range" data-s="${k}" min="${mn}" max="${mx}" step="${sp}" value="${st[k]}" style="--p:${(st[k]-mn)/(mx-mn)*100}%"></div>`;
 const hrs=k=>`<label>${k==="lh"?t.tl1:t.tl2}<select data-h="${k}">${Array.from({length:24},(_,h)=>`<option value="${h}"${st[k]===h?" selected":""}>${String(h).padStart(2,"0")}:00</option>`).join("")}</select></label>`;
 const tmH=st.mode==="time"?`<div class="tm">${hrs("lh")}${hrs("dh")}</div>`:"";
 const mkPick=(k,cur,list,dis)=>{ const val=safeHex(gOK(cur)?cur:D[k],k==="xc"||dk), isCust=!list.some(x=>x.toLowerCase()===val.toLowerCase()), open=!dis&&cpKey===k;
  const btnH=`<button type="button" class="th-pick${open?" open":""}${isCust?" cust":""}" data-cpk="${k}" style="--pc:${val}" title="${t.c}" aria-expanded="${open}"${dis?" disabled":""}></button>`;
  if(!open) return {btnH,boxH:""};
  const o=hsl(val), mnL=(k==="xc"||dk)?48:38, mxL=(k==="xc"||dk)?82:76, l=Math.round(Math.max(mnL,Math.min(mxL,o.l))), h=Math.round(o.h), sat=k==="uc"?48:Math.round(Math.max(55,Math.min(92,o.s||82)));
  const boxH=`<div class="th-cp" data-cp="${k}" data-sat="${sat}"><div class="th-cp-top"><span class="th-cp-dot" style="background:${val}"></span><code class="th-cp-hex">${val.toUpperCase()}</code></div><div class="th-cp-row"><span>${t.ch}</span><input type="range" class="th-hue" data-cph="${k}" min="0" max="360" step="1" value="${h}"></div><div class="th-cp-row"><span>${t.cl}</span><input type="range" class="th-lit" data-cpl="${k}" min="${mnL}" max="${mxL}" step="1" value="${l}" style="--ch:${h};--cs:${sat}%;--cl1:${mnL}%;--cl2:${mxL}%"></div></div>`;
  return {btnH,boxH}; };
 const pUc=mkPick("uc",st.uc,CU,false);
 const ucH=(dk&&UN)?`<div class="th-grp"><div class="th-gl">${t.uc}</div><div class="sws">${CU.map(c=>`<button type="button" class="sw${c.toLowerCase()===String(st.uc).toLowerCase()?" on":""}" data-u="${c}" style="--sc:${c};background:${c}" aria-label="${c}"></button>`).join("")}${pUc.btnH}</div>${pUc.boxH}</div>`:"";
 const CXO=["#22d3ee","#8b7cff","#34d399","#f0566a","#f59e0b","#60a5fa","#e879f9","#e6e9f2"];
 const pXc=mkPick("xc",st.xc,CXO,false);
 const xcH=`<div class="th-grp"><div class="th-gl">${t.c}</div><div class="sws sws-xo">${CXO.map(c=>`<button type="button" class="sw${c.toLowerCase()===String(st.xc).toLowerCase()?" on":""}" data-x="${c}" style="--sc:${c};background:${c}" aria-label="${c}"></button>`).join("")}${pXc.btnH}</div>${pXc.boxH}</div>`;
 const bgLk=(()=>{ try{ return !!(st.rc&&RP[S.region]); }catch{ return false; } })();
 const xoCard=`<button type="button" class="xob${st.xo?" on":""}" id="thxo" role="switch" aria-checked="${st.xo?"true":"false"}"><span class="xi2" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2L4 13.5h6.2L9 22l10-12.5h-6.4z"/></svg></span><span class="xt"><b>${t.xo.replace("⚡ ","")}</b><small>${t.xs}</small></span><span class="xsw" aria-hidden="true"></span></button>`;
 const icList=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="5" rx="2"/><rect x="3.5" y="14" width="17" height="5" rx="2"/></svg>`;
 const icGrid=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="4" width="7" height="7" rx="2"/><rect x="13.5" y="4" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>`;
 const icImg=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-4.5-4.5L7 20"/></svg>`;
 const icBrush=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42"/></svg>`;
 let bodyH="";
 if(thTab===0){
  if(st.xo){
   bodyH=`<div class="th-sec">${xoCard}${xcH}</div>`;
  } else {
   const pstH=UN?"":`<div class="th-grp"><div class="th-gl">${t.p}</div><div class="psts${st.rc?" lock":""}">${PS.map((p,i)=>`<button type="button" class="pst${pOn(p)?" on":""}${p[1].mode==="light"?" lt":""}" data-p="${i}"${st.rc?" disabled":""}><span class="pst-sw" style="background:${pBg(p)}"><i style="background:${p[1].c}"></i></span><span>${p[0]}</span></button>`).join("")}</div></div>`;
   const mdH=`<div class="th-grp"><div class="th-gl">${t.md}</div><div class="seg">${["dark","light","auto","time"].map((m,i)=>`<button type="button" class="${st.mode===m?"on":""}" data-m="${m}">${t.ms[i]}</button>`).join("")}</div>${tmH}${dk?`<div class="th-sub${bgLk?" lockbox":""}"><div class="th-gl">${t.bg}</div><div class="bgs">${Object.keys(BGS).map(k=>`<button type="button" class="bgb${k===st.bg?" on":""}" data-bg="${k}"${bgLk?" disabled":""}><span style="background:linear-gradient(145deg,${BGS[k][2]},${BGS[k][0]})"></span><em>${t.bgs[k]}</em></button>`).join("")}</div></div>`:""}</div>`;
   const pC=mkPick("c",st.c,CL,!!st.rc);
   const colH=UN?ucH:`<div class="th-grp"><div class="${st.rc?"lockbox":""}"><div class="th-gl">${t.c}</div><div class="sws">${sw}${pC.btnH}</div>${pC.boxH}</div><div class="th-div"></div>${tg("rc",t.rc)}</div>`;
   const wpH=`<div class="th-grp"><div class="th-gl">${t.im}</div>${img?`<div class="th-wp" id="thwp"><div class="th-wp-act"><button type="button" class="btn" id="thimg">${t.ip}</button><button type="button" class="btn del" id="thrm">${t.ir}</button></div></div><div class="th-sls">${rg("blur",t.bl,0,20,1,"px")}${rg("dim",t.dm,20,95,5,"%")}</div>`:`<button type="button" class="th-up" id="thimg">${icImg}<span>${t.ip}</span></button>`}</div>`;
   bodyH=`<div class="th-sec">${pstH}${mdH}${colH}${wpH}</div>`;
  }
 } else if(thTab===1){
  const vwH=`<div class="th-grp"><div class="th-gl">${t.vw}</div><div class="th-vws">${["list","grid"].map((k,i)=>`<button type="button" class="th-vw${st.vw===k?" on":""}" data-v="${k}">${k==="list"?icList:icGrid}<span>${t.vws[i]}</span></button>`).join("")}</div><div class="th-sub"><div class="th-gl">${t.dy}</div><div class="seg">${["compact","normal","cozy"].map((k,i)=>`<button type="button" class="${(st.dn||"normal")===k?"on":""}" data-d="${k}">${t.dys[i]}</button>`).join("")}</div></div><div class="th-sub"><div class="th-gl">${t.sp}</div><div class="seg">${["l","r"].map((k,i)=>`<button type="button" class="${st.sp===k?"on":""}" data-sp="${k}">${t.sps[i]}</button>`).join("")}</div></div></div>`;
  const slH=`<div class="th-grp th-sls">${rg("ca2",t.ca,0,100,5,"%")}${rg("r",t.r,6,28,1,"px")}${rg("z",t.z,90,115,5,"%")}${rg("fs",t.fs,85,130,5,"%")}${rg("sw",t.sw,200,320,8,"px")}</div>`;
  const hdH=`<div class="th-grp th-tgs"><div class="th-gl">${t.hd}</div>${tg("hp",t.hp)}${tg("hf",t.hf)}</div>`;
  bodyH=`<div class="th-sec">${vwH}${slH}${hdH}</div>`;
 } else {
  const fxH=`<div class="th-grp th-tgs">${tg("gr",t.grl)}${st.xo?"":tg("aurora",t.a)+tg("motion",t.m)+tg("sfx",t.sfx)+tg("bgrun",t.bgr)+tg("tstp",t.tstp)}</div>`;
  bodyH=`<div class="th-sec">${xoCard}${fxH}</div>`;
 }
 const tabs=(t.tbs||T.vi.tbs).map((lb,i)=>`<button type="button" class="${thTab===i?"on":""}" data-thtab="${i}">${lb}</button>`).join("");
 pan.innerHTML=`<div class="th-hd"><div class="th-ttl"><span class="th-ic" aria-hidden="true">${icBrush}</span><h3>${t.t}</h3></div><button type="button" class="th-x" id="thclose" aria-label="Close">✕</button></div><div class="th-tabs" role="tablist">${tabs}</div><div class="th-body">${bodyH}</div><div class="th-ft"><button type="button" class="btn" id="thex" title="${t.xe}">${t.xe}</button><button type="button" class="btn" id="thin" title="${t.xi}">${t.xi}</button><button type="button" class="btn th-rs" id="thr" title="${t.rs}">${t.rs}</button></div>`;
 const wpEl=pan.querySelector("#thwp"); if(wpEl&&img) wpEl.style.backgroundImage=`url("${img}")`;
 const nb=pan.querySelector(".th-body"); if(nb) nb.scrollTop=sy;
}
const ecOpen=el=>{ if(!el) return; window.ecMotion ? window.ecMotion.openEl(el) : (el.hidden=false); };
const ecClose=(el,cb)=>{ if(!el) return; window.ecMotion ? window.ecMotion.closeEl(el,cb) : (el.hidden=true, cb&&cb()); };
btn.onclick=e=>{ e.stopPropagation(); if(pan.hidden||pan.classList.contains("closing")){ ecOpen(pan); draw(); } else ecClose(pan); };
let pick=false;
document.addEventListener("click",e=>{ if(pan.hidden || pan.classList.contains("closing") || e.composedPath().includes(pan) || e.target===btn) return; if(pick){ pick=false; return; } ecClose(pan); });
pan.addEventListener("click",e=>{ if(["thc","thxc","thuc"].includes(e.target.id)||(e.target.closest&&e.target.closest(".th-pick"))) pick=true; });
pan.addEventListener("change",e=>{ if(["thc","thxc","thuc"].includes(e.target.id)) setTimeout(()=>{ pick=false; },400); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape" && !pan.hidden && !pan.classList.contains("closing")) ecClose(pan); });
/* bật/tắt ⚡ Tối ưu cực hạn: chụp ảnh trang cũ rồi cross-fade sang trang mới thay vì đổi cái bụp (màu, gradient, bóng, blur đổi cùng lúc) */
function xoSwitch(){
 const R=document.documentElement; let fired=0;
 const run=()=>{
  /* giữ nút Tối ưu cực hạn đứng yên trên màn hình: nội dung bảng dài/ngắn đi khi đổi chế độ nên không thể giữ nguyên scrollTop cũ */
  const top=()=>{ const b=pan.querySelector("#thxo"), sc=pan.querySelector(".th-body"); return (b&&sc)?b.getBoundingClientRect().top-sc.getBoundingClientRect().top:null; };
  const was=pan.hidden?null:top();
  st.xo=st.xo?0:1; apply(); save(); draw();
  if(was!==null){ const now=top(), sc=pan.querySelector(".th-body"); if(now!==null&&sc) sc.scrollTop+=now-was; }
 };
 const after=()=>{ if(fired) return; fired=1;
  try{ toast(T[lang()]?.[st.xo?"xt1":"xt0"]||T.vi[st.xo?"xt1":"xt0"]); }catch{}
  if(st.xo) setTimeout(()=>{ try{ window.avBoot&&window.avBoot(); }catch{} },180); };
 if(!document.startViewTransition||(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches)){ run(); after(); return; }
 R.classList.add("xo-vt"); R._xv=(R._xv||0)+1;
 let vt; try{ vt=document.startViewTransition(run); }catch{ R._xv--; if(!R._xv) R.classList.remove("xo-vt"); run(); after(); return; }
 vt.ready.then(after,after);
 vt.finished.finally(()=>{ R._xv--; if(R._xv<=0){ R._xv=0; R.classList.remove("xo-vt"); } });
}
pan.addEventListener("click",e=>{ const b=e.target.closest("button"); if(!b) return;
 if(b.id==="thclose"){ e.stopPropagation(); ecClose(pan); return; }
 if(b.dataset.thtab!==undefined){ e.stopPropagation(); thTab=+b.dataset.thtab||0; draw(); const sc=pan.querySelector(".th-body"); if(sc) sc.scrollTop=0; return; }
 if(b.dataset.cpk){ e.stopPropagation(); cpKey=cpKey===b.dataset.cpk?"":b.dataset.cpk; draw(); return; }
 if(b.dataset.c){ st.c=b.dataset.c; cpKey=""; } else if(b.dataset.x){ st.xc=b.dataset.x; cpKey=""; } else if(b.dataset.u){ st.uc=b.dataset.u; cpKey=""; } else if(b.dataset.v) st.vw=b.dataset.v; else if(b.dataset.sp) st.sp=b.dataset.sp; else if(b.dataset.bg) st.bg=b.dataset.bg; else if(b.dataset.m) st.mode=b.dataset.m;
 else if(b.dataset.p) Object.assign(st,PS[+b.dataset.p][1]); else if(b.dataset.d) st.dn=b.dataset.d;
 else if(b.id==="thimg"){ fi.click(); return; } else if(b.id==="thex"){ doExport(); return; } else if(b.id==="thin"){ fj.click(); return; } else if(b.id==="thrm"){ img=""; bgDel(); }
 else if(b.id==="thxo"){ xoSwitch(); return; } else if(b.id==="thr"){ st={...D,name:st.name,ca2:0}; } else return;
 apply(); save(); draw(); });
pan.addEventListener("input",e=>{ const x=e.target;
 if(x.dataset.cph||x.dataset.cpl){ const k=x.dataset.cph||x.dataset.cpl, box=x.closest(".th-cp"); if(!box) return; const h=+box.querySelector(".th-hue").value, l=+box.querySelector(".th-lit").value, sat=+box.dataset.sat||82, hx=hslHex(h,sat,l); st[k]=hx; apply(); save(); const dot=box.querySelector(".th-cp-dot"), tx=box.querySelector(".th-cp-hex"), li=box.querySelector(".th-lit"), pk=pan.querySelector(`.th-pick[data-cpk="${k}"]`); if(dot) dot.style.background=hx; if(tx) tx.textContent=hx.toUpperCase(); if(li) li.style.setProperty("--ch",h); if(pk){ pk.style.setProperty("--pc",hx); pk.classList.add("cust"); } pan.querySelectorAll(".sw").forEach(s=>s.classList.remove("on")); return; }
 if(x.id==="thc"){ st.c=x.value; apply(); save(); pan.querySelectorAll(".sw").forEach(s=>s.classList.remove("on")); }
 else if(x.id==="thxc"){ st.xc=x.value; apply(); save(); pan.querySelectorAll(".sw[data-x]").forEach(q=>q.classList.remove("on")); }
  else if(x.id==="thuc"){ st.uc=x.value; apply(); save(); pan.querySelectorAll(".sw[data-u]").forEach(q=>q.classList.remove("on")); }
 else if(x.id==="thnm"){ st.name=x.value.slice(0,40); apply(); save(); }
 else if(x.dataset.s){ const k=x.dataset.s; st[k]=+x.value; apply(); save(); x.style.setProperty("--p",((x.value-x.min)/(x.max-x.min)*100)+"%"); x.previousElementSibling.querySelector("b").textContent=x.value+(["r","blur","sw"].includes(k)?"px":"%"); }
 else if(x.dataset.t){ if(x.dataset.t==="gr"&&colOn()){ x.checked=false; return; } st[x.dataset.t]=x.checked?1:0; if(x.dataset.t==="bgrun"){ if(x.checked){ st.tpv=st.tstp; st.tstp=0; } else if(st.tpv!=null){ st.tstp=st.tpv; delete st.tpv; } } apply(); save(); if(x.dataset.t==="rc"||x.dataset.t==="gc"||x.dataset.t==="bgrun") draw(); if(x.dataset.t==="sfx"){ try{ renderSide(); }catch{} } } });
pan.addEventListener("change",e=>{ const x=e.target; if(x.dataset&&x.dataset.h){ st[x.dataset.h]=+x.value; apply(); save(); } });
document.addEventListener("click",e=>{
  const lb=e.target.closest("#langBtn"), lw=document.getElementById("langs");
  if(lb && lw){ const o=lw.classList.toggle("open"); const p=document.getElementById("langPop"); if(p) o ? ecOpen(p) : ecClose(p); lb.setAttribute("aria-expanded",String(o)); return; }
  if(e.target.closest("[data-l]")){ if(lw){ lw.classList.remove("open"); const p=document.getElementById("langPop"); if(p) ecClose(p); } setTimeout(()=>{ apply(); if(!pan.hidden) draw(); },0); return; }
  if(lw && lw.classList.contains("open") && !e.target.closest("#langs")){ lw.classList.remove("open"); const p=document.getElementById("langPop"); if(p) ecClose(p); const b=document.getElementById("langBtn"); if(b) b.setAttribute("aria-expanded","false"); }
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ const lw=document.getElementById("langs"); if(lw && lw.classList.contains("open")){ lw.classList.remove("open"); const p=document.getElementById("langPop"); if(p) ecClose(p); const b=document.getElementById("langBtn"); if(b) b.setAttribute("aria-expanded","false"); } } });
{ const tb=document.getElementById("tabrow"), tabs=document.getElementById("tabs");
  const fix=()=>{ tb.querySelectorAll(":scope > .delall").forEach(x=>x.remove()); const d=tabs.querySelector(".delall"); if(d) tb.appendChild(d); obs.takeRecords(); };
  const obs=new MutationObserver(fix); obs.observe(tabs,{childList:true}); fix(); }
let origImg=null;
function restoreBg(){ if(origImg===null) return; img=origImg; origImg=null; apply(); if(!pan.hidden) draw(); }
window.ecTheme={
  get:()=>({...st}),
  hasBg:()=>!!(origImg!==null?origImg:img),
  preview:p=>{ st={...D,...st,...p}; apply(); if(!pan.hidden) draw(); },
  previewBg:(u,fade)=>{ if(origImg===null) origImg=img; img=u||""; apply(); if(fade&&img){ const R=document.documentElement; R.classList.remove("bgok"); void bgd.offsetWidth; R.classList.add("bgok"); } if(!pan.hidden) draw(); },
  restoreBg,
  commit:()=>{ save(); restoreBg(); },
  restore:s=>{ if(origImg!==null){ img=origImg; origImg=null; } if(!s){ apply(); if(!pan.hidden) draw(); return; } st={...D,...s}; apply(); if(!pan.hidden) draw(); }
};
})();
