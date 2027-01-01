/* Ghim file hay dùng + đánh dấu file đang dùng (lưu trong trình duyệt/app) */
const lsGet = (k,d) => { try{ const v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch{ return d; } };
const lsSet = (k,v) => { try{ localStorage.setItem(k,JSON.stringify(v)); }catch{} };
const lsArr = k => { const v=lsGet(k,[]); return Array.isArray(v)?v:[]; };
let FAV = new Set(lsArr("ecFav")), USEDS = lsArr("ecUsed");
const favSort = a => FAV.size ? a.map((f,i)=>[f,i]).sort((x,y)=>((FAV.has(y[0].key)?1:0)-(FAV.has(x[0].key)?1:0))||(x[1]-y[1])).map(x=>x[0]) : a;
const isUsed = f => !!f.key && USEDS.length>0 && USEDS[USEDS.length-1]===f.key;
/* Tìm kiếm + sắp xếp danh sách */
const TOOL_L = {
  vi: { hd: "CÔNG CỤ", uniSub: "waypoints.json · Ghi đè nhanh", antiSub: "Thư mục split · Copy đường dẫn", wakuSub: "teleports · Ghi đè nhanh", uniNote: "Unicore (waypoints.json)", antiNote: "Antiaddict (copy đường dẫn thư mục)", wakuNote: "Waku (teleports/waypoints.json)", wakuTitle: "Chọn thư mục teleports (Waku)", wakuDesc: "Thư mục teleports nằm cạnh file WakuLauncher để app ghi đè waypoints.json.", wakuAuto: "Đã tự tìm thấy thư mục teleports tại {d}", wakuNone: "Chưa tự tìm thấy thư mục teleports — bấm Chọn thư mục khác bên dưới.", bundle: "Gộp bộ", bundleTip: "Gộp {n} bộ đang hiện vào 1 thư mục cho Antiaddict", bundled: "Gộp {s} bộ ({c} {p})", skipped: " (bỏ qua {k})" },
  en: { hd: "TOOL", uniSub: "waypoints.json · Quick overwrite", antiSub: "Split folder · Copy path", wakuSub: "teleports · Quick overwrite", uniNote: "Unicore (waypoints.json)", antiNote: "Antiaddict (copy folder path)", wakuNote: "Waku (teleports/waypoints.json)", wakuTitle: "Select teleports folder (Waku)", wakuDesc: "The teleports folder next to WakuLauncher where Electro Cat writes waypoints.json.", wakuAuto: "Found teleports folder automatically at {d}", wakuNone: "Couldn't find teleports folder automatically — click Browse below.", bundle: "Bundle", bundleTip: "Bundle {n} visible packs into 1 folder for Antiaddict", bundled: "Bundled {s} packs ({c} {p})", skipped: " (skipped {k})" },
  ru: { hd: "ИНСТРУМЕНТ", uniSub: "waypoints.json · Быстрая перезапись", antiSub: "Папка split · Копировать путь", wakuSub: "teleports · Быстрая перезапись", uniNote: "Unicore (waypoints.json)", antiNote: "Antiaddict (копировать путь к папке)", wakuNote: "Waku (teleports/waypoints.json)", wakuTitle: "Выберите папку teleports (Waku)", wakuDesc: "Папка teleports рядом с WakuLauncher, куда приложение записывает waypoints.json.", wakuAuto: "Папка teleports найдена автоматически: {d}", wakuNone: "Не удалось найти папку teleports — выберите вручную ниже.", bundle: "Объединить", bundleTip: "Объединить {n} наборов в 1 папку для Antiaddict", bundled: "Объединено {s} наборов ({c} {p})", skipped: " (пропущено {k})" },
  pt: { hd: "FERRAMENTA", uniSub: "waypoints.json · Substituição rápida", antiSub: "Pasta split · Copiar caminho", wakuSub: "teleports · Substituição rápida", uniNote: "Unicore (waypoints.json)", antiNote: "Antiaddict (copiar caminho da pasta)", wakuNote: "Waku (teleports/waypoints.json)", wakuTitle: "Selecionar pasta teleports (Waku)", wakuDesc: "A pasta teleports ao lado do WakuLauncher onde o app grava waypoints.json.", wakuAuto: "Pasta teleports encontrada automaticamente em {d}", wakuNone: "Pasta teleports não encontrada — clique em Procurar abaixo.", bundle: "Agrupar", bundleTip: "Agrupar {n} pacotes visíveis em 1 pasta para Antiaddict", bundled: "{s} pacotes agrupados ({c} {p})", skipped: " ({k} ignorados)" },
  zh: { hd: "工具", uniSub: "waypoints.json · 快速覆盖", antiSub: "拆分文件夹 · 复制路径", wakuSub: "teleports · 快速覆盖", uniNote: "Unicore (waypoints.json)", antiNote: "Antiaddict (复制文件夹路径)", wakuNote: "Waku (teleports/waypoints.json)", wakuTitle: "选择 teleports 文件夹 (Waku)", wakuDesc: "位于 WakuLauncher 同级的 teleports 文件夹，用于写入 waypoints.json。", wakuAuto: "已在 {d} 自动找到 teleports 文件夹", wakuNone: "未能自动找到 teleports 文件夹 — 请点击下方手动选择。", bundle: "打包", bundleTip: "将当前显示的 {n} 个包合并为 1 个文件夹（Antiaddict）", bundled: "已合并 {s} 个包（{c} {p}）", skipped: "（跳过 {k} 个）" },
  ja: { hd: "ツール", uniSub: "waypoints.json · 高速上書き", antiSub: "分割フォルダ · パスをコピー", wakuSub: "teleports · 高速上書き", uniNote: "Unicore (waypoints.json)", antiNote: "Antiaddict (フォルダパスをコピー)", wakuNote: "Waku (teleports/waypoints.json)", wakuTitle: "teleports フォルダを選択 (Waku)", wakuDesc: "WakuLauncher と同じ場所にある teleports フォルダ（waypoints.json を上書き）。", wakuAuto: "{d} に teleports フォルダを自動検出しました", wakuNone: "teleports フォルダが見つかりません — 下から手動で選択してください。", bundle: "まとめる", bundleTip: "表示中の {n} 件を Antiaddict 用に 1 フォルダへまとめる", bundled: "{s} 件をまとめました ({c} {p})", skipped: "（{k} 件スキップ）" },
};
const toolL = () => TOOL_L[S.lang] || TOOL_L.vi;
const TOOL_META = {
  uni: { name: "Unicore", icon: "img/tool-uni.png", cls: "uni", noteKey: "uniNote", subKey: "uniSub" },
  anti: { name: "Antiaddict", icon: "img/tool-anti.png", cls: "anti", noteKey: "antiNote", subKey: "antiSub" },
  waku: { name: "Waku", icon: "img/tool-waku.png", cls: "waku", noteKey: "wakuNote", subKey: "wakuSub" },
};
const _savedTool = lsGet("ecTool", "uni");
let Q="", SORT=lsGet("ecSort","def"), TOOL=TOOL_META[_savedTool]?_savedTool:"uni", CURALL=[];
const DIRS = { uni: { dir: null, exists: false }, waku: { dir: null, exists: false } };
const dirTool = () => (TOOL === "waku" ? "waku" : "uni");
function closeToolPop(){
  const w=$("toolSw"), p=$("toolPop"), b=$("toolBtn");
  if(w) w.classList.remove("open");
  if(b) b.setAttribute("aria-expanded","false");
  if(p && !p.hidden) ecClose(p);
}
function syncToolSw(){
  const w=$("toolSw"), ic=$("toolIc"), tx=$("toolTx"), b=$("toolBtn"), p=$("toolPop"); if(!w) return;
  const L=toolL(), m=TOOL_META[TOOL]||TOOL_META.uni;
  w.hidden=!API;
  if(ic){ ic.src=m.icon; ic.className="t-ic "+m.cls; }
  if(tx) tx.textContent=m.name;
  if(b) b.title=L[m.noteKey];
  if(p) p.setAttribute("aria-label", L.hd);
  const ttl=w.querySelector(".tp-ttl"); if(ttl) ttl.textContent=L.hd;
  w.querySelectorAll("button[data-tool]").forEach(x=>{
    const tm=TOOL_META[x.dataset.tool];
    const on=x.dataset.tool===TOOL;
    x.classList.toggle("on",on);
    x.setAttribute("aria-selected",on?"true":"false");
    const sm=x.querySelector(".tp-info small"); if(sm && tm) sm.textContent=L[tm.subKey];
  });
  syncChannelSw();
}
const CH_L={vi:{hd:"BỘ FILE",old:"Cũ",new:"Mới",tipOld:"Bộ file cũ (Unicore bản thường)",tipNew:"Bộ file mới (Unicore Beta)"},en:{hd:"PACK",old:"Old",new:"New",tipOld:"Old pack (Unicore Stable)",tipNew:"New pack (Unicore Beta)"},ru:{hd:"ФАЙЛЫ",old:"Старые",new:"Новые",tipOld:"Старые файлы (Unicore Stable)",tipNew:"Новые файлы (Unicore Beta)"},pt:{hd:"PACOTE",old:"Antigos",new:"Novos",tipOld:"Arquivos antigos (Unicore Stable)",tipNew:"Arquivos novos (Unicore Beta)"},zh:{hd:"文件包",old:"旧版",new:"新版",tipOld:"旧版文件（Unicore 正式版）",tipNew:"新版文件（Unicore 测试版）"},ja:{hd:"パック",old:"旧版",new:"新版",tipOld:"旧ファイル（Unicore 安定版）",tipNew:"新ファイル（Unicore ベータ）"}};
function syncChannelSw(){
  const wrap=$("chWrap"), w=$("chSw"), badge=$("toolCh"), ttl=$("chTtl"); if(!w) return;
  const hide = !(API && API.channelSet) || !!S.collab;
  if(wrap) wrap.hidden = hide; else w.hidden = hide;
  const L=CH_L[S.lang]||CH_L.vi;
  if(ttl) ttl.textContent = L.hd;
  if(badge){ badge.hidden = hide || CHANNEL!=="new"; badge.textContent = L.new; }
  w.querySelectorAll("button[data-ch]").forEach(x=>{
    const isNew=x.dataset.ch==="new", on=x.dataset.ch===CHANNEL;
    x.textContent=isNew?L.new:L.old;
    x.title=isNew?L.tipNew:L.tipOld;
    x.classList.toggle("on",on);
    x.setAttribute("aria-pressed",on?"true":"false");
  });
}
const normQ = s => String(s==null?"":s).normalize("NFD").replace(/\p{M}/gu,"").replace(/đ/g,"d").toLowerCase();
const filterItems = a => { const q=normQ(Q.trim()); return q ? a.filter(f=>normQ((f.name||"")+" "+(f.file||"")).includes(q)) : a; };
const sortItems = a => { let r=a.slice(); if(SORT==="name") r.sort((x,y)=>String(x.name||x.file).localeCompare(String(y.name||y.file),undefined,{numeric:true,sensitivity:"base"})); else if(SORT==="recent"){ const pos=f=>f.key?USEDS.lastIndexOf(f.key):-1; r=r.map((f,i)=>[f,i]).sort((x,y)=>(pos(y[0])-pos(x[0]))||(x[1]-y[1])).map(z=>z[0]); } return favSort(r); };
const TL={vi:{q:"Tìm file…  ( / )",sd:"Mặc định",sn:"Theo tên A→Z",sr:"Dùng gần đây",nm:"Không có file nào khớp",nh:"Thử từ khóa khác hoặc xóa ô tìm.",xo:"Kết quả ở mục khác"},en:{q:"Search files…  ( / )",sd:"Default",sn:"Name A→Z",sr:"Recently used",nm:"No matching files",nh:"Try another keyword or clear the search.",xo:"Results in other sections"},ru:{q:"Поиск файлов…  ( / )",sd:"По умолчанию",sn:"По имени А→Я",sr:"Недавно использованные",nm:"Ничего не найдено",nh:"Попробуйте другой запрос или очистите поиск.",xo:"Результаты в других разделах"},pt:{q:"Buscar arquivos…  ( / )",sd:"Padrão",sn:"Nome A→Z",sr:"Usados recentemente",nm:"Nenhum arquivo encontrado",nh:"Tente outra palavra ou limpe a busca.",xo:"Resultados em outras seções"},zh:{q:"搜索文件…  ( / )",sd:"默认",sn:"名称 A→Z",sr:"最近使用",nm:"没有匹配的文件",nh:"请尝试其他关键词或清空搜索。",xo:"其他分类中有结果"},ja:{q:"ファイルを検索…  ( / )",sd:"デフォルト",sn:"名前順 A→Z",sr:"最近使用",nm:"一致するファイルがありません",nh:"別のキーワードを試すか検索をクリアしてください。",xo:"他のセクションに結果があります"}};
const noMatchHtml = t => { const T=TL[S.lang]||TL.vi; return `<div class="empty"><div class="eico"><span class="tico"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"/></svg></span></div><div class="et">${T.nm}</div><div class="eh">${T.nh}</div></div>`; };
function syncTools(n){ const box=document.getElementById("tools"); if(!box) return; const T=TL[S.lang]||TL.vi, L=toolL(), gMode=ISG()&&!isUnofficial(S.region), cnt=API&&TOOL==="anti"?CUR.filter(f=>f.points!=null).length:0; box.hidden = gMode ? !cnt : !(n>0); const q=document.getElementById("q"), sel=document.getElementById("sortSel"), x=document.getElementById("qx"), ab=document.getElementById("aaBundle"), sb=box.querySelector(".sbox"); if(sb) sb.hidden=gMode; if(sel) sel.hidden=gMode; q.placeholder=T.q; const h=[["def",T.sd],["name",T.sn],["recent",T.sr]].map(([k,l])=>`<option value="${k}">${l}</option>`).join(""); if(sel._h!==h){ sel._h=h; sel.innerHTML=h; } sel.value=SORT; x.hidden=!Q; if(ab){ ab.hidden=!cnt; if(cnt){ ab.innerHTML=`<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"/></svg><span>${esc(L.bundle)} (${cnt})</span>`; ab.title=L.bundleTip.replace("{n}",cnt); } } }
const STAR = on => `<svg class="ic" xmlns="http://www.w3.org/2000/svg" fill="${on?"currentColor":"none"}" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"/></svg>`;
const emptyHtml = (t, withSync) => {
  const r=S.region, ic = isSpecial(r) ? `<span class="tico">${COMPASS}</span>` : isUnofficial(r) ? `<span class="tico">${FOLDERPLUS}</span>` : isOther(r) ? `<span class="tico">${PACKAGE_ICON}</span>` : `<i class="rico" data-r="${ricoOf(r)}"></i>`;
  const g = ISG() && !isUnofficial(r);
  const dlBtn = withSync && API && API.syncList && !isUnofficial(r)
    ? (g ? `<button class="btn pri" data-sync="1">⬇ ${esc(t.syncOpen)}</button>`
      : `<button class="btn pri" data-syncfocus="${esc(r)}|${esc(S.kind)}">⬇ ${esc(t.syDlThis)}</button>`)
    : "";
  return `<div class="empty"><div class="eico">${ic}</div><div class="et">${t.none}</div>${API?`<div class="eh">${isUnofficial(r)?t.unoffHint:(g?t.gachaEmpty:t.emptyDrop)}</div>`:""}${dlBtn}</div>`;
};
const API = window.api || null;
let BASE = API ? API.dataBase : "";
let CHANNEL = (API && API.channel === "new") ? "new" : "old";
const scanCacheKey = () => CHANNEL === "new" ? "ecScan_new" : "ecScan";
/* Cây collab KHÔNG nằm trong data/ nữa mà ở thư mục Data-Collab CÙNG CẤP với data -> main.js đưa luôn
   gốc file:// và tên thư mục ấy (đọc từ GACHA_DIR_NAME) để relDir()/link "Xem" không phải hardcode đường dẫn. */
const CINF = (API && API.collabInfo) || {};
const CBASE = CINF.base || BASE, CNAME = CINF.name || "Data-Collab";
let NAMES = {}, CUR = [], UNI = {dir:null,exists:false}, SETUP = {cands:[],chosen:null};
// Ngôn ngữ: ưu tiên lựa chọn đã lưu (bấm nút VI/EN/RU/PT); chưa có thì theo ngôn ngữ của Windows; không hỗ trợ thì dùng English
function initLang(){
  const saved=lsGet("ecLang",null); if(saved && LANGS[saved]) return saved;
  const prefs=(navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
  for(const l of prefs){ const c=String(l||"").toLowerCase().slice(0,2); if(LANGS[c]) return c; }
  return "en";
}
const ricoOf = r => (r === "WindrestPeak" ? "Mondstadt" : r); // Windrest Peak dùng lại icon Mondstadt
const S = {region:"Mondstadt", lang:initLang(), kind:"le", ed:"", area:"", regsCollapsed:(()=>{ try{ return localStorage.getItem("regsCollapsed")==="1"; }catch{ return false; } })(), collab:lsGet("ecCollab",false), world:lsGet("ecWorld","gacha")};
/* Bản collab (Electro Cat × Gachatool.com): mặc định tắt, bật bằng trứng phục sinh ở Snezhnaya.
   world chỉ có nghĩa khi collab đang bật: "gacha" = nguồn dữ liệu Gachatool.com, "mine" = dữ liệu Electro Cat. */
const ISG = () => !!S.collab && S.world === "gacha";
const ISGR = r => ISG() && !isUnofficial(r);
/* Khoá tầng 2 khi đọc dữ liệu. Của Electro Cat là mã ngôn ngữ ("vi"); của GachaTool là tên "bản"
   ("Toàn vùng", "5.0", "Narukami") - cùng một vị trí trong cây thư mục nên toàn bộ code đọc file giữ nguyên. */
const DKEY = () => ISGR(S.region) ? S.ed : S.lang;
/* Khi đang ở giao diện collab: giao diện khóa cứng Tiếng Việt ("vi") bất kể bản thường đang dùng ngôn ngữ gì.
   Tiếng người dùng chọn cho bản thường được GIỮ NGUYÊN (S.preLang) và trả lại ngay khi tắt collab -
   không hề ghi đè khóa ecLang đã lưu. */
const G_LANG = "vi";
function lockLang(){
  if(S.collab){ if(S.lang !== G_LANG){ S.preLang = S.lang; S.lang = G_LANG; } }
  else if(S.preLang){ S.lang = S.preLang; S.preLang = ""; }
}
/* tìm xuyên các vùng đất / loại file (cùng nguồn đang xem): gom theo từng mục, bấm vào để nhảy tới mục đó */
const crossHits = () => {
  const q = Q.trim(); if(q.length < 2) return [];
  const out = [];
  /* GachaTool: mỗi vùng có bộ "bản" riêng -> dò trong bản đang chọn, vùng không có bản đó thì lấy bản đầu */
  const regs = ISG() ? gRegions().map(id=>({id, n:{[S.lang]: regionName(id)}})) : REGIONS.concat([OTHER,UNOFFICIAL,UNOFFICIAL_AA]);
  regs.forEach(R=>{
    const dk = ISG() ? gEdOf(R.id) : S.lang;
    if(!dk) return;
    (ISG() ? gKinds(R.id, dk) : kindsOf(R.id)).forEach(k=>{
      if(R.id===S.region && dk===DKEY() && k===S.kind) return;
      const m = filterItems(get(R.id,dk,k));
      if(m.length) out.push({r:R.id,k,n:m.length,rn:(R.n||{})[S.lang]||R.id,names:m.slice(0,2).map(f=>f.name||f.file)});
    });
  });
  return out.sort((a,b)=>b.n-a.n);
};
const crossHtml = t => {
  const hits = crossHits(); if(!hits.length) return "";
  const T = TL[S.lang]||TL.vi, MAX = 12, total = hits.reduce((a,h)=>a+h.n,0);
  return `<div class="xh"><h6>${esc(T.xo)} · ${total} ${esc(t.files)}</h6>`+hits.slice(0,MAX).map(h=>`<button class="xhit" data-xgo="${esc(h.r)}|${esc(h.k)}"><span class="xp">${esc(h.rn)} › ${esc(kindText(h.r,h.k))}</span><span class="xs">${h.names.map(esc).join(", ")}${h.n>h.names.length?"…":""}</span><span class="xn">${h.n}</span></button>`).join("")+`</div>`;
};
const rname = () => { const f = REGIONS.concat([SPECIAL,OTHER,UNOFFICIAL,UNOFFICIAL_AA]).find(x=>x.id===S.region); return f ? f.n[S.lang] : S.region; };
const $ = id => document.getElementById(id);
const ecOpen = el => { if(!el) return; window.ecMotion ? window.ecMotion.openEl(el) : (el.hidden = false); };
const ecClose = (el, cb) => { if(!el) return; window.ecMotion ? window.ecMotion.closeEl(el, cb) : (el.hidden = true, cb && cb()); };
/* Danh sách chọn tùy chỉnh: thay menu mặc định của trình duyệt cho mọi thẻ <select> */
(()=>{ let pop=null, cur=null, idx=-1;
 const close=()=>{ if(pop){ pop.remove(); pop=null; } if(cur){ cur.setAttribute("aria-expanded","false"); cur=null; } };
 const mark=(i,sc)=>{ if(!pop) return; idx=i; [...pop.children].forEach((c,k)=>c.classList.toggle("act",k===i)); const c=pop.children[i]; if(c&&sc) c.scrollIntoView({block:"nearest"}); };
 const pick=i=>{ const sel=cur; if(!sel||i<0||!sel.options[i]) return; const changed=sel.selectedIndex!==i; sel.selectedIndex=i; close(); sel.focus(); if(changed) sel.dispatchEvent(new Event("change",{bubbles:true})); };
 const open=sel=>{ close(); cur=sel; sel.setAttribute("aria-expanded","true");
  pop=document.createElement("div"); pop.className="ddp"; pop.tabIndex=-1; pop.setAttribute("role","listbox");
  [...sel.options].forEach((o,i)=>{ const d=document.createElement("div"); d.className="ddi"+(i===sel.selectedIndex?" on":""); d.setAttribute("role","option"); d.dataset.i=i; d.textContent=o.textContent; pop.appendChild(d); });
  document.body.appendChild(pop);
  const r=sel.getBoundingClientRect(); pop.style.left="100px"; pop.style.top="100px";
  const k=(pop.getBoundingClientRect().left/100)||1, below=innerHeight-r.bottom-12, above=r.top-12, up=below<180&&above>below, mh=Math.max(120,Math.min(280,up?above:below));
  pop.style.minWidth=(r.width/k)+"px"; pop.style.maxHeight=(mh/k)+"px"; pop.style.left=(r.left/k)+"px";
  pop.style.top=(up?(r.top-6-pop.getBoundingClientRect().height)/k:(r.bottom+6)/k)+"px";
  mark(sel.selectedIndex,true); pop.focus({preventScroll:true});
  pop.addEventListener("click",e=>{ e.stopPropagation(); const d=e.target.closest(".ddi"); if(d) pick(+d.dataset.i); });
  pop.addEventListener("mousemove",e=>{ const d=e.target.closest(".ddi"); if(d) mark(+d.dataset.i,false); });
  pop.addEventListener("keydown",e=>{ const n=cur.options.length;
   if(e.key==="ArrowDown"){ e.preventDefault(); mark(Math.min(n-1,idx+1),true); }
   else if(e.key==="ArrowUp"){ e.preventDefault(); mark(Math.max(0,idx-1),true); }
   else if(e.key==="Home"){ e.preventDefault(); mark(0,true); } else if(e.key==="End"){ e.preventDefault(); mark(n-1,true); }
   else if(e.key==="Enter"||e.key===" "){ e.preventDefault(); pick(idx); }
   else if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); const s=cur; close(); s.focus(); }
   else if(e.key==="Tab"){ close(); } }); };
 document.addEventListener("mousedown",e=>{ const s=e.target.closest&&e.target.closest("select"); if(s&&!s.disabled){ e.preventDefault(); if(cur===s) close(); else open(s); } else if(pop&&!pop.contains(e.target)) close(); },true);
 document.addEventListener("keydown",e=>{ const s=e.target; if(s&&s.tagName==="SELECT"&&!pop&&["ArrowDown","ArrowUp","Enter"," "].includes(e.key)){ e.preventDefault(); open(s); } },true);
 window.addEventListener("resize",close); document.addEventListener("scroll",e=>{ if(pop&&!pop.contains(e.target)) close(); },true); })();
{ const q=document.getElementById("q"), x=document.getElementById("qx"), sel=document.getElementById("sortSel");
  let _qt=0; q.addEventListener("input",()=>{ Q=q.value; clearTimeout(_qt); _qt=setTimeout(()=>render(true),120); });   // gõ tìm kiếm: gộp phím (120ms) + chỉ vẽ lại danh sách/tab, không dựng lại sidebar/tiêu đề
  x.addEventListener("click",()=>{ Q=""; q.value=""; render(); q.focus(); });
  sel.addEventListener("change",()=>{ SORT=sel.value; lsSet("ecSort",SORT); render(); });
  q.addEventListener("keydown",e=>{ if(e.key==="Escape" && Q){ Q=""; q.value=""; render(); e.stopPropagation(); } });
  document.addEventListener("keydown",e=>{ if(e.key==="/" && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName||"") && !document.getElementById("tools").hidden){ e.preventDefault(); q.focus(); q.select(); } }); }
let SCAN = null, WORLDS = null;
const prettify = s => { const raw = s.replace(/\.json$/i,""), m = raw.match(/^\s*(\d+)\s*[.)]\s*([\s\S]*)$/);  /* GIỮ lại số thứ tự "1. " ở đầu tên cho đúng như tên file, thứ tự danh sách vẫn nhờ sắp xếp theo tên */ const num = m ? m[1]+". " : "", t = (m ? m[2] : raw).replace(/[-_]+/g," ").trim(); return num + t.charAt(0).toUpperCase() + t.slice(1); };
const KINDS = ["tong","le","tele","oculi","mora"], SPECIAL_KINDS = ["tele","oculi"];
/* Danh sách tab riêng theo vùng (vùng không có ở đây dùng KINDS mặc định) */
const REGION_KINDS = {
  Mondstadt:   ["tong","le","tele","oculi"],                    // bỏ tab Rương Mora
  Dragonspine: ["tong","le","tele","oculi"],                    // bỏ Rương Mora; tab oculi hiển thị là Mã Não Đỏ Thẫm

  WindrestPeak:["tong","le","tele","mora"],                     // bỏ tab Thần Đồng
  Snezhnaya:   ["tong","le","tele","oculi","wingdrop","mora"],  // thêm Giọt Cảnh Ánh Sinh bên phải oculi
  Sumeru:      ["tong","le","tele","oculi","plume","mora"]      // thêm Tịnh Quang Vũ bên phải oculi
};
/* Đặc sản địa phương: tab luôn nằm CUỐI (sát phải), chỉ thêm cho vùng thật sự có đặc sản (tránh tab rỗng) */
const LOCAL_REGIONS = ["Mondstadt","Liyue","Inazuma","Sumeru","Fontaine","Natlan","NodKrai","Snezhnaya","WindrestPeak","ChenyuVale","FrostMoon","Enkanomiya","Chasm","SeaOfBygoneEras","AncientSacredMountain","TempleOfSpace"];
LOCAL_REGIONS.forEach(r => { REGION_KINDS[r] = (REGION_KINDS[r] || KINDS).concat("local"); });
const UNOFFICIAL_AA = { id: "Unofficial_AA", n: UNOFFICIAL.n };
const unoffId = () => TOOL==="anti" ? UNOFFICIAL_AA.id : UNOFFICIAL.id;
const isSpecial = r => r===SPECIAL.id, isUnofficial = r => r===UNOFFICIAL.id || r===UNOFFICIAL_AA.id, isOther = r => r===OTHER.id;
const isFlat = r => isSpecial(r) || isOther(r) || isUnofficial(r);   // các mục lớn này không chia theo ngôn ngữ
/* ── Bảng loại của GachaTool ─────────────────────────────────────────────────────────────
   Một "bản" có đủ loại (nhiệm vụ, rương, giải đố…), khác hẳn 6 tab tong/le/tele/oculi/mora/local.
   Tên khóa kind do gacha.js + Data-Collab quy định; nhãn hiển thị để nguyên tiếng Việt vì
   bộ dữ liệu nhúng này lấy thẳng từ gachatool.com (và app gốc của họ cũng chỉ tiếng Việt). */
