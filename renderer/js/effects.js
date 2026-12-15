/* ===== Hiệu ứng avatar theo vùng đất ===== */
(()=>{
const cv=document.getElementById("fxc"); if(!cv||!cv.getContext) return;
const ctx=cv.getContext("2d"), W=84, C=W/2, R=21, root=document.documentElement;
const dpr=Math.min(window.devicePixelRatio||1,1.5); cv.width=cv.height=Math.round(W*dpr); ctx.scale(dpr,dpr);
const rnd=(a,b)=>a+Math.random()*(b-a), cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const rm=matchMedia("(prefers-reduced-motion: reduce)");
const light=()=>root.dataset.mode==="light";

/* Cache parse màu "r,g,b" -> [r,g,b] để tránh split/map mỗi frame */
const rgbCache=new Map();
const getRgb=c=>{ let v=rgbCache.get(c); if(!v){ v=c.split(",").map(Number); if(rgbCache.size>64) rgbCache.clear(); rgbCache.set(c,v); } return v; };
const rgba=(c,a)=>{ let [r,g,b]=getRgb(c); if(light()){ r*=.62; g*=.62; b*=.62; } return `rgba(${r|0},${g|0},${b|0},${cl(a,0,1).toFixed(3)})`; };

/* Cache sprite phát sáng (offscreen canvas 64x64) thay cho createRadialGradient mỗi frame */
const glowCache=new Map();
const getGlowSprite=(c,isL)=>{
 const key=c+"|"+(isL?1:0); let sp=glowCache.get(key);
 if(!sp){ if(glowCache.size>48) glowCache.clear();
  sp=document.createElement("canvas"); sp.width=sp.height=64;
  const x=sp.getContext("2d"), g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,rgba(c,1)); g.addColorStop(1,rgba(c,0));
  x.fillStyle=g; x.fillRect(0,0,64,64); glowCache.set(key,sp);
 }
 return sp;
};
const glow=(x,y,rad,c,a)=>{
 const al=cl(a,0,1); if(al<=.003||rad<=0) return;
 const prev=ctx.globalAlpha; ctx.globalAlpha=prev*al;
 ctx.drawImage(getGlowSprite(c,light()),x-rad,y-rad,rad*2,rad*2);
 ctx.globalAlpha=prev;
};
const env=p=>Math.sin(Math.PI*cl(p.t/p.life,0,1));

/* Cache gradient nhạt dần dọc vệt hạt (toạ độ gốc, alpha 1 -> 0) thay cho createLinearGradient mỗi hạt mỗi frame.
   Vệt vẽ trong hệ toạ độ đã translate/rotate nên chỉ cần vài dozen object cho cả vùng. Độ mờ của hạt đặt qua
   globalAlpha: alpha nội suy tuyến tính nên (1-t)*f cho ra đúng hệt rgba(c,f) -> rgba(c,0) như bản cũ.
   axis 0 = đuôi hướng -x (vệt gió, sao băng), axis 1 = đuôi hướng +y (khói bay lên). */
const gradCache=new Map();
const gradTail=(c,len,axis)=>{
 const L=Math.max(1,Math.round(len)), k=c+"|"+axis+"|"+L+"|"+(light()?1:0); let g=gradCache.get(k);
 if(!g){ if(gradCache.size>64) gradCache.clear();
  g=ctx.createLinearGradient(0,0,axis?0:-L,axis?L:0);
  g.addColorStop(0,rgba(c,1)); g.addColorStop(1,rgba(c,0)); gradCache.set(k,g); }
 return g;
};

/* mỗi loại hạt: init(o) trả về hạt, draw(p) vẽ. Vị trí/ vận tốc cập nhật chung ở vòng lặp */
const K={
 seed:{ /* hạt bồ công anh bay theo gió (nhẹ: 4 tia cố định, không tính sin/cos mỗi frame) */
  init:o=>({x:-6,y:rnd(10,74),vx:rnd(26,44),vy:rnd(-5,5),ph:rnd(0,6),life:2.6,c:o.c}),
  draw(p){ const a=env(p)*.92, x=p.x, y=p.y; ctx.strokeStyle=rgba(p.c,a); ctx.lineWidth=.85; ctx.beginPath();
   ctx.moveTo(x,y); ctx.lineTo(x-2.8,y-2.4); ctx.moveTo(x,y); ctx.lineTo(x-1,y-3.4); ctx.moveTo(x,y); ctx.lineTo(x+1.3,y-3.3); ctx.moveTo(x,y); ctx.lineTo(x+2.9,y-2.1); ctx.stroke();
   ctx.fillStyle=rgba(p.c,a); ctx.beginPath(); ctx.arc(x,y,1,0,6.2832); ctx.fill(); },
  upd(p,dt){ p.y+=Math.sin(p.t*2.4+p.ph)*9*dt; } },
 snow:{
  init:o=>({x:rnd(0,W),y:-4,vx:rnd(-4,4),vy:rnd(10,22)*(o.fast||1),r:rnd(.8,2),ph:rnd(0,6),life:5,c:o.c}),
  draw(p){ const a=cl(Math.min(p.y/10,(W-p.y)/12),0,1)*.9; ctx.fillStyle=rgba(p.c,a); ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.2832); ctx.fill();
   if(light()){ ctx.strokeStyle=`rgba(90,140,200,${(a*.5).toFixed(3)})`; ctx.lineWidth=.5; ctx.stroke(); } },
  upd(p,dt){ p.x+=Math.sin(p.t*1.8+p.ph)*8*dt; if(p.y>W+4) p.t=p.life; } },
 blizz:{ /* bão tuyết: vệt trắng ngắn bay nhanh */
  init:o=>({x:-12,y:rnd(2,80),vx:rnd(120,180),vy:rnd(8,24),len:rnd(8,15),life:.8,c:o.c}),
  draw(p){ const a=env(p)*.8; ctx.strokeStyle=rgba(p.c,a); ctx.lineWidth=1; ctx.lineCap="round"; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.len,p.y-p.len*.15); ctx.stroke(); } },
 ember:{ /* tàn lửa / đom đóm bay lên */
  init:o=>({x:rnd(12,72),y:rnd(58,W+2),vx:rnd(-6,6),vy:-rnd(14,30)*(o.slow||1),r:rnd(.8,1.9)*(o.big||1),ph:rnd(0,6),life:rnd(1.8,3),sway:o.sway||0,c:o.c}),
  draw(p){ const a=env(p); glow(p.x,p.y,p.r*3.2,p.c,a*.45); ctx.fillStyle=rgba(p.c,a); ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.2832); ctx.fill(); },
  upd(p,dt){ if(p.sway) p.x+=Math.sin(p.t*2+p.ph)*p.sway*dt; } },
 star:{ /* sao lấp lánh 4 cánh */
  init:o=>{ const an=rnd(0,6.28), r=Math.sqrt(rnd(16,C*C*.95)); return {x:C+Math.cos(an)*r,y:C+Math.sin(an)*r,vx:0,vy:0,s:rnd(2,4.2),life:rnd(1,1.7),c:o.c}; },
  draw(p){ const e=env(p), s=p.s*e; if(s<.2) return; ctx.fillStyle=rgba(p.c,.95*e); ctx.beginPath();
   ctx.moveTo(p.x,p.y-s); ctx.quadraticCurveTo(p.x,p.y,p.x+s,p.y); ctx.quadraticCurveTo(p.x,p.y,p.x,p.y+s); ctx.quadraticCurveTo(p.x,p.y,p.x-s,p.y); ctx.quadraticCurveTo(p.x,p.y,p.x,p.y-s); ctx.fill(); } },
 bolt:{ /* tia sét */
  init:o=>{ const a=rnd(0,6.28), b=a+Math.PI+rnd(-.8,.8), pts=[]; const n=7;
   for(let i=0;i<=n;i++){ const u=i/n, an=a+(b-a)*u, rr=38-Math.sin(u*Math.PI)*rnd(14,28); pts.push([C+Math.cos(an)*rr+rnd(-3,3),C+Math.sin(an)*rr+rnd(-3,3)]); }
   return {x:0,y:0,vx:0,vy:0,pts,life:.22,c:o.c}; },
  draw(p){ const fl=Math.random()<.35?.4:1, e=cl(1-p.t/p.life,0,1)*fl; ctx.lineJoin="round"; ctx.lineCap="round";
   ctx.beginPath(); p.pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));
   ctx.strokeStyle=rgba(p.c,.35*e); ctx.lineWidth=4; ctx.stroke();
   ctx.strokeStyle=light()?rgba(p.c,e):`rgba(255,255,255,${e.toFixed(3)})`; ctx.lineWidth=1.1; ctx.stroke(); } },
 bubble:{
  init:o=>({x:rnd(8,76),y:W+3,vx:0,vy:-rnd(14,28),r:rnd(1.5,3.6),ph:rnd(0,6),life:rnd(3,4.5),c:o.c}),
  draw(p){ const a=cl(Math.min((W-p.y)/12,p.y/12),0,1); ctx.strokeStyle=rgba(p.c,.85*a); ctx.lineWidth=.9; ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.2832); ctx.stroke();
   ctx.fillStyle=rgba("255,255,255",.7*a); ctx.beginPath(); ctx.arc(p.x-p.r*.35,p.y-p.r*.35,p.r*.25,0,6.2832); ctx.fill(); },
  upd(p,dt){ p.x+=Math.sin(p.t*3+p.ph)*9*dt; } },
 ring:{ /* vòng sóng lan ra */
  init:o=>({x:C,y:C,vx:0,vy:0,life:1.7,c:o.c}),
  draw(p){ const u=p.t/p.life; ctx.strokeStyle=rgba(p.c,(1-u)*.75); ctx.lineWidth=1.6*(1-u)+.4; ctx.beginPath(); ctx.arc(C,C,R+1+u*17,0,6.2832); ctx.stroke(); } },
 smoke:{ /* khói hương: dải mảnh uốn lượn bay lên (1 path + linearGradient) */
  init:o=>({x:rnd(20,64),y:W+4,vx:0,vy:-rnd(9,15),ph:rnd(0,6),len:rnd(26,42),a:rnd(.4,.7),w:rnd(1.1,2),amp:rnd(2.5,5.5),life:rnd(4.2,5.6),c:o.c}),
  draw(p){ const f=env(p)*p.a, N=10; if(f<=.01) return;
   ctx.save(); ctx.translate(0,p.y); ctx.globalAlpha=f;                        // đuôi nằm dưới, gốc ở đầu trên của dải
   ctx.lineCap="round"; ctx.lineWidth=p.w; ctx.strokeStyle=gradTail(p.c,p.len,1); ctx.beginPath();
   for(let i=0;i<=N;i++){ const ya=p.y+i*p.len/N, y0=i*p.len/N, x0=p.x+Math.sin(ya*.085+p.ph+p.t*1.3)*p.amp*(1+(W-ya)/W); i?ctx.lineTo(x0,y0):ctx.moveTo(x0,y0); }
   ctx.stroke(); ctx.restore(); } },
 boat:{ /* thuyền nan trôi trên mặt nước */
  init:o=>({x:-18,y:W*.74,vx:rnd(7,9.5),vy:0,ph:rnd(0,6),life:(W+40)/8+2,c:o.c}),
  draw(p){ const f=cl(Math.min((p.x+16)/14,(W+18-p.x)/14),0,1), bob=Math.sin(p.t*1.9+p.ph)*.9, tilt=Math.sin(p.t*1.5+p.ph)*.05;
   ctx.save(); ctx.translate(p.x,p.y);
   ctx.fillStyle=rgba("120,200,185",.16*f); ctx.beginPath(); ctx.ellipse(0,9.5,13,2.2,0,0,6.2832); ctx.fill();   // bóng dưới nước
   ctx.strokeStyle=rgba("200,240,230",.5*f); ctx.lineWidth=.8; ctx.lineCap="round";                               // sóng lăn tăn phía sau
   for(let k=0;k<3;k++){ ctx.globalAlpha=(1-k/3)*.7; ctx.beginPath(); ctx.ellipse(-13-k*5,7.2+bob*.3,2.6+k*1.6,1.1+k*.3,0,-1.2,1.2); ctx.stroke(); } ctx.globalAlpha=1;
   ctx.translate(0,bob); ctx.rotate(tilt);
   ctx.strokeStyle=rgba("110,80,52",f); ctx.lineWidth=1.1; ctx.beginPath(); ctx.moveTo(9,1); ctx.lineTo(16,-8); ctx.stroke();   // sào chống
   ctx.fillStyle=rgba("206,154,98",f); ctx.beginPath(); ctx.moveTo(-13,-2.4); ctx.quadraticCurveTo(-8,6.4,0,6.4); ctx.quadraticCurveTo(8,6.4,13,-2.4); ctx.quadraticCurveTo(6,-.6,0,-.6); ctx.quadraticCurveTo(-6,-.6,-13,-2.4); ctx.fill();   // thân thuyền
   ctx.fillStyle=rgba("132,92,58",f); ctx.beginPath(); ctx.moveTo(-5.5,-.8); ctx.quadraticCurveTo(-.5,-10,5.5,-.8); ctx.closePath(); ctx.fill();   // mui thuyền
   ctx.fillStyle=rgba("92,62,40",f*.9); ctx.fillRect(-.6,-4.2,1.2,3.4);
   glow(-12.5,-3.6,6,"255,214,140",.55*f); ctx.fillStyle=rgba("255,226,160",f); ctx.beginPath(); ctx.arc(-12.5,-3.6,1,0,6.2832); ctx.fill();   // đèn lồng ở mũi
   ctx.restore(); } },
 wave:{ /* gợn nước */
  init:o=>({x:rnd(-4,W-16),y:rnd(W*.58,W*.94),vx:rnd(2,5),vy:0,len:rnd(10,20),a:rnd(.3,.5),life:rnd(3,4.4),c:o.c}),
  draw(p){ ctx.strokeStyle=rgba(p.c,env(p)*p.a); ctx.lineWidth=.9; ctx.lineCap="round"; ctx.beginPath();
   for(let i=0;i<=8;i++){ const x=p.x+i*p.len/8, y=p.y+Math.sin(x*.42+p.t*2.2)*.9; i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke(); } },
 mist:{ /* sương mù trôi */
  init:o=>({x:-18,y:rnd(24,62),vx:rnd(7,13),vy:0,r:rnd(20,30),life:5.5,a:o.a||.2,c:o.c}),
  draw(p){ glow(p.x,p.y,p.r,p.c,env(p)*p.a); } },
 shoot:{ /* sao băng */
  init:o=>({x:rnd(46,W),y:rnd(-4,12),vx:-rnd(80,110),vy:rnd(55,75),life:.8,c:o.c}),
  draw(p){ const e=env(p), L=.2, dx=-p.vx*L, dy=-p.vy*L, ln=Math.hypot(dx,dy); if(e<=.01) return;
   ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(Math.atan2(dy,dx)); ctx.globalAlpha=e;
   ctx.strokeStyle=gradTail(p.c,ln,0); ctx.lineWidth=1.4; ctx.lineCap="round";
   ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(-ln,0); ctx.stroke(); ctx.restore(); } },
 orbit:{ /* hạt quay quanh avatar */
  init:o=>({x:C,y:C,vx:0,vy:0,an:rnd(0,6.28),w:(Math.random()<.5?-1:1)*rnd(1,2),rr:R+rnd(3,9),r:rnd(1,2),life:3,c:o.c}),
  draw(p){ const a=env(p); glow(p.x,p.y,p.r*3,p.c,a*.4); ctx.fillStyle=rgba(p.c,a); ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.2832); ctx.fill(); },
  upd(p,dt){ p.an+=p.w*dt; p.x=C+Math.cos(p.an)*p.rr; p.y=C+Math.sin(p.an)*p.rr; } },
 leaf:{ /* lá / cánh hoa rơi xoay (hoặc bay ngang theo gió khi wind:1) */
  init:o=>o.wind?{x:-6,y:rnd(10,74),vx:rnd(26,44),vy:rnd(-5,5),rot:rnd(0,6),vr:rnd(-2.8,2.8),ph:rnd(0,6),life:2.6,sz:o.sz||1,wind:1,c:o.c}:{x:rnd(6,78),y:-4,vx:rnd(-6,6),vy:rnd(14,26),rot:rnd(0,6),vr:rnd(-3,3),ph:rnd(0,6),life:4,sz:o.sz||1,c:o.c},
  draw(p){ const a=p.wind?env(p)*.9:cl(Math.min(p.y/10,(W-p.y)/12),0,1)*.95; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.scale(1,Math.abs(Math.cos(p.t*2+p.ph))*.6+.4);
   ctx.fillStyle=rgba(p.c,a); ctx.beginPath(); ctx.ellipse(0,0,3.2*p.sz,1.5*p.sz,0,0,6.2832); ctx.fill(); ctx.restore(); },
  upd(p,dt){ p.rot+=p.vr*dt; if(p.wind){ p.y+=Math.sin(p.t*2.2+p.ph)*9*dt; if(p.x>W+6) p.t=p.life; } else{ p.x+=Math.sin(p.t*1.7+p.ph)*10*dt; if(p.y>W+4) p.t=p.life; } } },
 cube:{ /* khối lập phương nổi - lãnh địa của Chấp Chính Không Gian */
  init:o=>({x:rnd(6,78),y:W+4,vx:rnd(-5,5),vy:-rnd(7,16),s:rnd(2.4,6),ph:rnd(0,6),gold:Math.random()<.3,life:rnd(4,6),c:o.c}),
  draw(p){ const e=cl(Math.min(p.t/.6,(p.life-p.t)/.8,1),0,1), s=p.s*e, x=p.x, y=p.y+Math.sin(p.t*1.6+p.ph)*1.5; if(s<.3) return;
   const col=p.gold?"232,188,86":"196,218,255";
   const face=(pts,a)=>{ ctx.fillStyle=rgba(col,a*e); ctx.beginPath(); pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])); ctx.closePath(); ctx.fill(); ctx.strokeStyle=rgba("232,188,86",.8*e); ctx.lineWidth=.6; ctx.stroke(); };
   face([[x,y-s],[x+s,y-s/2],[x,y],[x-s,y-s/2]],.7); face([[x-s,y-s/2],[x,y],[x,y+s],[x-s,y+s/2]],.4); face([[x,y],[x+s,y-s/2],[x+s,y+s/2],[x,y+s]],.22); } },
 shark:{ /* sinh vật pha lê phát sáng bơi ngang qua */
  init:o=>{ const d=Math.random()<.5?1:-1, v=rnd(16,24); return {x:d>0?-26:W+26,y:rnd(22,62),vx:d*v,vy:rnd(-3,3),d,sc:rnd(.85,1.15),ph:rnd(0,6),life:(W+52)/v+.3,c:o.c}; },
  draw(p){ const N=14, L=22*p.sc, d=p.d, e=cl(Math.min((p.x+20)/20,(W+20-p.x)/20),0,1); if(e<=0) return;
   const sp=[], wd=[]; for(let i=0;i<=N;i++){ const u=i/N; sp.push([p.x-d*u*L,p.y+Math.sin(p.t*5-u*4+p.ph)*2.6*u*u*p.sc]); wd.push(3.4*p.sc*Math.pow(Math.sin(Math.PI*Math.pow(u,.7)),.9)); }
   glow(sp[5][0],sp[5][1],15,p.c,.32*e);
   ctx.fillStyle=rgba(p.c,.55*e); ctx.strokeStyle=rgba("150,235,255",.8*e); ctx.lineWidth=.8; ctx.lineJoin="round";
   const poly=a=>{ ctx.beginPath(); a.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])); ctx.closePath(); ctx.fill(); ctx.stroke(); };
   const body=[]; for(let i=0;i<=N;i++) body.push([sp[i][0],sp[i][1]-wd[i]]); for(let i=N;i>=0;i--) body.push([sp[i][0],sp[i][1]+wd[i]]);
   poly(body);
   poly([[sp[3][0],sp[3][1]-wd[3]],[sp[5][0]+d*1.5,sp[5][1]-wd[5]-4.6*p.sc],[sp[7][0],sp[7][1]-wd[7]]]);
   poly([[sp[3][0],sp[3][1]+wd[3]*.6],[sp[3][0]-d*7*p.sc,sp[3][1]+wd[3]+5*p.sc],[sp[5][0],sp[5][1]+wd[5]*.5]]);
   poly([sp[N-1],[sp[N][0]-d*4.5,sp[N][1]-6.5*p.sc],[sp[N][0]-d*2.4,sp[N][1]],[sp[N][0]-d*4.5,sp[N][1]+6.5*p.sc]]);
   ctx.strokeStyle=rgba("255,255,255",.45*e); ctx.lineWidth=.5; ctx.beginPath(); for(let i=1;i<N-2;i++){ const q=sp[i]; i===1?ctx.moveTo(q[0],q[1]):ctx.lineTo(q[0],q[1]); } ctx.stroke(); } },
 rock:{ /* đá nhỏ lơ lửng */
  init:o=>{ const pts=[]; for(let i=0;i<5;i++){ const an=i*1.2566+rnd(-.25,.25), r=rnd(.7,1.1); pts.push([Math.cos(an)*r,Math.sin(an)*r]); } return {x:rnd(4,80),y:rnd(8,76),vx:rnd(-4,4),vy:rnd(-5,3),rot:rnd(0,6),vr:rnd(-.8,.8),s:rnd(1.7,3.3),pts,life:rnd(5,8),c:o.c}; },
  draw(p){ const e=cl(Math.min(p.t/.8,(p.life-p.t)/.8,1),0,1); ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.beginPath(); p.pts.forEach((q,i)=>i?ctx.lineTo(q[0]*p.s,q[1]*p.s):ctx.moveTo(q[0]*p.s,q[1]*p.s)); ctx.closePath();
   ctx.fillStyle=rgba(p.c,.8*e); ctx.fill(); ctx.strokeStyle=rgba("200,232,252",.5*e); ctx.lineWidth=.5; ctx.stroke(); ctx.restore(); },
  upd(p,dt){ p.rot+=p.vr*dt; } },
 ore:{ /* quặng lóe sáng trong bóng tối */
  init:o=>{ const an=rnd(0,6.28), r=Math.sqrt(rnd(9,(R+8)*(R+8))); return {x:C+Math.cos(an)*r,y:C+Math.sin(an)*r,vx:0,vy:0,s:rnd(1.6,3.2),life:rnd(2.2,4),c:o.cs[(Math.random()*o.cs.length)|0]}; },
  draw(p){ const e=env(p), s=p.s; glow(p.x,p.y,s*3.4,p.c,e*.5); ctx.fillStyle=rgba(p.c,.95*e); ctx.beginPath(); ctx.moveTo(p.x,p.y-s); ctx.lineTo(p.x+s*.7,p.y); ctx.lineTo(p.x,p.y+s); ctx.lineTo(p.x-s*.7,p.y); ctx.closePath(); ctx.fill();
   if(e>.8){ ctx.strokeStyle=rgba("255,255,255",(e-.8)*4); ctx.lineWidth=.7; ctx.beginPath(); ctx.moveTo(p.x-s*1.8,p.y); ctx.lineTo(p.x+s*1.8,p.y); ctx.moveTo(p.x,p.y-s*1.8); ctx.lineTo(p.x,p.y+s*1.8); ctx.stroke(); } } },
 dust:{ /* bụi li ti lóe sáng */
  init:o=>({x:rnd(0,W),y:-2,vx:rnd(-3,3),vy:rnd(6,14),ph:rnd(0,6),life:7,c:o.c}),
  draw(p){ const a=cl(Math.min(p.y/10,(W-p.y)/12),0,1)*(.45+.5*Math.sin(p.t*5+p.ph)); ctx.fillStyle=rgba(p.c,a); ctx.fillRect(p.x,p.y,1.4,1.4); },
  upd(p){ if(p.y>W+2) p.t=p.life; } }
};

