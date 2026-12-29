/* Chăm sóc phụ huynh (Ms yêu cầu làm lại 2026-12-29): lên lịch gọi + tích khi đã gọi. Chỉ máy Ms, không đồng bộ Sheet.
   lich.cs[sid]  = [{id,d,k,nd,ph,todo,han,done,quick,l}] các lần đã gọi (l = lịch hẹn trước khi tích, để bỏ tích thì trả lại)
   lich.csl[sid] = {d,g,nd,n} (n = số lần gọi chưa nghe máy) lịch hẹn gọi sắp tới, mỗi em 1 lịch. Các hàm csLog, csThis, csDm, csFlags, csNav nằm ở index.html. */
(function(){
  const V=$('#v-cs');if(!V)return;
  let mo=null;      // khung đang mở {id, kieu:'lich'|'ghi'|'su', rec, sec}
  let ngay='';      // ngày đang lọc trên dải 7 ngày
  let hoanTac=null; // các em vừa được xếp lịch tự động
  const nhap={};    // ghi chú đang gõ dở của em chưa tích, mở lại vẫn còn
  const cong=(iso,n)=>{const[y,m,d]=iso.split('-').map(Number),x=new Date(y,m-1,d+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');};
  const thu=iso=>{const[y,m,d]=iso.split('-').map(Number);return(new Date(y,m-1,d).getDay()+6)%7;};
  const THUD=['Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy','Chủ Nhật'];
  const tenNgay=iso=>{const t=today();return(iso===t?'Hôm nay, ':iso===cong(t,1)?'Ngày mai, ':'')+THUD[thu(iso)]+' '+csDm(iso);};
  const hen=id=>(lich.csl||{})[id]||null;
  const datHen=(id,o)=>{lich.csl=lich.csl||{};if(o)lich.csl[id]=o;else delete lich.csl[id];};
  const ghiLog=(id,l)=>{lich.cs=lich.cs||{};if(l.length)lich.cs[id]=l;else delete lich.cs[id];};
  const lop=s=>s.cls?(/^\d/.test(s.cls)?'Lớp '+s.cls:s.cls):'';
  const muc=s=>{const h=hen(s.id),t=today();return h?(h.d<t?'qua':h.d===t?'nay':'toi'):csThis(s.id).length?'xong':'chua';};

  function hang(s){
    const h=hen(s.id),th=csThis(s.id),lg=csLog(s.id),last=lg[lg.length-1],fl=csFlags(s),sec=muc(s),m=mo&&mo.id===s.id?mo:null;
    const xong=sec==='xong'||!!(m&&m.vua),sdt=s.portalPhone||'';
    const nd=!last?'':[last.nd,last.ph&&'PH: '+last.ph].filter(Boolean).join(' · ');
    return `<div class="cs-r${xong?' xong':''}${m?' mo':''}" data-id="${esc(s.id)}" data-d="${h?h.d:''}" data-y="${fl.length?1:''}">
     <div class="cs-r1">
      <label class="cs-tk" title="${xong?'Bỏ tích':'Tích khi đã gọi'}"><input type="checkbox" data-a="tich" ${xong?'checked':''} aria-label="Đã gọi phụ huynh em ${esc(s.name)}"><span>Đã gọi</span></label>
      <div class="cs-m">
       <div class="cs-ten"><b>${esc(s.name)}</b><span>${[lop(s),s.parent].filter(Boolean).map(esc).join(' · ')}</span>${sdt?`<a href="tel:${esc(sdt)}">${esc(sdt)}</a><a href="https://zalo.me/${esc(sdt)}" target="_blank" rel="noopener">Zalo</a>`:''}</div>
       ${h&&(h.nd||h.n)?`<div class="cs-nd">${[h.n&&`<em>Đã gọi ${h.n} lần chưa nghe máy</em>`,h.nd&&'Cần trao đổi: '+esc(h.nd)].filter(Boolean).join(' · ')}</div>`:''}
       ${fl.length?`<div class="cs-fl">${fl.map(x=>`<span class="cs-f ${x[0]}">${esc(x[1])}</span>`).join('')}</div>`:''}
       ${last?`<div class="cs-last">${th.length?'Đã gọi':'Lần gọi trước'} ${csDm(last.d)}${th.length?'':'/'+last.d.slice(0,4)}${last.k!=='Gọi điện'?' ('+esc(last.k.toLowerCase())+')':''}${nd?': '+esc(nd):''}</div>`:''}
      </div>
      <div class="cs-nut">
       <button type="button" class="cs-b${h?' co':sec==='chua'?' chinh':''}${sec==='qua'?' qua':''}" data-a="lich" aria-expanded="${!!(m&&m.kieu==='lich')}">${h?`${THU[thu(h.d)]} ${csDm(h.d)}${h.g?', '+esc(h.g):''}`:xong?'Hẹn lần sau':'Lên lịch'}</button>
       ${sec==='qua'||sec==='nay'?'<button type="button" class="cs-b" data-a="khong" title="Dời sang ngày mai">Chưa nghe máy</button>':''}
       <button type="button" class="cs-b" data-a="ghi" aria-expanded="${!!(m&&m.kieu!=='lich')}">Ghi chú${lg.length>1?` (${lg.length})`:''}</button>
      </div>
     </div>${m?`<div class="cs-k">${m.kieu==='lich'?kLich(s):m.kieu==='su'?kSu(s):kGhi(s)}</div>`:''}</div>`;}

  function kLich(s){
    const h=hen(s.id),t=today(),t7=cong(t,(5-thu(t)+7)%7),cn=cong(t,(6-thu(t)+7)%7),d=h&&h.d>=t?h.d:t;
    const n=[[t,'Hôm nay'],[cong(t,1),'Ngày mai'],[t7,'Thứ Bảy '+csDm(t7)],[cn,'Chủ Nhật '+csDm(cn)]].filter((x,i,a)=>a.findIndex(y=>y[0]===x[0])===i);
    return `<div class="cs-chon">${n.map(x=>`<button type="button" class="cs-b${x[0]===d?' on':''}" data-a="ngay" data-d="${x[0]}">${x[1]}</button>`).join('')}</div>
     <div class="cs-g3"><label>Ngày gọi<input type="date" class="kD" min="${t}" value="${d}"></label><label>Giờ (không bắt buộc)<input type="time" class="kG" value="${esc(h&&h.g||'')}"></label>
     <label>Cần trao đổi (không bắt buộc)<input type="text" class="kN" value="${esc(h&&h.nd||'')}" placeholder="VD: báo điểm, nhắc gia hạn"></label></div>
     <div class="btns"><button type="button" class="btn" data-a="luulich">Lưu lịch</button>${h?'<button type="button" class="btn g" data-a="bolich">Bỏ lịch</button>':''}<button type="button" class="btn g" data-a="dong">Đóng</button></div>`;}

  function kGhi(s){
    const r=mo.rec&&csLog(s.id).find(x=>x.id===mo.rec),h=hen(s.id),t=today(),p=!r&&nhap[s.id]||{},lg=csLog(s.id);
    return `${mo.vua?`<p class="cs-vua">Đã ghi nhận gọi ngày ${csDm(r?r.d:t)}. Ghi thêm nếu cần, chữ gõ vào tự lưu.</p>`:''}
     <div class="cs-g2"><label>Ngày gọi<input type="date" class="kD" max="${t}" value="${r?r.d:t}"></label><label>Hình thức<select class="kK">${CS_K.map(k=>`<option${r&&r.k===k?' selected':''}>${k}</option>`).join('')}</select></label></div>
     <label>Nội dung trao đổi<textarea class="kNd" rows="2">${esc(r?r.nd:p.nd!==undefined?p.nd:h&&h.nd||'')}</textarea></label>
     <div class="cs-chon">${CS_ND.map(x=>`<button type="button" class="cs-b" data-a="mau">${esc(x)}</button>`).join('')}</div>
     <label>Phụ huynh phản hồi<textarea class="kPh" rows="2">${esc(r?r.ph:p.ph||'')}</textarea></label>
     <div class="cs-g2"><label>Hẹn gọi lại ngày (nếu có)<input type="date" class="kHd" min="${t}"></label><label>Việc cần làm trước lần gọi sau<input type="text" class="kHn" placeholder="VD: gửi PH lịch thi thử"></label></div>
     <div class="btns"><button type="button" class="btn" data-a="luughi">${r?'Xong':'Lưu và tích đã gọi'}</button>${r?'':'<button type="button" class="btn g" data-a="dong">Đóng</button>'}${lg.length?`<button type="button" class="btn g" data-a="su">Các lần đã gọi (${lg.length})</button>`:''}</div>`;}

  const kSu=s=>csLog(s.id).reverse().map(x=>`<div class="cs-hi"><div><b>${csDm(x.d)}/${x.d.slice(0,4)}</b> · ${esc(x.k)}${x.nd?`<div>${esc(x.nd)}</div>`:''}${x.ph?`<div>PH: ${esc(x.ph)}</div>`:''}
     ${x.todo?`<label class="cs-td"><input type="checkbox" data-a="viec" data-x="${esc(x.id)}" ${x.done?'checked':''}> Việc hẹn: ${esc(x.todo)}${x.han?' (hạn '+csDm(x.han)+')':''}</label>`:''}</div>
     <div class="cs-nut"><button type="button" class="cs-b" data-a="sua" data-x="${esc(x.id)}">Sửa</button><button type="button" class="cs-b xoa" data-a="xoa" data-x="${esc(x.id)}">Xóa</button></div></div>`).join('')+'<div class="btns"><button type="button" class="btn g" data-a="dong">Đóng</button></div>';

  /* ---- xếp lịch tự động cho các em chưa có lịch ---- */
  const chuaXep=()=>db.students.filter(s=>muc(s)==='chua').sort((a,b)=>csFlags(b).filter(x=>x[0]==='warn').length-csFlags(a).filter(x=>x[0]==='warn').length||csFlags(b).length-csFlags(a).length||byKhoi(a,b));
  function tinhXep(){
    const n=Math.floor(+$('#csXn').value),thuOk=$$('#csXt input:checked').map(x=>+x.value);let d=$('#csXd').value;
    if(!d||d<today()||!(n>=1)||!thuOk.length)return null;
    const dem={};Object.values(lich.csl||{}).forEach(h=>dem[h.d]=(dem[h.d]||0)+1);
    return chuaXep().map(s=>{while(!thuOk.includes(thu(d))||(dem[d]||0)>=n)d=cong(d,1);dem[d]=(dem[d]||0)+1;return{s,d};});}
  function veXep(){const x=tinhXep(),b=$('#csXok');b.disabled=!x||!x.length;
    $('#csXem').textContent=!x?'Chọn ngày từ hôm nay trở đi, số PH mỗi ngày và ít nhất một thứ.':x.length?`Xếp ${x.length} PH, từ ${csDm(x[0].d)} đến ${csDm(x[x.length-1].d)}. Em cần chú ý được gọi trước.`:'Không còn PH nào chưa có lịch.';}

  // chữ trong khung ghi chú tự lưu khi rời ô, chuyển sang em khác không mất
  function tuLuu(){const K=mo&&mo.kieu==='ghi'&&V.querySelector('.cs-r.mo .cs-k');if(!K)return;const v=c=>K.querySelector(c).value.trim(),id=mo.id,r=mo.rec&&((lich.cs||{})[id]||[]).find(x=>x.id===mo.rec);
    if(!r){nhap[id]={nd:v('.kNd'),ph:v('.kPh')};return;}
    const nd=v('.kNd'),ph=v('.kPh'),d=v('.kD');if(nd!==(r.nd||'')||ph!==(r.ph||'')||v('.kK')!==r.k)delete r.quick;
    r.nd=nd;r.ph=ph;r.k=v('.kK');if(d&&d<=today())r.d=d;
    const hd=v('.kHd');if(hd&&hd>=today())datHen(id,{d:hd,g:'',nd:v('.kHn')});saveLich();csNav();}

  window.renderCs=()=>{
    const t=today(),all=db.students.slice().sort(byKhoi),done=all.filter(s=>csThis(s.id).length).length;
    const g={qua:[],nay:[],toi:[],chua:[],xong:[]};all.forEach(s=>g[mo&&mo.id===s.id&&mo.sec||muc(s)].push(s));
    const theoHen=(a,b)=>{const x=hen(a.id)||{d:t},y=hen(b.id)||{d:t};return x.d.localeCompare(y.d)||(x.g||'99').localeCompare(y.g||'99');};
    ['qua','nay','toi'].forEach(k=>g[k].sort(theoHen));
    const tt=chuaXep().map(s=>s.id);g.chua.sort((a,b)=>(tt.indexOf(a.id)+1||-1)-(tt.indexOf(b.id)+1||-1));
    const dem=k=>all.filter(s=>muc(s)===k).length;
    $('#csSum').innerHTML=`<div><b>Tháng ${+t.slice(5,7)}: đã gọi ${done}/${all.length} phụ huynh</b><span>${[dem("qua")&&`<em>${dem("qua")} quá hẹn</em>`,`${dem("nay")} hẹn hôm nay`,`${dem("chua")} chưa có lịch`].filter(Boolean).join(' · ')}</span></div>
      <div class="cs-tien" role="img" aria-label="Đã gọi ${done} trên ${all.length} phụ huynh"><i style="width:${all.length?done/all.length*100:0}%"></i></div>`;
    $('#csTuan').innerHTML=[0,1,2,3,4,5,6].map(i=>{const d=cong(t,i),n=all.filter(s=>(hen(s.id)||{}).d===d).length;
      return `<button type="button" data-a="loc" data-d="${d}" aria-pressed="${ngay===d}" class="${n?'co':''}"><span>${i?THU[thu(d)]:'Hôm nay'}</span><b>${csDm(d)}</b><small>${n?n+' PH':'Trống'}</small></button>`;}).join('');
    const o=(ten,ds,c,phu)=>ds.length?`<section class="cs-s ${c}"><h4>${ten} <span>${ds.length}</span></h4>${phu||''}${ds.map(hang).join('')}</section>`:'';
    const ngayToi=[...new Set(g.toi.map(s=>(hen(s.id)||{d:t}).d))];
    const xongMo=($('#csXong')||{}).open||(mo&&g.xong.some(s=>s.id===mo.id));
    $('#csList').innerHTML=(hoanTac?`<div class="cs-ht"><span>Đã xếp lịch cho ${hoanTac.length} phụ huynh.</span><button type="button" class="cs-b" data-a="hoantac">Hoàn tác</button></div>`:'')
      +o('Quá hẹn, chưa gọi',g.qua,'qua',g.qua.length>1?'<button type="button" class="cs-b cs-doi" data-a="doiqua">Dời tất cả sang hôm nay</button>':'')+o('Hôm nay',g.nay,'nay')
      +ngayToi.map(d=>o(tenNgay(d),g.toi.filter(s=>(hen(s.id)||{d:t}).d===d),'toi')).join('')
      +o('Chưa lên lịch',g.chua,'chua')
      +(g.xong.length?`<details class="cs-s xong" id="csXong"${xongMo?' open':''}><summary>Đã gọi trong tháng <span>${g.xong.length}</span></summary>${g.xong.map(hang).join('')}</details>`:'')
      +'<p class="hint" id="csKhong" hidden></p>';
    $('#csXepMo').hidden=!g.chua.length;if(!g.chua.length)$('#csXep').hidden=true;
    if(!$('#csXep').hidden)veXep();
    loc();csNav();};

  // tìm / lọc chỉ ẩn hiện dòng, không vẽ lại nên không mất chữ đang ghi
  function loc(){const q=boDau($('#csFind').value),y=$('#csChu').checked,dt=$('#csXong');let n=0;
    $$('#csList .cs-r').forEach(r=>{const s=stu(r.dataset.id),ok=(!q||s&&khop(s,q))&&(!y||r.dataset.y)&&(!ngay||r.dataset.d===ngay)||(mo&&mo.id===r.dataset.id);r.hidden=!ok;if(ok)n++;});
    $$('#csList .cs-s').forEach(x=>x.hidden=!x.querySelector('.cs-r:not([hidden])'));
    if(q&&dt&&!dt.hidden)dt.open=true;
    $$('#csTuan button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===ngay));
    const k=$('#csKhong');if(k){k.hidden=n>0;k.textContent=!db.students.length?'Chưa có học sinh nào.':ngay?`Chưa có lịch gọi ngày ${csDm(ngay)}.`:'Không có học sinh phù hợp.';}}
  $('#csFind').oninput=loc;$('#csChu').onchange=loc;

  const dongMuc=id=>$$('#csList .cs-r').find(r=>r.dataset.id===id);
  const ve=(id,a)=>{renderCs();const r=id&&dongMuc(id),e=r&&(a&&r.querySelector(`[data-a="${a}"]`));if(e)e.focus({preventScroll:true});};
  V.addEventListener('change',e=>{if(e.target.closest('.cs-k'))tuLuu();if(e.target.closest('#csXep'))veXep();
    if(e.target.matches('.kD'))$$('#csList .cs-chon [data-a=ngay]').forEach(b=>b.classList.toggle('on',b.dataset.d===e.target.value));});
  V.addEventListener('input',e=>{if(e.target.closest('#csXep'))veXep();});
  V.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
    if(a==='loc'){ngay=ngay===b.dataset.d?'':b.dataset.d;loc();return;}
    if(a==='xepmo'){const x=$('#csXep');x.hidden=!x.hidden;b.setAttribute('aria-expanded',!x.hidden);if(!x.hidden){if(!$('#csXd').value||$('#csXd').value<today())$('#csXd').value=today();veXep();$('#csXn').focus();}return;}
    if(a==='xep'){const x=tinhXep();if(!x||!x.length)return;const g=$('#csXg').value;x.forEach(({s,d})=>datHen(s.id,{d,g,nd:''}));hoanTac=x.map(y=>[y.s.id,y.d,g]);mo=null;ngay='';$('#csXep').hidden=true;saveLich();renderCs();toast(`Đã xếp lịch cho ${x.length} phụ huynh`);return;}
    if(a==='hoantac'){(hoanTac||[]).forEach(([id,d,g])=>{const h=hen(id);if(h&&h.d===d&&(h.g||'')===g&&!h.nd)datHen(id,null);});hoanTac=null;mo=null;saveLich();renderCs();toast('Đã bỏ các lịch vừa xếp');return;}
    if(a==='doiqua'){let n=0;db.students.forEach(s=>{if(muc(s)==='qua'){datHen(s.id,{...hen(s.id),d:today()});n++;}});mo=null;saveLich();renderCs();toast(`Đã dời ${n} phụ huynh sang hôm nay`);return;}
    const row=b.closest('.cs-r');if(!row)return;const id=row.dataset.id,s=stu(id);if(!s)return;
    const K=row.querySelector('.cs-k'),v=c=>K.querySelector(c).value.trim(),l=((lich.cs||{})[id]||[]).slice();
    if(a==='tich'){
      if(b.checked){const h=hen(id),sec=muc(s),p=nhap[id]||{},r={id:uid(),d:today(),k:'Gọi điện',nd:p.nd||h&&h.nd||'',ph:p.ph||'',todo:'',han:'',done:0,quick:1,l:h};
        l.push(r);ghiLog(id,l);datHen(id,null);delete nhap[id];mo={id,kieu:'ghi',rec:r.id,sec,vua:1};saveLich();ve(id,'tich');toast('Đã tích gọi phụ huynh em '+s.name);}
      else{const m=mo&&mo.id===id&&mo.vua&&l.find(x=>x.id===mo.rec),r=m||csThis(id).pop();if(!r)return;
        if((r.ph||r.todo||(r.nd&&!(r.l&&r.l.nd===r.nd)))&&!confirm(`Bỏ tích sẽ xóa ghi chú lần gọi ${csDm(r.d)} của em ${s.name}. Vẫn bỏ?`)){b.checked=true;return;}
        ghiLog(id,l.filter(x=>x.id!==r.id));if(r.l&&!hen(id))datHen(id,r.l);mo=null;saveLich();ve(id,'tich');toast('Đã bỏ tích em '+s.name);}
      return;}
    if(a==='lich'||a==='ghi'||a==='su'){
      if(mo&&mo.id===id&&mo.kieu===a){mo=null;ve(id,a);return;}
      const c=csThis(id).pop();mo={id,kieu:a,rec:a==='ghi'&&!hen(id)&&c?c.id:null};ve(id,a);return;}
    if(a==='khong'){const h=hen(id),d=cong(today(),1);if(!h)return;datHen(id,{...h,d,n:(h.n||0)+1});mo=null;saveLich();renderCs();toast(`Đã dời em ${s.name} sang ngày mai`);return;}
    if(a==='dong'){mo=null;ve(id,'ghi');return;}
    if(a==='ngay'){K.querySelector('.kD').value=b.dataset.d;K.querySelectorAll('[data-a=ngay]').forEach(x=>x.classList.toggle('on',x===b));return;}
    if(a==='mau'){const t=K.querySelector('.kNd');t.value=t.value.trim()?t.value.trim()+'; '+b.textContent:b.textContent;tuLuu();return;}
    if(a==='luulich'){const d=v('.kD');if(!d||d<today()){toast('Chọn ngày gọi từ hôm nay trở đi');K.querySelector('.kD').focus();return;}
      {const h=hen(id);datHen(id,{d,g:v('.kG'),nd:v('.kN'),...(h&&h.n?{n:h.n}:{})});}mo=null;ngay='';saveLich();ve(id,'lich');toast(`Đã hẹn gọi phụ huynh em ${s.name} ngày ${csDm(d)}`);return;}
    if(a==='bolich'){datHen(id,null);mo=null;saveLich();ve(id,'lich');toast('Đã bỏ lịch gọi em '+s.name);return;}
    if(a==='luughi'){const d=v('.kD')||today(),hd=v('.kHd'),hn=v('.kHn');
      if(d>today()){toast('Ngày gọi không thể sau hôm nay');K.querySelector('.kD').focus();return;}
      if((hn&&!hd)||(hd&&hd<today())){toast('Chọn ngày hẹn gọi lại từ hôm nay trở đi');K.querySelector('.kHd').focus();return;}
      let r=mo.rec&&l.find(x=>x.id===mo.rec);
      if(!r){r={id:uid(),todo:'',han:'',done:0,l:hen(id)};l.push(r);datHen(id,null);}
      Object.assign(r,{d,k:v('.kK'),nd:v('.kNd'),ph:v('.kPh')});delete r.quick;ghiLog(id,l);delete nhap[id];
      if(hd)datHen(id,{d:hd,g:'',nd:hn});mo=null;saveLich();ve(id,'ghi');toast('Đã lưu ghi chú em '+s.name+(hd?', hẹn gọi lại '+csDm(hd):''));return;}
    if(a==='sua'){mo={id,kieu:'ghi',rec:b.dataset.x};ve(id,'ghi');return;}
    if(a==='viec'){const x=l.find(y=>y.id===b.dataset.x);if(x){x.done=b.checked?1:0;ghiLog(id,l);saveLich();ve(id,'ghi');}return;}
    if(a==='xoa'){const x=l.find(y=>y.id===b.dataset.x);if(!x||!confirm(`Xóa lần gọi ngày ${csDm(x.d)} của em ${s.name}?`))return;
      ghiLog(id,l.filter(y=>y!==x));if(!csLog(id).length)mo=null;saveLich();ve(id,'ghi');}
  });
  // đồng bộ kéo danh sách HS về: vẽ lại nếu Ms không đang ghi dở
  window.csDongBo=()=>{if(V.classList.contains('on')&&!mo&&!V.contains(document.activeElement))renderCs();else csNav();};
  if(lich.on)csNav();
})();
