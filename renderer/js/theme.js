(()=>{
const KEY="ecTheme",IK="ecThemeImg",D={gr:1,c:"#ff8fbf",bg:"tim",r:16,z:100,aurora:1,motion:1,sfx:1,bgrun:0,tstp:1,xo:0,xc:"#22d3ee",mode:"dark",lt:"lav",blur:6,dim:70,ca2:40,dn:"normal",name:"",rc:1,uc:"#cfa261",gc:0,g1:"#ff8fbf",g2:"#c39bff",fs:100,hc:0,hp:0,hf:0,vw:"list",sw:248,sp:"l",lh:6,dh:18};
const BGS={tim:["#18121f","#1f1729","#261c33","#3a2d4d"],den:["#09090c","#111115","#17171c","#2a2a33"],xanh:["#0d1420","#121b2a","#172235","#26364d"]},LTS={lav:["#f7f2fb","#ffffff","#f0e8f7","#e1d5ee","#2a1633","#584870"],paper:["#f4f5f7","#ffffff","#eef0f3","#dde1e7","#1c2330","#475163"],cream:["#faf6ef","#fffdf9","#f3ece0","#e5dac8","#2b2418","#5a4f40"],sage:["#f0f6f3","#ffffff","#e7f0eb","#d3e2da","#16261f","#455a50"]};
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
const caEff=v=>Math.round(40+Math.min(100,Math.max(0,v))*.32), caOld=r=>{ r=Math.min(100,Math.max(40,+r||82)); return Math.round((r<=82?(r-40)/42*40:40+(r-82)/18*60)/5)*5; };
let st={...D},img=""; try{ const o=JSON.parse(localStorage.getItem(KEY)||"{}"); Object.assign(st,o); if(o.ca!=null&&o.ca2==null) st.ca2=caOld(o.ca); delete st.ca; img=(window.api&&api.bgData)||localStorage.getItem(IK)||""; }catch{}
const bgFail=(u)=>{ try{ localStorage.setItem(IK,u); }catch{} };
const bgPut=(u)=>{ try{ if(window.api&&api.bgSet) return api.bgSet(u).then(ok=>{ if(ok){ try{ localStorage.removeItem(IK); }catch{} } else bgFail(u); }).catch(()=>bgFail(u)); }catch{} bgFail(u); };   // lưu ảnh nền ra file (userData)
const bgDel=()=>{ try{ localStorage.removeItem(IK); }catch{} try{ window.api&&api.bgClear&&api.bgClear(); }catch{} };
if(img&&!(window.api&&api.bgData)) bgPut(img);   // chuyển ảnh cũ từ localStorage sang file
if(String(st.xc).toLowerCase()==="#ff2d3d") st.xc=D.xc; /* bỏ đỏ chói cũ -> cyan mặc định */
if(st.fm||st.f){ delete st.fm; delete st.f; }   /* bản cũ lưu font tự chọn theo từng ngôn ngữ; giờ font cố định */
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(st)); }catch{} };
const AK="ecThemeAva"; let ava=""; try{ ava=localStorage.getItem(AK)||""; }catch{}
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
const logo=document.querySelector(".logo"), bn=document.querySelector(".bt span"), defAva=logo.src, defName=bn.textContent;
const ea=x=>String(x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const lang=()=>{ try{ return (typeof S!=="undefined"&&S.lang)||"vi"; }catch{ return "vi"; } };
const mq=matchMedia("(prefers-color-scheme: light)"), tmLight=()=>{ const h=new Date().getHours(); return st.lh<st.dh ? (h>=st.lh&&h<st.dh) : (h>=st.lh||h<st.dh); }, eff=()=>st.mode==="auto"?(mq.matches?"light":"dark"):st.mode==="time"?(tmLight()?"light":"dark"):st.mode;
function hsl(hex){ const n=parseInt(hex.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;
 let h=0,s=0; if(d){ s=d/(1-Math.abs(2*l-1)); h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4; h=(h*60+360)%360; }
 return {h,s:s*100,l:l*100,lum:.2126*r+.7152*g+.0722*b}; }
const bgd=document.createElement("div"); bgd.id="bgImg"; document.body.prepend(bgd);
/* Lời chào theo giờ + câu nhắn nhẹ mỗi ngày */
const GRS=Math.random();
const colOn=()=>{ try{ return (typeof S!=="undefined"&&!!S.collab)||document.documentElement.dataset.collab==="on"; }catch{ return false; } };
function updGreet(){ const g=document.getElementById("greet"), q=document.getElementById("quote"); if(!g||!q) return; const on=!!st.gr&&!colOn(); g.hidden=!on; q.hidden=!on; if(!on) return; const L=GR[lang()]||GR.vi, d=new Date(), h=d.getHours(), k=h>=5&&h<11?"m":h>=11&&h<14?"n":h>=14&&h<18?"a":h>=18&&h<23?"e":"l", arr=L.g[k], nm=(st.name||"").trim(); let s=arr[Math.floor(GRS*arr.length)%arr.length]; s=nm?s.replace("{n}",nm):s.replace(/,?\s*\{n\}/,""); g.textContent=s; const day=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5); q.textContent=L.q[day%L.q.length]; }
function apply(){
 const R=document.documentElement, hx=v=>/^#[0-9a-f]{6}$/i.test(v), pal=(!st.xo&&st.rc&&typeof S!=="undefined")?RP[S.region]:null, rcOn=!st.xo&&st.rc&&typeof S!=="undefined"&&RC[S.region], c=st.xo?(hx(st.xc)?st.xc:D.xc):pal?pal.c:rcOn?RC[S.region]:(hx(st.c)?st.c:D.c), o=hsl(c), e=st.xo?"dark":eff(), b=st.xo?[3.5,6,8.5,17].map(p=>`color-mix(in srgb,${c} ${p}%,#060606)`):pal?(e==="light"?pal.l:pal.d):e==="light"?(LTS[st.lt]||LTS.lav):(BGS[st.bg]||BGS.tim), s=R.style;
 s.setProperty("--pink",c); s.setProperty("--pink2",st.xo?c:pal?pal.c2:`hsl(${(o.h+315)%360} ${Math.min(o.s,90)}% ${Math.max(o.l,62)}%)`);
 { let lum=o.lum; if(false){ const ga=hx(st.g1)?st.g1:D.g1, gz=hx(st.g2)?st.g2:D.g2; s.setProperty("--grad",`linear-gradient(135deg,${ga},${gz})`); lum=(hsl(ga).lum+hsl(gz).lum)/2; } else s.removeProperty("--grad"); { const oc=lum>.45?"#2a1633":"#fff"; s.setProperty("--on",oc); s.setProperty("--xon",oc); } }
 ["--bg","--panel","--card","--line"].forEach((k,i)=>s.setProperty(k,b[i])); if(e==="light"||pal){ s.setProperty("--text",b[4]); s.setProperty("--mute",b[5]); } else { s.removeProperty("--text"); s.removeProperty("--mute"); }
 if(pal) s.setProperty("--chip",`color-mix(in srgb,${c} 18%,${b[1]})`); else s.removeProperty("--chip");
 s.setProperty("--r",st.r+"px"); s.setProperty("--rb",Math.round(st.r*.7)+"px"); s.setProperty("--dim",st.dim+"%"); s.setProperty("--ca",caEff(st.ca2)+"%"); { const u=(1-caEff(st.ca2)/100)*.5; s.setProperty("--cg",Math.round(Math.min(.75,Math.max(0,(.5-u)/(1-u)))*100)); } if(st.z!==100) s.zoom=st.z/100; else s.removeProperty("zoom");
 R.dataset.xo=st.xo?"on":"off"; R.dataset.aurora=(st.aurora&&!st.xo)?"on":"off"; R.dataset.motion=(st.motion&&!st.xo)?"on":"off"; R.dataset.sfx=st.sfx?"on":"off"; R.dataset.bgrun=(st.bgrun&&!st.xo)?"on":"off"; R.dataset.tstp=(st.tstp&&!st.bgrun&&!st.xo)?"on":"off"; R.dataset.mode=e; R.dataset.img=img?"on":"off"; R.dataset.rp=pal?"on":"off"; R.dataset.hc=st.hc?"on":"off"; R.dataset.hp=st.hp?"on":"off"; R.dataset.hf=st.hf?"on":"off"; R.dataset.vw=st.vw==="grid"?"grid":"list"; R.dataset.sp=st.sp==="r"?"r":"l"; s.setProperty("--sw",st.sw+"px"); s.setProperty("--fs",st.fs/100); s.setProperty("--uc",st.xo?c:hx(st.uc)?st.uc:D.uc);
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
  }catch(e){} };
 I.src=img; }