/* mỗi vùng: danh sách [loại hạt, số hạt mỗi giây, tuỳ chọn] */
const FX={
 Mondstadt:[["leaf",1.5,{c:"145,238,210",wind:1,sz:.9}],["seed",.9,{c:"220,252,244"}]],
 Dragonspine:[["snow",7,{c:"228,243,255"}],["star",.8,{c:"200,230,255"}]],
 Liyue:[["ember",3.2,{c:"246,188,74",slow:.7,big:1.1}],["star",2,{c:"255,218,120"}]],
 Inazuma:[["bolt",.6,{c:"182,140,255"}],["star",2,{c:"200,160,255"}]],
 Sumeru:[["ember",4,{c:"150,215,90",slow:.5,sway:10,big:1.2}],["leaf",.8,{c:"125,200,80"}]],
 Fontaine:[["bubble",3.5,{c:"110,185,255"}],["ring",.55,{c:"100,175,255"}]],
 Natlan:[["ember",10,{c:"255,118,58"}]],
 NodKrai:[["star",3,{c:"196,188,255"}],["shoot",.28,{c:"232,222,255"}],["mist",.25,{c:"170,160,245",a:.14}]],
 Snezhnaya:[["blizz",6,{c:"232,240,255"}],["snow",3,{c:"220,236,255",fast:1.4}]],
 Enkanomiya:[],
 WindrestPeak:[["leaf",1.3,{c:"185,235,255",wind:1,sz:.9}],["seed",1,{c:"255,236,150"}]],
 Chasm:[["ore",3.6,{cs:["130,235,255","255,205,100","185,205,255","120,250,200"]}]],
 ChenyuVale:[["boat",.08,{}],["wave",3.4,{c:"160,230,210"}],["mist",.25,{c:"170,225,200",a:.1}]],
 SeaOfBygoneEras:[["bubble",4.2,{c:"150,222,252"}],["ember",3,{c:"150,235,255",slow:.35,sway:7}],["shark",.2,{c:"192,162,255"}],["rock",.55,{c:"120,160,192"}],["star",1,{c:"205,175,255"}]],
 AncientSacredMountain:[["orbit",3.5,{c:"235,70,80"}],["ember",3,{c:"255,125,40"}]],
 TempleOfSpace:[],
 FrostMoon:[["star",3.2,{c:"205,225,250"}],["shoot",.3,{c:"240,228,190"}]],
 TeleportOculi:[["ring",.9,{c:"110,200,255"}],["orbit",3,{c:"120,210,255"}],["star",1.6,{c:"190,235,255"}]],
 Unofficial:[["star",2.4,{c:"255,190,90"}],["ember",2,{c:"255,176,70",slow:.7}]]
};