const GKIND = {
  tele:"Điểm dịch chuyển", quest:"Nhiệm vụ", chest:"Rương", challenge:"Khiêu chiến", seelie:"Tiên linh",
  dialinh:"Địa linh", oculi:"Thần đồng", puzzle:"Giải đố", mora:"Mora",
  wingdrop:"Giọt Cảnh Ảnh Sinh", plume:"Tịnh Quang Vũ", manhvo:"Mảnh vỡ kí ức", luuminh:"Lưu Minh Tinh Thạch",
  laothach:"Lão Thạch", botthanhhoa:"Bột thánh hóa", huyenthoai:"Huyền thoại địa phương", cached:"Cá chép thương linh",
  dongda:"Đống đá lớn", dathanhchuong:"Đá thánh chương", khutuvuc:"Khu tử vực", aranara:"76 con Aranara",
  asha:"Asha", monetoo:"Monetoo", giotmuc:"Giọt mực", phongan:"Phong Ấn", ankhoa:"Ấn khóa",
  loilinh:"Lôi linh", hoalinh:"Hỏa linh", manao:"Mã não đỏ thẫm", khac:"Khác"
};
const capG = k => k ? k.charAt(0).toUpperCase()+k.slice(1) : k;
const GKIND_ORDER = Object.keys(GKIND);
/* Thứ tự hàng "bản": Toàn vùng trước, rồi bản số (4.0 < 5.8 < 7.2), rồi tên khu theo chữ cái.
   Bảng GED_ORDER sửa tay cho pack không đánh số thư mục (Inazuma 1→6, Sương Nguyệt 3 khu). */
const VER_RE = /^\d+(\.\d+)+$/;
const edKey = e => e === "Toàn vùng" ? "0" : VER_RE.test(e) ? "1"+e.split(".").map(x=>String(x).padStart(2,"0")).join("") : "2"+e;
const GED_ORDER = { Inazuma:["Toàn vùng","Narukami","Kannazuka","Yashiori","Watatsumi","Seirai","Tsurumi"],
  FrostMoon:["Biển Trăng Dạt Dào","Cao Nguyên Trăng","Vùng Tối Của Mặt Trăng"] };
const gRoot = () => (SCAN && SCAN.files) || {};
const gRegions = () => Object.keys(gRoot()).filter(r => !isFlat(r)).sort((a,b)=>{
  const i=REGIONS.findIndex(x=>x.id===a), j=REGIONS.findIndex(x=>x.id===b);
  return (i<0?99:i)-(j<0?99:j) || a.localeCompare(b);
});
const gEditions = r => { const list = Object.keys(gRoot()[r] || {}), o = GED_ORDER[r];
  return list.sort((a,b)=>{ if(o){ const i=o.indexOf(a), j=o.indexOf(b); if(i>=0||j>=0) return (i<0?99:i)-(j<0?99:j); } return edKey(a).localeCompare(edKey(b)); }); };
/* bản nên dùng của một vùng: giữ bản đang mở nếu vùng đó có, không thì lấy bản đầu tiên */
const gEdOf = r => { const es = gEditions(r); return es.includes(S.ed) ? S.ed : (es[0] || ""); };
const gKinds = (r, ed) => { const e = ed || S.ed, have = Object.keys(((gRoot()[r]||{})[e]) || {});
  return GKIND_ORDER.filter(k=>have.includes(k)).concat(have.filter(k=>!GKIND_ORDER.includes(k)).sort()); };
const otherKinds = () => {
  const set = new Set(OTHER_DEFAULT_KINDS);
  if (API && SCAN && SCAN.files && SCAN.files.Other && SCAN.files.Other._) {
    Object.keys(SCAN.files.Other._).forEach(k => set.add(k));
  }
  return [...set];
};
const UNOFF_KINDS = REGIONS.map(x=>x.id).concat("Other");   // tab của mục không chính thức: vùng đất + Other
const kindsOf = r => isUnofficial(r) ? UNOFF_KINDS : ISG() ? gKinds(r) : isSpecial(r) ? SPECIAL_KINDS : isOther(r) ? otherKinds() : REGION_KINDS[r] || KINDS;
const relDir = (r,l,k) => ISGR(r) ? `${CNAME}/${r}/${l}/${k}` : isFlat(r) ? `${r}/${k}` : `${r}/${l}/${k}`;
const regionName = id => (REGIONS.find(x=>x.id===id)||{n:{}}).n[S.lang] || id;
const kindText = (r,k) => isUnofficial(r) ? (k==="Other" ? UI[S.lang].other : regionName(k)) : ISG() ? (GKIND[k] || capG(k)) : isOther(r) ? ((OTHER_TITLES[S.lang]||{})[k] || capG(k)) : ((REGION_KIND_TITLES[S.lang]||{})[r+"|"+k] || UI[S.lang][k]);
/* Đếm số file mà KHÔNG dựng lại mảng object như get() (chỉ lấy .length) -> bớt CPU + rác bộ nhớ mỗi lần vẽ sidebar */
const cntOf = (r,l,k) => { if(!ISGR(r) && isFlat(r)) l = "_"; const src = (API && SCAN) ? (((SCAN.files[r]||{})[l])||{})[k] : ((DATA[r]||{})[l]||{})[k]; return src ? src.length : 0; };
/* Tổng file của một vùng (sidebar): bên GachaTool tính trên đúng bản sẽ mở khi nhảy vào vùng đó */
const countAll = (r,l) => { if(!ISGR(r)) return kindsOf(r).reduce((a,k)=>a+cntOf(r,l,k),0); const e = gEdOf(r); return gKinds(r,e).reduce((a,k)=>a+cntOf(r,e,k),0); };
const gCountEd = (r,e) => gKinds(r,e).reduce((a,k)=>a+cntOf(r,e,k),0);
const defaultKind = r => isUnofficial(r) ? "Other" : ISG() ? (gKinds(r).includes("quest") ? "quest" : (gKinds(r)[0] || "")) : isSpecial(r) ? "tele" : isOther(r) ? (otherKinds()[0] || "mora") : "le";
const get = (r,l,k) => {
  if(!ISGR(r) && isFlat(r)) l = "_";
  const fb = ((DATA[r]||{})[l]||{})[k] || [];
  if(!(API && SCAN)) return fb;
  const sc = (((SCAN.files[r]||{})[l])||{})[k] || [];
  return sc.map(x=>{ const m = fb.find(y=>y.file===x.file)||{}, key = `${relDir(r,l,k)}/${x.file}`, orig = m.name||x.title||prettify(x.file);
    return {name:NAMES[key]||orig, orig, key, file:x.file, points:x.points, readme:x.readme, langs:m.langs,
      ...(ISGR(r) ? {kind:k, ord:x.ord, area:x.area||"", grp:x.grp||"", sub:x.sub||""} : {})}; });
};
const readmeOf = (r,l,k) => (API && SCAN && SCAN.readmes) ? (SCAN.readmes[`${r}|${ISGR(r)?l:(isFlat(r)?"_":l)}|${k}`]||"") : "";   // README đi kèm zip của tab đang mở
// README của MỘT pack đặc sản (nằm trong thư mục riêng của pack) ưu tiên hơn README của cả tab
const rdOf = f => isUnofficial(S.region) ? (/\.(txt|md|log)$/i.test(f.file) ? f.file : "") : (f.readme || readmeOf(S.region, DKEY(), f.kind || S.kind));
/* Khu = tầng thư mục nằm giữa "bản" và "loại" trong pack thô (Nod-Krai: 3 đảo, Snezhnaya 7.0: 5 khu),
   đọc từ _order.meta."a" -> main.js gửi lên thành f.area. Bản chỉ có 1 khu thì hàng chip ẩn hẳn. */
const areasIn = items => { const m = new Map();
  for (const f of items) { if(!f.area) continue; const c = m.get(f.area) || {n:0,p:0,o:1e9}, o = f.ord==null?1e9:f.ord;
    c.n++; c.p += f.points||0; if(o < c.o) c.o = o; m.set(f.area, c); }
  return [...m].sort((a,b)=>(a[1].o-b[1].o)||(b[1].n-a[1].n)||a[0].localeCompare(b[0])); };
/* Danh sách "khu" của CẢ bản (gộp mọi loại), đọc thẳng hàng thô của SCAN để không dựng lại object mỗi lần vẽ:
   khu là tầng thư mục của pack chứ không thuộc riêng loại nào, nên hàng chip đứng yên khi đổi loại. */
const gAreaItems = () => { const out = [], r = S.region, ed = DKEY();
  if(!SCAN || !SCAN.files) return out;
  for(const k of gKinds(r, ed)){ const src = ((SCAN.files[r]||{})[ed]||{})[k] || [];
    for(const x of src) if(x.area) out.push(x); }
  return out; };
/* Đếm file của MỘT loại TRONG một khu (đọc hàng thô của SCAN, không dựng lại object): số trên chip loại
   phải khớp đúng danh sách sẽ hiện khi bấm vào nó, chứ không đếm của cả bản. */
const gkCnt = (r, ed, k, ar) => { const src = ((((SCAN || {}).files || {})[r] || {})[ed] || {})[k];
  if(!src) return 0; if(!ar) return src.length;
  let n = 0; for(const x of src) if(x.area === ar) n++; return n; };
/* Hàng chip khu: quá nhiều khu hoặc cửa sổ hẹp thì dồn về MỘT DÒNG cuộn ngang (chip wrap 2-3 dòng đẩy danh sách file
   xuống quá thấp). Nhãn "Khu" nằm ngoài .awrap nên không bị cuộn mất; data-f="l|r|lr" bật mờ đầu/cuối theo vị trí cuộn.
   Chỉ đo layout khi bộ chip thật sự đổi (key = Vùng|Bản|số chip|khu đang chọn) -> không nhay chế độ khi chỉ vẽ lại UI. */
const AREA_WRAP = 6;
const areaFade = sc => { if(!sc || !sc.classList.contains("scroll")) return;
  const l=sc.scrollLeft, rr=sc.scrollWidth-sc.clientWidth-l, f=(l>2?"l":"")+(rr>2?"r":"");
  if(f) sc.dataset.f=f; else delete sc.dataset.f; };
function areaStrip(af, count){
  const sc = af.querySelector(".awrap"); if(!sc) return;
  const key = S.region+"|"+S.ed+"|"+count+"|"+S.area;
  if(sc._k === key){ areaFade(sc); return; }
  sc._k = key; af._ac = count; sc.classList.remove("scroll");
  const one = sc.querySelector("button");
  if(count > AREA_WRAP || (one && sc.offsetHeight > one.offsetHeight*1.5)) sc.classList.add("scroll");
  if(!sc._ar){
    sc._ar = 1; let t;
    sc.addEventListener("scroll", ()=>areaFade(sc), {passive:true});
    sc.addEventListener("wheel", e=>{ if(!sc.classList.contains("scroll") || !e.deltaY || Math.abs(e.deltaY)<Math.abs(e.deltaX||0)) return; e.preventDefault(); sc.scrollLeft += e.deltaY; }, {passive:false});
    window.addEventListener("resize", ()=>{ clearTimeout(t); t = setTimeout(()=>{ sc._k = null; areaStrip(af, af._ac||0); }, 220); });
  }
  const on = sc.querySelector("button.on"); if(on) on.scrollIntoView({block:"nearest", inline:"nearest"});
  areaFade(sc);
}
/* Đổi nguồn dữ liệu (GachaTool ↔ Electro Cat): cây thư mục khác hẳn nhau nên phải trỏ SCAN sang bộ khác
   rồi chọn lại vùng/bản/loại hợp lệ. S.ed chỉ có nghĩa ở thế giới GachaTool -> xóa trắng khi về nguồn gốc. */
/* Đổi vùng / nguồn nạp trong thế giới GachaTool: mỗi vùng có bộ "bản" riêng -> bản đang chọn có thể không tồn tại ở vùng mới. */
function syncEd(){ if(!ISGR(S.region)) return; const eds = gEditions(S.region); if(!eds.includes(S.ed)) S.ed = eds[0] || ""; S.area = ""; }
function useWorld(w){
  w = w === "mine" ? "mine" : "gacha";
  if(w === S.world) return;
  S.world = w; lsSet("ecWorld", w); S.pickOpen = false; S.ed = ""; S.area = "";
  pickWorld(); ensureSel();
  const R = document.documentElement, m = document.querySelector("main"), hd = document.querySelector("header");
  const anim = m && R.dataset.motion !== "off" && R.dataset.sfx !== "off" && R.dataset.xo !== "on" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(!anim){ render(); return; }
  clearTimeout(useWorld._t); clearTimeout(useWorld._ht);
  render();
  const dir = w === "gacha" ? "g" : "m";
  m.dataset.wdir = dir;
  m.classList.remove("wswap"); void m.offsetWidth; m.classList.add("wswap");
  useWorld._t = setTimeout(()=>{ m.classList.remove("wswap"); delete m.dataset.wdir; }, 320);
  if(hd){
    hd.dataset.wdir = dir;
    hd.classList.remove("wflash"); void hd.offsetWidth; hd.classList.add("wflash");
    useWorld._ht = setTimeout(()=>{ hd.classList.remove("wflash"); delete hd.dataset.wdir; }, 480);
  }
}
/* Chọn lại vùng / bản / loại hợp lệ mỗi khi dữ liệu hoặc nguồn đổi (dữ liệu có thể vừa được ném thêm) */
function ensureSel(){
  if(!SCAN) return;
  if(ISG() && !isUnofficial(S.region)){
    const rs = gRegions();
    const known = REGIONS.some(x=>x.id===S.region) || rs.includes(S.region);
    if(!known) S.region = rs[0] || REGIONS[0].id;
    const eds = gEditions(S.region);
    if(!eds.includes(S.ed)) S.ed = eds[0] || "";
    const ks = gKinds(S.region);
    if(!ks.includes(S.kind)) S.kind = ks.includes("quest") ? "quest" : (ks[0] || "");
    S.area = "";
  } else { S.ed = ""; S.area = ""; if(!kindsOf(S.region).includes(S.kind)) S.kind = defaultKind(S.region); }
}
const setHTML = (el,html,force) => { if(!force && el._h===html) return false; el._h=html; el.innerHTML=html; return true; };
function setListHTML(el, html){
  if(el._h === html) return false;
  el._h = html;
  el.innerHTML = html;
  return true;
}
let _scanKey = "", _lastScanAt = 0;
const normScan = x => (x && typeof x==="object") ? Object.assign({}, x, { files: (x.files && typeof x.files==="object") ? x.files : {}, readmes: (x.readmes && typeof x.readmes==="object") ? x.readmes : {} }) : null;
/* main.js trả về files/readmes của ElectroCat ở gốc và gacha trong x.worlds.gacha (tránh nhân đôi qua IPC) */
function setWorlds(x){
  const gacha = (x && x.worlds && x.worlds.gacha) || {files:{},readmes:{}};
  const mine = (x && x.worlds && x.worlds.mine) || {files:(x&&x.files)||{},readmes:(x&&x.readmes)||{}};
  // Giữ chung mục File Không Chính Thức ở cả hai thế giới để người dùng truy cập mọi lúc
  if(mine.files){
    const cp = {};
    if(mine.files[UNOFFICIAL.id]) cp[UNOFFICIAL.id] = mine.files[UNOFFICIAL.id];
    if(mine.files[UNOFFICIAL_AA.id]) cp[UNOFFICIAL_AA.id] = mine.files[UNOFFICIAL_AA.id];
    if(Object.keys(cp).length) gacha.files = Object.assign({}, gacha.files, cp);
  }
  WORLDS = {mine, gacha};
  pickWorld();
}
let _lastWorld = "";
function pickWorld(){
  const w = ISG() ? "gacha" : "mine";
  SCAN = (WORLDS && WORLDS[w]) || {files:{},readmes:{}};
  lockLang();
  if(w === "gacha" && _lastWorld !== "gacha" && TOOL !== "uni"){
    TOOL = "uni"; lsSet("ecTool", "uni"); syncToolSw();
  }
  _lastWorld = w;
  return SCAN;
}
const reload = () => API ? API.scan().then(x=>{ _lastScanAt = Date.now(); x=normScan(x); const k=JSON.stringify(x); if(SCAN && k===_scanKey) return; _scanKey=k; setWorlds(x); ensureSel(); render(); }) : Promise.resolve();
const hasAnyFile = () => !!(SCAN && Object.values(SCAN.files).some(r=>Object.values(r).some(l=>l && typeof l==="object" && Object.values(l).some(a=>Array.isArray(a) && a.length))));
const ICON = '<svg width="20" height="20" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"/></svg>';

/* Sidebar vùng: khối kính mờ Obsidian + viền cong góc dưới-trái chạy từ trái qua phải.
   Dùng thuần CSS transform (trượt + mở rèm 2 lớp counter-transform) -> 0 vòng lặp rAF, 0 vẽ lại SVG từng khung hình,
   không gây RecalcStyle liên tục, đổi vùng nhanh vẫn mượt tức thì và tiết kiệm CPU/RAM tối đa. */
