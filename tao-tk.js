/* Tài khoản cổng học viên: tạo cho nhiều bé một lần + đổi tên đăng nhập / SĐT / mật khẩu ngay trên bảng
   (thẻ "🔑 Tài khoản cổng học viên", chỉ máy cô). Lúc TẠO chỉ điền chỗ còn trống; muốn đổi cái đã có thì dùng bảng ĐỔI.
   Dùng các hàm chung của index.html: db, SYNC, persist, renderStudents, fillStudentSelects, toast, esc, boDau, khoi, sessOf. */
(function(){
  const card=document.getElementById('ptCard');if(!card||window.TG_MODE)return;
  const el=(id)=>document.getElementById(id),sach=x=>boDau(x).replace(/[^a-z0-9]/g,''),so=x=>String(x||'').replace(/\D/g,'');
  // tram10 → trùng thì ngoctram10 → nguyenngoctram10 → tram10x2…
  function goiY(s,dung){
    const p=boDau(s.name).split(' ').map(sach).filter(Boolean),k=khoi(s),d=k<99?String(k):'';if(!p.length)return '';
    const thu=[p.slice(-1),p.slice(-2),p].map(a=>a.join('')+d);
    for(const t of thu)if(t.length>=3&&!dung.has(t))return t;
    for(let i=2;;i++){const t=thu[0]+'x'+i;if(!dung.has(t))return t;}
  }
  const pinMoi=()=>{const a=new Uint32Array(1);do crypto.getRandomValues(a);while(a[0]>=4294800000);return String(100000+a[0]%900000);};
  const thieu=s=>!s.portalUser||!s.portalPin;
  let ds=[],sua=false;
  const dong=(s,o)=>({id:s.id,name:s.name,cls:s.cls||'',n:sessOf(s.id).length,ph:so(s.portalPhone),pw:String(s.portalPin||''),on:true,trung:0,...o});
  const xep=(a,b)=>khoi(a)-khoi(b)||String(a.name).localeCompare(String(b.name),'vi');
  function lap(){
    if(sua){ds=db.students.filter(s=>s.portalPin).sort(xep).map(s=>dong(s,{u:s.portalUser||''}));return;}
    const dung=new Set(db.students.map(s=>s.portalUser).filter(Boolean)),dem={};
    db.students.forEach(s=>{const k=boDau(s.name);(dem[k]=dem[k]||[]).push(s);});
    ds=db.students.filter(thieu).sort(xep).map(s=>{
      const u=s.portalUser||goiY(s,dung);dung.add(u);
      const n=sessOf(s.id).length,anh=dem[boDau(s.name)].filter(x=>x!==s);
      // hồ sơ trùng tên: chỉ chọn sẵn hồ sơ có nhiều phiếu nhất
      const phu=anh.some(x=>x.portalPin||sessOf(x.id).length>n||(sessOf(x.id).length===n&&db.students.indexOf(x)<db.students.indexOf(s)));
      return dong(s,{u,khU:!!s.portalUser,khPh:!!s.portalPhone,khPw:!!s.portalPin,trung:anh.length,on:!phu});
    });
  }
  const o=(d,i,f,nhan,kh,them)=>`<td><input type="text" data-i="${i}" data-f="${f}" value="${esc(d[f])}" ${kh?'disabled':''} autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${nhan} ${esc(d.name)}" style="min-width:112px" ${them||''}></td>`;
  function ve(){
    let g=null;const box=el('tkBox');
    if(!ds.length)box.innerHTML=`<p style="margin:0 0 8px">${sua?'Chưa có bé nào có tài khoản.':'Bé nào cũng đã có tài khoản.'}</p><div class="btns"><button type="button" class="btn g" id="tkDong">Đóng</button></div>`;
    else box.innerHTML=`<p style="margin:0 0 8px">${sua?'Sửa thẳng vào ô cần đổi rồi bấm Lưu. Đổi xong, học sinh và phụ huynh phải đăng nhập lại bằng thông tin mới.'
        :'Ms tự đặt tên đăng nhập và mật khẩu cho từng bé. Mật khẩu ít nhất 6 ký tự; ô nào để trống thì máy tự tạo 6 số. SĐT phụ huynh điền sau cũng được.'}</p>
      ${sua?'<input type="text" id="tkTim" placeholder="Tìm tên hoặc lớp…" aria-label="Tìm tên hoặc lớp" style="margin-bottom:8px">':''}
      <div class="tbl-wrap" style="max-height:52vh;overflow:auto"><table class="list"><tr>${sua?'':'<th><input type="checkbox" id="tkAll" aria-label="Chọn tất cả"></th>'}<th>Học sinh</th><th>Tên đăng nhập HS</th><th>Mật khẩu</th><th>SĐT phụ huynh</th></tr>${ds.map((d,i)=>{
        const h=sua||g===(d.cls||'Chưa ghi lớp')?'':`<tr><td colspan="5" class="khoi-h">${esc(g=d.cls||'Chưa ghi lớp')}</td></tr>`;
        return `${h}<tr data-r="${i}">${sua?'':`<td><input type="checkbox" data-i="${i}" data-f="on" aria-label="Chọn ${esc(d.name)}" ${d.on?'checked':''}></td>`}<td><b>${esc(d.name)}</b><div class="hint">${sua?esc(d.cls):d.n+' phiếu'}${d.trung?' · <b style="color:#B23A12">trùng tên với hồ sơ khác</b>':''}</div></td>
        ${o(d,i,'u','Tên đăng nhập',d.khU)}${o(d,i,'pw','Mật khẩu',d.khPw,sua?'':'placeholder="Trống = tự tạo"')}${o(d,i,'ph','SĐT phụ huynh',d.khPh,'inputmode="tel"')}</tr>`;}).join('')}</table></div>
      <p id="tkLoi" role="alert" style="color:#c62828;font-weight:600;margin:8px 0 0"></p>
      <div class="btns"><button type="button" class="btn o" id="tkLuu"></button><button type="button" class="btn g" id="tkDong">Đóng</button></div>`;
    el('tkDong').onclick=()=>{box.hidden=true;box.innerHTML='';};
    if(!ds.length)return;
    const nhan=()=>{const n=sua?doi().length:ds.filter(d=>d.on).length;el('tkLuu').textContent=sua?(n?`Lưu thay đổi của ${n} bé`:'Lưu thay đổi'):`Tạo ${n} tài khoản`;el('tkLuu').disabled=!n;if(!sua)el('tkAll').checked=n===ds.length;};
    if(sua)el('tkTim').oninput=e=>{const q=boDau(e.target.value);box.querySelectorAll('[data-r]').forEach(r=>{const d=ds[r.dataset.r];r.style.display=boDau(d.name+' '+d.cls).includes(q)?'':'none';});};
    else el('tkAll').onchange=e=>{ds.forEach(d=>d.on=e.target.checked);box.querySelectorAll('[data-f=on]').forEach(c=>c.checked=e.target.checked);nhan();};
    box.querySelectorAll('[data-i]').forEach(x=>x.oninput=()=>{const d=ds[x.dataset.i];d[x.dataset.f]=x.type==='checkbox'?x.checked:x.value;nhan();});
    el('tkLuu').onclick=luu;nhan();
  }
  const hs=id=>db.students.find(s=>s.id===id);
  const tenMoi=(d,s)=>d.u===(s.portalUser||'')?d.u:sach(d.u); // tên cũ có dấu chấm… thì giữ nguyên nếu không sửa
  const doi=()=>ds.filter(d=>{const s=hs(d.id);return s&&(tenMoi(d,s)!==(s.portalUser||'')||so(d.ph)!==so(s.portalPhone)||d.pw.trim()!==String(s.portalPin||''));});
  function luu(){
    const ch=sua?doi():ds.filter(d=>d.on&&hs(d.id)),loi=t=>{el('tkLoi').textContent=t;};loi('');
    const co=new Map();db.students.forEach(s=>{if(s.portalUser&&!ch.some(d=>d.id===s.id))co.set(s.portalUser,s.name);});
    const kq=[];
    for(const d of ch){
      const s=hs(d.id),u=tenMoi(d,s),ph=so(d.ph),pw=d.pw.trim();
      if(u?u.length<3:!(sua&&!s.portalUser&&ph))return loi(`${d.name}: tên đăng nhập cần ít nhất 3 chữ hoặc số.`);
      if(u&&co.has(u))return loi(`Tên đăng nhập "${u}" bị trùng: ${co.get(u)} và ${d.name}.`);
      if(ph!==so(s.portalPhone)&&ph&&!/^0\d{9}$/.test(ph))return loi(`${d.name}: SĐT phụ huynh cần đủ 10 số, bắt đầu bằng 0.`);
      if(pw!==String(s.portalPin||'')&&(pw?pw.length<6||/\s/.test(pw):sua))return loi(`${d.name}: mật khẩu cần ít nhất 6 ký tự, không có dấu cách.`);
      if(u)co.set(u,d.name);kq.push({s,u,ph,pw,cu:String(s.portalPin||''),ten:d.name});
    }
    if(!kq.length)return;
    // anh chị em cùng SĐT phụ huynh dùng chung mật khẩu thì phụ huynh mới thấy đủ các con
    const moi=new Map(db.students.map(s=>[s.id,{ph:so(s.portalPhone),pw:String(s.portalPin||'')}]));
    kq.forEach(k=>moi.set(k.s.id,{ph:k.ph,pw:k.pw}));
    kq.forEach(k=>{if(k.pw)return;const ae=k.ph&&[...moi].find(([id,m])=>id!==k.s.id&&m.ph===k.ph&&m.pw);k.pw=ae?ae[1].pw:pinMoi();moi.get(k.s.id).pw=k.pw;});
    const theo=[];
    kq.forEach(k=>{if(!k.ph||!k.cu||k.pw===k.cu)return;db.students.forEach(s=>{if(kq.some(x=>x.s===s)||theo.some(x=>x.s===s)||so(s.portalPhone)!==k.ph||String(s.portalPin||'')!==k.cu)return;theo.push({s,pw:k.pw});moi.get(s.id).pw=k.pw;});});
    const lech=new Set();kq.forEach(k=>{if(k.ph)[...moi].forEach(([id,m])=>{if(id!==k.s.id&&m.ph===k.ph&&m.pw&&m.pw!==k.pw)lech.add(k.ten);});});
    const hoi=(sua?`Lưu thay đổi tài khoản của ${kq.length} bé?`:`Tạo tài khoản cổng học viên cho ${kq.length} bé?`)
      +(theo.length?`\n\nĐổi luôn mật khẩu cho anh chị em cùng SĐT phụ huynh: ${theo.map(x=>x.s.name).join(', ')}.`:'')
      +(lech.size?`\n\nLưu ý: ${[...lech].join(', ')} cùng SĐT phụ huynh với bé khác nhưng khác mật khẩu, nên phụ huynh đăng nhập một lần sẽ không thấy đủ các con.`:'');
    if(!confirm(hoi))return;
    kq.forEach(k=>{k.s.portalUser=k.u;k.s.portalPhone=k.ph;k.s.portalPin=k.pw;SYNC.touch('students',k.s);});
    theo.forEach(x=>{x.s.portalPin=x.pw;SYNC.touch('students',x.s);});
    persist();fillStudentSelects();renderStudents();
    el('tkBox').innerHTML=`<p style="margin:0"><b style="color:#2f7a26">${sua?'Đã lưu thay đổi của':'Đã tạo tài khoản cho'} ${kq.length} bé.</b> Chờ góc trên bên phải báo đồng bộ xong rồi hãy gửi. Ở bảng dưới, bấm <b>Zalo HS</b> hoặc <b>Zalo PH</b> để chép tin nhắn có sẵn link và mật khẩu.</p>`;
    toast(sua?'Đã lưu thay đổi':'Đã tạo '+kq.length+' tài khoản');
  }
  el('ptSum').insertAdjacentHTML('afterend','<div class="btns" style="margin:0 0 10px"><button type="button" class="btn o" id="tkMo">🔑 Tạo tài khoản cho nhiều bé</button><button type="button" class="btn g" id="tkSua">Đổi tên / mật khẩu</button></div><div id="tkBox" hidden style="border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:12px"></div>');
  const mo=k=>{sua=k;lap();ve();el('tkBox').hidden=false;el('tkBox').scrollIntoView({behavior:'smooth',block:'nearest'});};
  el('tkMo').onclick=()=>mo(false);el('tkSua').onclick=()=>mo(true);
})();
