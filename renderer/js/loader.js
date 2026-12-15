/* chạy script ứng dụng SAU khung hình đầu tiên của màn khởi động, mỗi script một lượt riêng để hiệu ứng không bị khựng */
(()=>{ const L=[...document.querySelectorAll("script[data-d]")]; let go=0;
  const run=i=>{ if(i>=L.length) return; const n=document.createElement("script");
    const next=()=>requestAnimationFrame(()=>setTimeout(()=>run(i+1),0));
    if(L[i].dataset.src){ n.src=L[i].dataset.src; n.onload=next; n.onerror=e=>{ console.error(e); next(); }; L[i].replaceWith(n); }
    else { next(); }
  };
  const start=()=>{ if(go) return; go=1; run(0); };
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(start,0))); setTimeout(start,400);   // 400ms: phòng cửa sổ đang ẩn nên rAF không chạy
})();