/* lớp nền vẽ trước hạt: Enkanomiya có cột mặt trời nhân tạo, Vực Đá Sâu tối om */
let tt=0;
/* Thần Điện Không Gian: khối vuông chồng lên nhau, tràn từ một phía qua và nuốt chửng avatar rồi tan ra */
const TCYC=8.5; let tcI=-1, tcells=[];
const ob=t=>{ const a=1.70158, b=a+1; return 1+b*Math.pow(t-1,3)+a*Math.pow(t-1,2); };
const TCOL=[["232,40,48","172,16,28","102,8,20"],["96,82,92","66,54,64","42,34,42"]];
function tGen(){ const th=rnd(0,6.2832), cx=Math.cos(th), cy=Math.sin(th), g=7.5, out=[];
 for(let y=-42;y<=42;y+=g) for(let x=-42;x<=42;x+=g){ const px=C+x+rnd(-1.5,1.5), py=C+y+rnd(-1.5,1.5), dx=px-C, dy=py-C; if(Math.hypot(dx,dy)>40) continue;
  const pr=cl((dx*cx+dy*cy)/40,-1,1), n=Math.random()<.4?2:1, gold=Math.random()<.22?1:0;
  for(let l=0;l<n;l++) out.push({x:px,y:py,l,gold,s:rnd(5,6.6),a:.05+(pr+1)/2*.42+rnd(0,.06)+l*.04,d:.72+(pr+1)/2*.16+rnd(0,.04)}); }
 out.sort((p,q)=>(p.y+p.l*.5)-(q.y+q.l*.5)); return out; }