apply(); (mq.addEventListener?mq.addEventListener("change",apply):0);
{ const _r=window.render; let _lr="", _ll="", _lc=colOn(); if(typeof _r==="function") window.render=function(tabOnly){ const x=_r.apply(this,arguments); if(!tabOnly){ try{ const reg=(typeof S!=="undefined"&&S.region)||"", lg=lang(), cl=colOn(); if((st.rc&&reg!==_lr)||lg!==_ll||cl!==_lc){ _lr=reg; _ll=lg; _lc=cl; apply(); } if(typeof pan!=="undefined"&&!pan.hidden) draw(); }catch(e){} } return x; }; }
setInterval(()=>{ if(st.mode==="time") apply(); },60000);
const btn=document.createElement("button"); btn.className="gear"; btn.id="themeBtn"; btn.setAttribute("aria-label","Theme"); btn.title="Theme"; btn.innerHTML=`<svg class="hic" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42"/></svg>`;
const hr=document.querySelector(".hr"); hr.insertBefore(btn,hr.firstChild);
const pan=document.createElement("div"); pan.id="themePanel"; pan.hidden=true; document.body.appendChild(pan);
const fi=document.createElement("input"); fi.type="file"; fi.accept="image/*"; fi.hidden=true; document.body.appendChild(fi);
fi.onchange=()=>{ const f=fi.files[0]; if(!f) return; const u=URL.createObjectURL(f), im=new Image();
 im.onload=()=>{ const k=Math.min(1,1280/im.width), c=document.createElement("canvas"); c.width=im.width*k; c.height=im.height*k; c.getContext("2d").drawImage(im,0,0,c.width,c.height);
  img=c.toDataURL("image/jpeg",.75); URL.revokeObjectURL(u); bgPut(img); apply(); draw(); }; im.src=u; fi.value=""; };