const REG_IND = (()=>{
  const NS="http://www.w3.org/2000/svg";
  const el=(t,c)=>{ const n=document.createElementNS(NS,t); if(c) n.setAttribute("class",c); return n; };
  const ind=document.createElement("i"); ind.className="regind"; ind.setAttribute("aria-hidden","true");
  const bg=document.createElement("span"); bg.className="rg-bg";
  const clip=document.createElement("span"); clip.className="rg-clip";
  const svg=el("svg","rg-svg"), defs=el("defs"), grad=el("linearGradient");
  grad.id="ecRgGrad"; grad.setAttribute("gradientUnits","userSpaceOnUse");
  [["0%","rg-s1"],["11%","rg-s2"],["48%","rg-s3"],["100%","rg-s4"]].forEach(([o,c])=>{
    const s=el("stop",c); s.setAttribute("offset",o); grad.appendChild(s);
  });
  defs.appendChild(grad);
  const glow=el("path","rg-glow"), line=el("path","rg-line");
  svg.append(defs,glow,line); clip.appendChild(svg); ind.append(bg,clip);

  let lastW=-1, lastH=-1, lastY=null, targetEl=null, aClip=null, aSvg=null;

  const isOk=()=>{
    const R=document.documentElement;
    return !S.regsFresh && !S.regsBusy && R.dataset.motion!=="off" && R.dataset.sfx!=="off" && R.dataset.xo!=="on" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  };
  const canShow=()=>!window.matchMedia("(max-width:760px)").matches && isOk();
  const buildPath=(w,hh)=>{
    const p=.9, r=Math.min(11.1,hh/2-p,w/2-p), yBot=hh-p;
    const yTop=Math.max(p+r,Math.min(yBot-r-10,hh*.44));
    const xEnd=Math.max(p+r,w-p-r*.38), yEnd=yBot-r*.16;
    const d=`M ${p} ${yTop.toFixed(1)} L ${p} ${(yBot-r).toFixed(1)} A ${r} ${r} 0 0 0 ${p+r} ${yBot.toFixed(1)} L ${(w-p-r).toFixed(1)} ${yBot.toFixed(1)} A ${r} ${r} 0 0 0 ${xEnd.toFixed(1)} ${yEnd.toFixed(1)}`;
    svg.setAttribute("viewBox",`0 0 ${w.toFixed(1)} ${hh.toFixed(1)}`);
    grad.setAttribute("x1","0"); grad.setAttribute("y1",yTop.toFixed(1));
    grad.setAttribute("x2",w.toFixed(1)); grad.setAttribute("y2",(yBot+38).toFixed(1));
    glow.setAttribute("d",d); line.setAttribute("d",d);
  };
  const stopSweep=()=>{ if(aClip){ aClip.cancel(); aClip=null; } if(aSvg){ aSvg.cancel(); aSvg=null; } };
  const sweepLR=()=>{
    stopSweep();
    if(!clip.animate) return;
    const opt={duration:300,easing:"cubic-bezier(.22,1,.36,1)"};
    aClip=clip.animate([{transform:"translate3d(-100%,0,0)"},{transform:"translate3d(0,0,0)"}],opt);
    aSvg=svg.animate([{transform:"translate3d(100%,0,0)"},{transform:"translate3d(0,0,0)"}],opt);
  };
  const place=instant=>{
    const nav=$("regs"); if(!nav||!nav.hasAttribute("data-ind")||S.regsBusy) return;
    const on=nav.querySelector(".reg.on"); if(!on) return;
    const a=on.getBoundingClientRect(), n=nav.getBoundingClientRect(); if(!a.height||!n.width) return;
    const z=nav.offsetWidth?n.width/nav.offsetWidth:1;
    const tr=typeof getComputedStyle==="function" ? getComputedStyle(on).transform : "";
    let s=1; if(tr && tr.startsWith("matrix(")){ const pp=tr.slice(7).split(","); s=Math.hypot(+pp[0],+pp[1])||1; }
    const w=a.width/(z*s), hh=a.height/(z*s);
    const x=(a.left+a.width*.5-n.left)/z-w*.5, y=(a.top+a.height*.5-n.top)/z-hh*.5;
    if(Math.abs(w-lastW)>.2 || Math.abs(hh-lastH)>.2){
      lastW=w; lastH=hh;
      ind.style.width=w.toFixed(2)+"px"; ind.style.height=hh.toFixed(2)+"px";
      buildPath(w,hh);
    }
    const changed=!instant && on!==targetEl && lastY!=null && Math.abs(y-lastY)>1;
    targetEl=on; lastY=y;
    if(instant){
      stopSweep();
      ind.style.transition="none";
      ind.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
      void ind.offsetWidth;
      ind.style.transition="";
      return;
    }
    ind.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    if(changed) sweepLR();
  };
  let mraf=0;
  new MutationObserver(ms=>{ if(!ms.some(m=>m.target.getAttribute(m.attributeName)!==m.oldValue)||mraf) return; mraf=requestAnimationFrame(()=>{ mraf=0; const n=$("regs"); if(!n) return; if(!canShow()){ stopSweep(); n.removeAttribute("data-ind"); return; } const on=n.querySelector(".reg.on"); if(!on){ stopSweep(); n.removeAttribute("data-ind"); return; } if(!n.hasAttribute("data-ind")){ if(ind.parentNode!==n) n.prepend(ind); n.setAttribute("data-ind",""); place(true); } else place(false); }); }).observe(document.documentElement,{attributes:true,attributeOldValue:true,attributeFilter:["data-mode","data-dens","data-rp","data-xo","data-motion","data-sfx","data-sp","data-vw","style"]});
  const sync=(html,collapsed,narrow)=>{
    const nav=$("regs"), key=html.replace(/class="reg (?:on)?/g,'class="reg ');
    if(!S.regsFresh && nav._k===key && nav._h!==html){ nav.querySelectorAll(".reg").forEach(b=>b.classList.toggle("on",b.dataset.r===S.region)); nav._h=html; }
    else setHTML(nav,html,!!S.regsFresh);
    nav._k=key;
    const on=nav.querySelector(".reg.on");
    if(!(on && !narrow && isOk())){ stopSweep(); nav.removeAttribute("data-ind"); return; }
    if(!nav._ro){ nav._ro=new ResizeObserver(()=>place(true)); nav._ro.observe(nav); }
    if(ind.parentNode!==nav) nav.prepend(ind);
    const first=!nav.hasAttribute("data-ind");
    nav.setAttribute("data-ind","");
    place(first);
  };
  sync.refresh=()=>{
    const nav=$("regs"); if(!nav) return;
    const on=nav.querySelector(".reg.on");
    if(!(on && canShow())){ stopSweep(); nav.removeAttribute("data-ind"); return; }
    if(!nav._ro){ nav._ro=new ResizeObserver(()=>place(true)); nav._ro.observe(nav); }
    if(ind.parentNode!==nav) nav.prepend(ind);
    nav.setAttribute("data-ind","");
    place(true);
  };
  sync.glide=(fromY, dur=480, ease="cubic-bezier(.16,1,.3,1)", toY=null)=>{
    const nav=$("regs"); if(!nav) return;
    const on=nav.querySelector(".reg.on");
    if(!(on && canShow())){ stopSweep(); nav.removeAttribute("data-ind"); return; }
    if(!nav._ro){ nav._ro=new ResizeObserver(()=>place(true)); nav._ro.observe(nav); }
    if(ind.parentNode!==nav) nav.prepend(ind);
    nav.setAttribute("data-ind","");
    const n=nav.getBoundingClientRect(), a=on.getBoundingClientRect();
    if(!a.height||!n.width){ place(true); return; }
    const z=nav.offsetWidth?n.width/nav.offsetWidth:1;
    const w=a.width/z, hh=a.height/z, x=(a.left-n.left)/z, y=(toY==null?(a.top-n.top)/z:toY);
    if(Math.abs(w-lastW)>.2||Math.abs(hh-lastH)>.2){ lastW=w; lastH=hh; ind.style.width=w.toFixed(2)+"px"; ind.style.height=hh.toFixed(2)+"px"; buildPath(w,hh); }
    targetEl=on; lastY=y;
    stopSweep();
    ind.style.transition="none";
    ind.style.transform=`translate3d(${x.toFixed(2)}px,${fromY.toFixed(2)}px,0)`;
    void ind.offsetWidth;
    ind.style.transition=`transform ${dur}ms ${ease}`;
    ind.style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
  };
  return sync;
})();
function renderSide(){
  const t = UI[S.lang];
  const narrow = window.matchMedia("(max-width:760px)").matches, collapsed = S.regsCollapsed && !narrow;
  const gMode = ISG();
  /* Thế giới GachaTool: luôn đủ 17 vùng (kèm vùng bổ sung nếu có trong Data-Collab, không có Mục Khác) để khi chưa có dữ liệu vẫn chọn vùng thả pack được */
  const list = gMode
    ? REGIONS.concat(gRegions().filter(id=>!REGIONS.some(x=>x.id===id)).map(id=>({id, n:{[S.lang]: regionName(id)}})))
    : REGIONS.concat([{...OTHER,other:1}]);
  const rt = $("regTitle"); rt.className = "sidehead" + (collapsed ? " collapsed" : ""); rt.setAttribute("aria-expanded", String(!collapsed));
  const rtLbl = gMode ? t.gachaRegs : t.official, rtSig = rtLbl + "|" + (collapsed ? list.length : "");
  if(rt._sig !== rtSig){
    const sp = rt.querySelector(":scope>span:not(.tickc)");
    if(sp){
      sp.textContent = rtLbl;
      let sm = rt.querySelector(":scope>small");
      if(collapsed){
        if(!sm){ sm = document.createElement("small"); const car = rt.querySelector(":scope>.car"); rt.insertBefore(sm, car || null); }
        sm.textContent = String(list.length);
      } else if(sm) sm.remove();
    } else {
      rt.innerHTML = TICK + "<span>" + esc(rtLbl) + "</span>" + (collapsed ? `<small>${list.length}</small>` : "") + CARET;
    }
    rt._sig = rtSig;
  }
  $("regs").className = S.regsFresh ? "fresh" : "";
  const regsHtml = (list.filter(R=>!collapsed || R.id===S.region).map((R,ri)=>{   // các vùng ở trên, Other ở dưới Frost Moon
    const r = R.id;
    const n = countAll(r,S.lang);   // gacha: countAll tự tính trên bản sẽ mở khi nhảy vào vùng
    return `<button class="reg ${r===S.region?"on":""}${R.spec?" spec":""}${R.other?" spec":""}${n?"":" nodata"}" data-r="${r}" style="--i:${ri}">${R.spec?`<b>${COMPASS}${R.n[S.lang]}</b>`:R.other?`<b>${PACKAGE_ICON}${R.n[S.lang]}</b>`:`<b><i class="rico" data-r="${ricoOf(r)}"></i>${R.n[S.lang]}</b>`}<span>${n||"-"}</span></button>`;
  }).join(""));
  REG_IND(regsHtml, collapsed, narrow);
}
function render(tabOnly, skipSide){
  const t = UI[S.lang];
  if(!tabOnly){
    const T={vi:["Tải / cập nhật dữ liệu","Mở thư mục dữ liệu","Cài đặt thư mục game"],en:["Download / update data","Open data folder","Game folder settings"],ru:["Загрузить / обновить данные","Открыть папку данных","Настройки папки игры"],pt:["Baixar / atualizar dados","Abrir pasta de dados","Configurar pasta do jogo"],zh:["下载 / 更新数据","打开数据文件夹","游戏文件夹设置"],ja:["データのダウンロード / 更新","データフォルダを開く","ゲームフォルダ設定"]}[S.lang];
    $("syncBtn").title=T[0]; $("openData").title=T[1]; $("gear").title=T[2];
    syncToolSw();
    /* Bật collab: công tắc nguồn dữ liệu GachaTool | ElectroCat chiếm chỗ nút ngôn ngữ. Ở nguồn Electro
       Cat, nút đổi thứ tiếng vẫn còn nhưng gọn lại thành icon + mã (ai cũng giữ được quyền đổi tiếng). */
    const OPEN = $("langs").classList.contains("open");
    /* ghi nguồn đang xem lên <html> để CSS gạch chân đúng chỗ (chân trang chỉ ghi công khi đang ở GachaTool) */
    if(S.collab) document.documentElement.dataset.world = S.world; else delete document.documentElement.dataset.world;
    const langsEl = $("langs"), curWseg = S.collab ? langsEl.querySelector(".wseg") : null;
    if(curWseg && !langsEl.querySelector("#langBtn")){
      curWseg.setAttribute("aria-label", t.worldSrc);
      for(const b of curWseg.querySelectorAll("button[data-w]")){
        const on = b.dataset.w === S.world;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", String(on));
      }
    } else {
      const wx = `<span class="wx" aria-hidden="true"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></span></span>`;
      const wseg = S.collab ? `<div class="wseg" role="group" aria-label="${esc(t.worldSrc)}">` +
        [["gacha","GachaTool"],["mine","ElectroCat"]].map(([w,n])=>`<button type="button" class="${S.world===w?"on":""}" data-w="${w}" aria-pressed="${S.world===w}" title="${esc(n)}"><span class="wlb"><span>${n}</span></span></button>`).join(wx) + `</div>` : "";
      /* Khi đang ở giao diện collab: tạm thời ẩn nút chọn ngôn ngữ (cả popup), chỉ giữ công tắc nguồn dữ liệu */
      const lTitle = (t.syncLang || "Language").replace(/[:：]\s*$/, "");
      const lGlobe = `<svg class="lg-ic" width="16" height="16" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418"/></svg>`;
      const lChk = `<svg class="lchk" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5 8.2 14.2 15.5 6.3"/></svg>`;
      const langEntries = Object.entries(LANGS);
      setHTML(langsEl, wseg + (S.collab ? "" :
        `<button type="button" class="langbtn${S.collab?" mini":""}" id="langBtn" aria-expanded="${OPEN}" aria-haspopup="listbox" title="${esc(lTitle)}: ${esc(LANGS[S.lang])}">` +
        lGlobe +
        `<span class="lg-tx">${esc(LANGS[S.lang])}</span>` +
        `<span class="lcode">${S.lang.toUpperCase()}</span>` +
        `<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>` +
        `<div class="langpop" id="langPop" role="listbox" aria-label="${esc(lTitle)}"${OPEN?"":" hidden"}>` +
        `<div class="lp-hd"><span class="lp-ttl">${esc(lTitle)}</span><span class="lp-cnt">${langEntries.length}</span></div>` +
        `<div class="lp-grid">` +
        langEntries.map(([k,v])=>`<button type="button" role="option" aria-selected="${k===S.lang}" class="${k===S.lang?"on":""}" data-l="${k}" title="${esc(v)}"><span class="lc">${k.toUpperCase()}</span><span class="ln">${esc(v)}</span>${lChk}</button>`).join("") +
        `</div></div>`));
    }
    if(S.collab){ const gc = document.querySelector(".gcredit"); if(gc){ const sp = gc.querySelector("span"); if(sp && sp._g!==t.gcredit){ sp._g=t.gcredit; sp.textContent=t.gcredit; } gc.title = t.gcredit; } }
    const zoneUn = isUnofficial(S.region);
    document.body.dataset.zone = zoneUn ? "unof" : "off";
    if(!skipSide) renderSide();
    const uid = unoffId(), un = $("unoff"), nn = countAll(uid,S.lang);
    un.hidden = !API; un.dataset.r = uid; un.className = "sechead unoffbtn" + (isUnofficial(S.region)?" on":"");
    un.innerHTML = FOLDERPLUS + `<span class="ut"><b>${esc(UNOFFICIAL.n[S.lang])}${TOOL==="anti"?" (AA)":""}</b><small>${esc(t.selfSort)}</small></span><span>${nn||"-"}</span>`;
    const bd = $("badge"); bd.className = "badge " + (zoneUn ? "unof" : "off");
    const bh = zoneUn ? esc(t.selfAdded) : "";
    if(bd._h!==bh){ bd._h=bh; bd.innerHTML=bh; }
    const tr=S.region, ti = isSpecial(tr) ? `<span class="tico">${COMPASS}</span>` : isUnofficial(tr) ? `<span class="tico">${FOLDERPLUS}</span>` : isOther(tr) ? `<span class="tico">${PACKAGE_ICON}</span>` : `<i class="rico" data-r="${ricoOf(tr)}"></i>`;
    const th=ti+`<span class="ttx">${esc(ISGR(tr) && S.ed ? rname()+" · "+S.ed : rname())}</span>`; if($("title")._h!==th){ $("title")._h=th; $("title").innerHTML=th; }
  }
  /* GachaTool: hàng tab = các "bản" (Toàn vùng / 5.0 / Narukami), loại file xuống #kfilter,
     khu (đảo / vùng đất) xuống #afilter. Electro Cat: mọi thứ giữ nguyên như cũ.
     DKEY() chính là khoá tầng 2 nên get()/relDir()/readmeOf() dùng chung cho cả hai nguồn. */
  const gMode = ISG() && !isUnofficial(S.region);
  const ars = gMode ? areasIn(gAreaItems()) : [];
  if(ars.length < 2) S.area = "";
  else if(!ars.some(x=>x[0]===S.area)) S.area = ars[0][0];
  const inArea = a => S.area ? a.filter(f=>f.area===S.area) : a;
  let allItems = inArea(get(S.region,DKEY(),S.kind));
  /* Khu đang chọn không có file nào ở loại này -> tự nhảy sang loại đầu tiên có file (đỡ hiện danh sách trống) */
  if(gMode && S.area && !allItems.length){
    const alt = gKinds(S.region).find(k=>k!==S.kind && gkCnt(S.region,DKEY(),k,S.area));
    if(alt){ S.kind = alt; allItems = inArea(get(S.region,DKEY(),S.kind)); }
  }
  if(gMode && Q){ Q=""; const qi=$("q"); if(qi) qi.value=""; }
  const items = gMode ? favSort(allItems) : filterItems(sortItems(allItems)); CUR = items; CURALL = allItems; syncTools(gMode ? 0 : allItems.length);
  const af = $("afilter");
  if(af){
    if(ars.length > 1){
      af.hidden = false;
      setHTML(af, `<span class="alab">${esc(t.areaLbl)}</span><div class="awrap">`
        + ars.map(([a,c])=>`<button type="button" class="${S.area===a?"on":""}" data-area="${esc(a)}" title="${esc(a)} · ${c.n} ${esc(t.files)} · ${c.p} ${esc(t.pts)}">${esc(a)}<i>${c.n}</i></button>`).join("")
        + `</div>`);
      areaStrip(af, ars.length);
    } else { af.hidden = true; af._h = ""; setHTML(af,"",true); }
  }
  const kf = $("kfilter"), ks = gMode ? gKinds(S.region) : [];
  if(kf){
    if(ks.length > 1){
      kf.hidden = false;
      setHTML(kf, `<span class="glab">Loại</span><div class="gwrap">` + ks.map(k=>{ const n = gkCnt(S.region,DKEY(),k,S.area);   // đếm theo đúng khu đang chọn
        return `<button type="button" class="${k===S.kind?"on":""}" data-k="${k}"${n?"":" disabled"} title="${esc(kindText(S.region,k))}">${esc(kindText(S.region,k))}<i>${n}</i></button>`; }).join("") + `</div>`);
    } else { kf.hidden = true; kf._h = ""; setHTML(kf,"",true); }
  }
  const langTxt = isFlat(S.region) ? "" : (gMode ? (S.ed||"-") + " · " : LANGS[S.lang] + " · ");
  $("sub").textContent = `${langTxt}${!gMode&&Q.trim()?items.length+"/"+allItems.length:items.length} ${t.files}`;
  $("tabs").className = "tabs" + (isUnofficial(S.region) ? " ubar" : "") + (gMode ? " edbar" : "");
  const eds = gMode ? gEditions(S.region) : [];
  const edLbl = eds.some(e=>/^\d+(\.\d+)+$/.test(e)) ? "Bản" : (ars.length > 1 ? "Mục" : "Khu");
  const tabsHtml = isUnofficial(S.region) ? unoffBar(t,allItems) : gMode
    ? (eds.length ? `<span class="glab">${edLbl}</span><div class="gwrap">` + eds.map(e=>`<button class="${e===S.ed?"on":""}" data-e="${esc(e)}" title="${esc(e)}">${esc(e)}<i class="tc">${gCountEd(S.region,e)}</i></button>`).join("") + `</div>` : "")
    : kindsOf(S.region).map(k=>{
    let lab = kindText(S.region,k);
    if(isUnofficial(S.region)){ const c = get(S.region,DKEY(),k).length; if(c) lab += ` (${c})`; }
    return `<button class="${k===S.kind?"on":""}" data-k="${k}" title="${esc(lab)}">${esc(lab)}</button>`;
  }).join("") + (API && allItems.length && !gMode ? `<button type="button" class="delall" data-delall="1"><svg width="13" height="13" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/></svg>${t.delAll}</button>` : "");
  const rowHtml = (f, idx) => {
    const href = (ISGR(S.region) ? CBASE : BASE) + encodeURI(`${relDir(S.region,DKEY(),S.kind)}/${f.file}`);   // cây collab có gốc file:// riêng
    const rdName = rdOf(f);
    const pinned=FAV.has(f.key), used=isUsed(f);
    const subFile = gMode ? (f.area || f.file) : (/\.json$/i.test(f.file) ? "waypoints.json" : f.file.replace(/^\d+\.\s*/,""));
    const canUse = f.points!=null || (TOOL==="anti" && isUnofficial(S.region) && /\.zip$/i.test(f.file));
    const subTag = gMode && f.sub ? `<span class="gsub">↳ ${esc(f.sub)}</span>` : "";
    return `<div class="row${used?" inuse":""}${pinned?" pinned":""}${gMode&&f.sub?" subrow":""}"><div class="ico">${ICON}</div>
      <div class="info"><b>${subTag}${esc(f.name)}${used?`<em class="uset">✓ ${t.inUse}</em>`:""}</b><small><span class="fn">${esc(subFile)}</span>${f.points==null?"":`<span class="pt"><i class="dot"> · </i>${f.points} ${t.pts}</span>`}</small></div>
      ${API&&rdName?`<button class="btn" data-rd="${idx}" title="${esc(rdName)}">${isUnofficial(S.region)?t.read:t.readme}</button>`:""}
      ${API?`${f.key?`<button class="btn ren favb${pinned?" on":""}" data-fav="${idx}" title="${pinned?t.unpin:t.pin}">${STAR(pinned)}</button>`:""}${canUse?`<button class="btn pri" data-use="${idx}">${t.use}</button>`:""}<button class="btn ren" data-ren="${idx}" title="${t.rename}"><svg class="ic" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125"/></svg></button>${isUnofficial(S.region)?`<button class="btn ren" data-mv="${idx}" title="${t.move}"><svg class="ic" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M17.25 8.25 21 12m0 0-3.75 3.75M21 12H3"/></svg></button>`:""}<button class="btn del" data-del="${idx}" title="${t.del}"><svg class="ic" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.65" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/></svg></button>`:`<a class="btn" href="${esc(href)}" target="_blank" rel="noopener">${t.view}</a><a class="btn pri" href="${esc(href)}" download="${esc(f.file.split("/").pop())}">${t.dl}</a>`}</div>`;
  };
  let LH;
  if(!items.length) LH = allItems.length ? noMatchHtml(t) : emptyHtml(t, true);
  else if(gMode && items.some(f=>f.grp)){
    const GCL = window._ecGClosed || (window._ecGClosed = new Set());
    const blocks = [];
    items.forEach((f, idx) => {
      const g = f.grp || "";
      if(!g){ blocks.push({ g: "", list: [[f, idx]] }); return; }
      let b = blocks.find(x => x.g === g);
      if(!b){ b = { g, list: [] }; blocks.push(b); }
      b.list.push([f, idx]);
    });
    // Ưu tiên đúng số thứ tự gốc trong _order.meta (ord); chỉ khi trùng số (vd. nhóm theo ngày đều o=1) mới xếp Ngày mở -> Ngày 1..n -> Kết thúc
    const qRank = n => { const s = normQ(n); return /^(ngay mo|mo nhiem vu)/.test(s) ? 0
      : /^ngay\s*(\d+)/.test(s) ? 1 + Number(s.match(/^ngay\s*(\d+)/)[1])
      : /^(ket thuc)/.test(s) ? 99 : 50; };
    LH = blocks.map(b => {
      if(!b.g) return b.list.map(([f, i]) => rowHtml(f, i)).join("");
      const ordered = b.list.slice().sort(([x], [y]) => {
        const ox = typeof x.ord === "number" ? x.ord : 1e9, oy = typeof y.ord === "number" ? y.ord : 1e9;
        if(ox !== oy) return ox - oy;
        return (qRank(x.name || x.file) - qRank(y.name || y.file)) || String(x.name || x.file).localeCompare(String(y.name || y.file), "vi", { numeric: true });
      });
      const gk = `${S.region}|${DKEY()}|${S.kind}|${b.g}`, cl = GCL.has(gk);
      return `<div class="ggrp${cl?" closed":""}"><button type="button" class="ggrp-hd" data-gtog="${esc(gk)}" aria-expanded="${!cl}"><svg class="gcar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg><span>${esc(b.g)}</span><em>${ordered.length}</em></button><div class="ggrp-body"><div class="ggrp-in">${ordered.map(([f, i]) => rowHtml(f, i)).join("")}</div></div></div>`;
    }).join("");
  } else LH = items.map((f, idx) => rowHtml(f, idx)).join("");
if(allItems.length && Q.trim()) LH += crossHtml(t);
  $("path").textContent = `${t.folder}: ${rname()} / ${langTxt.replace(" · "," / ")}${kindText(S.region,S.kind)}`;
  $("total").textContent = `${items.reduce((a,f)=>a+(f.points||0),0)} ${t.all}`;
  if(API) LH += `<div class="hint">${isUnofficial(S.region)?t.unoffHint:(gMode?t.gachaHint:t.dropHint)}</div>`;
  setHTML($("tabs"), tabsHtml);
  /* Hàng "bản" cuộn ngang: đổi vùng thì đưa bản đang chọn vào tầm nhìn (kẻo đang xem 7.2 nhảy sang vùng khác vẫn cuộn ở đầu) */
  if(gMode){ const bar=$("tabs"), on=bar&&bar.querySelector("button.on"), m=document.querySelector("main");
    if(on && m && on.getBoundingClientRect().top < m.getBoundingClientRect().top + 4) on.scrollIntoView({block:"nearest"}); }
  const nav = S.region+"|"+DKEY()+"|"+S.kind+"|"+(S.area||"*"), L = $("list");
  if(setListHTML(L, LH) && L._nav!==nav){
    L._nav=nav; const m=document.querySelector("main"); if(m) m.scrollTop=0;
    /* Gắn class chạy animation CÙNG task với lúc ghi nội dung, không để dồn sang khung hình sau:
       đo thực tế là nội dung được viết lúc +2ms còn class 'go'/'mi' gắn lúc +20ms -> danh sách kịp hiện
       nguyên vẹn 1-2 khung hình rồi mới bị mIn kéo về opacity 0 chạy lại, nhìn như app load 2 lần. */
    if(!S.regsFresh && !S.noGo && !tabOnly) L.classList.add("go"); else L.classList.remove("go");
  } else L._nav=nav;
  if(!tabOnly) document.documentElement.lang = S.lang;
}

const esc = s => String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function toast(msg, undo, type){
  const el=$("toast"), t=UI[S.lang];
  if(msg==null||msg==="") return;
  let title="", detail="", hint="", items=[], compact=false, rows=[];
  if(typeof msg==="object"){ title=msg.title||""; detail=msg.detail||""; hint=msg.hint||""; items=msg.items||[]; compact=!!msg.compact; rows=msg.rows||[]; }
  else { const ls=String(msg).split("\n"); title=ls.shift(); detail=ls.join("\n"); }
  if(!type) type = /^⚠/.test(title) ? "err" : undo ? "ok" : "info";
  title = title.replace(/^⚠\s*/, "");
  const SV='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">';
  const ic = type==="err"
    ? SV+'<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>'
    : type==="ok"
    ? SV+'<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.8-5.2"/></svg>'
    : SV+'<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';
  const XIC='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>';
  const HIC='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-1.3A7 7 0 0 0 12 2z"/></svg>';
  const MORE='<span class="tmore" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg></span>';
  const rowsHtml = rows.length ? `<div class="tlw"><div class="tlist">`+rows.map(x=>`<div class="tr" title="${esc(x.t)}"><div class="trm"><div class="trt">${esc(x.t)}</div>${x.s?`<div class="trs">${esc(x.s)}</div>`:""}</div>${x.n?`<span class="trn">${esc(x.n)}</span>`:""}</div>`).join("")+`</div></div>` : "";
  const MAX=3, chips=items.slice(0,MAX).map(x=>`<span class="tc" title="${esc(x)}">${esc(x)}</span>`).join("")+(items.length>MAX?`<span class="tc more">+${items.length-MAX}</span>`:"");
  const hintHtml = hint ? `<div class="thint">${HIC}<span>${esc(hint)}</span></div>` : "";
  el.className="toast "+type+(compact?" compact":"");
  el.innerHTML=`<i class="ti">${ic}</i><div class="tb"><div class="tt">${esc(title)}</div>${rowsHtml}${chips?`<div class="tcs">${chips}</div>`:""}${detail?`<div class="td">${esc(detail)}</div>`:""}${hintHtml}</div>${undo?`<button class="btn" data-undo="1">${t.undo}</button>`:""}${compact?`<div class="tside"><button class="tx" data-tclose="1" aria-label="×">${XIC}</button>${rows.length?MORE:""}</div>`:`<button class="tx" data-tclose="1" aria-label="×">${XIC}</button>`}`;
  const len=title.length+detail.length+hint.length+items.join("").length*0.3+rows.length*10;
  const ms = undo ? 8000 : (type==="err" || hint) ? Math.min(11000, Math.max(5500, 3200 + len*40)) : Math.min(8000, Math.max(3000, 2200 + len*40));
  el.style.setProperty("--tdur", ms+"ms");
  el.hidden=false; el.classList.remove("out","hold"); void el.offsetWidth;
  { const lw=el.querySelector&&el.querySelector(".tlw"), ls=lw&&lw.querySelector(".tlist");
    if(ls){ const upd=()=>el.classList.toggle("more", ls.scrollHeight-ls.clientHeight>2 && ls.scrollTop+ls.clientHeight<ls.scrollHeight-2); ls.onscroll=upd; upd(); } }
  clearTimeout(toast.t); clearTimeout(toast.h); toast.t=setTimeout(hideToast, ms);
  if(compact || type==="err" || hint){
    el.onmouseenter=()=>{ clearTimeout(toast.t); el.classList.add("hold"); };
    el.onmouseleave=()=>{ el.classList.remove("hold"); clearTimeout(toast.t); toast.t=setTimeout(hideToast,2600); };
    el.onclick=e=>{ if(!(e.target.closest&&e.target.closest(".tlw,.thint"))) hideToast(); };
  } else { el.onmouseenter=null; el.onmouseleave=null; el.onclick=hideToast; }
}
function hideToast(){
  const el=$("toast"); if(el.hidden) return;
  el.classList.add("out"); clearTimeout(toast.h); toast.h=setTimeout(()=>{ el.hidden=true; el.classList.remove("out"); },200);
}
function toastErr(msg, code){
  const t = UI[S.lang] || {}, s = String(msg || "");
  const c = code || (/EPERM|EACCES|EROFS|không có quyền ghi/i.test(s) ? "perm" : /EBUSY|EAGAIN/i.test(s) ? "busy" : "");
  if(c && t.zipErr && t.zipErr[c]){
    const detail = (s && !/^không có quyền ghi/i.test(s)) ? s.replace(/^Lỗi:\s*/i, "") : "";
    toast({ title: t.zipErr[c], detail, hint: (t.zipFix && t.zipFix[c]) || "" }, false, "err");
    return;
  }
  toast(msg, false, "err");
}
function askConfirm(msg, okText, cancelText){
  return new Promise(res=>{
    const d=$("dlg"), b=$("dbody"), parts=String(msg).split("\n"), title=parts.shift(), rest=parts.join("\n");
    b.innerHTML=`<div class="dic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6M14 10v6"/></svg></div><h2>${esc(title)}</h2>${rest?`<p class="mute">${esc(rest)}</p>`:""}<div class="mact"><button class="btn" data-dno="1">${esc(cancelText)}</button><button class="btn danger" data-dyes="1">${esc(okText)}</button></div>`;
    ecOpen(d);
    const done=v=>{ window.removeEventListener("keydown",key,true); d.removeEventListener("click",clk); ecClose(d); res(v); };
    const clk=e=>{ if(e.target===d||e.target.closest("[data-dno]")){ e.stopPropagation(); done(false); } else if(e.target.closest("[data-dyes]")){ e.stopPropagation(); done(true); } };
    const key=e=>{ if(e.key==="Escape"){ e.stopImmediatePropagation(); e.preventDefault(); done(false); } else if(e.key==="Enter"){ e.stopImmediatePropagation(); e.preventDefault(); done(!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("[data-dyes]"))); } };
    d.addEventListener("click",clk); window.addEventListener("keydown",key,true);
    setTimeout(()=>{ const y=b.querySelector("[data-dno]"); if(y) y.focus(); },30);
  });
}
function autoLinkDir(tool){
  return API.uniDetect(tool).then(c=>{
    if(!c || !c.length){ openSetup(tool); return; }
    const pick = c.length===1 ? c[0] : (c.find(x=>x.hasTarget) || null);
    if(!pick){ openSetup(tool); return; }
    return API.uniSet(pick.dir, tool).then(r=>{
      if(r.error){ openSetup(tool); return; }
      DIRS[tool]=r; if(tool==="uni") UNI=r;
      toast(`${toolL()[TOOL_META[tool].noteKey]}\n→ ${r.dir}`, false, "info");
    });
  }).catch(()=>openSetup(tool));
}
const uniCustomKey = tool => `ecUniCustom_${tool==="waku"?"waku":(CHANNEL==="new"?"uni_new":"uni")}`;
const getUniCustom = tool => { const a = lsGet(uniCustomKey(tool), []); return Array.isArray(a) ? a.filter(x=>x&&typeof x.dir==="string") : []; };
const setUniCustom = (tool, list) => lsSet(uniCustomKey(tool), list);
const UNI_SEC_L = { vi:{man:"Tự thêm",rm:"Xóa khỏi danh sách"}, en:{man:"Added manually",rm:"Remove from list"}, ru:{man:"Добавлено вручную",rm:"Удалить из списка"}, pt:{man:"Adicionado manualmente",rm:"Remover da lista"}, zh:{man:"手动添加",rm:"从列表移除"}, ja:{man:"手動追加",rm:"リストから削除"} };
function openSetup(tool=dirTool()){
  const cur=DIRS[tool]||UNI;
  ecOpen($("modal")); SETUP.tool=tool; SETUP.chosen = cur.exists ? cur : null; SETUP.auto = false; SETUP.scanning = true; SETUP.cands = []; renderModal();
  API.uniDetect(tool).then(det=>{
    SETUP.scanning = false;
    const autoList = (det||[]).map(x=>({ ...x, _src:"auto" }));
    const autoSet = new Set(autoList.map(x=>x.dir.toLowerCase()));
    const custom = getUniCustom(tool).filter(x=>!autoSet.has(x.dir.toLowerCase())).map(x=>({ ...x, _src:"manual" }));
    if(cur.exists && !autoSet.has(cur.dir.toLowerCase()) && !custom.some(x=>x.dir.toLowerCase()===cur.dir.toLowerCase())){
      custom.unshift({ ...cur, _src:"manual" });
      setUniCustom(tool, custom.map(({_src,...rest})=>rest));
    }
    SETUP.cands = autoList.concat(custom);
    if(!SETUP.chosen && SETUP.cands.length===1) SETUP.chosen=SETUP.cands[0];
    SETUP.auto = !cur.exists && !!SETUP.chosen && SETUP.chosen._src==="auto";
    renderModal();
  }).catch(()=>{ SETUP.scanning = false; renderModal(); });
}
/* Màn nối thư mục uni: đường dẫn chỉ nói MỘT lần ngay trên thẻ (bỏ hộp "Đang chọn" lặp lại như trước),
   trạng thái đẩy thành pill cho dễ thấy, "Chọn thư mục khác" thành ô nét đứt để không nhầm với ứng viên.
   SETUP.auto chỉ bật khi app tự dò ra mà người dùng chưa từng bấm Lưu -> khỏi tưởng app vừa tự đổi thư mục. */