function tCube(x,y,s,al,gold){ const cs=TCOL[gold], f=(pts,c,a)=>{ ctx.fillStyle=rgba(c,a*al); ctx.beginPath(); pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])); ctx.closePath(); ctx.fill(); ctx.strokeStyle=rgba("134,110,126",.85*al); ctx.lineWidth=.6; ctx.stroke(); };
 f([[x,y-s],[x+s,y-s/2],[x,y],[x-s,y-s/2]],cs[0],.94); f([[x-s,y-s/2],[x,y],[x,y+s],[x-s,y+s/2]],cs[1],.94); f([[x,y],[x+s,y-s/2],[x+s,y+s/2],[x,y+s]],cs[2],.94); }
const LAYER={
 SeaOfBygoneEras(){ ctx.save(); ctx.beginPath(); ctx.arc(C,C,R-1,0,6.2832); ctx.clip();
  let g=ctx.createLinearGradient(0,C-R,0,C+R); g.addColorStop(0,rgba("90,205,255",.28)); g.addColorStop(1,rgba("8,50,130",.38)); ctx.fillStyle=g; ctx.fillRect(0,0,W,W);
  for(let i=0;i<4;i++){ const bx=C-30+i*20+Math.sin(tt*.5+i*1.7)*6, w=5+3*Math.sin(tt*.7+i), a=.1+.07*Math.sin(tt*.9+i*2);
   const lg=ctx.createLinearGradient(bx,0,bx+14,W); lg.addColorStop(0,rgba("200,245,255",a*2)); lg.addColorStop(1,rgba("200,245,255",0));
   ctx.fillStyle=lg; ctx.beginPath(); ctx.moveTo(bx-w/2,0); ctx.lineTo(bx+w/2,0); ctx.lineTo(bx+22+w*1.5,W); ctx.lineTo(bx+22-w*1.5,W); ctx.closePath(); ctx.fill(); }
  ctx.restore(); ctx.strokeStyle=rgba("120,220,255",.22+.1*Math.sin(tt*1.6)); ctx.lineWidth=2; ctx.beginPath(); ctx.arc(C,C,R+3,0,6.2832); ctx.stroke(); },
 TempleOfSpace(){ const ci=Math.floor(tt/TCYC), u=(tt%TCYC)/TCYC; if(ci!==tcI){ tcI=ci; tcells=tGen(); }
  for(const c of tcells){ if(u<c.a) continue; const up=cl((u-c.a)/.13,0,1), dn=cl((u-c.d)/.1,0,1); if(dn>=1) continue;
   const s=c.s*Math.max(ob(up),0)*(1-dn); if(s<.3) continue;
   tCube(c.x,c.y-c.l*c.s*.9-(1-up)*7,s,cl(up*1.6,0,1)*(1-dn),c.gold); } },
 Enkanomiya(){ const sx=C, sy=19, pu=.85+.15*Math.sin(tt*2.2), lc="244,250,214";
  let g=ctx.createLinearGradient(sx,sy,sx,sy+46); g.addColorStop(0,rgba(lc,.24*pu)); g.addColorStop(1,rgba(lc,0));
  ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(sx-2,sy); ctx.lineTo(sx+2,sy); ctx.lineTo(sx+9,sy+46); ctx.lineTo(sx-9,sy+46); ctx.closePath(); ctx.fill();
  glow(sx,sy,20,"214,234,184",.5*pu);
  g=ctx.createLinearGradient(2,0,W-2,0); g.addColorStop(0,rgba(lc,0)); g.addColorStop(.5,rgba(lc,.9*pu)); g.addColorStop(1,rgba(lc,0));
  ctx.fillStyle=g; ctx.fillRect(2,sy-.5,W-4,1);
  ctx.save(); ctx.translate(sx,sy); ctx.rotate(Math.sin(tt*.6)*.08); ctx.strokeStyle=rgba(lc,.85*pu); ctx.lineCap="round";
  for(let i=0;i<8;i++){ const L=(i%2?7:13)*pu; ctx.lineWidth=i%2?.8:1.2; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(i*Math.PI/4)*L,Math.sin(i*Math.PI/4)*L); ctx.stroke(); }
  ctx.restore(); ctx.fillStyle=rgba("255,255,245",1); ctx.beginPath(); ctx.arc(sx,sy,2.4,0,6.2832); ctx.fill(); },
 Chasm(){ ctx.save(); ctx.beginPath(); ctx.arc(C,C,R-1,0,6.2832); ctx.clip(); const g=ctx.createRadialGradient(C,C,4,C,C,R); g.addColorStop(0,"rgba(0,0,0,.22)"); g.addColorStop(1,"rgba(0,0,0,.62)"); ctx.fillStyle=g; ctx.fillRect(0,0,W,W); ctx.restore(); }
};