const fa=document.createElement("input"); fa.type="file"; fa.accept="image/*"; fa.hidden=true; document.body.appendChild(fa);
fa.onchange=()=>{ const f=fa.files[0]; if(!f) return; const u=URL.createObjectURL(f), im=new Image();
 im.onload=()=>{ const n=Math.min(im.width,im.height), c=document.createElement("canvas"); c.width=c.height=160; c.getContext("2d").drawImage(im,(im.width-n)/2,(im.height-n)/2,n,n,0,0,160,160);
  ava=c.toDataURL("image/jpeg",.9); URL.revokeObjectURL(u); try{ localStorage.setItem(AK,ava); }catch{} apply(); draw(); }; im.onerror=()=>URL.revokeObjectURL(u); im.src=u; fa.value=""; };
const fj=document.createElement("input"); fj.type="file"; fj.accept=".json,application/json"; fj.hidden=true; document.body.appendChild(fj);
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k), okImg=x=>typeof x==="string"&&x.length<4e6&&/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+\/=]+$/.test(x);
[fi,fa,fj].forEach(x=>x.addEventListener("click",e=>e.stopPropagation()));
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
function draw(){ const sy=pan.scrollTop; const t=T[lang()]||T.vi; btn.title=t.t; const dk=eff()==="dark";
 const sw=CL.map(c=>`<button class="sw${c.toLowerCase()===st.c.toLowerCase()?" on":""}" data-c="${c}"${st.rc?" disabled":""} style="background:${c}"></button>`).join("");
 const col=colOn();
 const tg=(k,l)=>`<label class="tg"><span>${l}</span><input type="checkbox" data-t="${k}" ${st[k]&&!(k==="tstp"&&st.bgrun)&&!(k==="gr"&&col)?"checked":""}${(k==="gc"&&st.rc)||(k==="tstp"&&st.bgrun)||(k==="gr"&&col)?" disabled":""}><i></i></label>`;
 const rg=(k,l,mn,mx,sp,u)=>`<h6>${l} <b>${st[k]}${u}</b></h6><input type="range" data-s="${k}" min="${mn}" max="${mx}" step="${sp}" value="${st[k]}" style="--p:${(st[k]-mn)/(mx-mn)*100}%">`;
 const gOK=v=>/^#[0-9a-f]{6}$/i.test(v);
 const hrs=k=>`<label>${k==="lh"?t.tl1:t.tl2}<select data-h="${k}">${Array.from({length:24},(_,h)=>`<option value="${h}"${st[k]===h?" selected":""}>${String(h).padStart(2,"0")}:00</option>`).join("")}</select></label>`;
 const tmH=st.mode==="time"?`<div class="tm">${hrs("lh")}${hrs("dh")}</div>`:"";
 const g1=gOK(st.g1)?st.g1:D.g1, g2=gOK(st.g2)?st.g2:D.g2;
 const gcH=`<div class="${st.rc?"lockbox":""}">`+tg("gc",t.gc)+(st.gc?`<div class="gcs"><label>${t.g1}<input type="color" id="thg1" value="${g1}"${st.rc?" disabled":""}></label><i class="gpv" style="background:linear-gradient(135deg,${g1},${g2})"></i><label>${t.g2}<input type="color" id="thg2" value="${g2}"${st.rc?" disabled":""}></label></div>`:"")+"</div>";
 const ucH=(dk&&(()=>{ try{ return !!isUnofficial(S.region); }catch{ return false; } })())?`<h6>${t.uc}</h6><div class="sws">${CU.map(c=>`<button class="sw${c.toLowerCase()===String(st.uc).toLowerCase()?" on":""}" data-u="${c}" style="background:${c}"></button>`).join("")}<input type="color" id="thuc" value="${gOK(st.uc)?st.uc:D.uc}"></div>`:"";
 const dsH=`<h6>${t.vw}</h6><div class="seg">${["list","grid"].map((k,i)=>`<button class="${st.vw===k?"on":""}" data-v="${k}">${t.vws[i]}</button>`).join("")}</div><h6>${t.hd}</h6>${tg("hp",t.hp)}${tg("hf",t.hf)}${rg("sw",t.sw,200,320,8,"px")}<h6>${t.sp}</h6><div class="seg">${["l","r"].map((k,i)=>`<button class="${st.sp===k?"on":""}" data-sp="${k}">${t.sps[i]}</button>`).join("")}</div>`;
 const UN=(()=>{ try{ return !!isUnofficial(S.region); }catch{ return false; } })();
 const CXO=["#22d3ee","#8b7cff","#34d399","#f0566a","#f59e0b","#60a5fa","#e879f9","#e6e9f2"];
 const xcH=`<h6>${t.c}</h6><div class="sws">${CXO.map(c=>`<button class="sw${c.toLowerCase()===String(st.xc).toLowerCase()?" on":""}" data-x="${c}" style="background:${c}"></button>`).join("")}<input type="color" id="thxc" value="${gOK(st.xc)?st.xc:D.xc}"></div>`;
 const bgLk=(()=>{ try{ return !!(st.rc&&RP[S.region]); }catch{ return false; } })();
 pan.innerHTML=`<h3>🎨 ${t.t}</h3>${(UN||st.xo)?"":`<h6>${t.p}</h6><div class="psts${st.rc?" lock":""}">${PS.map((p,i)=>`<button class="pst" data-p="${i}"${st.rc?" disabled":""}><i style="background:${p[1].c}"></i>${p[0]}</button>`).join("")}</div>`}
 ${st.xo?"":`<h6>${t.md}</h6><div class="seg">${["dark","light","auto","time"].map((m,i)=>`<button class="${st.mode===m?"on":""}" data-m="${m}">${t.ms[i]}</button>`).join("")}</div>${tmH}`}
 ${st.xo?xcH:UN?"":`<div class="${st.rc?"lockbox":""}"><h6>${t.c}</h6><div class="sws">${sw}<input type="color" id="thc" value="${st.c}"${st.rc?" disabled":""}></div></div>`}${st.xo?"":tg("rc",t.rc)+ucH}
 ${dk&&!st.xo?`<div class="${bgLk?"lockbox":""}"><h6>${t.bg}</h6><div class="bgs">${Object.keys(BGS).map(k=>`<button class="bgb${k===st.bg?" on":""}" data-bg="${k}"${bgLk?" disabled":""}><span style="background:${BGS[k][2]}"></span>${t.bgs[k]}</button>`).join("")}</div></div>`:""}
 ${st.xo?"":`<h6>${t.im}</h6><div class="imgr"><button class="btn" id="thimg">${t.ip}</button>${img?`<button class="btn" id="thrm">${t.ir}</button>`:""}</div>`}
 ${img&&!st.xo?rg("blur",t.bl,0,20,1,"px")+rg("dim",t.dm,20,95,5,"%"):""}
 ${rg("ca2",t.ca,0,100,5,"%")}${rg("r",t.r,6,28,1,"px")}${rg("z",t.z,90,115,5,"%")}${rg("fs",t.fs,85,130,5,"%")}<h6>${t.dy}</h6><div class="seg">${["compact","normal","cozy"].map((k,i)=>`<button class="${(st.dn||"normal")===k?"on":""}" data-d="${k}">${t.dys[i]}</button>`).join("")}</div>
 ${dsH}${tg("gr",t.grl)}${st.xo?"":tg("aurora",t.a)+tg("motion",t.m)+tg("sfx",t.sfx)+tg("bgrun",t.bgr)+tg("tstp",t.tstp)}<button type="button" class="xob${st.xo?" on":""}" id="thxo" role="switch" aria-checked="${st.xo?"true":"false"}"><span class="xi2" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2L4 13.5h6.2L9 22l10-12.5h-6.4z"/></svg></span><span class="xt"><b>${t.xo.replace("⚡ ","")}</b><small>${t.xs}</small></span><span class="xsw" aria-hidden="true"></span></button><div class="imgr xi"><button class="btn" id="thex">${t.xe}</button><button class="btn" id="thin">${t.xi}</button></div><button class="btn" id="thr">${t.rs}</button>`; pan.scrollTop=sy; }