const UNI_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.25 12.75V12a2.25 2.25 0 0 1 2.25-2.25h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z"/></svg>';
const UNI_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 12.75 6 6 9-13.5"/></svg>';
const UNI_ADD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4.5v15m7.5-7.5h-15"/></svg>';
function renderModal(){
  const t=UI[S.lang], L=toolL(), wk=SETUP.tool==="waku", cur=DIRS[SETUP.tool||"uni"]||UNI;
  const c=SETUP.chosen, using=!!(cur&&cur.exists&&c&&c.dir===cur.dir);
  const UL = UNI_SEC_L[S.lang] || UNI_SEC_L.vi;
  const UNI_DEL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 10v6M14 10v6"/></svg>`;
  const row=x=>{ const sel=!!c&&c.dir===x.dir, nf=x.jsonFiles&&x.jsonFiles.length, isMan=x._src==="manual";
    const btn = `<button type="button" class="unirow${sel?" on":""}" data-pick="${esc(x.dir)}">`
      +`<i class="uniic">${UNI_IC}</i><span class="unip"><span class="unipath">${esc(x.dir)}</span>`
      +`<span class="unimeta"><span class="unipill ${x.hasTarget?"ok":"no"}">${esc(x.hasTarget?t.has:t.noHas)} ${esc(x.target||"waypoints.json")}</span>`
      +(nf?`<span class="unipill">${nf} .json</span>`:"")
      +(isMan?`<span class="unipill man">${esc(UL.man)}</span>`:"")+`</span>`
      +(sel&&nf?`<span class="unifiles">${esc(x.jsonFiles.join(" · "))}</span>`:"")+`</span>`
      +(sel?`<span class="unibadge${using?"":" ghost"}">${esc(using?t.uniOn:t.cur)}</span>`:"")+`</button>`;
    return isMan ? `<div class="unirow-wrap">${btn}<button type="button" class="unidel" data-unidel="${esc(x.dir)}" title="${esc(UL.rm)}" aria-label="${esc(UL.rm)}">${UNI_DEL}</button></div>` : btn;
  };
  const autoCands = SETUP.cands.filter(x=>x._src!=="manual"), manCands = SETUP.cands.filter(x=>x._src==="manual");
  const seg=String((wk?L.wakuAuto:t.uniAuto)||"").split("{d}");
  $("mbody").innerHTML = `<h2>${wk?L.wakuTitle:t.uniTitle}</h2><p class="mute">${wk?L.wakuDesc:t.uniDesc}</p>`
    +(SETUP.auto&&c?`<div class="uninote">${UNI_OK}<span>${esc(seg[0])}<b>${esc(c.dir)}</b>${esc(seg[1]||"")}</span></div>`:"")
    +`<h6>${t.found}</h6><div class="unilist">`
    +(autoCands.map(row).join("")||`<p class="uninone">${esc(wk?L.wakuNone:t.uniNone)}</p>`)+`</div>`
    +`<h6 class="unisec-hd">${esc(UL.man)}</h6><div class="unilist">`
    +manCands.map(row).join("")
    +`<button type="button" class="unibrowse${manCands.length?"":" only"}" data-browse="1">${UNI_ADD}<span>${t.browse}</span></button></div>`
    +`<div class="mact"><button class="btn" data-mclose="1">${t.later}</button><button class="btn pri" data-msave="1" ${c?"":"disabled"}>${t.save}</button></div>`;
}
function useBundle(){
  const list = CUR.filter(f => f.points != null || (TOOL === "anti" && isUnofficial(S.region) && /\.zip$/i.test(f.file))).map(f => ({ file: f.file, label: f.name || f.file }));
  if(!list.length) return;
  const q = Q.trim();
  const group = `${rname()} - ${kindText(S.region, S.kind)}${q ? ` (${q})` : ""}`;
  API.aaBundle(S.region, DKEY(), S.kind, list, group).then(r => {
    if(r.error){ toastErr(r.error); return; }
    const L = toolL();
    const skipTxt = r.skipped ? L.skipped.replace("{k}", r.skipped) : "";
    const msg = L.bundled.replace("{s}", r.sets).replace("{c}", r.count).replace("{p}", UI[S.lang].pts) + skipTxt;
    toast(`${msg} → Antiaddict\n${r.dir}`, false, "ok");
  });
}
function useFile(i){
  const f=CUR[i]; if(!f) return;
  if(TOOL==="anti"){
    API.aaUse(S.region,DKEY(),S.kind,f.file,f.name).then(r=>{
      if(r.error){ toastErr(r.error); return; }
      if(f.key){ USEDS.push(f.key); USEDS=USEDS.slice(-20); lsSet("ecUsed",USEDS); render(); }
      if(window.ecMotion && window.ecMotion.pulseRow){
        const L=$("list"), row=L && (L.querySelector(".row.inuse") || (!f.key && L.querySelector(`button[data-use="${i}"]`)?.closest(".row")));
        if(row) window.ecMotion.pulseRow(row);
      }
      toast(`${f.name} (${r.count} ${UI[S.lang].pts}) → Antiaddict\n${r.dir}`, false, "ok");
    });
    return;
  }
  const dt=dirTool(), cur=DIRS[dt];
  if(!cur.exists){ openSetup(dt); return; }
  API.uniUse(S.region,DKEY(),S.kind,f.file,dt).then(r=>{
    if(r.error){ toastErr(r.error); return; }
    if(f.key){ USEDS.push(f.key); USEDS=USEDS.slice(-20); lsSet("ecUsed",USEDS); render(); }
    if(window.ecMotion && window.ecMotion.pulseRow){
      const L=$("list"), row=L && (L.querySelector(".row.inuse") || (!f.key && L.querySelector(`button[data-use="${i}"]`)?.closest(".row")));
      if(row) window.ecMotion.pulseRow(row);
    }
    toast(`${UI[S.lang].used}: ${f.name}${f.points==null?"":` (${f.points} ${UI[S.lang].pts})`} → ${cur.dir}`, true);
  });
}
function doDelete(kind, files, msg){
  const t=UI[S.lang];
  if(!files.length) return;
  askConfirm(msg, files.length>1?t.delAll:t.del, t.cancel||"Cancel").then(ok=>{ if(!ok) return; return API.remove(S.region,DKEY(),kind,files).then(r=>{
    if(r.error){ toastErr(r.error); return; }
    r.deleted=r.deleted||[]; r.failed=r.failed||[];
    if(r.deleted.length) toast({title:`${t.deleted} ${r.deleted.length} ${t.files}`, items:r.deleted, detail:r.failed.length?`⚠ ${t.delFail}: ${r.failed.join(", ")}`:""},false,"ok");
    else toast({title:`⚠ ${t.delFail}`, detail:r.failed.join(", ")},false,"err"); reload(); API.namesGet().then(n=>{NAMES=n||{}; render();});
  }); });
}
const TICK = '<span class="tickc"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
const CHECK = '<svg class="bk" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z"/></svg>';
const CARET = '<svg class="car" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
const COMPASS = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';
const FOLDERPLUS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 11v4M10 13h4"/></svg>';
/* ---- Thanh phân loại của mục không chính thức ---- */
const CHEV = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
function unoffBar(t,items){
  const kinds = kindsOf(S.region);
  S.lastKind = S.kind;
  const cur = kinds.includes(S.lastKind) ? S.lastKind : defaultKind(S.region);
  const cnt = k => get(S.region,S.lang,k).length;
  const tiles = kinds.filter(k=>!S.pickOnly || cnt(k)>0 || k===cur).map(k=>
    `<button class="utile${k===cur?" sel":""}${cnt(k)?"":" zero"}" data-k="${esc(k)}"><span>${esc(kindText(S.region,k))}</span><em>${cnt(k)}</em></button>`).join("");
  const pop = S.pickOpen ? `<div class="ppop"><div class="phead"><span>${t.unoffCat}</span><button class="ptoggle${S.pickOnly?" on":""}" data-pf="1">${t.onlyFiles}</button></div><div class="pgrid">${tiles}</div></div>` : "";
  const showDel = API && items.length;
  return `<div class="picker"><button class="ptrig" data-pk="1" aria-expanded="${!!S.pickOpen}"><span class="plabel">${t.unoffCat}</span><span>${esc(kindText(S.region,cur))}</span><em>${cnt(cur)}</em>${CHEV}</button>${pop}</div>`
    + (showDel ? `<button class="delall" data-delall="1"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/></svg>${t.delAll}</button>` : "");
}
/* ---- Đọc README / file văn bản ngay trong app ---- */
function openReader(fileName, text, ctx){
  const t=UI[S.lang];
  $("mbody").innerHTML = `<div class="rd"><h2>${esc(fileName)}</h2><p class="mute">${esc(ctx)}</p><pre class="rdr">${esc(text)}</pre><div class="mact"><button class="btn pri" data-mclose="1">${t.close}</button></div></div>`;
  ecOpen($("modal"));
  /* README thường canh sẵn theo ~70 cột: phóng chữ vừa chiều rộng khung + canh giữa khối chữ (dòng quá dài thì giữ cỡ nhỏ nhất và tự xuống dòng) */
  try{ const pre=$("mbody").querySelector(".rdr"); if(pre){
    const wOf=l=>[...l.replace(/\t/g,"    ")].reduce((a,c)=>a+(/[\u2e80-\u9fff\uf900-\ufaff\uff01-\uff60\uffe0-\uffe6]/.test(c)?2:1),0);
    const cols=Math.min(120,Math.max(20,...String(text).split(/\r?\n/).map(wOf)));
    const fit=()=>{ const avail=pre.clientWidth-48-18; const fs=Math.max(12,Math.min(17,avail/(cols*0.64))); pre.style.fontSize=fs.toFixed(1)+"px"; pre.style.setProperty("--cols",cols); };
    fit(); if(window.ResizeObserver) new ResizeObserver(fit).observe(pre); } }catch{}
}
/* ---- Di chuyển file giữa các tab (mục không chính thức) ---- */
const MV = {files:[], name:""};
function openMove(f){
  MV.files=[f.file]; MV.name=f.name; const t=UI[S.lang];
  const opts = UNOFF_KINDS.filter(k=>k!==S.kind).map(k=>`<button class="cand" data-mvto="${esc(k)}"><b>${esc(kindText(S.region,k))}</b></button>`).join("");
  $("mbody").innerHTML = `<h2>${t.moveTitle}</h2><p class="mute">${esc(t.moveHint.replace("{n}",f.name))}</p><div class="cands">${opts}</div>
    <div class="mact"><button class="btn" data-mclose="1">${t.cancel}</button></div>`;
  ecOpen($("modal"));
}
function doMove(to){
  const t=UI[S.lang];
  API.move(S.kind,to,MV.files,S.region).then(r=>{
    ecClose($("modal"));
    if(r.error){ toastErr(r.error); return; }
    const m=[], dest=kindText(S.region,to);
    if(r.moved.length) m.push(`${t.moved} → ${dest}: ${r.moved.join(", ")}`);
    if(r.exists.length) m.push(`${t.moveExists}: ${r.exists.join(", ")}`);
    if(r.failed.length) m.push(`${t.moveFail}: ${r.failed.join(", ")}`);
    toast(m.join("\n")); reload(); API.namesGet().then(n=>{NAMES=n||{}; render();});
  });
}
/* ---- Đổi tên hiển thị (chỉ trong app) ---- */
const RN = {key:"", orig:""};
function openRename(key, orig){
  RN.key=key; RN.orig=orig; ecOpen($("modal")); renderRename();
  setTimeout(()=>{ const i=$("renameInput"); if(i){ i.focus(); i.select(); } },0);
}
function renderRename(){
  const t=UI[S.lang], cur=NAMES[RN.key]||"";
  $("mbody").innerHTML = `<h2>${t.renameTitle}</h2><p class="mute">${t.renameHint}</p>
    <h6>${t.renameOrig}</h6><div class="orig">${esc(RN.orig)}</div>
    <h6>${t.renameNew}</h6><input id="renameInput" class="rin" maxlength="120" value="${esc(cur||RN.orig)}">
    <div class="mact">${cur?`<button class="btn" data-rnreset="1">${t.renameReset}</button>`:""}<button class="btn" data-mclose="1">${t.cancel}</button><button class="btn pri" data-rnsave="1">${t.rnSave}</button></div>`;
}
function saveRename(name){
  API.namesSet(RN.key,name).then(r=>{
    if(r.error){ toastErr(r.error); return; }
    NAMES=r.names||{}; ecClose($("modal")); render(); toast(UI[S.lang].renamed);
  });
}
/* ============ Tải / cập nhật dữ liệu từ GitHub (manifest) ============
   Hai luồng chạy song song trong cùng một màn hình: kho Electro Cat (data/) và kho collab
   GachaTool (Data-Collab/). Đang ở nguồn nào thì mở đúng luồng ấy - SYNC.collab quyết định
   manifest hỏi, nhãn hàng và chỗ ghi, nên không thể tải nhầm pack vùng vào data/. */
/* Bộ lọc ngôn ngữ mặc định của màn tải file = đúng cái tiếng người dùng đã chọn (màn chào mừng lần đầu
   hay nút VI/EN/RU/PT đều ghi vào ecLang). Chưa từng chọn gì mới để "all". ecSyncLang chỉ xuất hiện khi
   người dùng tự bấm lọc trong màn tải -> lựa chọn tay của họ không bao giờ bị ghi đè. */
const dfltSyncLang = () => { const l = lsGet("ecLang", null); return l && LANGS[l] ? l : (LANGS[S.lang] ? S.lang : "en"); };
const initSyncLang = () => { const l = lsGet("ecSyncLang", null); return l && LANGS[l] ? l : dfltSyncLang(); };
const SYNC = {files:[], sel:new Set(), busy:false, prog:null, err:null, loading:false, lang:initSyncLang(), collab:false, focus:null, reg:null, autoMissing:true};
let _autoSyncRan = false;
// Nhận ngôn ngữ của file theo dữ liệu từ updater (fallback theo tên; null = file chung, luôn hiện)
function syncLangOf(f){
  if(f && "lang" in f) return f.lang || null;
  const l=(" "+String(f.path||"")+" "+String(f.name||"")+" ").toLowerCase();
  if(/vietnam|tiếng việt|tieng viet|[^a-z]vi[^a-z]|[^a-z]vn[^a-z]/.test(l)) return "vi";
  if(/english|[^a-z]en[^a-z]|[^a-z]eng[^a-z]/.test(l)) return "en";
  if(/russian|русск|[^a-z]ru[^a-z]|[^a-z]rus[^a-z]/.test(l)) return "ru";
  if(/portugu|[^a-z]pt[^a-z]|[^a-z]br[^a-z]/.test(l)) return "pt";
  return null;
}
const syncVisible = f => !syncLangOf(f) || syncLangOf(f)===SYNC.lang;
const mbSize = n => !n ? "" : n < 1048576 ? Math.max(1, Math.round(n/1024))+" KB" : (n/1048576).toFixed(n>=10485760?0:1)+" MB";
/* Pack collab mang tên vùng (Snezhnaya.zip) -> hiện nhãn vùng đất y như sidebar, đừng bắt người đọc đoán */
const syncLabel = f => SYNC.collab ? (regionName(String(f.name||"").replace(/\.zip$/i,"")) || f.name) : f.name;
const regRank = id => { const i = REGIONS.findIndex(x=>x.id===id); return i<0 ? 99 : i; };
/* ===== MÀN TẢI FILE TOÀN CỬA SỔ =====
   Bản cũ nhét 693 gói vào #modal rộng 560px, danh sách cuộn trong 40vh nên không đọc nổi.
   Bản mới là #syncView phủ kín app, bố cục lấy theo trang web: eyebrow + tít gradient, dải số
   liệu, pill lọc ngôn ngữ, ô tìm, khối theo từng vùng đất (mỗi khối có "Chọn tất cả") và dock
   dưới đáy đếm gói + dung lượng. Vì không còn nằm trong .modal, Escape / tour / hộp "Có gì mới"
   phải nhận thêm id syncView. */
const SY = { q:"" };
const syncOpen = () => { const v=$("syncView"); return !!v && !v.hidden && !v.classList.contains("closing"); };
const syFmt = (s,n,z) => String(s||"").replace("{n}",n).replace("{z}",z);
// ngày cập nhật trong manifest (trường "updated") -> pill nhỏ cuối dòng, định dạng ngắn theo ngôn ngữ
const syDate = s => { try{ const d=new Date(s); return isNaN(d)?"":d.toLocaleDateString({vi:"vi-VN",en:"en-US",ru:"ru-RU",pt:"pt-BR",zh:"zh-CN",ja:"ja-JP"}[S.lang]||"en-US",{day:"2-digit",month:"2-digit",year:"2-digit"}); }catch{ return ""; } };
const syRegName = id => id===SPECIAL.id ? (SPECIAL.n[S.lang]||SPECIAL.id) : id===OTHER.id ? (OTHER.n[S.lang]||OTHER.id) : id==="_" ? (UI[S.lang].syOther) : regionName(id);
// vùng đất thật xếp trước theo đúng thứ tự sidebar; Điểm Tele / Mục Khác / chưa xếp loại dồn xuống cuối
const syRank = id => id===SPECIAL.id ? 1 : id===OTHER.id ? 2 : id==="_" ? 3 : 0;
const syMatch = f => { const q=normQ(SY.q.trim()); return syncVisible(f) && (!q || normQ(String(f.name||"")).includes(q)); };
function openSync(focus){
  if(!(API && API.syncList)) return;
  if(!LANGS[SYNC.lang] || !LANGS[lsGet("ecSyncLang", null)]) SYNC.lang = dfltSyncLang();   // đổi tiếng ở nơi khác (hoặc trước đây lưu "all") thì đi theo ngôn ngữ hiện tại
  SYNC.collab = ISG();   // mở màn tải ở nguồn nào thì hỏi kho của nguồn ấy
  SYNC.focus = focus || null;   // mở từ 1 mục trống trên trang vùng -> chỉ hiện gói của đúng mục đó
  SYNC.reg = null;
  ecOpen($("syncView")); SYNC.loading=true; SYNC.err=null; renderSync();
  syncRefresh(true);
}
function closeSync(){ if(SY._off){ SY._off(); SY._off=null; } const v=$("syncView"); if(v){ v.style.removeProperty("--syrc"); delete v.dataset.collab; ecClose(v, ()=>{ if(v.hidden) v.innerHTML=""; }); } SY.q=""; SYNC.focus=null; SYNC.reg=null; }
function syncRefresh(selectPending){
  return API.syncList(SYNC.collab).then(r=>{
    SYNC.loading=false;
    if(r.error){ SYNC.err=r.error; SYNC.files=[]; SYNC.sel=new Set(); }
    else {
      SYNC.err=null; SYNC.files=r.files||[];
      // 17 vùng xếp theo đúng thứ tự vùng đất của app (Mondstadt trước, Nod-Krai giữa...), không theo chữ cái
      if(SYNC.collab) SYNC.files.sort((a,b)=>regRank(String(a.name).replace(/\.zip$/i,""))-regRank(String(b.name).replace(/\.zip$/i,""))||String(a.name).localeCompare(String(b.name)));
      SYNC.sel = selectPending
        ? new Set(SYNC.files.filter(f=>!f.upToDate && syncVisible(f)).map(f=>f.path))
        : new Set([...SYNC.sel].filter(p=>SYNC.files.some(f=>f.path===p && !f.upToDate)));
    }
    if(syncOpen()) renderSync();
  });
}
function updProg(){
  const el=$("syncProg"), hero=$("syncView")&&$("syncView").querySelector(".syhero");
  const p=SYNC.prog, t=UI[S.lang];
  if(!p){
    if(el) el.innerHTML="";
    if(hero){ hero.classList.remove("busy"); const hb=hero.querySelector(".syhero-bar i"); if(hb && hb.dataset.ok) hb.style.setProperty("--p", hb.dataset.ok); }
    SYNC.maxPct=0; return;
  }
  if(p.phase==="checking"){
    if(el) el.textContent=t.syncChecking;
    if(hero) hero.classList.add("busy");
    SYNC.maxPct=0; return;
  }
  // % tổng cho cả loạt: (số file đã xong + phần của file đang tải) / tổng số file; không bao giờ giảm
  const tot=Math.max(1,+p.total||1), idx=Math.min(tot,Math.max(1,+p.index||1)), cur=Math.min(100,Math.max(0,+p.percent||0))/100;
  let pct=Math.round(((idx-1)+cur)/tot*100); pct=Math.min(100,Math.max(SYNC.maxPct||0,pct)); SYNC.maxPct=pct;
  let nm=String(p.name==null?"":p.name);
  const parts=nm.split(/,\s+(?=\S)/); if(parts.length>1) nm=parts[0]+" +"+(parts.length-1);   // host gửi cả loạt tên file → chỉ hiện file đầu + số còn lại
  if(nm.length>70) nm=nm.slice(0,67)+"…";
  const pval=(pct/100).toFixed(4);
  if(hero){
    hero.classList.add("busy");
    const hb=hero.querySelector(".syhero-bar i"); if(hb) hb.style.setProperty("--p", pval);
  }
  if(!el) return;
  const bar=el.querySelector(".sbar i");
  if(bar){
    const pn=el.querySelector(".pname"), pp=el.querySelector(".ppct");
    if(pn){ pn.title=String(p.name==null?"":p.name); pn.textContent=`${nm} (${idx}/${tot})`; }
    if(pp) pp.textContent=pct+"%";
    bar.style.setProperty("--p", pval);
  } else {
    el.innerHTML = `<div class="prow"><span class="pname" title="${esc(String(p.name==null?"":p.name))}">${esc(nm)} (${idx}/${tot})</span><span class="ppct">${pct}%</span></div><div class="sbar"><i style="--p:${pval}"></i></div>`;
  }
}
const SY_IC = {
  cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16.5V9.75m0 0-3 3m3-3 3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"/></svg>',
  dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9.75v6.75m0 0-3-3m3 3 3-3m-8.25 6a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"/></svg>',
  mag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"/></svg>',
  grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  arr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  auto:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"/></svg>',
};
const syIcon = id => id===SPECIAL.id ? COMPASS : (id===OTHER.id || id==="_") ? PACKAGE_ICON : `<i class="rico" data-r="${esc(ricoOf(id))}"></i>`;
const syNum = n => String(n).padStart(2, "0");
const syTitleHtml = s => esc(s).split(/(\s+[/·]\s+)/).map(p => /^\s+[/·]\s+$/.test(p) ? `<span class="syslp">${p}</span>` : `<span class="syw">${p}</span>`).join("");
const syNoMotion = () => { const R=document.documentElement; return R.dataset.motion==="off" || R.dataset.xo==="on" || matchMedia("(prefers-reduced-motion: reduce)").matches; };
/* Màu nhận diện riêng cho từng vùng đất (theo nguyên tố / đặc trưng Genshin) -> tô tên vùng trong màn tải.
   Vùng không có trong bảng (Điểm Tele, Mục Khác, chưa xếp loại...) rơi về gradient hồng mặc định. */
const SY_RC = { Mondstadt:"#7ec7b8", Liyue:"#f0c060", Inazuma:"#b48ce0", Sumeru:"#86c96a", Fontaine:"#5aa9e6", Natlan:"#f07a4a",
  Snezhnaya:"#9adfe8", Dragonspine:"#a6d9e8", NodKrai:"#8fb6dd", Chasm:"#d99a4e", Enkanomiya:"#5fb0c0", ChenyuVale:"#7fc98f",
  SeaOfBygoneEras:"#7f9be0", AncientSacredMountain:"#c9a86a", TempleOfSpace:"#a88fe0", FrostMoon:"#9fc7e8", WindrestPeak:"#7ec7b8" };
/* Một dòng = một gói. Bấm nguyên dòng để tick (không có nút tải riêng). Mục (oculi/tele/mora…)
   đã lên tiêu đề nhóm con nên dòng chỉ còn: tên gói, rồi trạng thái / dung lượng / ngày. */
