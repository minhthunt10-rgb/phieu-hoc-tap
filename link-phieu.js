/* Đọc dòng bài về nhà trên phiếu ("Link từ vựng Unit 6 (Link 1, 2)") → link flashcard + bài tập trên Kho.
   Cần kho-link.js nạp trước. Dùng ở cong-hoc-vien.html và bản mẫu LMS (CỔNG HỌC SINH (LMS)\mau-lop12).
   linkPhieu(chữ trên phiếu, khối) → [{u, so, ten, url}]; không ghi số link (hoặc số không có) → so = 0, mở danh sách link của Unit. */
(function(){
  const KHO='https://khobaitap.msminhthu.com/grow-with-english-kit/';
  const day=s=>{const o=[];String(s).replace(/(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?/g,(z,a,b)=>{a=+a;b=b?+b:a;if(b<a||b-a>20)b=a;for(let i=a;i<=b;i++)o.push(i);});return o;};
  const DS='\\d{1,2}(?:\\s*(?:,|và|&|\\+|-|–)\\s*(?:link\\s*)?(?:số\\s*)?\\d{1,2}(?!\\d))*';
  window.linkPhieu=function(chu,khoi){
    const K=(window.KHO_LINK||{})[khoi]||{},ra=[],co={};
    const them=(u,so)=>{const x=K[u];if(!x)return;const l=x.l.find(y=>y[0]===so),k=x.d+'|'+(l?so:0);if(co[k])return;co[k]=1;
      ra.push({u:String(u),so:l?so:0,ten:l?l[1]:'tất cả link của Unit',url:KHO+x.d+'/'+(l?'?b='+so:'')});};
    String(chu||'').normalize('NFC').split('\n').forEach(dong=>{
      if(!/link/i.test(dong)||/https?:/i.test(dong)||(/ngữ pháp|reading|listening|writing|speaking/i.test(dong)&&!/từ vựng/i.test(dong)))return;
      const p=dong.split(';'),phan=p.length>1&&p.every(x=>/unit\s*\d/i.test(x))?p:[dong];
      phan.forEach(s=>{
        const m=new RegExp('unit\\s*('+DS.replace('(?:link\\s*)?(?:số\\s*)?','')+')','i').exec(s);if(!m)return;
        const con=s.slice(0,m.index)+' | '+s.slice(m.index+m[0].length),so=[];
        con.replace(new RegExp('(?:link|số)\\s*(?:số\\s*)?('+DS+')','gi'),(z,a)=>{so.push(...day(a));});
        day(m[1]).forEach(u=>so.length?so.forEach(n=>them(u,n)):them(u,0));
      });
    });
    // số link sai mà Unit đó đã có link đúng → bỏ mục "tất cả link"
    return ra.filter(x=>x.so||!ra.some(y=>y.so&&y.u===x.u));
  };
})();
