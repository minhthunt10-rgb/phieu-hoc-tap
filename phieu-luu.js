/* Tab "Phiếu đã lưu" (làm lại 2026-12-30): nhóm theo ngày, lọc nhanh phiếu cần chú ý, chỉ vẽ một phần danh sách cho nhẹ máy.
   Dùng các hàm chung của index.html: db, SYNC, stu, khop, boDau, byKhoi, vpBt, tgOwn, coToday, tgCanEdit, writeForm, setEditing… */
(function(){
  const DAU=60,THEM=100;                       // số dòng vẽ lúc đầu / mỗi lần bấm Xem thêm
  let loc='',gioiHan=DAU,vuaMo='',hen=null;    // loc: '' tất cả · bt · tu · nghi · tg
  const ten7=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
  const ngayDu=f=>{const [y,m,d]=String(f||'').split('-').map(Number);return d?`${ten7[new Date(y,m-1,d).getDay()]}, ${String(d).padStart(2,'0')}/${String(m).padStart(2,'0')}/${y}`:'Chưa ghi ngày';};
  const co=v=>v!==''&&v!=null, so=v=>co(v)&&!isNaN(+v)?+v:null;
  const tuDiem=x=>{const a=so(x.fVScore),b=so(x.fVNum);return x.abs||a==null||!b?null:[a,b];};
  const LOC={bt:['BTVN dưới 80%',x=>vpBt(x)],tu:['Khảo từ dưới 70%',x=>{const t=tuDiem(x);return !!t&&t[0]/t[1]<.7;}],nghi:['Nghỉ học',x=>!!x.abs],tg:['Trợ giảng ghi',x=>!!(x.tg||x.tgUser)]};
  const thang=lui=>{const [y,m]=today().split('-').map(Number),d=new Date(y,m-1-lui,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');};
  const khoang=()=>{let a=$('#lMonth').value,b=$('#lMonth2').value;if(!a)a=b;b=b||a;return a>b?[b,a]:[a,b];};

  function napHS(q){
    const all=db.students.slice().sort(byKhoi),ds=q?all.filter(s=>khop(s,q)):all,cu=$('#lStudent').value;
    $('#lStudent').innerHTML=`<option value="">${q?`Các em khớp tên (${ds.length})`:'Tất cả học sinh'}</option>`+ds.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}${s.cls?' – '+esc(s.cls):''}</option>`).join('');
    if(ds.some(s=>s.id===cu))$('#lStudent').value=cu;
    return ds;
  }
  const buoi=x=>co(x.fNo)?esc(x.fNo)+(co(x.fTotal)?`<i>/${esc(x.fTotal)}</i>`:''):'—';
  function btvn(x){
    if(x.abs)return `<b class="pl-do">${x.abs==='cp'?'Nghỉ có phép':'Nghỉ không phép'}</b>${x.fMakeup?`<small>Bù: ${esc(x.fMakeup)}</small>`:''}`;
    const bu=x.bu?'<b class="pl-bu">Học bù</b> ':'';
    if(x.hw==='none')return bu+'<span class="pl-mo">Không có bài</span>';
    return bu+`<span class="${vpBt(x)?'pl-do':''}">${x.hw==='done'?'Hoàn thành':x.hw==='not'?'Chưa hoàn thành':''}${co(x.fPct)?` <b>${esc(x.fPct)}%</b>`:''}</span>`;
  }
  const khao=x=>x.abs||!co(x.fVScore)?'<span class="pl-mo">—</span>':`<span class="${LOC.tu[1](x)?'pl-do':''}"><b>${esc(x.fVScore)}</b>${co(x.fVNum)?'/'+esc(x.fVNum):''}</span>`;
  const tinh=x=>x.abs?'<span class="pl-mo">—</span>':x.att==='cct'?'<span class="pl-do">Cần cải thiện</span>':({tot:'Tốt',kha:'Khá'}[x.att]||'—');
  function nut(x,n){
    const id=esc(x.id),mo=t=>`<button type="button" class="pl-m" data-a="op" data-id="${id}" aria-label="${t} phiếu của ${n}">${t}</button>`;
    if(tgOwn(x))return mo('Mở')+`<button type="button" class="pl-x" data-a="del" data-id="${id}" aria-label="Xóa phiếu của ${n}">Xóa</button>`;
    return coToday(x)?mo('Mở')+'<small>Cô ghi hôm nay, sửa được</small>':mo('Xem')+'<small>Cô ghi</small>';
  }

  window.renderSaved=function(){
    const q=boDau($('#lFind').value),ds=napHS(q),sid=$('#lStudent').value||(q&&ds.length===1?ds[0].id:''),[m1,m2]=khoang();
    const hs=new Map(db.students.map(s=>[s.id,s])),ok=q?new Set(ds.map(s=>s.id)):null;
    const nen=db.sessions.filter(x=>{const m=String(x.fDate||'').slice(0,7);return (sid?x.studentId===sid:!ok||ok.has(x.studentId))&&(!m1||(m>=m1&&m<=m2));});
    const dem={};for(const k in LOC)dem[k]=nen.filter(LOC[k][1]).length;
    if(window.TG_MODE)dem.tg=0;
    if(loc&&!dem[loc])loc='';
    const sx=(a,b)=>a<b?1:a>b?-1:0;
    const list=(loc?nen.filter(LOC[loc][1]):nen.slice()).sort((a,b)=>sx(String(a.fDate||''),String(b.fDate||''))||sx(String(a.created||''),String(b.created||'')));

    // nút khoảng tháng đang chọn
    const chon=!m1?'0':m1===thang(0)&&m2===m1?'1':m1===thang(1)&&m2===thang(0)?'2':'';
    $$('#lMonChips button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===chon));
    $('#lLoc').innerHTML=[['','Tất cả phiếu',nen.length],...Object.keys(LOC).filter(k=>dem[k]).map(k=>[k,LOC[k][0],dem[k]])]
      .map(([k,t,n])=>`<button type="button" data-loc="${k}" aria-pressed="${loc===k}">${t} <b>${n}</b></button>`).join('');

    // chọn 1 em: dòng tổng kết của em trong khoảng thời gian đang xem
    const s1=sid&&hs.get(sid),tk=$('#lTong');tk.hidden=!(s1&&nen.length);
    if(!tk.hidden){
      const bt=nen.filter(x=>!x.abs&&x.hw!=='none'&&so(x.fPct)!=null),tu=nen.map(tuDiem).filter(Boolean),d=tu.reduce((a,t)=>a+t[0],0),t=tu.reduce((a,t)=>a+t[1],0);
      tk.innerHTML=`<b>${esc(s1.name)}${s1.cls?` <span>${esc(s1.cls)}</span>`:''}</b><span>Đi học <b>${nen.filter(x=>!x.abs).length}</b> buổi</span><span>Nghỉ <b>${dem.nghi}</b></span>`
        +(bt.length?`<span>BTVN trung bình <b>${Math.round(bt.reduce((a,x)=>a+ +x.fPct,0)/bt.length)}%</b></span>`:'')+(t?`<span>Khảo từ <b>${d}/${t}</b> (${Math.round(d/t*100)}%)</span>`:'');
    }

    const theoNgay={};if(!s1)list.forEach(x=>theoNgay[x.fDate]=(theoNgay[x.fDate]||0)+1);
    let truoc=null;
    const hang=list.slice(0,gioiHan).map(x=>{
      const s=hs.get(x.studentId)||{name:'(Học sinh đã xóa)'},n=esc(s.name);
      const dau=!s1&&x.fDate!==truoc?`<tr class="pl-n"><th colspan="6" scope="colgroup">${ngayDu(x.fDate)} <span>${theoNgay[x.fDate]} phiếu</span></th></tr>`:'';truoc=x.fDate;
      const tg=!window.TG_MODE&&(x.tg||x.tgUser)?`TG ${esc(x.tg||x.tgUser)}`:'';
      const phu=s1?tg:[esc(s.cls||''),tg].filter(Boolean).join(' · ');
      return dau+`<tr class="pl-r${x.id===vuaMo?' pl-vua':''}" data-id="${esc(x.id)}"><td class="pl-ten">${s1?ngayDu(x.fDate):n}${phu?`<small>${phu}</small>`:''}</td><td data-l="Buổi">${buoi(x)}</td><td data-l="BTVN">${btvn(x)}</td><td data-l="Khảo từ">${khao(x)}</td><td data-l="Tinh thần">${tinh(x)}</td><td class="pl-nut">${nut(x,n)}</td></tr>`;}).join('');
    $('#lTable').innerHTML=list.length?`<thead><tr><th>${s1?'Ngày':'Học sinh'}</th><th>Buổi</th><th>BTVN</th><th>Khảo từ</th><th>Tinh thần</th><th><span class="pl-an">Thao tác</span></th></tr></thead><tbody>${hang}</tbody>`
      :`<tbody><tr><td class="pl-trong">${db.sessions.length?'Không có phiếu nào khớp với phần đang lọc.':'Chưa có phiếu nào được lưu.'}${db.sessions.length&&m1?'<br><button type="button" class="pl-m" data-a="all">Xem mọi tháng</button>':''}</td></tr></tbody>`;
    const con=list.length-gioiHan;$('#lThem').hidden=con<=0;$('#lThem').textContent=`Xem thêm ${Math.min(con,THEM)} phiếu (còn ${con})`;
  };
  const moi=()=>{clearTimeout(hen);gioiHan=DAU;renderSaved();};
  function mocThang(n){$('#lMonth').value=n?thang(n-1):'';$('#lMonth2').value=n>1?thang(0):'';moi();}

  function moPhieu(x){
    vuaMo=x.id;$('nav.tabs button[data-v=nhap]').click();writeForm(x);setEditing(x.id);updatePreview();nbGo();window.scrollTo({top:0});
    if(!tgCanEdit(x))toast('Phiếu cô ghi – chỉ xem, không sửa được');else if(!tgOwn(x))toast('Phiếu cô ghi hôm nay – bạn sửa được, bấm Lưu như bình thường');
  }
  function xoa(x){
    const s=stu(x.studentId);
    if(!tgOwn(x)||!confirm(`Xóa phiếu ${ngayDu(x.fDate)} của ${s?s.name:'học sinh này'}? Không khôi phục được.`))return;
    SYNC.remove('sessions',x.id);db.sessions=db.sessions.filter(y=>y.id!==x.id);persist();if(editingId===x.id)setEditing(null);renderSaved();toast('Đã xóa phiếu');
  }
  $('#lTable').addEventListener('click',e=>{
    const b=e.target.closest('button'),r=e.target.closest('.pl-r');
    if(b&&b.dataset.a==='all'){mocThang(0);return;}
    if(!r||(!b&&String(getSelection())))return; // đang bôi đen chữ để chép thì không mở phiếu
    const x=db.sessions.find(y=>y.id===r.dataset.id);if(!x)return;
    if(b&&b.dataset.a==='del')xoa(x);else moPhieu(x);
  });
  $('#lLoc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;loc=b.dataset.loc;moi();const c=$(`#lLoc [data-loc="${loc}"]`);if(c)c.focus({preventScroll:true});});
  $('#lThem').onclick=()=>{gioiHan+=THEM;renderSaved();};
  $('#lFind').addEventListener('input',()=>{clearTimeout(hen);hen=setTimeout(moi,130);});
  ['#lStudent','#lMonth','#lMonth2'].forEach(i=>$(i).addEventListener('change',moi));
  $$('#lMonChips button').forEach(b=>b.onclick=()=>mocThang(+b.dataset.n));
  // quay lại từ phiếu vừa mở: đứng đúng dòng đó, khỏi dò lại từ đầu (menu tự cuộn lên đầu nên phải chờ nó xong)
  $('nav.tabs button[data-v=luu]').addEventListener('click',()=>{if(vuaMo)setTimeout(()=>{const r=$('#lTable .pl-vua');if(r)r.scrollIntoView({block:'center'});},0);});
})();