btn.onclick=e=>{ e.stopPropagation(); pan.hidden=!pan.hidden; if(!pan.hidden) draw(); };
let pick=false;
document.addEventListener("click",e=>{ if(pan.hidden || e.composedPath().includes(pan) || e.target===btn) return; if(pick){ pick=false; return; } pan.hidden=true; });
pan.addEventListener("click",e=>{ if(["thc","thxc","thuc","thg1","thg2"].includes(e.target.id)) pick=true; });
pan.addEventListener("change",e=>{ if(["thc","thxc","thuc","thg1","thg2"].includes(e.target.id)) setTimeout(()=>{ pick=false; },400); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape") pan.hidden=true; });
/* bật/tắt ⚡ Tối ưu cực hạn: chụp ảnh trang cũ rồi cross-fade sang trang mới thay vì đổi cái bụp (màu, gradient, bóng, blur đổi cùng lúc) */
function xoSwitch(){
 const R=document.documentElement; let fired=0;
 const run=()=>{
  /* giữ nút Tối ưu cực hạn đứng yên trên màn hình: nội dung bảng dài/ngắn đi khi đổi chế độ nên không thể giữ nguyên scrollTop cũ */
  const top=()=>{ const b=pan.querySelector("#thxo"); return b?b.getBoundingClientRect().top-pan.getBoundingClientRect().top:null; };
  const was=pan.hidden?null:top();
  st.xo=st.xo?0:1; apply(); save(); draw();
  if(was!==null){ const now=top(); if(now!==null) pan.scrollTop+=now-was; }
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
 if(b.dataset.c) st.c=b.dataset.c; else if(b.dataset.x) st.xc=b.dataset.x; else if(b.dataset.u) st.uc=b.dataset.u; else if(b.dataset.v) st.vw=b.dataset.v; else if(b.dataset.sp) st.sp=b.dataset.sp; else if(b.dataset.bg) st.bg=b.dataset.bg; else if(b.dataset.m) st.mode=b.dataset.m;
 else if(b.dataset.p) Object.assign(st,PS[+b.dataset.p][1]); else if(b.dataset.d) st.dn=b.dataset.d;
 else if(b.id==="thimg"){ fi.click(); return; } else if(b.id==="thav"){ fa.click(); return; } else if(b.id==="thavr"){ ava=""; try{ localStorage.removeItem(AK); }catch{} } else if(b.id==="thex"){ doExport(); return; } else if(b.id==="thin"){ fj.click(); return; } else if(b.id==="thrm"){ img=""; try{ localStorage.removeItem(IK); }catch{} }
 else if(b.id==="thxo"){ xoSwitch(); return; } else if(b.id==="thr"){ st={...D,name:st.name,ca2:0}; } else return;
 apply(); save(); draw(); });
pan.addEventListener("input",e=>{ const x=e.target;
 if(x.id==="thc"){ st.c=x.value; apply(); save(); pan.querySelectorAll(".sw").forEach(s=>s.classList.remove("on")); }
 else if(x.id==="thxc"){ st.xc=x.value; apply(); save(); pan.querySelectorAll(".sw[data-x]").forEach(q=>q.classList.remove("on")); }
  else if(x.id==="thuc"){ st.uc=x.value; apply(); save(); pan.querySelectorAll(".sw[data-u]").forEach(q=>q.classList.remove("on")); }
 else if(x.id==="thg1"||x.id==="thg2"){ st[x.id==="thg1"?"g1":"g2"]=x.value; apply(); save(); const pv=pan.querySelector(".gpv"); if(pv) pv.style.background=`linear-gradient(135deg,${st.g1},${st.g2})`; }
 else if(x.id==="thnm"){ st.name=x.value.slice(0,40); apply(); save(); }
 else if(x.dataset.s){ const k=x.dataset.s; st[k]=+x.value; apply(); save(); x.style.setProperty("--p",((x.value-x.min)/(x.max-x.min)*100)+"%"); x.previousElementSibling.querySelector("b").textContent=x.value+(["r","blur","sw"].includes(k)?"px":"%"); }
 else if(x.dataset.t){ if(x.dataset.t==="gr"&&colOn()){ x.checked=false; return; } st[x.dataset.t]=x.checked?1:0; if(x.dataset.t==="bgrun"){ if(x.checked){ st.tpv=st.tstp; st.tstp=0; } else if(st.tpv!=null){ st.tstp=st.tpv; delete st.tpv; } } apply(); save(); if(x.dataset.t==="rc"||x.dataset.t==="gc"||x.dataset.t==="bgrun") draw(); if(x.dataset.t==="sfx"){ try{ renderSide(); }catch{} } } });
pan.addEventListener("change",e=>{ const x=e.target; if(x.dataset&&x.dataset.h){ st[x.dataset.h]=+x.value; apply(); save(); } });
document.addEventListener("click",e=>{
  const lb=e.target.closest("#langBtn"), lw=document.getElementById("langs");
  if(lb && lw){ const o=lw.classList.toggle("open"); const p=document.getElementById("langPop"); if(p) p.hidden=!o; lb.setAttribute("aria-expanded",String(o)); return; }
  if(e.target.closest("[data-l]")){ if(lw){ lw.classList.remove("open"); const p=document.getElementById("langPop"); if(p) p.hidden=true; } setTimeout(()=>{ apply(); if(!pan.hidden) draw(); },0); return; }
  if(lw && lw.classList.contains("open") && !e.target.closest("#langs")){ lw.classList.remove("open"); const p=document.getElementById("langPop"); if(p) p.hidden=true; const b=document.getElementById("langBtn"); if(b) b.setAttribute("aria-expanded","false"); }
});
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ const lw=document.getElementById("langs"); if(lw && lw.classList.contains("open")){ lw.classList.remove("open"); const p=document.getElementById("langPop"); if(p) p.hidden=true; const b=document.getElementById("langBtn"); if(b) b.setAttribute("aria-expanded","false"); } } });
{ const tb=document.getElementById("tabrow"), tabs=document.getElementById("tabs");
  const fix=()=>{ tb.querySelectorAll(":scope > .delall").forEach(x=>x.remove()); const d=tabs.querySelector(".delall"); if(d) tb.appendChild(d); obs.takeRecords(); };
  const obs=new MutationObserver(fix); obs.observe(tabs,{childList:true}); fix(); }
})();