let P=[], cur=null, acc=[], last=performance.now(), boost=1;
/* Điểm Tele & Thần Đồng: màu đổi lần lượt qua các đất nước */
const TC=["#5fd6c0","#f0b94d","#b58cff","#8fd14f","#4fa8ff","#ff7a45","#9FA8F2","#8fa8ff"];
const h2r=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const TRGB=TC.map(h2r);
function cyc(x){ const n=TC.length, fl=Math.floor(x), i=((fl%n)+n)%n, A=TRGB[i], B=TRGB[(i+1)%n], u=cl((x-fl-.7)/.3,0,1), k=u*u*(3-2*u);
 const rgb=A.map((v,j)=>Math.round(v+(B[j]-v)*k));
 return {rgb:rgb.join(","),hex:"#"+rgb.map(v=>v.toString(16).padStart(2,"0")).join(""),lum:(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])/255}; }
const wrap=document.getElementById("avfx");
if(wrap){ wrap.addEventListener("pointerenter",()=>boost=2.4); wrap.addEventListener("pointerleave",()=>boost=1); }
const on=()=>root.dataset.motion!=="off"&&!rm.matches;

/* ===== Đồng hồ DỪNG THỜI GIAN ===== */
const clk={m:"off",t:0,u:0,k:0,k0:0,M:0,H:0}, DIN=2.4, DOUT=.7, sm=x=>x*x*(3-2*x), eo=u=>1-Math.pow(1-u,3);
/* Đang mở màn tải (syncView hiện) -> KHÔNG chạy đồng hồ dừng thời gian: người dùng đang xem danh sách tải, không cần hiệu ứng băng hình lúc mất focus. */
const syOpen=()=>{ const v=document.getElementById("syncView"); return !!v && !v.hidden; };
const canClock=()=>on()&&root.dataset.xo!=="on"&&root.dataset.bgrun!=="on"&&root.dataset.tstp!=="off"&&!document.getElementById("splash")&&!document.getElementById("cintro")&&!syOpen();
let dimEl=null, clkPend=0;
function dimBuild(){
 const w=innerWidth, h=innerHeight, r=(wrap||cv).getBoundingClientRect(), ax=Math.round(r.left+r.width/2), ay=Math.round(r.top+r.height/2), hx=w*.56, hy=h*.52;
 const GD="#e0ba70", GL="#f6e6b8"; let sd=7; const rn=()=>{ sd=(sd*16807)%2147483647; return (sd-1)/2147483646; }, f=n=>+n.toFixed(1);
 const halo=(rx,ry,al,lw)=>`<g transform="translate(${f(hx)} ${f(hy)}) rotate(-17)" fill="none" stroke="url(#tsh)" stroke-width="${lw}"><path d="M${f(-rx)} 0A${f(rx)} ${f(ry)} 0 0 1 ${f(rx)} 0" opacity="${al*.5}"/><path d="M${f(-rx)} 0A${f(rx)} ${f(ry)} 0 0 0 ${f(rx)} 0" opacity="${al}"/>`
  +[.18,.5,.82].map(q=>{ const px=Math.cos(Math.PI*(.5+q))*rx*.98, py=Math.sin(Math.PI*(.5+q))*ry*.98; return `<path d="M${f(px)} ${f(py-4)}L${f(px+1.8)} ${f(py)}L${f(px)} ${f(py+4)}L${f(px-1.8)} ${f(py)}Z" fill="${GL}" stroke="none" opacity="${al}"/>`; }).join("")+`</g>`;
 const spindle=(x,y,len,wid,al)=>{ x=f(x); y=f(y); const st=f(wid*.75);
  return `<g opacity="${al}"><path d="M${x} ${f(y-len*.9)}V${f(y+len*.9)}" stroke="${GD}" stroke-width=".8" opacity=".5"/><path d="M${x} ${f(y-len/2)}L${f(x+wid/2)} ${y}L${x} ${f(y+len/2)}L${f(x-wid/2)} ${y}Z" fill="url(#tss)" stroke="${GL}" stroke-width=".7"/><path d="M${f(x-st)} ${y}H${f(x+st)}M${x} ${f(y-st)}V${f(y+st)}" stroke="${GL}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="1.6" fill="${GL}"/></g>`; };
 let dust=""; for(let i=0;i<48;i++){ const x=rn()*w, y=rn()*h, z=.5+rn()*1.1, al=.25+rn()*.55; if(Math.hypot(x-ax,y-ay)<70) continue;
  dust+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(z)}" fill="${i%3?GD:GL}" opacity="${f(al)}"/>`; if(i%9===0) dust+=`<path d="M${f(x-3)} ${f(y)}H${f(x+3)}M${f(x)} ${f(y-3)}V${f(y+3)}" stroke="${GL}" stroke-width=".6" opacity="${f(al)}"/>`; }
 const sp=[[.1,.34,110,14,.5],[.24,.7,70,10,.38],[.4,.22,90,12,.42],[.58,.8,120,15,.5],[.72,.28,64,9,.34],[.86,.62,96,13,.46],[.95,.2,56,8,.3],[.33,.5,50,7,.26]].map(([a,b2,l,wd,al])=>spindle(w*a,h*b2,l,wd,al)).join("");
 const svg=`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block;transform-origin:${f(hx)}px ${f(hy)}px;transform:rotate(7deg) scale(1.04);transition:transform 1.4s cubic-bezier(.16,.8,.3,1)"><defs><linearGradient id="tsh" gradientUnits="userSpaceOnUse" x1="${f(-w*.46)}" y1="0" x2="${f(w*.46)}" y2="0"><stop offset="0" stop-color="${GD}" stop-opacity="0"/><stop offset=".2" stop-color="${GL}"/><stop offset=".8" stop-color="${GL}"/><stop offset="1" stop-color="${GD}" stop-opacity="0"/></linearGradient><linearGradient id="tss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GD}" stop-opacity="0"/><stop offset=".5" stop-color="${GL}"/><stop offset="1" stop-color="${GD}" stop-opacity="0"/></linearGradient></defs>${halo(w*.46,w*.15,.5,1.2)}${halo(w*.38,w*.12,.3,.8)}${sp}${dust}</svg>`;
 const gbg=`radial-gradient(circle at ${ax}px ${ay}px,rgba(224,186,112,.16) 0,rgba(224,186,112,.07) 70px,rgba(224,186,112,.03) ${Math.round(Math.max(w,h)*.3)}px,rgba(224,186,112,0) ${Math.round(Math.max(w,h)*.62)}px)`;
 const dark=`radial-gradient(ellipse at 50% 50%,rgba(6,3,12,0) 55%,rgba(6,3,12,.34) 100%),linear-gradient(rgba(8,4,14,.2),rgba(8,4,14,.2))`;
 const mask=`radial-gradient(circle at ${ax}px ${ay}px,transparent 43px,#000 70px)`;
 dimEl.innerHTML=`<div style="position:absolute;inset:0;opacity:0;transition:opacity .8s ease"><div style="position:absolute;inset:0;background:${gbg}"></div><div style="position:absolute;inset:0;background:${dark};-webkit-mask-image:${mask};mask-image:${mask}"></div></div><div style="position:absolute;inset:0;opacity:0;transition:opacity .9s ease">${svg}</div>`;
}
function dim(on){ if(!dimEl){ if(!on) return; dimEl=document.createElement("div"); dimEl.setAttribute("aria-hidden","true"); dimEl.style.cssText="position:fixed;inset:0;z-index:9990;pointer-events:none;opacity:0;"; document.body.appendChild(dimEl); }
  clearTimeout(dimEl._rl);
  if(on){ dimBuild(); dimEl.style.transition="none"; dimEl.style.opacity="1"; void dimEl.offsetWidth;
   const [bs,cp]=dimEl.children; bs.style.opacity="1"; cp.style.opacity="1"; cp.firstChild.style.transform="none"; }
  else { dimEl.style.transition="opacity .45s ease"; dimEl.style.opacity="0"; dimEl._rl=setTimeout(()=>{ if(dimEl.style.opacity==="0") dimEl.innerHTML=""; },700); } }