function syRow(f,i,t,collabCard){
  const st=f.upToDate?"ok":f.installed?"upd":"new";
  const stTxt=f.upToDate?t.syncOk:f.installed?t.syncUpd:t.syncNew;
  const on=SYNC.sel.has(f.path), pills=[];
  if(f.size) pills.push(`<i>${mbSize(f.size)}</i>`);
  const d=syDate(f.updated); if(d) pills.push(`<i class="dt">${esc(d)}</i>`);
  const stPill = st==="ok" ? `<i class="st ok" title="${esc(stTxt)}" aria-label="${esc(stTxt)}">${SY_IC.check}</i>` : `<i class="st ${st}">${esc(stTxt)}</i>`;
  if(collabCard){
    const rid=String(f.name||"").replace(/\.zip$/i,"");
    return `<button type="button" class="syrow sycrow${on?" on":""}${f.upToDate?" fin":""}" data-synctog="${i}"${f.upToDate?" disabled":""}${SY_RC[rid]?` style="--rc:${SY_RC[rid]}"`:""} role="checkbox" aria-checked="${on?"true":"false"}">`
      +`<span class="sybx" aria-hidden="true"></span><span class="syric">${syIcon(rid)}</span><span class="sycol"><b>${esc(syncLabel(f))}</b>`
      +`<span class="symeta">${stPill}${pills.join("")}</span></span></button>`;
  }
  return `<button type="button" class="syrow${on?" on":""}${f.upToDate?" fin":""}" data-synctog="${i}"${f.upToDate?" disabled":""} role="checkbox" aria-checked="${on?"true":"false"}">`
    +`<span class="sybx" aria-hidden="true"></span><span class="sycol"><b>${esc(syncLabel(f))}</b>`
    +`<span class="symeta">${stPill}${pills.join("")}</span></span></button>`;
}
const syCnt = (n, t) => n + " " + (n === 1 ? (t.syFile1 || t.syFiles) : t.syFiles);
const syInst = (t, ok, tot) => String(t.syInstalled || "{ok}/{tot}").replace("{ok}", ok).replace("{tot}", tot);
const syIsCatalog = () => !SYNC.loading && !SYNC.err && !!SYNC.files.length && !SYNC.collab && !SYNC.focus && !SY.q.trim() && !SYNC.reg;
/* Thẻ tổng quan trọn bộ ngôn ngữ trên đầu màn danh mục vùng: thấy ngay đã cài bao nhiêu / tổng dung lượng + 1 nút tải toàn bộ */
function syHero(t, vis){
  const tot=vis.length, okN=vis.filter(x=>x.f.upToDate).length;
  const pend=vis.filter(x=>!x.f.upToDate), pendN=pend.length;
  const updN=pend.filter(x=>x.f.installed).length;
  const pendB=pend.reduce((a,x)=>a+(x.f.size||0),0);
  const selN=pend.filter(x=>SYNC.sel.has(x.f.path)).length;
  const okP=(tot ? okN/tot : 1).toFixed(4);
  const selP=(tot ? Math.min(1,(okN+selN)/tot) : 1).toFixed(4);
  const langNm = SYNC.collab ? "GachaTool" : (LANGS[SYNC.lang] || String(SYNC.lang||"").toUpperCase());
  const title=String(t.syPackFull||"{lang}").replace("{lang}", langNm);
  let sub;
  if(!pendN){
    sub = esc(syFmt(t.syAllDone, tot));
  } else {
    const bits=[];
    if(okN>0) bits.push(esc(syInst(t, okN, tot)));
    bits.push(esc(syFmt(t.syStatPend, pendN)));
    if(pendB) bits.push(`<span class="syh-sz">${mbSize(pendB)}</span>`);
    if(updN>0) bits.push(`<span class="syh-upd">↑ ${updN} ${esc(t.syncUpd)}</span>`);
    sub = bits.join(" · ");
  }
  const act = !pendN
    ? `<span class="syh-ok">${SY_IC.check}<span>${esc(t.syncOk)}</span></span>`
    : `<div class="syh-act"><button type="button" class="sycp" ${selN>=pendN?'data-syncnone="1"':'data-syncselall="1"'} ${SYNC.busy?"disabled":""}>${esc(selN>=pendN?t.syncNone:t.syPickAll)}</button>`
      +`<button type="button" class="btn pri sydl" data-syncall="1" ${SYNC.busy?"disabled":""}>${esc(t.syncAll)} (${pendN})</button></div>`;
  const heroIc = !pendN ? SY_IC.check : (SYNC.collab ? `<img class="syh-ava" src="img/ava-gt.jpg" alt="" draggable="false">` : SY_IC.dl);
  const autoLangNm = LANGS[S.lang] || String(S.lang||"").toUpperCase();
  const autoStrip = SYNC.collab ? "" : `<div class="syh-auto"><div class="syh-auto-l"><span class="syh-auto-ic" aria-hidden="true">${SY_IC.auto}</span><div class="syh-auto-tx"><div class="syh-auto-top"><b>${esc(t.syAutoMiss)}</b><span class="syh-auto-lg">${esc(autoLangNm)}</span></div><small>${esc(t.syAutoMissD)}</small></div></div><button type="button" class="sysw${SYNC.autoMissing?" on":""}" data-syncauto="1" role="switch" aria-checked="${SYNC.autoMissing?"true":"false"}" aria-label="${esc(t.syAutoMiss)}" ${SYNC.busy?"disabled":""}><i></i></button></div>`;
  return `<div class="syhero${!pendN?" done":""}${SYNC.busy?" busy":""}"><div class="syh-main"><div class="syh-l"><span class="syh-ic${SYNC.collab&&pendN?" ava":""}" aria-hidden="true">${heroIc}</span><div class="syh-tx"><b>${esc(title)}</b><small>${sub}</small></div></div>${act}</div>${autoStrip}<div class="syhero-bar" aria-hidden="true"><b style="--p:${selP}"></b><i data-ok="${okP}" style="--p:${okP}"></i></div></div>`;
}
/* Thẻ vùng đất ở màn danh mục: ô tick chọn/bỏ trọn vùng ở bên trái, bấm thân thẻ để mở xem từng gói */
function syRegCard(id, arr, t){
  const tot=arr.length, okC=arr.filter(x=>x.f.upToDate).length;
  const pend=arr.filter(x=>!x.f.upToDate), pn=pend.length;
  const updC=pend.filter(x=>x.f.installed).length;
  const pendB=pend.reduce((a,x)=>a+(x.f.size||0),0);
  const selC=pend.filter(x=>SYNC.sel.has(x.f.path)).length;
  const allOn=pn>0 && selC===pn, partial=pn>0 && selC>0 && selC<pn;
  const cls=!pn ? "done" : allOn ? "on" : partial ? "mixed" : "off";
  const sub=!pn
    ? `${esc(syCnt(tot,t))} · ${esc(t.syncOk)}`
    : okC>0
      ? `${esc(syInst(t,okC,tot))} · ${esc(syFmt(t.syStatPend,pn))}${pendB?" · "+mbSize(pendB):""}`
      : `${esc(syCnt(tot,t))}${pendB?" · "+mbSize(pendB):""}`;
  const badge=updC>0 ? `<span class="sycpill upd">↑ ${updC}</span>` : partial ? `<span class="sycpill">${selC}/${pn}</span>` : "";
  const left=pn
    ? `<button type="button" class="syrc-chk" data-sypickall="${esc(id)}" role="checkbox" aria-checked="${allOn?"true":partial?"mixed":"false"}" aria-label="${esc(syRegName(id))}" ${SYNC.busy?"disabled":""}><span class="sybx" aria-hidden="true"></span></button>`
    : `<span class="syrc-done" title="${esc(t.syncOk)}" aria-label="${esc(t.syncOk)}">${SY_IC.check}</span>`;
  return `<div class="syrcard ${cls}" data-reg="${esc(id)}"${SY_RC[id]?` style="--rc:${SY_RC[id]}"`:""}>${left}`
    +`<button type="button" class="syrc-main" data-syopen="${esc(id)}"><span class="syric">${syIcon(id)}</span>`
    +`<span class="syct"><span class="sycnm">${esc(syRegName(id))}</span><span class="sycsub">${sub}</span></span>`
    +`${badge}<span class="sycgo" aria-hidden="true">${SY_IC.arr}</span></button></div>`;
}
/* Dock dưới đáy: tinh gọn còn 2 nút (chọn/bỏ chọn + nút tải chính), tự ẩn khi tất cả đã mới nhất */
function syDock(t){
  const selN=SYNC.sel.size;
  const selB=[...SYNC.sel].reduce((a,p)=>{ const f=SYNC.files.find(x=>x.path===p); return a+((f&&f.size)||0); },0);
  const pend=SYNC.files.filter(f=>!f.upToDate && syncVisible(f)).length;
  if(!SYNC.busy && !SYNC.prog && !pend && !selN) return "";
  const hint = syIsCatalog() ? (t.syCatHint || t.syDockHint) : t.syDockHint;
  const togBtn = selN
    ? `<button type="button" class="sycp" data-syncnone="1" ${SYNC.busy?"disabled":""}>${esc(t.syncNone)}</button>`
    : `<button type="button" class="sycp" data-syncselall="1" ${SYNC.busy||!pend?"disabled":""}>${esc(t.syPickAll)}</button>`;
  const priAttr = selN ? 'data-syncsel="1"' : 'data-syncall="1"';
  const priDis = SYNC.busy || (!selN && !pend) ? "disabled" : "";
  const priTxt = selN
    ? ((pend>0 && selN>=pend) ? `${t.syncAll} (${selN})` : `${t.syncSel} (${selN})`)
    : `${t.syncAll}${pend?` (${pend})`:""}`;
  return `<div class="sydock"><div id="syncProg" class="syprog"></div><div class="sydock-in">`
    +`<div class="sydock-l"><b>${esc(syFmt(t.sySelN,selN))}</b>${selB?`<span>${mbSize(selB)}</span>`:""}<small>${esc(hint)}</small></div>`
    +`<div class="sybtns">${togBtn}<button type="button" class="btn pri sydl" ${priAttr} ${priDis}>${esc(priTxt)}</button>`
    +`</div></div></div>`;
}
function renderSync(){
  const t=UI[S.lang], v=$("syncView"); if(!v) return;
  const _in=v.querySelector(".syin"), _keep=_in?_in.scrollTop:0;
  const _fq=document.activeElement&&document.activeElement.id==="syq"?document.activeElement.selectionStart:-1;
  /* Mở từ một mục trống: chỉ hiện các gói rơi đúng vào vùng+mục đó; focFiles = kho thật sự có gì cho mục này (bỏ qua lọc ngôn ngữ/tìm) */
  const inFoc = f => !SYNC.focus || ((f.region||"_")===SYNC.focus.r && (f.kind||"_")===SYNC.focus.k);
  const focFiles = SYNC.focus ? SYNC.files.filter(inFoc) : null;
  const vis=SYNC.files.map((f,i)=>({f,i})).filter(x=>syMatch(x.f) && inFoc(x.f));
  /* Kho collab chỉ có một thứ tiếng (Việt) và mỗi gói một vùng -> không có gì để lọc theo ngôn ngữ */
  const lgDone = k => { const a=SYNC.files.filter(f=>!syncLangOf(f)||syncLangOf(f)===k); return a.length>0 && a.every(f=>f.upToDate); };
  const lg = SYNC.collab ? "" : `<div class="sylg"><em>${esc(t.syncLang)}</em>${Object.keys(LANGS).map(k=>{ const dn=lgDone(k); return `<button type="button" class="syseg${SYNC.lang===k?" on":""}${dn?" done":""}" data-synclang="${k}" aria-pressed="${SYNC.lang===k}"${dn?` title="${esc(LANGS[k])} · ${esc(t.syncOk)}"`:""}>${k.toUpperCase()}</button>`; }).join("")}</div>`;
  const box = SYNC.collab ? "" : `<div class="sysbox">${SY_IC.mag}<input id="syq" type="search" placeholder="${esc(t.sySearch)}" value="${esc(SY.q)}" autocomplete="off" spellcheck="false"><button type="button" class="syqx" data-syqclr="1"${SY.q?"":" hidden"}>✕</button></div>`;
  // thanh đang xem mục: hiện khi mở từ 1 mục trống, kèm lối về trang tải tổng
  const focusBar = SYNC.focus ? `<div class="syfoc"><span class="syfoc-t">${esc(t.syDlThis)}: <b>${esc(syRegName(SYNC.focus.r))} · ${esc(kindText(SYNC.focus.r,SYNC.focus.k))}</b></span><button type="button" class="sycp" data-synback="1">${esc(t.syBack)}</button></div>` : "";
  const byReg=new Map();
  vis.forEach(x=>{ const id=x.f.region||"_"; if(!byReg.has(id)) byReg.set(id,[]); byReg.get(id).push(x); });
  const gs=[...byReg.entries()].sort((a,b)=>(syRank(a[0])-syRank(b[0]))||(regRank(a[0])-regRank(b[0]))||String(a[0]).localeCompare(String(b[0])));
  const inSearch = !!SY.q.trim();
  const ready = !SYNC.loading && !SYNC.err && !!SYNC.files.length;
  const inReg = ready && !SYNC.collab && !SYNC.focus && !inSearch && !!SYNC.reg;
  const inCatalog = ready && !SYNC.collab && !SYNC.focus && !inSearch && !SYNC.reg;
  if(SYNC.collab) v.dataset.collab = "1"; else delete v.dataset.collab;
  if(inReg && SY_RC[SYNC.reg]) v.style.setProperty("--syrc", SY_RC[SYNC.reg]); else v.style.removeProperty("--syrc");

  // rail "chọn vùng nhanh" kiểu web (.rp): hiện biểu tượng vùng thật (.rico) + nút về "Tất cả vùng"
  const rail = (!SYNC.collab && !SYNC.focus && gs.length>1 && (inReg || inSearch))
    ? `<div class="syrp" role="navigation" aria-label="${esc(t.syJump)}"${inReg && SY_RC[SYNC.reg]?` style="--rc:${SY_RC[SYNC.reg]}"`:""}><div class="syrpin">`
      +`<button type="button" class="syrph" aria-expanded="false" aria-label="${esc(t.syJump)}"><span class="syrpt" aria-hidden="true">${inReg?syIcon(SYNC.reg):SY_IC.grid}</span><span class="syrpx"><b>${esc(t.syJump)}</b><small class="syrp-cur">${esc(inReg?syRegName(SYNC.reg):syRegName(gs[0][0]))}</small></span></button>`
      +`<div class="syrpl">`
      +(inReg ? `<button type="button" class="syrpi all" data-syregback="1">${SY_IC.grid}<span>${esc(t.syRegAll)}</span><em>${gs.length}</em></button>` : "")
      +gs.map(([id,arr])=>{ const nm=syRegName(id), act=inReg && id===SYNC.reg; return `<button type="button" class="syrpi${act?" on":""}" data-syjump="${esc(id)}" title="${esc(nm)}"${SY_RC[id]?` style="--rc:${SY_RC[id]}"`:""}>${syIcon(id)}<span>${esc(nm)}</span><em>${arr.length}</em></button>`; }).join("")
      +`</div></div></div>`
    : "";

  const SYKG=["oculi","tele","mora","wingdrop","plume","local","tong","le"];
  const kgRank=k=>{ const i=SYKG.indexOf(k); return i<0?99:i; };
  const renderKinds = (id, arr) => {
    const byK=new Map();
    arr.forEach(x=>{ const k=x.f.kind||"_"; if(!byK.has(k)) byK.set(k,[]); byK.get(k).push(x); });
    const ks=[...byK.entries()].sort((a,b)=>kgRank(a[0])-kgRank(b[0])||String(a[0]).localeCompare(String(b[0])));
    return ks.map(([k,list], ki)=>{
      const kp=list.filter(x=>!x.f.upToDate), kAll=kp.length && kp.every(x=>SYNC.sel.has(x.f.path));
      return `<div class="sykg"><div class="sykh-row"><div class="sykh"><span class="sybnum">${syNum(ki+1)}</span><b>${k==="_"?esc(t.syOther):esc(kindText(id,k))}</b><em>${list.length}</em></div>${kp.length?`<button type="button" class="sysa" data-sypickcat="${esc(id)}|${esc(k)}">${esc(kAll?t.syncNone:t.syPickAll)}</button>`:""}</div><div class="syrows">${list.map(x=>syRow(x.f,x.i,t)).join("")}</div></div>`;
    }).join("");
  };

  let body;
  if(SYNC.loading){
    body = SYNC.collab
      ? `<div class="synote syload-col"><div class="syc-em" aria-hidden="true"><i class="syc-br"></i><span class="syc-av ec"><img src="img/ava-ec.jpg" alt=""></span><span class="syc-x"><svg viewBox="0 0 24 24"><path d="M17 7 7 17"/><path d="m7 7 10 10"/></svg></span><span class="syc-av gt"><img src="img/ava-gt.jpg" alt=""></span></div><span class="syc-kicker">Collab Edition</span><b>Gachatool.com</b><span class="syc-sub">${esc(t.syncChecking)}</span><i class="syc-bar syld" aria-hidden="true"></i></div>`
      : `<div class="synote"><i class="syld"></i>${esc(t.syncChecking)}</div>`;
  }
  else if(SYNC.err) body = `<div class="synote err">⚠ ${esc(t.syncNoNet)}<small>${esc(SYNC.err)}</small></div>`;
  else if(!SYNC.files.length) body = `<div class="synote">${esc(t.syncEmpty)}</div>`;
  else if(SYNC.focus && !focFiles.length) body = `<div class="synote notready"><span class="nr-ic">${SY_IC.cloud}</span><b>${esc(t.syNotReady)}</b><button type="button" class="btn pri" data-synback="1">${esc(t.syBack)}</button></div>`;
  else if(!vis.length) body = `<div class="synote">${esc(t.syNoMatch)}</div>`;
  else if(SYNC.collab){
    body = syHero(t, vis) + `<div class="sygrid sycolgrid">${vis.map(x=>syRow(x.f,x.i,t,true)).join("")}</div>`;
  } else if(inCatalog){
    body = syHero(t, vis) + `<div class="sygrid">` + gs.map(([id,arr])=>syRegCard(id, arr, t)).join("") + `</div>`;
  } else if(inReg){
    const arr = byReg.get(SYNC.reg) || [];
    const pend = arr.filter(x=>!x.f.upToDate), pn = pend.length, rAll = pn && pend.every(x=>SYNC.sel.has(x.f.path));
    body = arr.length
      ? `<section class="sygrp sygrp-single" data-reg="${esc(SYNC.reg)}"${SY_RC[SYNC.reg]?` style="--rc:${SY_RC[SYNC.reg]}"`:""}>${renderKinds(SYNC.reg, arr)}</section>`
      : `<div class="synote">${esc(t.syNoMatch)}</div>`;
    const regHero = `<div class="syreg-hd"${SY_RC[SYNC.reg]?` style="--rc:${SY_RC[SYNC.reg]}"`:""}><div class="syreg-l"><span class="syrh-ic" aria-hidden="true">${syIcon(SYNC.reg)}</span><div class="syreg-tx"><h1>${esc(syRegName(SYNC.reg))}</h1><p class="syreg-sub">${esc(syCnt(arr.length,t))}${pn?` · ${esc(syFmt(t.syStatPend, pn))}`:""}</p></div></div><div class="syreg-r">${pn?`<button type="button" class="sycp" data-sypickall="${esc(SYNC.reg)}">${esc(rAll?t.syncNone:t.syPickAll)}</button>`:""}${lg}</div></div>`;
    const topBar = `<div class="sytop sytop-reg"><button type="button" class="syback" data-syregback="1">${SY_IC.back}<span>${esc(t.syRegAll)}</span></button><div class="sytop-r">${box}<button type="button" class="sycp sychk" data-syncchk="1" ${SYNC.busy?"disabled":""}>${esc(t.syncCheck)}</button><button type="button" class="syx syx-in" data-syncclose="1" aria-label="${esc(t.close)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div></div>`;
    v.innerHTML = `<div class="syin">${topBar}${regHero}<div class="sygrps">${body}</div></div>${rail}${syDock(t)}`;
    updProg();
    const _new=v.querySelector(".syin"); if(_new) _new.scrollTop=_keep;
    syRailBind(v, t);
    if(_fq>=0){ const q=$("syq"); if(q){ q.focus(); try{ q.setSelectionRange(_fq,_fq); }catch(e){} } }
    return;
  } else {
    body = gs.map(([id,arr])=>{ const pend=arr.filter(x=>!x.f.upToDate), pn=pend.length, rAll=pn && pend.every(x=>SYNC.sel.has(x.f.path));
      return `<section class="sygrp" data-reg="${esc(id)}"${SY_RC[id]?` style="--rc:${SY_RC[id]}"`:""}><div class="sybh"><h2><span class="sybn-ic">${syIcon(id)}</span><span class="sybn">${esc(syRegName(id))}</span><em>${esc(syCnt(arr.length,t))}${pn?` · ${esc(syFmt(t.syStatPend,pn))}`:""}</em></h2>${pn?`<button type="button" class="sysa" data-sypickall="${esc(id)}">${esc(rAll?t.syncNone:t.syPickAll)}</button>`:""}</div>${renderKinds(id, arr)}</section>`;
    }).join("");
  }

  const tools = `<div class="sytools">${lg}${box}<button type="button" class="sycp sychk" data-syncchk="1" ${SYNC.busy?"disabled":""}>${esc(t.syncCheck)}</button></div>`;
  const hdIc = SYNC.collab ? `<span class="syhd-ic ava" aria-hidden="true"><img class="syhd-ava" src="img/ava-gt.jpg" alt="" draggable="false"></span>` : `<span class="syhd-ic" aria-hidden="true">${SY_IC.dl}</span>`;
  v.innerHTML = `<div class="syin"><div class="sytop"><div class="syhd">${hdIc}<div class="syhd-t">`
    +`<h1 id="syTitle"><span class="ttx">${syTitleHtml(SYNC.collab?(t.syncTitleG||t.syncTitle):t.syncTitle)}</span></h1>`
    +`<p class="syl">${esc(SYNC.collab?(t.syncDescG||t.syncDesc):t.syncDesc)}</p></div></div>`
    +`<button type="button" class="syx" data-syncclose="1" aria-label="${esc(t.close)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>`
    +`${focusBar}${tools}<div class="sygrps">${body}</div></div>${rail}${syDock(t)}`;
  updProg();
  const _new=v.querySelector(".syin"); if(_new) _new.scrollTop=_keep;
  syRailBind(v, t);
  if(_fq>=0){ const q=$("syq"); if(q){ q.focus(); try{ q.setSelectionRange(_fq,_fq); }catch(e){} } }
}
/* Điều khiển rail "Chọn vùng nhanh" (kiểu web .rp): đo đúng chiều cao thật để đóng/mở hết đường cong easing,
   hover mở ngay (trễ 120ms khi rời chuột tránh nhấp nháy), chọn vùng xong tự thu gọn (không kẹt :focus-within) và theo dõi vùng đang cuộn. */
function syRailBind(v, t){
  if(SY._off){ SY._off(); SY._off=null; }
  const rp=v&&v.querySelector(".syrp"), in_=v&&v.querySelector(".syin");
  if(!rp || !in_) return;
  const head=rp.querySelector(".syrph"), grid=rp.querySelector(".syrpl"), curTxt=rp.querySelector(".syrp-cur");
  const grps=[...v.querySelectorAll(".sygrp[data-reg]")];
  const items=[...grid.querySelectorAll(".syrpi[data-syjump]")];
  const btnMap=new Map(items.map(b=>[b.dataset.syjump, b]));
  let open=false, pinned=false, lockHover=false, muteFocus=false, openedAt=0, closeT=0, scrollRaf=0, curKey=null;

  const syncSize=()=>{
    const openW=Math.min(410, Math.max(300, window.innerWidth - 44));
    rp.style.setProperty("--syw", openW + "px");
    const maxH=Math.min(600, Math.max(180, window.innerHeight - 140));
    const openH=Math.min(maxH, Math.ceil(head.offsetHeight + 8 + grid.scrollHeight + 20));
    rp.style.setProperty("--syh", openH + "px");
  };
  const syncActive=()=>{
    scrollRaf=0;
    let hit=grps.length?grps[0].dataset.reg:null;
    if(grps.length){
      const th=v.querySelector(".sytools"), off=(th?th.offsetHeight:68)+28, top0=in_.getBoundingClientRect().top;
      for(const g of grps){ if(g.getBoundingClientRect().top-top0<=off) hit=g.dataset.reg; else break; }
      if(in_.scrollTop>0 && in_.scrollTop+in_.clientHeight>=in_.scrollHeight-4) hit=grps[grps.length-1].dataset.reg;
    }
    if(hit===curKey) return;
    if(curKey && btnMap.has(curKey)){ const old=btnMap.get(curKey); old.classList.remove("on"); old.removeAttribute("aria-current"); }
    curKey=hit;
    if(curKey && btnMap.has(curKey)){ const nw=btnMap.get(curKey); nw.classList.add("on"); nw.setAttribute("aria-current","location"); }
    if(curTxt && curKey) curTxt.textContent=syRegName(curKey);
  };
  const setOpen=(on, pin)=>{
    clearTimeout(closeT);
    const was=open; open=!!on; pinned=open?!!pin:false;
    if(open && !was){ openedAt=performance.now(); syncSize(); syncActive(); }
    rp.classList.toggle("open", open);
    head.setAttribute("aria-expanded", String(open));
  };
  const onScroll=()=>{ if(!scrollRaf) scrollRaf=requestAnimationFrame(syncActive); };
  const onDocClick=e=>{ if(open && !rp.contains(e.target)) setOpen(false, false); };

  rp.addEventListener("pointerenter", e=>{ if(e.pointerType==="touch" || lockHover) return; clearTimeout(closeT); if(!open) setOpen(true, false); });
  rp.addEventListener("pointerleave", e=>{ if(e.pointerType==="touch") return; lockHover=false; if(open && !pinned){ clearTimeout(closeT); closeT=setTimeout(()=>setOpen(false, false), 120); } });
  rp.addEventListener("focusin", ()=>{ if(!open && !lockHover && !muteFocus) setOpen(true, false); });
  rp.addEventListener("focusout", e=>{ if(open && !pinned && !rp.contains(e.relatedTarget) && !rp.matches(":hover")) setOpen(false, false); });
  head.addEventListener("click", e=>{ e.stopPropagation(); lockHover=false; if(open && (pinned || performance.now()-openedAt>240)) setOpen(false, false); else setOpen(true, true); });
  head.addEventListener("keydown", e=>{ if(e.key==="ArrowDown" || e.key==="ArrowLeft"){ e.preventDefault(); setOpen(true, true); const tgt=(curKey && btnMap.get(curKey)) || items[0]; if(tgt) tgt.focus(); } });
  grid.addEventListener("keydown", e=>{
    const idx=items.indexOf(e.target); if(idx<0) return;
    let next=-1;
    if(e.key==="ArrowRight") next=Math.min(items.length-1, idx+1);
    else if(e.key==="ArrowLeft") next=Math.max(0, idx-1);
    else if(e.key==="ArrowDown") next=Math.min(items.length-1, idx+2);
    else if(e.key==="ArrowUp") next=Math.max(0, idx-2);
    else if(e.key==="Home") next=0;
    else if(e.key==="End") next=items.length-1;
    if(next>=0 && next!==idx){ e.preventDefault(); items[next].focus(); }
  });
  in_.addEventListener("scroll", onScroll, {passive:true});
  v.addEventListener("click", onDocClick);
  window.addEventListener("resize", syncSize);
  syncSize();
  syncActive();

  SY.isRailOpen = () => open;
  SY.closeRail = (lock, refocus) => {
    if(lock) lockHover=true;
    setOpen(false, false);
    if(refocus){ muteFocus=true; head.focus({preventScroll:true}); muteFocus=false; }
    else if(rp.contains(document.activeElement)) document.activeElement.blur();
  };
  SY._off = () => {
    clearTimeout(closeT);
    if(scrollRaf){ cancelAnimationFrame(scrollRaf); scrollRaf=0; }
    v.removeEventListener("click", onDocClick);
    window.removeEventListener("resize", syncSize);
    SY.isRailOpen=null; SY.closeRail=null;
  };
}
/* Cập nhật dock gọn tại chỗ (tự chèn/gỡ khi trạng thái trống thay đổi) */
function sySyncDock(v, t){
  const html=syDock(t), dk=v.querySelector(".sydock");
  if(dk){ if(html) dk.outerHTML=html; else dk.remove(); }
  else if(html) v.insertAdjacentHTML("beforeend", html);
  updProg();
}
/* Chỉ đổi trạng thái tick + dock + hiệu ứng quét kính màu vùng kiểu web */
function syTick(pulseIdx){
  const v=$("syncView"); if(!v || v.hidden || v.classList.contains("closing")) return false;
  v.querySelectorAll("[data-synctog]").forEach(el=>{ const idx=+el.dataset.synctog, f=SYNC.files[idx]; if(!f) return;
    const on=!f.upToDate && SYNC.sel.has(f.path); el.classList.toggle("on",on); el.setAttribute("aria-checked",on?"true":"false");
    if(on && idx===pulseIdx && !syNoMotion()){
      el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse");
      el.addEventListener("animationend", ()=>el.classList.remove("pulse"), {once:true});
    }
  });
  const t=UI[S.lang];
  if(SYNC.collab){
    const hero=v.querySelector(".syhero");
    if(hero) hero.outerHTML=syHero(t, SYNC.files.map((f,i)=>({f,i})).filter(x=>syMatch(x.f)));
  }
  sySyncDock(v, t);
  return true;
}
/* Cập nhật danh mục vùng tại chỗ khi tick/bỏ tick vùng -> giữ mượt thanh cuộn và chạy hiệu ứng quét kính màu vùng */
function syTickCatalog(pulseReg){
  const v=$("syncView"); if(!v || v.hidden || v.classList.contains("closing") || !syIsCatalog()) return false;
  const grid=v.querySelector(".sygrid"); if(!grid) return false;
  const t=UI[S.lang], vis=SYNC.files.map((f,i)=>({f,i})).filter(x=>syMatch(x.f));
  const byReg=new Map();
  vis.forEach(x=>{ const id=x.f.region||"_"; if(!byReg.has(id)) byReg.set(id,[]); byReg.get(id).push(x); });
  grid.querySelectorAll(".syrcard[data-reg]").forEach(card=>{
    const id=card.dataset.reg, arr=byReg.get(id)||[];
    const pend=arr.filter(x=>!x.f.upToDate), pn=pend.length;
    if(!pn) return;
    const selC=pend.filter(x=>SYNC.sel.has(x.f.path)).length;
    const allOn=selC===pn, partial=selC>0 && selC<pn;
    card.classList.toggle("on", allOn);
    card.classList.toggle("mixed", partial);
    card.classList.toggle("off", selC===0);
    const chk=card.querySelector(".syrc-chk");
    if(chk) chk.setAttribute("aria-checked", allOn?"true":partial?"mixed":"false");
    const updC=pend.filter(x=>x.f.installed).length;
    const main=card.querySelector(".syrc-main"), oldP=main && main.querySelector(".sycpill:not(.upd)");
    if(oldP) oldP.remove();
    if(!updC && partial && main){
      const go=main.querySelector(".sycgo");
      if(go) go.insertAdjacentHTML("beforebegin", `<span class="sycpill">${selC}/${pn}</span>`);
    }
    if(id===pulseReg && allOn && !syNoMotion()){
      card.classList.remove("pulse"); void card.offsetWidth; card.classList.add("pulse");
      card.addEventListener("animationend", ()=>card.classList.remove("pulse"), {once:true});
    }
  });
  const hero=v.querySelector(".syhero");
  if(hero) hero.outerHTML=syHero(t, vis);
  sySyncDock(v, t);
  return true;
}
function runSync(mode){
  if(SYNC.busy) return;
  SYNC.busy=true; renderSync();
  API.syncCheck(mode, SYNC.collab).then(r=>{
    SYNC.busy=false; SYNC.prog=null;
    const t=UI[S.lang];
    if(r && r.busy) toast(t.syncBusy,false,"info");
    else if(r && r.error) toast(t.syncNoNet,false,"err");
    else if(r && !(r.updated||[]).length && !(r.failed||[]).length) toast(t.syncUpToDate,false,"ok");
    return syncRefresh(false);
  }).catch(()=>{ SYNC.busy=false; SYNC.prog=null; }).then(()=>{ if(syncOpen()) renderSync(); });
}

