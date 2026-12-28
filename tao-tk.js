/* Tạo tài khoản cổng học viên cho nhiều bé một lần (thẻ "🔑 Tài khoản cổng học viên", chỉ máy cô).
   Chỉ điền chỗ còn trống: không đổi tên đăng nhập, SĐT hay mật khẩu đã có. Mật khẩu sinh ngẫu nhiên ngay trên máy cô.
   Dùng các hàm chung của index.html: db, SYNC, persist, renderStudents, fillStudentSelects, toast, esc, boDau, khoi, sessOf. */
(function(){
  const card=document.getElementById('ptCard');if(!card||window.TG_MODE)return;
  const el=(id)=>document.getElementById(id),sach=x=>boDau(x).replace(/[^a-z0-9]/g,''),so=x=>String(x||'').replace(/\D/g,'');
  // tram10 → trùng thì ngoctram10 → nguyenngoctram10 → tram10b, tram10c…
  function goiY(s,dung){
    const p=boDau(s.name).split(' ').map(sach).filter(Boolean),k=khoi(s),d=k<99?String(k):'';if(!p.length)return '';
    const thu=[p.slice(-1),p.slice(-2),p].map(a=>a.join('')+d);
    for(const t of thu)if(t.length>=3&&!dung.has(t))return t;
    for(let i=2;;i++){const t=thu[0]+'x'+i;if(!dung.has(t))return t;}
  }
  const pinMoi=()=>{const a=new Uint32Array(1);do crypto.getRandomValues(a);while(a[0]>=4294800000);return String(100000+a[0]%900000);};
  const thieu=s=>!s.portalUser||!s.portalPin;
  let ds=[];
  function lap(){
    const dung=new Set(db.students.map(s=>s.portalUser).filter(Boolean)),dem={};
    db.students.forEach(s=>{const k=boDau(s.name);(dem[k]=dem[k]||[]).push(s);});
    ds=db.students.filter(thieu).sort((a,b)=>khoi(a)-khoi(b)||String(a.name).localeCompare(String(b.name),'vi')).map(s=>{
      const u=s.portalUser||goiY(s,dung);dung.add(u);
      const n=sessOf(s.id).length,anh=dem[boDau(s.name)].filter(x=>x!==s);
      // hồ sơ trùng tên: chỉ chọn sẵn hồ sơ có nhiều phiếu nhất
      const phu=anh.some(x=>x.portalPin||sessOf(x.id).length>n||(sessOf(x.id).length===n&&db.students.indexOf(x)<db.students.indexOf(s)));
      return {id:s.id,name:s.name,cls:s.cls||'',n,u,co:!!s.portalUser,ph:so(s.portalPhone),coPh:!!s.portalPhone,trung:anh.length,on:!phu};
    });
  }
  function ve(){
    const tick=ds.filter(d=>d.on).length;let g=null;
    el('tkBox').innerHTML=ds.length?`<p style="margin:0 0 8px">Tên đăng nhập đã đặt sẵn, Ms sửa được. SĐT phụ huynh có thể để trống, điền sau cũng được. Mật khẩu 6 số máy tự tạo khi bấm nút.</p>
      <div class="tbl-wrap" style="max-height:52vh;overflow:auto"><table class="list"><tr><th><input type="checkbox" id="tkAll" aria-label="Chọn tất cả" ${tick===ds.length?'checked':''}></th><th>Học sinh</th><th>Tên đăng nhập HS</th><th>SĐT phụ huynh</th></tr>${ds.map((d,i)=>{
        const h=g===(d.cls||'Chưa ghi lớp')?'':`<tr><td colspan="4" class="khoi-h">${esc(g=d.cls||'Chưa ghi lớp')}</td></tr>`;
        return `${h}<tr><td><input type="checkbox" data-i="${i}" data-f="on" aria-label="Chọn ${esc(d.name)}" ${d.on?'checked':''}></td><td><b>${esc(d.name)}</b><div class="hint">${d.n} phiếu${d.trung?' · <b style="color:#B23A12">trùng tên với hồ sơ khác</b>':''}</div></td>
        <td><input type="text" data-i="${i}" data-f="u" value="${esc(d.u)}" ${d.co?'disabled':''} autocomplete="off" aria-label="Tên đăng nhập ${esc(d.name)}" style="min-width:120px"></td>
        <td><input type="text" data-i="${i}" data-f="ph" value="${esc(d.ph)}" ${d.coPh?'disabled':''} inputmode="tel" autocomplete="off" aria-label="SĐT phụ huynh ${esc(d.name)}" style="min-width:120px"></td></tr>`;}).join('')}</table></div>
      <p id="tkLoi" role="alert" style="color:#c62828;font-weight:600;margin:8px 0 0"></p>
      <div class="btns"><button type="button" class="btn o" id="tkLuu">Tạo ${tick} tài khoản</button><button type="button" class="btn g" id="tkDong">Đóng</button></div>`
      :'<p style="margin:0 0 8px">Bé nào cũng đã có tài khoản.</p><div class="btns"><button type="button" class="btn g" id="tkDong">Đóng</button></div>';
    el('tkDong').onclick=()=>{el('tkBox').hidden=true;};
    if(!ds.length)return;
    const nhan=()=>{const n=ds.filter(d=>d.on).length;el('tkLuu').textContent=`Tạo ${n} tài khoản`;el('tkLuu').disabled=!n;el('tkAll').checked=n===ds.length;};
    el('tkAll').onchange=e=>{ds.forEach(d=>d.on=e.target.checked);el('tkBox').querySelectorAll('[data-f=on]').forEach(c=>c.checked=e.target.checked);nhan();};
    el('tkBox').querySelectorAll('[data-i]').forEach(o=>o.oninput=()=>{const d=ds[o.dataset.i];d[o.dataset.f]=o.type==='checkbox'?o.checked:o.value;nhan();});
    el('tkLuu').onclick=luu;nhan();
  }
  function luu(){
    const ch=ds.filter(d=>d.on&&db.students.some(s=>s.id===d.id)),loi=t=>{el('tkLoi').textContent=t;};
    const co=new Map();db.students.forEach(s=>{if(s.portalUser&&!ch.some(d=>d.id===s.id))co.set(s.portalUser,s.name);});
    for(const d of ch){
      const u=d.co?d.u:sach(d.u),ph=so(d.ph);
      if(u.length<3)return loi(`${d.name}: tên đăng nhập cần ít nhất 3 chữ hoặc số.`);
      if(co.has(u))return loi(`Tên đăng nhập "${u}" bị trùng: ${co.get(u)} và ${d.name}.`);
      if(ph&&!d.coPh&&!/^0\d{9}$/.test(ph))return loi(`${d.name}: SĐT phụ huynh cần đủ 10 số, bắt đầu bằng 0.`);
      co.set(u,d.name);d.u=u;d.ph=ph;
    }
    if(!ch.length||!confirm(`Tạo tài khoản cổng học viên cho ${ch.length} bé?`))return;
    let n=0;
    ch.forEach(d=>{
      const s=db.students.find(x=>x.id===d.id);
      if(!s.portalUser)s.portalUser=d.u;if(!s.portalPhone&&d.ph)s.portalPhone=d.ph;
      if(!s.portalPin){ // anh chị em cùng SĐT phụ huynh dùng chung mật khẩu
        const p=so(s.portalPhone),ae=p&&db.students.find(x=>x!==s&&so(x.portalPhone)===p&&x.portalPin);s.portalPin=ae?ae.portalPin:pinMoi();}
      SYNC.touch('students',s);n++;
    });
    persist();fillStudentSelects();renderStudents();
    el('tkBox').innerHTML=`<p style="margin:0"><b style="color:#2f7a26">Đã tạo ${n} tài khoản.</b> Chờ dòng đồng bộ báo xong rồi hãy gửi. Ở bảng dưới, bấm <b>Zalo HS</b> hoặc <b>Zalo PH</b> để chép tin nhắn có sẵn link và mật khẩu.</p>`;
    toast('Đã tạo '+n+' tài khoản');
  }
  el('ptSum').insertAdjacentHTML('afterend','<div class="btns" style="margin:0 0 10px"><button type="button" class="btn o" id="tkMo">🔑 Tạo tài khoản cho nhiều bé</button></div><div id="tkBox" hidden style="border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:12px"></div>');
  el('tkMo').onclick=()=>{lap();ve();el('tkBox').hidden=false;el('tkBox').scrollIntoView({behavior:'smooth',block:'nearest'});};
})();