function accent(){ const v=(getComputedStyle(root).getPropertyValue("--pink")||"").trim(), m=/^#([0-9a-f]{6})$/i.exec(v); if(!m) return "255,143,191"; const n=parseInt(m[1],16); return (n>>16)+","+(n>>8&255)+","+(n&255); }
function clkStart(){ dim(true); clk.c=accent(); const d=new Date(); clk.m="in"; clk.t=0; clk.u=0; clk.k=0; clk.M=(d.getMinutes()+d.getSeconds()/60)*6; clk.H=((d.getHours()%12)+d.getMinutes()/60)*30; }

/* Pre-render mặt đồng hồ tĩnh (vòng tròn, kim cương, chấm giờ, số La Mã) để tránh fillText mỗi frame */
let dialCv=null, dialMode=null;
function getDialCanvas(){
 const isL=light(); if(dialCv&&dialMode===isL) return dialCv;
 dialMode=isL; dialCv=document.createElement("canvas"); dialCv.width=dialCv.height=Math.round(W*dpr);
 const dctx=dialCv.getContext("2d"); dctx.scale(dpr,dpr);
 const GD="224,186,112", GL="246,230,184", TAU=6.2832, RI=23.4, RO=30.8, RM=27.1;
 const dr=(c,a)=>{ let [r,g,b]=getRgb(c); if(isL){ r*=.62; g*=.62; b*=.62; } return `rgba(${r|0},${g|0},${b|0},${cl(a,0,1).toFixed(3)})`; };
 dctx.lineCap="round";
 dctx.fillStyle=dr(GD,.1); dctx.beginPath(); dctx.arc(C,C,RO,0,TAU); dctx.arc(C,C,RI,0,TAU,true); dctx.fill("evenodd");
 const rg=dctx.createLinearGradient(C-33,C-33,C+33,C+33); rg.addColorStop(0,dr(GL,.95)); rg.addColorStop(.5,dr(GD,.85)); rg.addColorStop(1,dr(GL,.7));
 dctx.strokeStyle=rg; dctx.lineWidth=1; dctx.beginPath(); dctx.arc(C,C,RI,0,TAU); dctx.stroke();
 dctx.strokeStyle=dr(GD,.75); dctx.lineWidth=.7; dctx.beginPath(); dctx.arc(C,C,RO,0,TAU); dctx.stroke();
 dctx.strokeStyle=dr(GD,.32); dctx.lineWidth=.5; dctx.beginPath(); dctx.arc(C,C,32.9,0,TAU); dctx.stroke();
 for(let i=0;i<4;i++){ const a=i*Math.PI/2-Math.PI/2, x=C+Math.cos(a)*32.9, y=C+Math.sin(a)*32.9; dctx.save(); dctx.translate(x,y); dctx.rotate(a+Math.PI/2);
  dctx.fillStyle=dr(GL,.9); dctx.beginPath(); dctx.moveTo(0,-1.5); dctx.lineTo(1,0); dctx.lineTo(0,1.5); dctx.lineTo(-1,0); dctx.closePath(); dctx.fill(); dctx.restore(); }
 for(let i=0;i<12;i++){ const a=(i+.5)*Math.PI/6-Math.PI/2; dctx.fillStyle=dr(GL,.8); dctx.beginPath(); dctx.arc(C+Math.cos(a)*RM,C+Math.sin(a)*RM,.5,0,TAU); dctx.fill(); }
 const RN=["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"];
 dctx.textAlign="center"; dctx.textBaseline="middle";
 for(let i=0;i<12;i++){ const a=i*Math.PI/6-Math.PI/2, mn=i%3===0, x=C+Math.cos(a)*RM, y=C+Math.sin(a)*RM;
  if(mn){ dctx.fillStyle="rgba(14,9,24,0.78)"; dctx.beginPath(); dctx.arc(x,y,4.3,0,TAU); dctx.fill(); dctx.strokeStyle=dr(GD,.95); dctx.lineWidth=.7; dctx.stroke(); }
  dctx.font=`${mn?700:600} ${mn?4.4:4.8}px "Times New Roman",Georgia,"Noto Serif",serif`;
  dctx.fillStyle=dr(mn?GL:GD,1); dctx.fillText(RN[i],x,y+.3); }
 return dialCv;
}

function drawClock(mode,t,u){
 const GD="224,186,112", GL="246,230,184", TAU=6.2832, ra=a=>a*Math.PI/180;
 let k,minA,hrA,rot; const e=eo(u);
 if(mode==="in"){ k=sm(cl(t/.45,0,1)); minA=clk.M-720*(1-e); hrA=clk.H-60*(1-e); rot=-2.6*(1-e); }
 else { const s=cl(t/DOUT,0,1); k=clk.k0*(1-sm(s)); minA=clk.M-720*(1-e)+s*s*540; hrA=clk.H-60*(1-e)+s*s*45; rot=-2.6*(1-e)+s*s*2; }
 clk.k=k; if(k<=.002) return;
 const rr=rot*.6;
 ctx.save(); ctx.lineCap="round";
 const vg=ctx.createRadialGradient(C,C,R*.3,C,C,R); vg.addColorStop(0,`rgba(10,6,16,${(.42*k).toFixed(3)})`); vg.addColorStop(1,`rgba(10,6,16,${(.64*k).toFixed(3)})`);
 ctx.fillStyle=vg; ctx.beginPath(); ctx.arc(C,C,R,0,TAU); ctx.fill();
 glow(C,C,R+12,GD,.07*k);
 const hTilt=-.42, hg=ctx.createLinearGradient(C-40,C,C+40,C); hg.addColorStop(0,rgba(GD,0)); hg.addColorStop(.22,rgba(GL,1)); hg.addColorStop(.78,rgba(GL,1)); hg.addColorStop(1,rgba(GD,0));
 const halo=(a0,a1,al,w)=>{ ctx.save(); ctx.translate(C,C); ctx.rotate(hTilt); ctx.globalAlpha=al*k; ctx.strokeStyle=hg; ctx.lineWidth=w; ctx.beginPath(); ctx.ellipse(0,0,40.6,13.5,0,a0,a1); ctx.stroke(); ctx.restore(); };
 halo(Math.PI,TAU,.5,.7);
 for(let i=0;i<26;i++){ const an=i*2.39996+hTilt*.3, rd=34.5+((i*37)%100)/100*6.6+(1-e)*3, dx=C+Math.cos(an)*rd, dy=C+Math.sin(an)*rd-(1-e)*5;
  const sz=.45+((i*53)%10)/10*.6, tw=.55+.45*Math.sin(t*3+i*1.7), ka=cl(k*1.4-i*.02,0,1); if(ka<=.002) continue;
  ctx.fillStyle=rgba(i%3?GD:GL,(.35+.55*tw)*ka); ctx.beginPath(); ctx.arc(dx,dy,sz,0,TAU); ctx.fill();
  if(i%6===0){ ctx.strokeStyle=rgba(GL,.8*tw*ka); ctx.lineWidth=.45; ctx.beginPath(); ctx.moveTo(dx-1.7,dy); ctx.lineTo(dx+1.7,dy); ctx.moveTo(dx,dy-1.7); ctx.lineTo(dx,dy+1.7); ctx.stroke(); } }
 ctx.save(); ctx.translate(C,C); ctx.rotate(rr); ctx.globalAlpha=k; ctx.drawImage(getDialCanvas(),-C,-C,W,W); ctx.restore();
 const hand=(ang,len,w,hw,hl)=>{ ctx.save(); ctx.translate(C,C); ctx.rotate(ra(ang));
  ctx.strokeStyle=`rgba(0,0,0,${(.35*k).toFixed(3)})`; ctx.lineWidth=w+1; ctx.beginPath(); ctx.moveTo(0,4.2); ctx.lineTo(0,-len+hl); ctx.stroke();
  ctx.strokeStyle=rgba(GL,.98*k); ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(0,3.6); ctx.lineTo(0,-len+hl); ctx.stroke();
  ctx.fillStyle=rgba(GL,k); ctx.beginPath(); ctx.moveTo(0,-len); ctx.lineTo(hw,-len+hl); ctx.lineTo(0,-len+hl*.72); ctx.lineTo(-hw,-len+hl); ctx.closePath(); ctx.fill(); ctx.restore(); };
 hand(hrA,12.2,1.5,2.3,5); hand(minA,19.6,1,1.8,4.6);
 ctx.fillStyle=`rgba(0,0,0,${(.35*k).toFixed(3)})`; ctx.beginPath(); ctx.arc(C,C+.6,2.2,0,TAU); ctx.fill();
 ctx.fillStyle=rgba(GL,k); ctx.beginPath(); ctx.arc(C,C,1.7,0,TAU); ctx.fill();
 ctx.strokeStyle=rgba(GD,k); ctx.lineWidth=.9; ctx.beginPath(); ctx.arc(C,C,3.4,0,TAU); ctx.stroke();
 halo(0,Math.PI,.95,.9);
 if(mode==="in"&&u>.8){ const p=(u-.8)/.2, q=1-p; glow(C,C,R+12,GD,.2*q); ctx.strokeStyle=rgba(GD,.9*q); ctx.lineWidth=2*q+.4; ctx.beginPath(); ctx.arc(C,C,R+2+p*13.5,0,TAU); ctx.stroke(); }
 ctx.restore(); }

/* Vòng lặp theo sự kiện: ngủ hoàn toàn khi ẩn / xo / motion=off / đồng hồ đã dừng / bỏ không quá IDLE; ~14fps khi chạy bình thường */
let tid=0, rafId=0, running=false;
const sched=(ms)=>{ if(tid||rafId) return; running=true; if(ms>0) tid=setTimeout(()=>{ tid=0; rafId=requestAnimationFrame(frame); },ms); else rafId=requestAnimationFrame(frame); };
const wake=(force)=>{ if(force===true){ clearTimeout(clkPend); clkPend=0; clearTimeout(tid); tid=0; if(rafId){ cancelAnimationFrame(rafId); rafId=0; } running=false; } if(!running&&!tid&&!rafId){ last=performance.now(); sched(0); } };

/* Ngủ khi bỏ không: IDLE ms không tương tác thật thì ngừng sinh hạt cho phần đang bay tan hết, rồi dừng hẳn vòng vẽ.
   Vùng có lớp nền động (Enkanomiya, Vực Đá Sâu, Thần Điện Không Gian, Biển Kỷ Nguyên Đã Qua) không xoá canvas
   mà chỉ vẽ chậm lại, vì nền của chúng là hiệu ứng đang chạy chứ không phải hạt.
   Chuột/touchpad đứng yên vẫn báo pointermove tới hàng chục lần mỗi giây nên lọc bước nhảy < 4px, nếu không
   sẽ không bao giờ coi là bỏ không. */
const IDLE=15000, MAXP=26; let lastAct=performance.now(), ax=-99, ay=-99;
const act=()=>{ lastAct=performance.now(); wake(); };
const move=e=>{ const dx=e.clientX-ax, dy=e.clientY-ay; if(dx*dx+dy*dy<16) return; ax=e.clientX; ay=e.clientY; act(); };
window.addEventListener("pointermove",move,{passive:true});
["pointerdown","wheel","keydown","click"].forEach(t=>window.addEventListener(t,act,{passive:true}));

function frame(now){
 rafId=0;
 if(document.getElementById("splash")||document.getElementById("cintro")){ last=now; sched(250); return; }   // màn khởi động / màn dạo đầu collab đang che kín -> chỉ chờ, không vẽ: khỏi tốn tài nguyên khi không ai xem
 if(root.dataset.xo==="on"){ if(P.length) P=[]; clk.m="off"; dim(false); ctx.clearRect(0,0,W,W); running=false; return; }
 if(document.hidden||(root.dataset.bgrun!=="on"&&!document.hasFocus())){
  if(!document.hidden&&root.dataset.wmin!=="on"&&canClock()){
   if(clk.m==="off"||clk.m==="out"){ if(!clkPend) clkPend=setTimeout(()=>{ clkPend=0; if(!document.hidden&&!document.hasFocus()&&root.dataset.wmin!=="on"&&canClock()){ clkStart(); wake(); } },420); }
   if(clk.m==="in"){ const dt0=Math.min((now-last)/1000,.05); last=now; clk.t+=dt0; const u=cl(clk.t/DIN,0,1); clk.u=u;
    ctx.clearRect(0,0,W,W);
    ctx.save(); ctx.globalAlpha=1-.75*cl(clk.k,0,1);
    if(LAYER[cur]) LAYER[cur]();
    for(let i=0;i<P.length;i++) K[P[i].k].draw(P[i]);
    ctx.restore();
    drawClock("in",clk.t,u);
    if(u>=1){ clk.m="hold"; running=false; return; }
    sched(30); return; }
  }
  running=false; return;
 }
 const idle=now-lastAct, still=idle>IDLE+2000;
 if(still && !P.length){ if(!LAYER[cur]) ctx.clearRect(0,0,W,W); running=false; return; }
 const cool=idle>IDLE-6000;
 const dt=Math.min((now-last)/1000,.09); last=now;
 const reg=(typeof S!=="undefined"&&S.region)||"Mondstadt";
 if(reg!==cur){ cur=reg; P=[]; acc=(FX[reg]||[]).map(e=>e[0]==="boat"?.9:0); }
 clearTimeout(clkPend); clkPend=0;
 if(clk.m==='in'||clk.m==='hold'){ clk.m='out'; clk.t=0; clk.k0=clk.k; dim(false); }
 if(clk.m==='out'){ clk.t+=dt; if(clk.t>=DOUT) clk.m='off'; }
 ctx.clearRect(0,0,W,W); tt+=dt;
 if(cur==="TeleportOculi"&&on()){ const c1=cyc(tt/3.2); FX.TeleportOculi.forEach(e=>{ e[2].c=c1.rgb; }); }
 if(on()&&!document.hidden){
  if(LAYER[cur]) LAYER[cur]();
  const list=FX[cur]||[];
  if(!cool) for(let i=0;i<list.length;i++){ const e=list[i]; acc[i]+=e[1]*boost*dt; while(acc[i]>=1){ acc[i]--; if(P.length<MAXP){ const p=K[e[0]].init(e[2]); p.k=e[0]; p.t=0; if(p.vx===undefined)p.vx=0; if(p.vy===undefined)p.vy=0; P.push(p); } } }
  for(let i=P.length-1;i>=0;i--){ const p=P[i]; p.t+=dt; if(p.t>=p.life){ P[i]=P[P.length-1]; P.pop(); continue; } p.x+=p.vx*dt; p.y+=p.vy*dt; const k=K[p.k]; if(k.upd) k.upd(p,dt); }
  for(let i=0;i<P.length;i++) K[P[i].k].draw(P[i]);
  if(clk.m==="out") drawClock("out",clk.t,clk.u);
  sched(clk.m==="off"?(still&&LAYER[cur]?150:70):28);
 } else { if(P.length) P=[]; clk.m="off"; dim(false); running=false; }
}

window.addEventListener("focus",()=>wake(true));
window.addEventListener("blur",wake);
document.addEventListener("visibilitychange",()=>wake(!document.hidden));
new MutationObserver(wake).observe(root,{attributes:true,attributeFilter:["data-xo","data-motion","data-bgrun","data-tstp","data-wmin"]});
sched(0);
})();

(function(){ const r=document.documentElement;
  const set=()=>{ r.dataset.idle=(document.hidden||!document.hasFocus())?"on":"off"; };
  window.addEventListener("focus",set); window.addEventListener("blur",set); document.addEventListener("visibilitychange",set); set(); })();