/* ===== cập nhật chính app: hộp thoại vẽ trong giao diện (thay cho hộp gốc của Windows) ===== */
const AU = {v:"", state:"", dismissed:false};
const auT = k => (UI[S.lang]&&UI[S.lang][k]) || UI.en[k] || "";
function auPill(){
  const el=$("aupill"), t=k=>auT(k);
  if(AU.state==="dl"){
    const pct=Math.min(100,Math.max(0,+AU.pct||0)), pval=(pct/100).toFixed(4);
    const txt=`${t("auDl")}${AU.v?" "+AU.v:""}${AU.pct!=null?" · "+AU.pct+"%":"…"}`;
    const u=el.className==="aupill" && el.querySelector(".aub u");
    el.disabled=true;
    if(u){
      const sp=el.querySelector("span:not(.aub)"); if(sp) sp.textContent=txt;
      u.style.setProperty("--p", pval);
    } else {
      el.className="aupill";
      el.innerHTML=`<i class="aud"></i><span>${esc(txt)}</span><span class="aub"><u style="--p:${pval}"></u></span>`;
    }
    el.hidden=false;
  }
  else if(AU.state==="ready" && AU.dismissed){ el.className="aupill rdy"; el.disabled=false; el.innerHTML=`<i class="aud"></i><span>${esc(t("auPill").replace("{v}",AU.v))}</span>`; el.hidden=false; }
  else el.hidden=true;
}
function auDialog(){
  const d=$("upd"), b=$("ubody"), t=k=>auT(k);
  b.innerHTML=`<div class="dic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg></div><h2>${esc(t("auReadyT").replace("{v}",AU.v))}</h2><p class="mute">${esc(t("auReadyD"))}</p><div class="mact"><button class="btn" data-uno="1">${esc(t("auLater"))}</button><button class="btn pri" data-uyes="1">${esc(t("auNow"))}</button></div>`;
  ecOpen(d);
  const done=go=>{ window.removeEventListener("keydown",key,true); d.removeEventListener("click",clk); ecClose(d);
    if(go){ AU.state="busy"; auPill(); toast(t("auRestarting"),false,"info"); API.appUpdateInstall(); }
    else { AU.dismissed=true; auPill(); toast(t("auLaterToast"),false,"info"); } };
  const clk=e=>{ if(e.target===d||e.target.closest("[data-uno]")){ e.stopPropagation(); done(false); } else if(e.target.closest("[data-uyes]")){ e.stopPropagation(); done(true); } };
  const key=e=>{ if(e.key==="Escape"){ e.stopImmediatePropagation(); e.preventDefault(); done(false); } else if(e.key==="Enter"){ e.stopImmediatePropagation(); e.preventDefault(); done(true); } };
  d.addEventListener("click",clk); window.addEventListener("keydown",key,true);
  setTimeout(()=>{ const y=b.querySelector("[data-uyes]"); if(y) y.focus(); },30);
}
function auEvent(ev){
  if(!ev) return;
  if(ev.version) AU.v=ev.version;
  if(ev.phase==="available"||ev.phase==="progress"){ AU.state="dl"; AU.pct = ev.phase==="progress" ? ev.percent : null; AU.dismissed=false; auPill(); }
  else if(ev.phase==="ready" && AU.state!=="ready"){ AU.state="ready"; AU.dismissed=false; auPill(); auDialog(); }
}
$("aupill").addEventListener("click",()=>{ if(AU.state==="ready"){ AU.dismissed=false; auPill(); auDialog(); } });
/* ===== Bảng "Có gì mới": hiện 1 lần sau mỗi lần app lên phiên bản mới (bấm số phiên bản ở chân trang để xem lại) ===== */
const APP_VERSION = (API && API.appVersion) || "1.0.0";   // PHẢI khớp "version" trong package.json (hoặc thêm API.appVersion ở preload để tự lấy)
// Mỗi lần phát hành: thêm 1 mục LÊN ĐẦU danh sách. t: new = Mới · imp = Cải tiến · fix = Sửa lỗi · rm = Đã bỏ
const CHANGELOG = [
  {v:"1.1.6", date:"2027-01-02", items:[
    {t:"new", vi:"Làm lại toàn bộ các file cho bản Uni beta và hỗ trợ song song bộ file Cũ & Mới cho cả người dùng cũ và người dùng tham gia beta test.",
          en:"Reworked all packs for Unicore Beta and added side-by-side Old & New pack support for both stable users and beta testers.",
          ru:"Переработаны все файлы для Unicore Beta и добавлена параллельная поддержка старых и новых файлов для всех пользователей.",
          pt:"Todos os arquivos foram refeitos para o Unicore Beta com suporte paralelo para pacotes Antigos e Novos.",
          zh:"为 Unicore 测试版重制全部文件，并支持旧版与新版文件包并行切换。",
          ja:"Unicore ベータ版向けに全ファイルを刷新し、旧版・新版パックの並行切替に対応しました。"},
    {t:"fix", vi:"Sửa khựng khi kéo thanh sidebar lúc mới mở app và khi chuyển tab trong Kho tải.",
          en:"Fixed stutter when scrolling the sidebar on startup and switching tabs in the Download Library.",
          ru:"Устранены подтормаживания при прокрутке боковой панели после запуска и переключении вкладок в библиотеке загрузок.",
          pt:"Corrigido o travamento ao rolar a barra lateral ao abrir o app e ao trocar abas na biblioteca de downloads.",
          zh:"修复了刚打开应用拖动侧边栏以及在下载库切换标签时的卡顿。",
          ja:"起動直後のサイドバー操作やダウンロード庫のタブ切替時のカクつきを修正しました。"},
    {t:"imp", vi:"Làm mượt chuyển động toàn app và thu gọn header.",
          en:"Smoothed animations across the app and streamlined the header.",
          ru:"Улучшена плавность анимаций во всём приложении и упрощена верхняя панель.",
          pt:"Animações suavizadas em todo o app e cabeçalho mais limpo.",
          zh:"优化了全应用动画流畅度并精简了顶部栏。",
          ja:"アプリ全体のアニメーションを滑らかにし、ヘッダーをすっきり整理しました。"}
  ]},
  {v:"1.1.5", date:"2026-12-20", items:[
    {t:"new", vi:"App giờ đây hỗ trợ thêm 2 tool mới là Antiaddict và Waku.",
          en:"The app now supports 2 new tools: Antiaddict and Waku.",
          ru:"Приложение теперь поддерживает 2 новых инструмента: Antiaddict и Waku.",
          pt:"O app agora oferece suporte a 2 novas ferramentas: Antiaddict e Waku.",
          zh:"应用现已支持 2 款新工具：Antiaddict 和 Waku。",
          ja:"アプリが新たに 2 つのツール（Antiaddict・Waku）に対応しました。"},
    {t:"imp", vi:"Cải thiện phần hướng dẫn trực quan, dễ hiểu hơn.",
          en:"Improved the interactive guide to be clearer and easier to follow.",
          ru:"Интерактивное руководство стало нагляднее и понятнее.",
          pt:"Guia interativo aprimorado para ficar mais claro e fácil de seguir.",
          zh:"优化了交互式指引，更加直观易懂。",
          ja:"操作ガイドをより分かりやすく視覚的に改善しました。"}
  ]},
  {v:"1.1.4", date:"2026-12-17", items:[
    {t:"new", vi:"Thêm hướng dẫn sử dụng trực tiếp trong app để làm quen nhanh cách nối thư mục uni, tải file và dùng waypoint (mở lại bất cứ lúc nào qua nút ? ở góc dưới).",
          en:"Added an interactive user guide inside the app to walk you through linking your uni folder, downloading packs, and using waypoints (reopen anytime via the ? button in the bottom corner).",
          ru:"Добавлено интерактивное руководство прямо в приложении для быстрого знакомства с подключением папки uni, загрузкой наборов и использованием вэйпоинтов (можно открыть снова кнопкой ? в нижнем углу).",
          pt:"Adicionado um guia de uso interativo direto no app para configurar a pasta uni, baixar arquivos e usar waypoints rapidamente (reabra a qualquer momento pelo botão ? no canto inferior).",
          zh:"新增应用内交互式使用指南，快速上手绑定 uni 文件夹、下载文件和使用传送点（随时可点右下角 ? 按钮重看）。",
          ja:"アプリ内にインタラクティブな使い方ガイドを追加し、uni フォルダの連携やファイル取得、ウェイポイント利用をすぐ覚えられるようになりました（右下の ? ボタンからいつでも再表示可能）。"},
    {t:"new", vi:"Thiết kế lại màn tải dữ liệu gọn gàng hơn và thêm nút tự động tải các file mới hoặc còn thiếu theo ngôn ngữ bạn đang dùng.",
          en:"Redesigned the download library for a cleaner layout and added an auto-download toggle to fetch new or missing files for your selected language.",
          ru:"Обновлён дизайн экрана загрузки данных и добавлена кнопка автозагрузки новых или недостающих файлов для выбранного языка.",
          pt:"Tela de download redesenhada com visual mais limpo e novo botão para baixar automaticamente arquivos novos ou ausentes no seu idioma.",
          zh:"重新设计了下载库界面，并新增自动下载开关，可按当前语言自动补全缺失或新增的文件。",
          ja:"ダウンロード画面をすっきり再設計し、選択中の言語に合わせて新規・未取得ファイルを自動ダウンロードするボタンを追加しました。"},
    {t:"imp", vi:"Làm mới toàn bộ giao diện (màn hình khởi động, cột vùng đất, chế độ Lưới, bảng Tùy biến giao diện, mục Có gì mới và khung chọn ngôn ngữ) kèm hiệu ứng mượt và nhẹ máy hơn.",
          en:"Refreshed the UI across the splash screen, region sidebar, Grid view, Theme Studio, What's New dialog, and language selector with smoother, lighter animations.",
          ru:"Обновлён интерфейс (экран запуска, боковая панель регионов, режим сетки, настройки темы, окно «Что нового» и выбор языка) с более плавными и лёгкими анимациями.",
          pt:"Visual renovado em todo o app (tela de abertura, barra de regiões, modo Grade, painel de Temas, janela de Novidades e seletor de idioma) com animações mais fluidas e leves.",
          zh:"全面焕新界面外观（启动画面、地区侧边栏、网格视图、主题面板、更新日志与语言选择框），动效更顺滑且更省资源。",
          ja:"起動画面、地域サイドバー、グリッド表示、テーマ設定、更新情報、言語選択などの UI を刷新し、より滑らかで軽快な動作にしました。"},
    {t:"imp", vi:"Tăng tốc độ tải dữ liệu trong kho file và tự xử lý khi mạng chập chờn để tránh bị treo giữa chừng.",
          en:"Sped up downloads in the library and improved handling of unstable connections so downloads don't hang mid-way.",
          ru:"Ускорена загрузка файлов из каталога и улучшена обработка нестабильного соединения, чтобы загрузка не зависала.",
          pt:"Downloads mais rápidos na biblioteca e melhor tratamento de conexões instáveis para evitar travamentos no meio do processo.",
          zh:"提升了文件库的下载速度，并优化了网络波动时的处理逻辑，避免下载中途卡死。",
          ja:"ライブラリからのダウンロード速度を向上させ、通信が不安定なときの処理も改善して途中停止を防ぎました。"},
    {t:"fix", vi:"Sửa các lỗi nhỏ khi chuyển chế độ sáng/tối, đổi ảnh nền, chuyển ngôn ngữ và kéo thả file.",
          en:"Fixed minor bugs when switching Light/Dark mode, changing background images, switching languages, and dragging and dropping files.",
          ru:"Исправлены мелкие ошибки при переключении светлой/тёмной темы, смене фона, смене языка и перетаскивании файлов.",
          pt:"Corrigidos pequenos bugs ao alternar entre modo claro/escuro, trocar imagem de fundo, mudar de idioma e arrastar e soltar arquivos.",
          zh:"修复了切换深浅模式、更换背景图、切换语言及拖放文件时的若干小问题。",
          ja:"ライト/ダーク切替、背景画像の変更、言語切替、ファイルのドラッグ＆ドロップ時の細かな不具合を修正しました。"}
  ]},
  {v:"1.1.3", date:"2026-12-11", items:[
    {t:"imp", vi:"Chỉnh sửa lại giao diện, giới hạn tỉ lệ thu nhỏ app và sửa các lỗi gây khó chịu khi sử dụng hằng ngày.",
          en:"Redesigned the UI, set a minimum window scale limit, and fixed annoying bugs from daily use.",
          ru:"Обновил интерфейс, задал ограничение минимального масштаба окна и исправил раздражающие баги при ежедневном использовании.",
          pt:"Interface reformulada, limite mínimo de escala do app definido e bugs chatos do uso diário corrigidos.",
          zh:"调整了界面，限制了窗口最小缩放比例，并修复了日常使用中让人烦躁的 Bug。",
          ja:"UIを刷新し、ウィンドウの最小拡大・縮小率を制限して、日常利用での煩わしい不具合を修正しました。"},
    {t:"imp", vi:"Bổ sung logic đọc file được tải gộp hàng loạt từ web.",
          en:"Added logic to read files downloaded in bulk from the web.",
          ru:"Добавил логику чтения файлов, скачанных пакетом с сайта.",
          pt:"Adicionada lógica para ler arquivos baixados em lote pela web.",
          zh:"新增了读取网页批量下载文件的逻辑。",
          ja:"Webから一括ダウンロードしたファイルを読み込むロジックを追加しました。"},
    {t:"fix", vi:"Sửa lỗi file đặc sản địa phương bị ghi đè mất file cũ do trùng tên khi thả vào cùng một vùng.",
          en:"Fixed an issue where dropping local specialty files into the same region overwrote old files due to duplicate names.",
          ru:"Исправлена ошибка, из-за которой при добавлении файлов диковинок в тот же регион старые файлы перезаписывались из-за одинаковых имён.",
          pt:"Corrigido o problema em que soltar arquivos de especialidades locais na mesma região sobrescrevia arquivos antigos por terem o mesmo nome.",
          zh:"修复了将区域特产文件放入同一地区时，因文件名相同导致覆盖旧文件的问题。",
          ja:"特産品ファイルを同じ地域にドロップした際、ファイル名の重複により古いファイルが上書きされてしまう不具合を修正しました。"},
    {t:"rm", vi:"Đã bỏ tính năng đổi font chữ, giờ đây font chữ được cố định.",
          en:"Removed the font switching feature; the font is now fixed.",
          ru:"Убрал функцию смены шрифта, теперь шрифт фиксированный.",
          pt:"Função de trocar fonte removida; agora a fonte é fixa.",
          zh:"已移除切换字体功能，现在字体已固定。",
          ja:"フォント切り替え機能を削除し、フォントを固定にしました。"}
  ]},
  {v:"1.1.2", date:"2026-12-06", items:[
    {t:"new", vi:"Cập nhật thêm mục đặc sản địa phương ở trong tab của các vùng",
          en:"Added a local specialties section inside the region tabs",
          ru:"Добавлен раздел местных диковин во вкладках регионов",
          pt:"Adicionada a seção de especialidades locais nas abas das regiões",
          zh:"在各地区标签页中新增了特产分类",
          ja:"各地域タブにローカル特産品セクションを追加"},
    {t:"fix", vi:"Sửa lại các lỗi lẫn ngôn ngữ giữa các file và lỗi ngữ pháp ở 4 ngôn ngữ mới",
          en:"Fixed language mix-ups across files and grammar issues in the 4 new languages",
          ru:"Исправлены смешения языков между файлами и ошибки грамматики в 4 новых языках",
          pt:"Corrigidas misturas de idiomas entre os arquivos e erros de gramática nos 4 novos idiomas",
          zh:"修复了文件之间的语言混用问题以及 4 种新语言的语法错误",
          ja:"ファイル間の言語混在と4つの新言語における文法エラーを修正"}
  ]},
  {v:"1.1.1", date:"2026-11-28", items:[
    {t:"new", vi:"Sửa lỗi nút lọc ngôn ngữ trong mục tải / cập nhật dữ liệu không lọc đúng file theo từng ngôn ngữ.",
          en:"Fixed the language filter buttons in the Download / update data window not filtering files properly by language.",
          ru:"Исправлена ошибка, из-за которой кнопки фильтра по языку в окне загрузки / обновления данных некорректно фильтровали файлы.",
          pt:"Corrigido o erro em que os botões de filtro de idioma na janela de baixar / atualizar dados não filtravam os arquivos corretamente por idioma.",
          zh:"修复了“下载 / 更新数据”窗口中语言筛选按钮无法按语言正确筛选文件的问题。",
          ja:"「データのダウンロード / 更新」画面の言語フィルターボタンで、言語ごとにファイルが正しく絞り込まれない不具合を修正しました。"},
    {t:"fix", vi:"Sửa lỗi nhận diện sai 2 file Liyue tiếng Nhật (bị xếp nhầm sang tiếng Trung) trong bộ lọc và trình nhập dữ liệu.",
          en:"Fixed misdetection of 2 Japanese Liyue files (previously misclassified as Chinese) in the filter and data importer.",
          ru:"Исправлено ошибочное определение 2 японских файлов Ли Юэ (ранее определялись как китайские) в фильтре и импортёре данных.",
          pt:"Corrigida a detecção incorreta de 2 arquivos japoneses de Liyue (antes classificados como chinês) no filtro e no importador de dados.",
          zh:"修复了筛选器和数据导入器中将 2 个日语璃月文件误判为中文的问题。",
          ja:"フィルターおよびデータインポーターで、日本語の璃月ファイル 2 件が中国語と誤認される不具合を修正しました。"}
  ]},
  {v:"1.1.0", date:"2026-11-28", items:[
    {t:"new", vi:"Mở rộng thêm 4 ngôn ngữ: tiếng Trung, tiếng Hàn, tiếng Nhật và tiếng Hindi.",
          en:"Added 4 new languages: Chinese, Korean, Japanese and Hindi.",
          ru:"Добавлены 4 новых языка: китайский, корейский, японский и хинди.",
          pt:"Adicionados 4 novos idiomas: chinês, coreano, japonês e hindi.",
          zh:"新增 4 种语言：中文、韩语、日语和印地语。",
          ja:"中国語・韓国語・日本語・ヒンディー語の 4 言語を追加しました。"},
    {t:"new", vi:"Chia lẻ các file Điểm Dịch Chuyển, Thần Đồng và Mora vào từng vùng.",
          en:"Teleport Waypoint, Oculus and Mora files are now split by region.",
          ru:"Файлы точек телепортации, окулусов и сундуков с морой теперь разделены по регионам.",
          pt:"Os arquivos de Pontos de Teletransporte, Oculus e Mora agora são separados por região.",
          zh:"传送锚点、神瞳和摩拉文件现已按地区拆分。",
          ja:"ワープポイント、神の瞳、モラのファイルを地域ごとに分割しました。"},
    {t:"imp", vi:"Tối ưu app khi thu nhỏ xuống nền và khi mất focus.",
          en:"Optimized the app while minimized to the background and when it loses focus.",
          ru:"Оптимизирована работа приложения в свёрнутом виде и при потере фокуса.",
          pt:"Otimização do app quando minimizado em segundo plano e quando perde o foco.",
          zh:"优化应用最小化到后台和失去焦点时的表现。",
          ja:"最小化してバックグラウンドにあるときや、フォーカスが外れたときの動作を最適化しました。"},
    {t:"imp", vi:"Tối ưu CPU, GPU và RAM khi thao tác trên app, tránh tăng đột biến gây giật hoặc crash máy khi dùng chung với phần mềm khác.",
          en:"Optimized CPU, GPU and RAM usage while using the app, preventing sudden spikes that could cause stutter or crashes when running alongside other software.",
          ru:"Оптимизировано использование ЦП, видеокарты и ОЗУ при работе с приложением: больше никаких резких скачков нагрузки, вызывающих подтормаживания или сбои при работе вместе с другими программами.",
          pt:"Otimização do uso de CPU, GPU e RAM durante o uso do app, evitando picos repentinos que causavam travamentos ou falhas ao usar junto com outros programas.",
          zh:"优化使用应用时的 CPU、GPU 和内存占用，避免与其他软件同时运行时突然飙升导致卡顿或崩溃。",
          ja:"アプリ操作時の CPU・GPU・RAM 使用量を最適化し、他のソフトと併用した際の急な負荷上昇によるカクつきやクラッシュを防ぎます。"},
    {t:"fix", vi:"Chuẩn hoá, đồng nhất ngôn ngữ giữa các file; sửa lỗi dịch và lỗi trộn lẫn ngôn ngữ khác trong các file tiếng Bồ Đào Nha và tiếng Nga.",
          en:"Standardized and unified the language used across all files; fixed translation errors and mixed-in other languages in the Portuguese and Russian files.",
          ru:"Язык во всех файлах приведён к единому стандарту; исправлены ошибки перевода и вкрапления других языков в португальских и русских файлах.",
          pt:"Padronização e unificação do idioma em todos os arquivos; corrigidos erros de tradução e trechos em outros idiomas nos arquivos em português e russo.",
          zh:"统一规范所有文件的用语；修复葡萄牙语和俄语文件中的翻译错误及混入其他语言的问题。",
          ja:"すべてのファイルで用語を統一し、ポルトガル語とロシア語のファイルにあった翻訳ミスや他言語の混入を修正しました。"},
    {t:"rm", vi:"Ngừng hỗ trợ các file cũ và gỡ mục file cũ khỏi app. File cũ trên máy sẽ tự động bị xoá sau khi cập nhật.",
          en:"Discontinued support for legacy files and removed the legacy files section from the app. Legacy files on your device will be deleted automatically after updating.",
          ru:"Прекращена поддержка старых файлов, раздел старых файлов удалён из приложения. Старые файлы на устройстве будут автоматически удалены после обновления.",
          pt:"Fim do suporte aos arquivos antigos e remoção da seção de arquivos antigos do app. Os arquivos antigos no seu dispositivo serão excluídos automaticamente após a atualização.",
          zh:"停止支持旧文件，并从应用中移除旧文件分区。更新后，设备上的旧文件将被自动删除。",
          ja:"旧ファイルのサポートを終了し、アプリから旧ファイルのセクションを削除しました。端末内の旧ファイルはアップデート後に自動で削除されます。"}
  ]},
  {v:"1.0.3", date:"2026-11-24", items:[
    {t:"fix", vi:"Thêm một màn hình load để sửa lỗi khi mở app lên, giao diện chưa load kịp và thường xuất hiện một màn trắng sau đó giao diện dần hiện ra.",
          en:"Added a loading screen to fix the issue where opening the app before the UI finished loading often showed a blank white screen before the interface gradually appeared.",
          ru:"Добавлен экран загрузки, чтобы исправить проблему, когда при открытии приложения интерфейс не успевал загрузиться и сначала появлялся белый экран, а затем постепенно проявлялся интерфейс.",
          pt:"Adicionada uma tela de carregamento pra corrigir o problema em que abrir o app antes da interface carregar costumava mostrar uma tela branca e depois a interface ia aparecendo aos poucos.",
          zh:"新增加载界面，修复了打开应用时界面尚未加载完成、先出现白屏再逐渐显示界面的问题。",
          ja:"アプリ起動時にUIの読み込みが間に合わず、一瞬白い画面が表示されてから徐々に画面が現れる不具合を修正するため、ローディング画面を追加しました。"},
    {t:"imp", vi:"Cập nhật và tối ưu hoạt ảnh chuyển đổi giữa các tab (có thể bật/tắt trong mục giao diện).",
          en:"Updated and optimized tab transition effects (can be toggled on/off in the Interface section).",
          ru:"Обновлены и оптимизированы эффекты переключения вкладок (можно включать/отключать в разделе интерфейса).",
          pt:"Atualizados e otimizados os efeitos de troca de abas (podem ser ativados/desativados na seção de interface).",
          zh:"更新并优化了标签页切换动画（可在外观设置中开启/关闭）。",
          ja:"タブ切り替えアニメーションを更新・最適化しました（外観設定でオン/オフ可能）。"}
  ]},
  {v:"1.0.2", date:"2026-11-20", items:[
    {t:"new", vi:"Thêm chế độ Tối ưu cực hạn: bật lên là app chỉ còn một màu và tắt hết hiệu ứng, chạy nhẹ máy nhất có thể. Bật/tắt trong bảng Tùy chỉnh giao diện.",
          en:"Added Extreme optimization mode: turn it on and the app switches to a single color with all effects off, so it runs as light as possible on your PC. Find it in the appearance panel.",
          ru:"Добавлен режим «Экстремальная оптимизация»: включите, и приложение станет одноцветным, а все эффекты отключатся, чтобы нагрузка на компьютер была минимальной. Находится в настройках оформления.",
          pt:"Novo modo Otimização extrema: ao ativar, o app passa a usar uma só cor e desliga todos os efeitos, ficando o mais leve possível no seu PC. Fica no painel de aparência.",
          zh:"新增“极致优化”模式：开启后应用将切换为单色界面并关闭所有特效，最大程度减轻电脑负担。可在外观自定义面板中开关。",
          ja:"「極限最適化」モードを追加：オンにするとアプリが単色表示になり全エフェクトがオフになって、PC負荷を最小限に抑えます。外観パネルから切り替えられます。"},
    {t:"imp", vi:"Bớt các hiệu ứng làm mờ, và ánh sáng nhẹ ở nền giờ đứng yên. App nhẹ máy hơn mà nhìn gần như không khác.",
          en:"Fewer blur effects, and the soft glow in the background no longer moves. The app is lighter on your PC and looks almost the same.",
          ru:"Меньше эффектов размытия, а мягкое свечение на фоне больше не движется. Приложение меньше нагружает компьютер, а выглядит почти так же.",
          pt:"Menos efeitos de desfoque, e o brilho suave do fundo agora fica parado. O app pesa menos no seu PC e o visual é quase o mesmo.",
          zh:"减少了模糊特效，背景柔光改为静止显示。应用运行更轻快，视觉效果几乎不变。",
          ja:"ぼかしエフェクトを減らし、背景の淡い光を静止させました。見た目はほぼそのままでPCへの負荷が軽くなります。"},
    {t:"imp", vi:"Tối ưu lại để app dùng ít RAM, CPU và GPU hơn, nhất là khi bạn để app chạy nền hoặc mở lâu.",
          en:"Optimized the app to use less RAM, CPU and GPU, especially when it is left running in the background or open for a long time.",
          ru:"Приложение оптимизировано: оно потребляет меньше RAM, CPU и GPU, особенно когда работает в фоне или открыто долгое время.",
          pt:"O app foi otimizado para usar menos RAM, CPU e GPU, principalmente quando fica em segundo plano ou aberto por muito tempo.",
          zh:"优化了资源占用，降低内存、CPU 和 GPU 使用率，在后台运行或长时间打开时尤为明显。",
          ja:"特にバックグラウンド実行時や長時間起動時のRAM・CPU・GPU使用量を抑えるよう最適化しました。"}
  ]},
  {v:"1.0.1", date:"2026-11-18", items:[
    {t:"fix", vi:"Sửa lỗi khi thả file waypoint lạ vào mục File Không Chính Thức: file giờ được nhận đúng và hiện trong mục này.",
          en:"Fixed an issue when dropping an unknown waypoint file into Unofficial Files: the file is now recognised correctly and shows up in that section.",
          ru:"Исправлена ошибка при добавлении неизвестного файла маршрута в раздел «Неофициальные файлы»: теперь файл распознаётся и отображается в этом разделе.",
          pt:"Corrigido um problema ao soltar um arquivo de waypoint desconhecido em Arquivos Não Oficiais: agora o arquivo é reconhecido e aparece nessa seção.",
          zh:"修复了将未知路径点文件拖入“非官方文件”时的识别问题，现在可以正常识别并显示在该分类中。",
          ja:"未知のウェイポイントファイルを「非公式ファイル」にドロップした際の問題を修正し、正しく認識・表示されるようになりました。"},
    {t:"new", vi:"Thêm mục “Khác” để chứa các file linh tinh không thuộc vùng nào, tách riêng khỏi các file waypoint.",
          en:"Added an “Other” section for miscellaneous files that don’t belong to any region, kept separate from your waypoint files.",
          ru:"Добавлен раздел «Прочее» для файлов, не относящихся ни к одному региону, отдельно от файлов маршрутов.",
          pt:"Adicionada a seção “Outros” para arquivos diversos que não pertencem a nenhuma região, separada dos arquivos de waypoint.",
          zh:"新增“其他”分类，用于存放不属于任何地区的杂项文件，与路径点文件分开管理。",
          ja:"どの地域にも属さない雑多なファイルをウェイポイントファイルと分けて管理できる「その他」セクションを追加しました。"},
    {t:"imp", vi:"Mục File Không Chính Thức nay tự giải nén file .zip và .rar khi bạn thả vào, không cần giải nén thủ công.",
          en:"Unofficial Files now extracts .zip and .rar archives automatically when you drop them in, no manual unpacking needed.",
          ru:"Раздел «Неофициальные файлы» теперь автоматически распаковывает архивы .zip и .rar при перетаскивании, ручная распаковка не нужна.",
          pt:"Arquivos Não Oficiais agora extrai automaticamente arquivos .zip e .rar ao soltá-los, sem precisar descompactar manualmente.",
          zh:"“非官方文件”现在支持在拖入 .zip 和 .rar 压缩包时自动解压，无需手动操作。",
          ja:"「非公式ファイル」に .zip や .rar をドロップすると自動解凍されるようになり、手動解凍が不要になりました。"}
  ]},
  {v:"1.0.0", date:"2026-11-09", items:[
    {t:"new", vi:"Tự cập nhật chính app: app tự kiểm tra bản mới, tải ngầm rồi hỏi bạn khởi động lại khi đã sẵn sàng.",
          en:"The app now updates itself: it checks for new versions, downloads them in the background and asks you to restart when ready.",
          ru:"Приложение обновляется само: проверяет новые версии, скачивает их в фоне и предлагает перезапуск, когда всё готово.",
          pt:"O app agora se atualiza sozinho: verifica novas versões, baixa em segundo plano e pede para reiniciar quando estiver pronto.",
          zh:"支持应用自动更新：自动检查新版本、后台静默下载，并在就绪后提示重启。",
          ja:"アプリ自身の自動アップデートに対応：新バージョンを確認してバックグラウンドでダウンロードし、準備完了時に再起動を案内します。"},
    {t:"new", vi:"Tải / cập nhật dữ liệu online: file được tải từ kho dữ liệu, tự giải nén và xếp đúng vùng / ngôn ngữ / loại; mỗi file đều được kiểm tra mã SHA-256 để tránh lỗi.",
          en:"Online data download / update: files come from the data repository, are unpacked and sorted by region / language / type automatically, and each one is verified with SHA-256.",
          ru:"Загрузка и обновление данных онлайн: файлы берутся из репозитория, распаковываются и раскладываются по региону / языку / типу, каждый проверяется по SHA-256.",
          pt:"Download e atualização de dados online: os arquivos vêm do repositório, são extraídos e organizados por região / idioma / tipo, e cada um é verificado com SHA-256.",
          zh:"支持在线下载/更新数据：从仓库获取文件并自动解压，按地区/语言/类型归类，且每个文件都会进行 SHA-256 校验以防损坏。",
          ja:"オンラインデータ取得・更新：リポジトリから自動取得・解凍して地域・言語・種類別に整理し、全ファイルをSHA-256で検証します。"},
    {t:"imp", vi:"Thông báo được làm lại gọn đẹp hơn: có biểu tượng trạng thái, danh sách file và thanh đếm ngược; bấm vào là tắt.",
          en:"Redesigned notifications: status icon, file list and a countdown bar; click to dismiss.",
          ru:"Обновлённые уведомления: значок статуса, список файлов и полоса обратного отсчёта; нажмите, чтобы закрыть.",
          pt:"Notificações redesenhadas: ícone de status, lista de arquivos e barra de contagem regressiva; clique para fechar.",
          zh:"重制了通知样式：包含状态图标、文件列表与倒计时进度条，点击即可关闭。",
          ja:"通知デザインを刷新：ステータスアイコン、ファイル一覧、カウントダウンバーを表示し、クリックで閉じられます。"},
    {t:"imp", vi:"Nút “Kiểm tra cập nhật” tải lại được dữ liệu bạn lỡ xóa khỏi máy.",
          en:"“Check for updates” now re-downloads data you have deleted from your computer.",
          ru:"«Проверить обновления» теперь заново скачивает данные, которые вы удалили с компьютера.",
          pt:"“Verificar atualizações” agora baixa novamente os dados que você apagou do computador.",
          zh:"“检查更新”现在可以重新下载您误删的本地数据文件。",
          ja:"「更新を確認」から、誤って削除したデータを再ダウンロードできるようになりました。"},
    {t:"imp", vi:"Dữ liệu được lưu trong thư mục AppData của người dùng nên không bị mất khi app cập nhật.",
          en:"Data is now stored in your user AppData folder, so it is no longer lost when the app updates.",
          ru:"Данные теперь хранятся в папке AppData пользователя и не теряются при обновлении приложения.",
          pt:"Os dados agora ficam na pasta AppData do usuário, então não se perdem quando o app é atualizado.",
          zh:"数据现已保存在用户的 AppData 目录中，更新应用时不会丢失。",
          ja:"データがユーザーのAppDataフォルダに保存されるようになり、アプリ更新時に失われなくなりました。"},
    {t:"rm",  vi:"Đã gỡ tính năng chạy script (.ahk / .py) khỏi app.",
          en:"Removed the built-in script runner (.ahk / .py).",
          ru:"Удалён встроенный запуск скриптов (.ahk / .py).",
          pt:"Removido o executor de scripts (.ahk / .py) do app.",
          zh:"移除了内置脚本运行功能（.ahk / .py）。",
          ja:"内蔵スクリプト実行機能（.ahk / .py）を削除しました。"}
  ]}
];
const EXTRAN = {
  vi:{newsTitle:"Có gì mới",newsSub:"Phiên bản {v}",newsOk:"Đã hiểu",tagNew:"Mới",tagImp:"Cải tiến",tagFix:"Sửa lỗi",tagRm:"Đã bỏ",newsNone:"Chưa có ghi chú cập nhật nào."},
  en:{newsTitle:"What’s new",newsSub:"Version {v}",newsOk:"Got it",tagNew:"New",tagImp:"Improved",tagFix:"Fixed",tagRm:"Removed",newsNone:"No release notes yet."},
  ru:{newsTitle:"Что нового",newsSub:"Версия {v}",newsOk:"Понятно",tagNew:"Новое",tagImp:"Улучшено",tagFix:"Исправлено",tagRm:"Удалено",newsNone:"Заметок об обновлении пока нет."},
  pt:{newsTitle:"Novidades",newsSub:"Versão {v}",newsOk:"Entendi",tagNew:"Novo",tagImp:"Melhorado",tagFix:"Corrigido",tagRm:"Removido",newsNone:"Ainda não há notas de versão."},
  zh:{newsTitle:"更新内容",newsSub:"版本 {v}",newsOk:"知道了",tagNew:"新增",tagImp:"改进",tagFix:"修复",tagRm:"移除",newsNone:"暂无更新日志。"},
  ja:{newsTitle:"新機能",newsSub:"バージョン {v}",newsOk:"了解",tagNew:"新規",tagImp:"改善",tagFix:"修正",tagRm:"削除",newsNone:"リリースノートはまだありません。"},
};
for(const k in EXTRAN) Object.assign(UI[k],EXTRAN[k]);
const vCmp=(a,b)=>{ const A=String(a).split(".").map(Number), B=String(b).split(".").map(Number); for(let i=0;i<3;i++){ const d=(A[i]||0)-(B[i]||0); if(d) return d; } return 0; };
// all=true (bấm xem lại): các bản gần nhất. Tự hiện: các bản mới hơn bản đã xem (tối đa 3); máy mới cài chỉ hiện bản mới nhất
function newsList(all){
  const seen=lsGet("ecSeenVer",null);
  const upto=CHANGELOG.filter(r=>vCmp(r.v,APP_VERSION)<=0).sort((a,b)=>vCmp(b.v,a.v));
  if(all) return upto.slice(0,6);
  if(!seen) return upto.slice(0,1);
  return upto.filter(r=>vCmp(r.v,seen)>0).slice(0,3);
}
function openNews(manual){
  const d=$("news"), b=$("nbody"), L=S.lang, t=auT, list=newsList(!!manual);
  if(!list.length){ if(manual) toast(t("newsNone"),false,"info"); return; }
  const tags={new:t("tagNew"),imp:t("tagImp"),fix:t("tagFix"),rm:t("tagRm")};
  const fmt=x=>{ try{ return new Date(x).toLocaleDateString({vi:"vi-VN",en:"en-US",ru:"ru-RU",pt:"pt-BR",zh:"zh-CN",ja:"ja-JP"}[L]||"en-US",{year:"numeric",month:"long",day:"numeric",timeZone:"UTC"}); }catch{ return x; } };
  const curTag=({vi:"Hiện tại",en:"Current",ru:"Текущая",pt:"Atual",zh:"当前",ja:"現在"})[L]||"Current";
  const histLbl=({vi:"Các bản trước",en:"Earlier releases",ru:"Предыдущие версии",pt:"Versões anteriores",zh:"更早版本",ja:"以前のバージョン"})[L]||"Earlier releases";
  const showIt = it => !(it.vi && !it.en && !it.ru && !it.pt && !it.zh && !it.ja) || L === "vi";
  const relHtml=(r,idx)=>`<section class="nrel${idx===0?" latest":""}"><div class="nrh"><div class="nrh-l"><b>v${esc(r.v)}</b>${r.v===APP_VERSION?`<span class="ncur">${esc(curTag)}</span>`:""}</div><span class="ndate">${esc(fmt(r.date))}</span></div><div class="nitems">${r.items.filter(showIt).map(it=>`<div class="nli"><span class="ntag ${esc(it.t)}"><i></i>${esc(tags[it.t]||"")}</span><span class="ntx">${esc(it[L]||it.en||it.vi||"")}</span></div>`).join("")}</div></section>`;
  const bodyHtml = list.length > 1
    ? relHtml(list[0], 0) + `<div class="nhist-hd"><span>${esc(histLbl)}</span></div>` + list.slice(1).map((r,i)=>relHtml(r, i+1)).join("")
    : relHtml(list[0], 0);
  b.innerHTML=`<div class="nhead"><span class="nic ava" aria-hidden="true"><img src="img/ava-ec.jpg" alt="" draggable="false"></span><div class="nt"><h2>${esc(t("newsTitle"))}</h2><div class="nsub"><span>Electro Cat</span><i>·</i><span class="nver-t">v${esc(APP_VERSION)}</span></div></div><button type="button" class="nx" data-nok="1" aria-label="×"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>`
    +`<div class="nscroll">${bodyHtml}</div>`
    +`<div class="mact"><span class="nf-sig">Electro Cat · pxtk.08</span><button class="btn pri" data-nok="1">${esc(t("newsOk"))}</button></div>`;
  ecOpen(d);
  const done=()=>{ window.removeEventListener("keydown",key,true); d.removeEventListener("click",clk); ecClose(d); lsSet("ecSeenVer",APP_VERSION); };
  const clk=e=>{ if(e.target===d||e.target.closest("[data-nok]")){ e.stopPropagation(); done(); } };
  const key=e=>{ if(e.key==="Escape"||e.key==="Enter"){ e.stopImmediatePropagation(); e.preventDefault(); done(); } };
  d.addEventListener("click",clk); window.addEventListener("keydown",key,true);
  if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
}
(()=>{ const vb=$("verBtn"); if(vb){ vb.textContent="v"+APP_VERSION; vb.title=auT("newsTitle"); }
  // đợi các hộp thoại khác (chọn thư mục Uni, cập nhật…) đóng rồi mới hiện
  const tryShow=n=>{ if(document.querySelector(".modal:not([hidden]),#syncView:not([hidden])")){ setTimeout(()=>tryShow(n),1500); return; } if(newsList(false).length) openNews(false); };
  if(lsGet("ecSeenVer",null)!==APP_VERSION) setTimeout(()=>tryShow(20),900);
})();
function uiClick(b){
  if(b.dataset && b.dataset.tclose){ hideToast(); return true; }
  const d=b.dataset, t=UI[S.lang];
  if(b.id==="verBtn"){ openNews(true); return true; }
  if(b.id==="syncBtn" || d.sync){ openSync(); return true; }
  if(d.syncfocus!==undefined){ const [r="",k=""]=String(d.syncfocus).split("|"); openSync({r,k}); return true; }
  if(d.synback){ SYNC.focus=null; SYNC.reg=null; renderSync(); return true; }
  if(d.syopen!==undefined){ SYNC.reg=d.syopen; const in_=$("syncView")?.querySelector(".syin"); if(in_) in_.scrollTop=0; renderSync(); return true; }
  if(d.syregback){ SYNC.reg=null; if(SY.closeRail) SY.closeRail(true, false); const in_=$("syncView")?.querySelector(".syin"); if(in_) in_.scrollTop=0; renderSync(); return true; }
  if(d.syjump){ const vv=$("syncView"), in_=vv&&vv.querySelector(".syin"), th=vv&&vv.querySelector(".sytools"); if(!in_) return true;
    const beh=syNoMotion()?"auto":"smooth";
    if(SY.closeRail) SY.closeRail(true, false);
    if(d.syjump==="__top"){ in_.scrollTo({top:0,behavior:beh}); return true; }
    if(!SY.q.trim() && !SYNC.focus && !SYNC.collab){ SYNC.reg=d.syjump; in_.scrollTop=0; renderSync(); return true; }
    const el=vv.querySelector('.sygrp[data-reg="'+String(d.syjump).replace(/"/g,'\\"')+'"]'); if(el) in_.scrollTo({top:in_.scrollTop+(el.getBoundingClientRect().top-in_.getBoundingClientRect().top)-(th?th.offsetHeight:68),behavior:beh}); return true; }
  if(d.synctog!==undefined){ const idx=+d.synctog, f=SYNC.files[idx]; if(f && !f.upToDate){ const add=!SYNC.sel.has(f.path); if(add) SYNC.sel.add(f.path); else SYNC.sel.delete(f.path); if(!syTick(add?idx:-1)) renderSync(); } return true; }
  if(d.syncclose){ closeSync(); return true; }
  if(d.syqclr){ SY.q=""; renderSync(); const q=$("syq"); if(q) q.focus(); return true; }
  /* "Chọn tất cả" của một vùng hoặc một mục: chọn hết nếu còn mục chưa chọn, ngược lại bỏ chọn */
  if(d.sypickall!==undefined){ const id=d.sypickall, cand=SYNC.files.filter(f=>(f.region||"_")===id && !f.upToDate && syMatch(f));
    const allOn=cand.length && cand.every(f=>SYNC.sel.has(f.path)); cand.forEach(f=>allOn?SYNC.sel.delete(f.path):SYNC.sel.add(f.path));
    if(!syTickCatalog(allOn?null:id)) renderSync(); return true; }
  if(d.sypickcat!==undefined){ const [id="",k=""]=String(d.sypickcat).split("|"), cand=SYNC.files.filter(f=>(f.region||"_")===id && (f.kind||"_")===k && !f.upToDate && syMatch(f));
    const allOn=cand.length && cand.every(f=>SYNC.sel.has(f.path)); cand.forEach(f=>allOn?SYNC.sel.delete(f.path):SYNC.sel.add(f.path)); renderSync(); return true; }
  if(d.synclang){ SYNC.lang=d.synclang; lsSet("ecSyncLang",SYNC.lang); SYNC.sel=new Set(SYNC.files.filter(f=>!f.upToDate && syncVisible(f)).map(f=>f.path)); renderSync(); return true; }
  if(d.syncselall){ if(!SYNC.busy){ SYNC.sel=new Set(SYNC.files.filter(f=>!f.upToDate && syncVisible(f)).map(f=>f.path)); if(!syTickCatalog() && !(SYNC.collab && syTick(-1))) renderSync(); } return true; }
  if(d.syncnone){ if(!SYNC.busy){ SYNC.sel=new Set(); if(!syTickCatalog() && !(SYNC.collab && syTick(-1))) renderSync(); } return true; }
  if(d.syncauto){
    if(SYNC.busy) return true;
    SYNC.autoMissing = !SYNC.autoMissing;
    const sw = $("syncView") && $("syncView").querySelector("[data-syncauto]");
    if(sw){ sw.classList.toggle("on", SYNC.autoMissing); sw.setAttribute("aria-checked", SYNC.autoMissing?"true":"false"); }
    const p = (API && API.syncConfigSet)
      ? API.syncConfigSet({ autoMissing: SYNC.autoMissing, lang: LANGS[S.lang] ? S.lang : undefined })
      : Promise.resolve();
    if(SYNC.autoMissing){
      p.then(()=>{
        _autoSyncRan = true;
        const hasPend = SYNC.files.some(f=>!f.upToDate && (!syncLangOf(f) || syncLangOf(f)===S.lang));
        if(hasPend) runSync("missing");
      });
    }
    return true;
  }
  if(d.syncchk){ runSync(SYNC.autoMissing && !SYNC.collab ? "missing" : "update"); return true; }
  if(d.syncsel){ runSync([...SYNC.sel]); return true; }
  if(d.syncall){ runSync(SYNC.files.filter(f=>!f.upToDate && syncVisible(f)).map(f=>f.path)); return true; }
  if(d.fav!==undefined){ const f=CUR[+d.fav]; if(f&&f.key){ if(FAV.has(f.key)) FAV.delete(f.key); else FAV.add(f.key); lsSet("ecFav",[...FAV]); render(); } return true; }
  if(d.ren!==undefined){ const f=CUR[+d.ren]; if(f) openRename(f.key,f.orig); return true; }
  if(d.rd!==undefined){ const f=CUR[+d.rd], nm = f && rdOf(f); if(!f||!nm) return true;
    API.readText(S.region,DKEY(),f.kind||S.kind,nm).then(r=>{ if(r.error){ toastErr(r.error); return; } openReader(r.name,r.text,f.name); }); return true; }
  if(d.pk!==undefined){ S.pickOpen=!S.pickOpen; render(); return true; }
  if(d.pf!==undefined){ S.pickOnly=!S.pickOnly; render(); return true; }
  if(d.mv!==undefined){ const f=CUR[+d.mv]; if(f) openMove(f); return true; }
  if(d.mvto!==undefined){ doMove(d.mvto); return true; }
  if(d.rnsave){ const v=($("renameInput").value||"").trim(); saveRename(v===RN.orig?"":v); return true; }
  if(d.rnreset){ saveRename(""); return true; }
  if(d.del!==undefined){ const f=CUR[+d.del]; if(f) doDelete(S.kind,[f.file],t.confirmOne.replace("{n}",f.name)); return true; }
  if(d.delall){ const fs_=(CURALL.length?CURALL:CUR).map(f=>f.file); doDelete(S.kind,fs_,t.confirmAll.replace("{c}",fs_.length)); return true; }
  if(b.id==="toolBtn"){
    const w=$("toolSw"), p=$("toolPop"), open=w && !w.classList.contains("open");
    if(!open){ closeToolPop(); return true; }
    const lw=$("langs"), lp=$("langPop"); if(lw) lw.classList.remove("open"); if(lp && !lp.hidden) ecClose(lp);
    w.classList.add("open"); b.setAttribute("aria-expanded","true"); ecOpen(p); if(window.ecMotion) requestAnimationFrame(()=>window.ecMotion.syncIndicators(true));
    return true;
  }
  if(d.tool!==undefined){
    const nt=TOOL_META[d.tool]?d.tool:"uni";
    closeToolPop();
    if(nt!==TOOL){
      TOOL=nt; lsSet("ecTool",TOOL); USEDS=[]; lsSet("ecUsed",USEDS);
      if(isUnofficial(S.region)) S.region = unoffId();
      syncToolSw(); render();
      if(nt!=="anti" && !DIRS[nt].exists) autoLinkDir(nt);
      else toast(`${toolL()[TOOL_META[TOOL].noteKey]}${nt!=="anti"&&DIRS[nt].dir?`\n→ ${DIRS[nt].dir}`:""}`,false,"info");
    }
    return true;
  }
  if(d.ch!==undefined && API && API.channelSet){
    const next=d.ch==="new"?"new":"old";
    if(next!==CHANNEL){
      const gen=++window._ecChGen||(window._ecChGen=1);
      CHANNEL=next; syncChannelSw();
      API.channelSet(next).then(r=>{
        if(gen!==window._ecChGen) return;
        CHANNEL=r.channel; BASE=r.dataBase; _scanKey=""; syncChannelSw();
        try{ const c=localStorage.getItem(scanCacheKey()); if(c){ const csh=normScan(JSON.parse(c)); _scanKey=c; setWorlds(csh); ensureSel(); render(); } }catch{}
        reload().then(()=>{ if(gen!==window._ecChGen) return; try{ if(_scanKey) localStorage.setItem(scanCacheKey(),_scanKey); }catch{} render(); });
        if(syncOpen()) syncRefresh(false);
        API.uniGet("uni").then(u=>{ if(gen!==window._ecChGen) return; UNI=u; DIRS.uni=u; if(!u.exists) autoLinkDir("uni"); });
        const L=CH_L[S.lang]||CH_L.vi;
        toast(CHANNEL==="new"?L.tipNew:L.tipOld,false,"info");
      });
    }
    return true;
  }
  if(d.gtog!==undefined){
    const GCL = window._ecGClosed || (window._ecGClosed = new Set());
    const box = b.closest(".ggrp"), body = box && box.querySelector(".ggrp-body");
    const closed = box ? box.classList.toggle("closed") : false;
    if(closed) GCL.add(d.gtog); else GCL.delete(d.gtog);
    if(body) body.setAttribute("aria-hidden", String(closed));
    b.setAttribute("aria-expanded", String(!closed));
    return true;
  }
  if(b.id==="aaBundle"){ useBundle(); return true; }
  if(d.use!==undefined){ useFile(+d.use); return true; }
  if(b.id==="gear"){ openSetup(); return true; }
  if(b.id==="openData"){ API.openData(ISGR(S.region)); return true; }   // đang ở nguồn nào thì mở đúng gốc thư mục của nguồn ấy
  if(d.pick!==undefined){ SETUP.chosen=SETUP.cands.find(x=>x.dir===d.pick); SETUP.auto=false; renderModal(); return true; }
  if(d.browse){ const st=SETUP.tool||dirTool(); API.uniBrowse(st).then(i=>{ if(!i) return; const ex=SETUP.cands.find(x=>x.dir.toLowerCase()===i.dir.toLowerCase()); if(ex){ SETUP.chosen=ex; } else { const item={ ...i, _src:"manual" }; SETUP.cands.push(item); const curMan=getUniCustom(st).filter(x=>x.dir.toLowerCase()!==i.dir.toLowerCase()); curMan.push(i); setUniCustom(st, curMan); SETUP.chosen=item; } SETUP.auto=false; renderModal(); }); return true; }
  if(d.unidel!==undefined){ const st=SETUP.tool||dirTool(), delDir=d.unidel; SETUP.cands=SETUP.cands.filter(x=>x.dir.toLowerCase()!==delDir.toLowerCase()); setUniCustom(st, getUniCustom(st).filter(x=>x.dir.toLowerCase()!==delDir.toLowerCase())); if(SETUP.chosen && SETUP.chosen.dir.toLowerCase()===delDir.toLowerCase()) SETUP.chosen=SETUP.cands[0]||null; const cur=DIRS[st]||UNI; if(cur && cur.dir && cur.dir.toLowerCase()===delDir.toLowerCase() && API.uniClear){ API.uniClear(st).then(r=>{ DIRS[st]=r; if(st==="uni") UNI=r; renderModal(); }); } else renderModal(); return true; }
  if(d.msave){ const st=SETUP.tool||dirTool(); API.uniSet(SETUP.chosen.dir,st).then(r=>{ if(r.error){ toastErr(r.error); return; } DIRS[st]=r; if(st==="uni") UNI=r; ecClose($("modal")); toast(UI[S.lang].saved+": "+r.dir); }); return true; }
  if(d.mclose){ ecClose($("modal")); return true; }
  if(d.undo){ API.uniUndo().then(r=>{ if(!r.error){ USEDS.pop(); lsSet("ecUsed",USEDS); render(); } toast(r.error||UI[S.lang].undone); }); return true; }
  return false;
}
document.addEventListener("click",e=>{
  if(S.pickOpen && !e.target.closest(".picker")){ S.pickOpen=false; render(); }   // bấm ra ngoài thì đóng bảng chọn
  const tw=$("toolSw"); if(tw && tw.classList.contains("open") && !e.target.closest("#toolSw")) closeToolPop();
  const b = e.target.closest("button"); if(!b) return;
  if(b.dataset.xgo){ const [xr,xk]=b.dataset.xgo.split("|");
    /* GachaTool: một "loại" nằm dưới một "bản" cụ thể -> phải kiểm theo đúng bản sẽ mở (gEdOf),
       không phải bản đang xem: vùng khác có thể không có bản đó, loại vẫn nhảy được. */
    const ed = ISG() ? gEdOf(xr) : ""; if(!(ISG() ? gKinds(xr, ed) : kindsOf(xr)).includes(xk)) return;
    S.region=xr; if(ISG()) S.ed=ed; S.kind=xk; S.area=""; S.pickOpen=false; swapRender(true); return; }
  if(b.dataset.w){ useWorld(b.dataset.w); return; }   // chuyển nguồn dữ liệu GachaTool | ElectroCat
  /* Bộ lọc của thế giới GachaTool: khu (chip) và "bản" (tab) - data-k của hàng loại đã có handler bên dưới */
  if(b.dataset.area!==undefined){ S.area=b.dataset.area||S.area; S.pickOpen=false; render(); return; }
  if(b.dataset.e){
    S.ed=b.dataset.e; S.area=""; S.pickOpen=false;
    const ks=gKinds(S.region); if(!ks.includes(S.kind)) S.kind = ks.includes("quest") ? "quest" : (ks[0]||S.kind);
    const lw=$("langs"); if(lw) lw.classList.remove("open"); const lp=$("langPop"); if(lp) ecClose(lp);
    render(); return;
  }
if(b.id==="verBtn"){ openNews(true); return; }
if(API && uiClick(b)) return;
  if(b.dataset.sc){   // thu gọn: giữ nguyên các tab vùng để mép dưới kéo lên che/mờ dần tới đâu mất tới đó, càng cuối càng chậm dần; mở rộng: FLIP mượt
    if(S.regsBusy) return;
    const nav=$("regs"), anim=document.documentElement.dataset.motion!=="off" && document.documentElement.dataset.sfx!=="off" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relY=(el)=>{ if(!el) return 0; const nr=nav.getBoundingClientRect(), er=el.getBoundingClientRect(), z=nav.offsetWidth?nr.width/nav.offsetWidth:1; return (er.top-nr.top)/z; };
    const expanding=S.regsCollapsed;
    const dur=expanding?680:500, ease="cubic-bezier(.16,1,.3,1)";
    clearTimeout(nav._ht); clearTimeout(nav._ft);
    nav.style.height=nav.style.transition=nav.style.overflow="";
    nav.classList.remove("fresh","closing");
    if(!anim){
      S.regsCollapsed=!S.regsCollapsed;
      try{ localStorage.setItem("regsCollapsed", S.regsCollapsed?"1":"0"); }catch{}
      renderSide(); REG_IND.refresh(); return;
    }
    if(!expanding){   // THU GỌN: giữ nguyên DOM trong lúc kéo chiều cao lên -> vùng bị che & mờ dần tới đâu mất tới đó
      const h0=nav.offsetHeight, on0=nav.querySelector(".reg.on"), y0=relY(on0);
      let h1=on0 ? on0.offsetHeight : 0;
      if(on0){ const cs=getComputedStyle(on0); h1 += (parseFloat(cs.marginTop)||0)+(parseFloat(cs.marginBottom)||0); }
      const totalRegs=nav.querySelectorAll(".reg").length;
      const rt=$("regTitle");
      if(rt){
        rt.classList.add("collapsed"); rt.setAttribute("aria-expanded","false");
        let sm=rt.querySelector(":scope>small");
        if(!sm){ sm=document.createElement("small"); const car=rt.querySelector(":scope>.car"); rt.insertBefore(sm, car||null); }
        sm.textContent=String(totalRegs);
        const sp=rt.querySelector(":scope>span:not(.tickc)");
        if(sp) rt._sig=sp.textContent+"|"+totalRegs;
      }
      if(on0 && y0>0.5) REG_IND.glide(y0, dur, ease, 0);
      S.regsBusy=true;
      nav.classList.add("closing");
      if(on0 && y0>0.5){
        on0.style.transition=`transform ${dur}ms ${ease}`;
        on0.style.transform=`translate3d(0,${(-y0).toFixed(2)}px,0)`;
      }
      nav.style.overflow="hidden";
      nav.style.height=h0+"px";
      void nav.offsetHeight;
      nav.style.transition=`height ${dur}ms ${ease}`;
      nav.style.height=h1+"px";
      nav._ht=setTimeout(()=>{
        S.regsBusy=false;
        S.regsCollapsed=true;
        try{ localStorage.setItem("regsCollapsed","1"); }catch{}
        nav.style.height=nav.style.transition=nav.style.overflow="";
        nav.classList.remove("closing");
        nav.querySelectorAll(".reg:not(.on)").forEach(el=>el.remove());
        if(on0){ on0.style.transition="none"; on0.style.transform=""; void on0.offsetHeight; on0.style.transition=""; }
        nav._h=nav._k=null;
        const indEl=nav.querySelector(".regind"); if(indEl) indEl.style.transition="";
        REG_IND.refresh();
      }, dur+30);
      return;
    }
    // MỞ RỘNG: FLIP thẻ đang chọn + viền trượt xuống, các vùng còn lại hiện theo nhịp sóng
    const h0=nav.offsetHeight, y0=relY(nav.querySelector(".reg.on"));
    S.regsCollapsed=false;
    try{ localStorage.setItem("regsCollapsed","0"); }catch{}
    renderSide();
    const h1=nav.offsetHeight, on1=nav.querySelector(".reg.on"), y1=relY(on1);
    REG_IND.glide(y0, dur, ease);
    S.regsBusy=true;
    nav.classList.add("fresh");
    const dy=y0-y1;
    if(on1 && Math.abs(dy)>0.5){
      on1.style.transition="none";
      on1.style.transform=`translate3d(0,${dy.toFixed(2)}px,0)`;
      void on1.offsetHeight;
      on1.style.transition=`transform ${dur}ms ${ease}`;
      on1.style.transform="translate3d(0,0,0)";
    }
    nav.style.overflow="hidden";
    nav.style.height=h0+"px";
    void nav.offsetHeight;
    nav.style.transition=`height ${dur}ms ${ease}`;
    nav.style.height=h1+"px";
    nav._ht=setTimeout(()=>{
      S.regsBusy=false;
      nav.style.height=nav.style.transition=nav.style.overflow="";
      if(on1){ on1.style.transition=on1.style.transform=""; }
      const indEl=nav.querySelector(".regind"); if(indEl) indEl.style.transition="";
      REG_IND.refresh();
    }, dur+30);
    nav._ft=setTimeout(()=>nav.classList.remove("fresh"), 1150);
    return;
  }
  const nav0 = S.region+"|"+S.kind;   // ghi TRƯỚC khi đổi: để nhận ra người dùng bấm trúng đúng vùng/loại đang xem
  if(b.dataset.l){ if(S.collab) return;   // đang ở collab: tiếng Việt đã khóa cứng (nút đổi không được vẽ) - chốt an toàn
    S.lang=b.dataset.l; lsSet("ecLang",S.lang); if(API && API.syncConfigSet && LANGS[S.lang]) API.syncConfigSet({lang:S.lang}); if(lsGet("ecLang",null)!==S.lang){ setTimeout(()=>toast("⚠ Không lưu được ngôn ngữ / Could not save language (localStorage)",false,"err"),0); } }
  if(b.dataset.r){ S.region=b.dataset.r; S.pickOpen=false; syncEd(); if(!kindsOf(S.region).includes(S.kind)) S.kind=defaultKind(S.region); }
  if(b.dataset.k){ S.kind=b.dataset.k; S.pickOpen=false; }
  if((b.dataset.r||b.dataset.k)&&!b.dataset.l){
    // không đổi vùng/loại nào cả: chỉ vẽ lại (đóng bảng chọn nếu có), KHÔNG chạy fade -> khỏi "nhảy" lần hai vô nghĩa
    if(nav0===S.region+"|"+S.kind) render(); else swapRender(!!b.dataset.r);
  } else render();
});

/* ===== Trứng phục sinh · Electro Cat × Gachatool.com =====
   Bấm nhanh 10 lần liên tiếp vào "Snezhnaya" (các lần cách nhau dưới 4s) để BẬT, bấm đủ 10 lần nữa để TẮT.
   9 lần đầu ứng xử hệt như bấm vùng bình thường; chỉ lần thứ 10 chặn sự kiện (stopPropagation ở giai đoạn
   capture) để handler bên trên không vẽ lại thêm một lần vô nghĩa rồi setCollab() đã vẽ sẵn. */
const SEC = {n:0, t:0}, SEC_NEED = 10, SEC_GAP = 4000;
function setCollab(on){
  const R = document.documentElement;
  const apply = (quiet) => {
    S.collab = !!on; lsSet("ecCollab", S.collab);
    if(S.collab) R.setAttribute("data-collab","on"); else R.removeAttribute("data-collab");
    /* Bật/tắt thế giới là đổi NGUỒN DỮ LIỆU: phải trỏ SCAN lại + chọn lại vùng/bản/loại khớp cây mới,
       nếu không giao diện mang nhãn GachaTool nhưng vẫn đọc cây của Electro Cat (các khoá cấp 2 là mã ngôn ngữ). */
    if(!S.collab) S.ed = "";
    S.area = ""; pickWorld(); ensureSel();
    render();
    if(!quiet) toast(S.collab ? UI[S.lang].collabOn : UI[S.lang].collabOff, false, S.collab ? "ok" : "info");
  };
  /* BẬT: màn "kết đôi". TẮT: màn "quay về" (avata Gachatool tách ra, Electro Cat về giữa + dòng chú thích).
     Cả hai đều đổi nguồn NGAY DƯỚI lớp phủ -> lúc màn hình tan đi, giao diện mới đã vẽ xong,
     và lời báo nằm luôn trong màn hình nên khỏi toast. */
  if(ciOk()){ ciPlay(()=>apply(true), !on); return; }
  apply();
}
/* ===== Màn dạo đầu collab: join = lúc BẬT (avata EC hiện giữa -> lùi trái -> dấu × được vẽ ->
   avata Gachatool hiện -> cả cặp nâng lên -> chữ "Electro Cat | Gachatool" hội tụ),
   back = lúc TẮT (Gachatool + dấu × tách biến sang phải -> avata EC về giữa -> tên + dòng "đang trở về bản thường").
   Toàn bộ chuyển động nằm trong main.css (khối 5); ở đây chỉ dựng/xoá overlay và canh nhịp. ===== */
const CI = { join:{swap:720, out:2280, gone:2800}, back:{swap:560, out:2220, gone:2740} };   // swap: lúc đổi nguồn dưới lớp phủ · out: bắt đầu tan · gone: gỡ node
function ciOk(){
  const R = document.documentElement;
  return R.dataset.motion !== "off" && R.dataset.sfx !== "off" && R.dataset.xo !== "on"
    && !document.getElementById("splash") && !document.getElementById("cintro")
    && !matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function ciPlay(apply, back){
  const R = document.documentElement, ec = R.querySelector(".brand .logo"), T = CI[back ? "back" : "join"];
  const el = document.createElement("div");
  el.id = "cintro"; if(back) el.className = "back"; el.setAttribute("aria-hidden","true");
  /* hai medallion kính mờ đối xứng trên vạch chân trời (join = tia sáng quét trái->phải mở Collab, back = quét phải->trái trả bản gốc) */
  el.innerHTML = '<div class="ci-atmo"></div><div class="ci-atmo-ice"></div>'
    + (back ? '<div class="ci-bloom"></div>' : '')
    + '<div class="ci"><div class="stg">'
    + '<i class="ci-bridge"></i><i class="ci-pl"></i><i class="ci-pr"></i><i class="ci-beam"></i>'
    + '<span class="a"><i class="ci-ring"></i><i class="ci-ao"></i><i class="ci-ai"></i><div class="ci-sh"><i class="ci-shb"></i></div></span>'
    + '<span class="x"><i class="ci-xf"></i><i class="ci-xs"></i><svg viewBox="0 0 24 24"><path d="M17 7 7 17"/><path d="m7 7 10 10"/></svg></span>'
    + '<span class="b"><i class="ci-ring"></i><i class="ci-ao"></i><i class="ci-ai"></i><div class="ci-sh"><i class="ci-shb"></i></div><img src="img/ava-gt.jpg" alt=""></span>'
    + '</div><div class="ci-copy">'
    + (back ? '' : '<span class="ci-kicker">Collab Edition</span>')
    + '<b>' + (back ? 'Electro Cat' : 'Electro Cat<em class="cix">×</em><span>Gachatool</span>') + '</b>'
    + (back ? '<span class="cap"></span>' : '')
    + '</div></div>';
  if(ec){ const im = document.createElement("img"); im.src = ec.currentSrc || ec.src; im.alt = ""; el.querySelector(".a").appendChild(im); }
  document.body.appendChild(el);
  /* data-cin: màn dạo đầu đang chạy -> khối thương hiệu trên header phải nép đi (in) hoặc ở lại thêm
     một nhịp (out) để hiệu ứng giao quyền dưới đây được xem trọn vẹn, không bị lớp phủ che mất. */
  R.dataset.cin = back ? "out" : "in";
  /* apply() chạy dưới lớp phủ. Riêng màn "quay về" phải chờ apply xong mới ghi dòng chú thích:
     bản collab khoá giao diện Tiếng Việt, apply() mới trả lại ngôn ngữ cũ của người dùng. */
  requestAnimationFrame(() => { el.classList.add("go"); setTimeout(() => { apply();
    const c = el.querySelector(".cap"); if(c) c.textContent = UI[S.lang].ciBack || ""; }, T.swap); });
  setTimeout(() => el.classList.add("out"), T.out);
  setTimeout(() => ciHandoff(back), T.out + 260);   // giao quyền lúc lớp phủ tan ~1/2 -> chuyển động nối liền mạch
  setTimeout(() => el.remove(), T.gone);
}
/* Hiệu ứng nối tiếp cho khối Electro Cat × Gachatool ở header (main.css, mục COLLAB):
   BẬT -> vạch ngăn mọc lên, dấu × vẽ gọn, avata Gachatool lướt vào, tên + Discord mở theo;
   TẮT -> thu ngược mạch lạc về bên trái, không dùng blur hay ease-in. */
function ciHandoff(back){
  const R = document.documentElement, pill = R.querySelector(".collab");
  const off = () => { if(pill){ if(back) pill.classList.remove("leave","revealed"); else{ pill.classList.add("revealed"); pill.classList.remove("reveal"); } } R.removeAttribute("data-cin"); if(back){ const h = document.querySelector(".hello"); if(h){ h.classList.remove("hin"); void h.offsetWidth; h.classList.add("hin"); setTimeout(()=>h.classList.remove("hin"), 520); } } };
  if(!pill) return off();
  pill.classList.add(back ? "leave" : "reveal");
  setTimeout(off, back ? 720 : 940);   // dọn bằng timer thay vì animationend: an toàn cả khi animation không chạy
}
document.addEventListener("click",e=>{
  const b = e.target.closest && e.target.closest('#regs .reg[data-r="Snezhnaya"]'); if(!b) return;
  const now = Date.now();
  SEC.n = (now - SEC.t > SEC_GAP) ? 1 : SEC.n + 1; SEC.t = now;
  if(SEC.n < SEC_NEED) return;
  SEC.n = 0; e.stopPropagation();
  setCollab(!S.collab);
}, true);
if(S.collab){ document.documentElement.setAttribute("data-collab","on"); lockLang(); }   // mở app lên là giao diện collab đã sẵn như lần trước (và khóa luôn giao diện Tiếng Việt)
/* đổi vùng / loại file: sidebar chạy trước 1 khung hình, rồi nội dung bên phải đổi ngay và chỉ nhích nhẹ vào chỗ (không mờ hẳn rồi hiện lại) */
function swapRender(side){
  const R=document.documentElement, m=document.querySelector("main");
  if(!m||R.dataset.motion==="off"||R.dataset.sfx==="off"||R.dataset.xo==="on"){ render(); return; }
  if(side) renderSide();
  cancelAnimationFrame(swapRender.r); clearTimeout(swapRender.u);
  if(!side){   // đổi tab: tức thì, không chạy lại sidebar, không animate toàn trang
    render(true);
    return;
  }
  swapRender.r=requestAnimationFrame(()=>{
    try{ render(false, true); } finally {
      /* chạy lại mIn ngay trong cùng task (gỡ class -> ép tính lại style -> gắn lại) để khung hình đầu tiên
         của nội dung mới đã là khung hình đang fade, không còn frame 'lộ nguyên văn' ở giữa */
      m.classList.remove("mi"); void m.offsetWidth; m.classList.add("mi");
      swapRender.u=setTimeout(()=>{ m.classList.remove("mi"); const L=document.getElementById("list"); if(L) L.classList.remove("go"); },210);
    }
  });
}
/* Ném pack THÔ của gachatool.com (zip / rar / thư mục) vào thế giới GachaTool: main.js chuẩn hoá
   thành Data-Collab/<Vùng>/<Bản>/<loại>, ở đây chỉ báo cáo lại từng gói + nhảy tới gói nhiều file nhất.
   Tách thành hàm riêng để handler drag-drop gọn và nghiệm thu gọi đúng đường đi thật của giao diện. */
function gachaIngest(paths){
  return API.importGacha(S.region, paths).then(r=>{
    if(r.error){ toastErr(r.error); return r; }
    const t=UI[S.lang];
    const rows=(r.zips||[]).map(z=>({ t:String(z.zip||"").replace(/\.zip$/i,""),
      s:regionName(z.region),
      n:[z.added?"+"+z.added:"", z.updated?"↻"+z.updated:"", z.identical?"✓"+z.identical:""].filter(Boolean).join(" ") }));
    const m=[];
    const fails=(r.failed||[]).map(f=>`⚠ ${typeof f==="string"?f:`${f.name}: ${(t.gErr||{})[f.code]||f.code}`}`);
    fails.slice(0,3).forEach(x=>m.push(x)); if(fails.length>3) m.push(`⚠ +${fails.length-3}`);
    const u=r.unofficial;
    if(u){
      const uc=(u.added?u.added.length:0)+(u.updated?u.updated.length:0)+(u.zips?u.zips.length:0);
      if(uc) m.push(`↗ ${uc} ${t.redirected}`);
      if(u.failed&&u.failed.length) m.push(`⚠ ${u.failed.length} ${t.failed}`);
    }
    const addedCount=Array.isArray(r.added)?r.added.length:(r.added||0);
    const updatedCount=Array.isArray(r.updated)?r.updated.length:(r.updated||0);
    const top=(r.zips||[]).slice().sort((a,b)=>(b.added+b.updated)-(a.added+a.updated))[0];
    toast({title:`${t.gachaImp}: ${addedCount+updatedCount}`, rows, detail:m.join("\n"), compact:true}, false, rows.length?"ok":undefined);
    reload().then(()=>{
      if(top && top.region && gRegions().includes(top.region)){ S.region=top.region; syncEd(); S.area=""; }
      render();
    });
    return r;
  });
}
if(API){
  const dz=$("dz"); let dc=0;
  const hasFiles = e => e.dataTransfer && [...e.dataTransfer.types].includes("Files");
  const dropKind = () => isSpecial(S.region) ? (SPECIAL_KINDS.includes(S.kind) ? S.kind : "tele") : isOther(S.region) ? S.kind : isUnofficial(S.region) ? S.kind : S.kind;
  const dropDest = () => isFlat(S.region) ? `${rname()} / ${kindText(S.region,dropKind())}` : ISG() ? `${rname()} / ${S.ed||"Toàn vùng"}` : `${rname()} / ${LANGS[S.lang]} / ${kindText(S.region,dropKind())}`;
  window.addEventListener("dragenter",e=>{ if(!hasFiles(e)) return; e.preventDefault(); dc++; const t=UI[S.lang];
    dz.innerHTML = isUnofficial(S.region) ? `${t.dropManual}<small>${esc(dropDest())}</small><small>${t.unoffHint}</small>` : ISG() ? `${t.dropAuto}<small>${esc(t.gachaDropTo)}: ${esc(dropDest())}</small><small>${t.gachaHint}</small>` : `${t.dropAuto}<small>${t.dropLoose}: ${esc(dropDest())}</small><small>${t.dropHint}</small>`; if(dz.hidden || dz.classList.contains("closing")) ecOpen(dz); });
  window.addEventListener("dragover",e=>{ if(hasFiles(e)) e.preventDefault(); });
  window.addEventListener("dragleave",e=>{ if(!hasFiles(e)) return; dc=Math.max(0,dc-1); if(!dc && !dz.hidden) ecClose(dz); });
  window.addEventListener("drop",e=>{
    e.preventDefault(); dc=0; if(!dz.hidden) ecClose(dz); if(!hasFiles(e)) return;
    const paths=[...e.dataTransfer.files].map(f=>API.pathOf(f)).filter(Boolean); if(!paths.length) return;
    /* Thế giới GachaTool: pack THÔ của gachatool.com được chuẩn hoá vào Data-Collab theo cấu trúc thư mục,
       KHÔNG soi tên zip, KHÔNG đòi chữ ký, và vì cây ấy nằm ngoài data/ nên không thể đụng dữ liệu chính thức. */
    if(ISGR(S.region)){ gachaIngest(paths); return; }
    API.importFiles(S.region,S.lang,dropKind(),paths).then(r=>{
      if(r.error){ toastErr(r.error); return; }
      const t=UI[S.lang], all=REGIONS.concat([SPECIAL,OTHER,UNOFFICIAL,UNOFFICIAL_AA]);
      const cut=(arr,n)=>arr.slice(0,n).join(", ")+(arr.length>n?` +${arr.length-n}`:"");
      // Mỗi gói 1 dòng: tên file zip (để nhận ra file nào) + nơi nó được xếp vào (vùng › ngôn ngữ › loại) + số file thêm / cập nhật
      const rows=(r.zips||[]).map(z=>{
        const rn=(all.find(x=>x.id===z.region)||{n:{[S.lang]:z.region}}).n[S.lang];
        return { t:String(z.zip||"").replace(/\.(zip|rar)$/i,""), s:[rn, z.lang?LANGS[z.lang]:null, kindText(z.region,z.kind)].filter(Boolean).join(" › "), n:[z.added?`+${z.added}`:"", z.updated?`↻${z.updated}`:""].filter(Boolean).join(" ") };
      });
      const redir=(r.zips||[]).filter(z=>z.redirected).map(z=>z.zip);
      // Bundle web (zip chứa zip): nói rõ file nào được bóc thành bao nhiêu gói con, kẻo tưởng app bỏ qua file đó
      const bund=(r.bundled||[]).map(b=>`📦 ${String(b.zip).replace(/\.zip$/i,"")} → ${b.inner} ${t.bundleInner}`);
      const zf=r.zipFailed||[], zfix=t.zipFix||{};
      const fails=zf.map(z=>`${z.zip}: ${t.zipErr[z.code]||z.code}`);
      const m=[];
      if(redir.length) m.push(`↗ ${cut(redir,2)} ${t.redirected}`);
      bund.slice(0,2).forEach(x=>m.push(x)); if(bund.length>2) m.push(`📦 +${bund.length-2}`);
      fails.slice(0,3).forEach(x=>m.push(x)); if(fails.length>3) m.push(`+${fails.length-3}`);
      if(r.added.length) m.push(`${t.added}: ${cut(r.added,3)}`);
      if(r.updated.length) m.push(`${t.updated}: ${cut(r.updated,3)}`);
      if(r.failed.length) m.push(`${t.failed}: ${cut(r.failed,3)}`);
      const firstCode = zf.length ? zf[0].code : null;
      const hint = firstCode ? (zfix[firstCode] || "") : "";
      // Nhảy tới nơi vừa nhập (chỉ khi cùng ngôn ngữ đang xem, vì ngôn ngữ cũng là ngôn ngữ giao diện)
      const hit = [...(r.zips||[])].reverse().find(z=>!z.lang || z.lang===S.lang);
      if(hit){ S.region=hit.region; S.kind=hit.kind; }
      // Tiêu đề = hành động ("Đã nhập gói dữ liệu: 11"); không có gói zip nào thành công thì dòng đầu (lỗi / file lẻ) làm tiêu đề
      const onlyFail = !rows.length && !r.added.length && !r.updated.length && zf.length>0;
      const title = rows.length ? `${t.imp}: ${rows.length}` : onlyFail ? zf[0].zip : (m.shift()||"");
      const detail = onlyFail ? ([t.zipErr[zf[0].code]||zf[0].code].concat(fails.slice(1,3), zf.length>3?[`+${zf.length-3}`]:[]).join("\n")) : m.join("\n");
      toast({title, rows, detail, hint, compact:true}, false, rows.length ? "ok" : onlyFail ? "err" : undefined); reload();
    });
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && $("toolSw") && $("toolSw").classList.contains("open")){ closeToolPop(); return; }
    if(e.key==="Escape" && S.pickOpen){ S.pickOpen=false; render(); return; }
    // màn tải file không còn là .modal nữa -> Escape đóng bảng chọn vùng nhanh trước, rồi mới đóng màn tải
    if(e.key==="Escape" && syncOpen()){ if(SY.isRailOpen && SY.isRailOpen()){ SY.closeRail(false, true); return; } closeSync(); return; }
    const mo=$("modal");
    if(!mo || mo.hidden || mo.classList.contains("closing")) return;
    if(e.key==="Escape"){ ecClose(mo); }
    else if(e.key==="Enter" && e.target.id==="renameInput"){ e.preventDefault(); const v=e.target.value.trim(); saveRename(v===RN.orig?"":v); }
  });
  API.namesGet().then(n=>{ NAMES=n||{}; render(); window.splashLog&&splashLog("load display names"); });
  $("openData").hidden=false; window.splashLog&&splashLog("connect launcher api");
  /* khởi động nhanh: vẽ ngay từ danh sách file đã lưu lần trước, quét thật chạy nền rồi chỉ vẽ lại nếu có thay đổi */
  let cached = false;
  try{ const c=localStorage.getItem(scanCacheKey()); if(c){ const csh=normScan(JSON.parse(c)); _scanKey=c; setWorlds(csh); ensureSel(); render(); cached=true; window.splashLog&&splashLog("restore cached index"); } }catch(e){}
  // Có index lưu sẵn -> chờ đồng bộ xong build ui rồi tắt màn khởi động NGAY, không bắt người dùng chờ quét lại
  if(cached) queueMicrotask(()=>window.splashHide&&splashHide());
  reload().then(()=>{ window.splashLog&&splashLog("scan data files"); try{ if(_scanKey) localStorage.setItem(scanCacheKey(),_scanKey); }catch(e){} }).finally(()=>{ if(!cached) window.splashHide&&splashHide(); });
  /* Quét lại khi quay lại app, nhưng ĐỢI cửa sổ vẽ xong đã: data:scan chạy đồng bộ trong tiến trình chính, nếu chạy ngay lúc focus (vd. mở lại từ thu nhỏ) thì cửa sổ bị đơ và hiện khung TRẮNG */
  { let _ft=0; window.addEventListener("focus",()=>{ clearTimeout(_ft); _ft=setTimeout(()=>{ if(!document.hidden && Date.now()-_lastScanAt>=15000) reload(); },1200); }); }
  if(API.syncList) $("syncBtn").hidden=false;
  const triggerAutoMissing = () => {
    if(_autoSyncRan || !API || !API.syncCheck || !SYNC.autoMissing || SYNC.busy) return;
    if(document.documentElement.dataset.tour === "1") return;
    const w=$("ecWelcome"), p=$("ecPick");
    if((w && !w.hidden) || (p && !p.hidden)) return;
    _autoSyncRan = true;
    API.syncCheck("missing", false).catch(()=>{});
  };
  window.ecAutoSyncIfReady = triggerAutoMissing;
  if(API.syncConfigGet){
    API.syncConfigGet().then(cfg=>{
      if(!cfg) return;
      SYNC.autoMissing = cfg.autoMissing !== false;
      const savedLang = lsGet("ecLang", null);
      if(savedLang && LANGS[savedLang]){
        const needFirstKick = !cfg.lang && SYNC.autoMissing && !!lsGet("ecWelcome", 0);
        if(cfg.lang !== savedLang && API.syncConfigSet){
          API.syncConfigSet({ lang: savedLang }).then(()=>{ if(needFirstKick) triggerAutoMissing(); });
        } else if(needFirstKick){
          triggerAutoMissing();
        }
      }
      if(syncOpen()) renderSync();
    }).catch(()=>{});
  }
  /* màn tải file: gõ tìm thì gộp 140ms rồi vẽ lại, giữ nguyên con trỏ (renderSync tự hoàn tiêu điểm) */
  { const sv=$("syncView"); let _sqt=0;
    if(sv) sv.addEventListener("input",e=>{ const q=e.target; if(!q || q.id!=="syq") return; SY.q=q.value; clearTimeout(_sqt); _sqt=setTimeout(()=>renderSync(),140); }); }
  if(API.onSync) API.onSync(ev=>{
    if(!ev.collab && ev.channel && ev.channel!==CHANNEL) return;
    const t=UI[S.lang];
    if(ev.phase==="checking" || ev.phase==="downloading"){ if(!!ev.collab!==!!SYNC.collab) return; SYNC.prog=ev; updProg(); return; }
    if(ev.phase==="done"){
      SYNC.prog=null; updProg();
      const up=ev.updated||[], fl=ev.failed||[];
      if(up.length || fl.length){
        // Chỉ hiện số lượng + vài tên đầu (dạng chip, thừa thì "+N"); lỗi thì liệt kê tối đa 5 dòng
        const fm=fl.map(f=>`⚠ ${f.name}: ${f.error}`), fshow=fm.slice(0,5); if(fm.length>5) fshow.push(`… +${fm.length-5}`);
        if(up.length) toast({title:`${t.syncDone}: ${up.length}`, items:up, detail:fshow.join("\n")}, false, fl.length?"err":undefined);
        else toast({title:fshow[0], detail:fshow.slice(1).join("\n")}, false, "err");
      }
      const didRefresh = syncOpen() && !SYNC.busy && !!ev.collab===!!SYNC.collab;
      if(didRefresh){ const pr=syncRefresh(false); if(up.length || fl.length) Promise.resolve(pr).finally(()=>setTimeout(reload,250)); }
      else if(up.length || fl.length) reload();
    }
  });
  if(API.onAppUpdate){ API.onAppUpdate(auEvent); API.appUpdateState().then(auEvent); }
  syncToolSw();
  $("gear").hidden=false; Promise.all([API.uniGet("uni"), API.uniGet("waku")]).then(([u,w])=>{ UNI=u; DIRS.uni=u; DIRS.waku=w; if(TOOL!=="anti" && !DIRS[TOOL].exists) autoLinkDir(TOOL); }); }
render();
// Giải mã trước icon vùng đất (.rico) lúc mới mở để lần cuộn sidebar đầu tiên không khựng vì decode PNG mask
setTimeout(()=>{ try{ document.querySelectorAll("#regs .rico").forEach(el=>{ const m=getComputedStyle(el).getPropertyValue("--m").match(/data:image\/[^"')]+/); if(m){ const im=new Image(); im.src=m[0]; if(im.decode) im.decode().catch(()=>{}); } }); }catch{} }, 0);
// Báo tương tác cuộn/kéo về main process để slicer tạm nhường CPU khi data:scan đang chạy nền lúc mới vào app
if(API && API.uiBeat){ let lastBeat=0; const beat=()=>{ const now=Date.now(); if(now-lastBeat<180) return; lastBeat=now; API.uiBeat(); };
  window.addEventListener("wheel",beat,{passive:true}); window.addEventListener("pointerdown",beat,{passive:true});
  const side=document.querySelector("aside"); if(side) side.addEventListener("scroll",beat,{passive:true}); }
if(window.splashLog){ if(!API) splashLog("launcher api","n/a"); splashLog("build ui"); }
if(!API && window.splashHide) splashHide();

/* Phím ↑ / ↓: chuyển mục ở thanh bên (các vùng đất, Mục Khác, File Không Chính Thức) */
document.addEventListener("keydown",e=>{
  if(e.defaultPrevented || (e.key!=="ArrowUp" && e.key!=="ArrowDown") || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const t=e.target;
  if(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||""))) return;   // đang gõ / kéo thanh trượt / chọn trong danh sách
  if(document.querySelector(".modal:not([hidden]),#syncView:not([hidden]),#ecPick:not([hidden]),#themePanel:not([hidden]),#langPop:not([hidden]),#toolPop:not([hidden]),.ddp") || document.getElementById("splash") || S.pickOpen || S.regsBusy) return;
  const list=[...document.querySelectorAll("#regs .reg"), $("unoff")].filter(b=>b && !b.hidden && b.offsetParent);
  if(list.length<2 || (S.regsCollapsed && !window.matchMedia("(max-width:760px)").matches)) return;   // danh sách đang thu gọn thì để phím cuộn trang như cũ
  e.preventDefault();
  const cur=list.findIndex(b=>b.dataset.r===S.region), step=e.key==="ArrowDown"?1:-1;
  const next=list[cur<0?0:Math.max(0,Math.min(list.length-1,cur+step))];
  // mục đầu / cuối: kéo thanh bên kịch lên trên / xuống dưới (kể cả khi bấm tiếp lúc đã ở đầu / cuối)
  const side=document.querySelector("aside"), edge=next===list[0]?"top":next===list[list.length-1]?"bottom":null;
  const snap=()=>{ if(edge) side.scrollTo({top:edge==="top"?0:side.scrollHeight, behavior:document.documentElement.dataset.motion==="off"?"auto":"smooth"}); };
  if(next.dataset.r===S.region){ snap(); return; }   // đã ở đầu / cuối danh sách
  const hadFocus=t && t.closest && t.closest("aside"), id=next.dataset.r;
  next.click();
  const now=document.querySelector(`aside button[data-r="${id}"]`);
  if(now){ if(hadFocus) now.focus({preventScroll:true}); if(edge) snap(); else now.scrollIntoView({block:"nearest"}); }
});

/* Phím ← / →: chuyển tab loại file (File tổng, File chia lẻ, Điểm tele, ...) */
document.addEventListener("keydown",e=>{
  if(e.defaultPrevented || (e.key!=="ArrowLeft" && e.key!=="ArrowRight") || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const t=e.target;
  if(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||""))) return;
  if(document.querySelector(".modal:not([hidden]),#syncView:not([hidden]),#ecPick:not([hidden]),#themePanel:not([hidden]),#langPop:not([hidden]),#toolPop:not([hidden]),.ddp") || document.getElementById("splash") || S.pickOpen) return;
  const gm=ISGR(S.region), list=[...document.querySelectorAll(gm ? "#kfilter button[data-k]" : "#tabs > button[data-k]")];
  if(list.length<2) return;
  e.preventDefault();
  const cur=list.findIndex(b=>b.dataset.k===S.kind), step=e.key==="ArrowRight"?1:-1;
  const next=list[cur<0?0:Math.max(0,Math.min(list.length-1,cur+step))];
  if(next.dataset.k===S.kind) return;   // đã ở tab đầu / cuối
  const hadFocus=t && t.closest && t.closest(gm?"#kfilter":"#tabs"), id=next.dataset.k;
  next.click();
  if(hadFocus){ const now=document.querySelector(`${gm?"#kfilter button":"#tabs > button"}[data-k="${id}"]`); if(now) now.focus({preventScroll:true}); }
});
