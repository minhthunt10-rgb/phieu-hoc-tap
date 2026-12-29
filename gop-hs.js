/* Gộp các hồ sơ học sinh trùng tên thành 1 hồ sơ (Ms yêu cầu 2026-12-29).
   Dồn hết phiếu, điểm khảo từ, bài kiểm tra, nhận xét, lịch học, lộ trình về hồ sơ được giữ; hồ sơ thừa bị xoá.
   Hồ sơ giữ lại ghi gopTu:[id đã gộp] để máy khác (còn lịch hoặc phiếu theo id cũ) tự chuyển theo. */
(function(){
  const chat=n=>String(n||'').normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
  const trung=s=>{const k=boDau(s.name);return k?db.students.filter(x=>boDau(x.name)===k):[];};
  const co=v=>v!==undefined&&v!==null&&String(v).trim()!=='';
  // lịch học, uống nước, chăm sóc PH, lộ trình… lưu theo id HS trên máy này
  function gopLich(o,n){if(typeof lich!=='object'||!lich)return false;let ch=false;
    for(const k of ['days','plans','mucs','ltSent'])if(lich[k]&&lich[k][o]!==undefined){
      if(k==='days')lich.days[n]={...lich.days[o],...(lich.days[n]||{})};
      else if(k!=='ltSent'&&!lich[k][n])lich[k][n]=lich[k][o];
      delete lich[k][o];ch=true;}
    if(lich.nuoc&&lich.nuoc[o]){lich.nuoc[n]=[...new Set([...(lich.nuoc[n]||[]),...lich.nuoc[o]])].sort();delete lich.nuoc[o];ch=true;}
    if(lich.cs&&lich.cs[o]){lich.cs[n]=[...(lich.cs[n]||[]),...lich.cs[o]].sort((a,b)=>String(a.d).localeCompare(String(b.d)));delete lich.cs[o];ch=true;}
    if(lich.csl&&lich.csl[o]){if(!lich.csl[n])lich.csl[n]=lich.csl[o];delete lich.csl[o];ch=true;}
    for(const k of ['bai','done'])for(const d in lich[k]||{}){const x=lich[k][d];if(x&&x[o]!==undefined){if(x[n]===undefined)x[n]=x[o];delete x[o];ch=true;}}
    (lich.alerts||[]).forEach(a=>{if(a.sid===o){a.sid=n;ch=true;}});
    return ch;}
  // chuyển phiếu + nhận xét (id nhận xét có kèm id HS nên phải tạo lại id)
  function gopPhieu(o,n){let ch=false;
    db.sessions.forEach(x=>{if(x.studentId===o){x.studentId=n;SYNC.touch('sessions',x);ch=true;}});
    (db.reports||[]).filter(r=>r.studentId===o&&!r.deleted).forEach(r=>{ch=true;
      const id=r.id.startsWith(o)?n+r.id.slice(o.length):r.id;if(id===r.id){r.studentId=n;SYNC.touch('reports',r);return;}
      const cu=db.reports.find(x=>x.id===id&&!x.deleted);
      if(!cu){const m={...r,id,studentId:n};db.reports.push(m);SYNC.touch('reports',m);}
      else if(co(r.cmt)&&!String(cu.cmt||'').includes(r.cmt)){cu.cmt=co(cu.cmt)?cu.cmt+'\n'+r.cmt:r.cmt;SYNC.touch('reports',cu);}
      db.reports=db.reports.filter(x=>x!==r);SYNC.remove('reports',r.id);});
    return ch;}
  // 2 hồ sơ cùng ghi 1 buổi (cùng ngày + cùng số buổi) → còn 1 phiếu: bản sửa sau, ô trống lấy từ bản kia; bản kia cất trong gopCu
  function gopBuoiTrung(n){const m={};let c=0;
    sessOf(n).forEach(x=>{if(x.fDate&&co(x.fNo))(m[[x.fDate,String(x.fNo).replace(/\s/g,''),x.bu?1:0,x.abs||'']]=m[[x.fDate,String(x.fNo).replace(/\s/g,''),x.bu?1:0,x.abs||'']]||[]).push(x);});
    Object.values(m).filter(a=>a.length>1).forEach(a=>{a.sort((x,y)=>(y.updated||0)-(x.updated||0));const g=a[0];
      a.slice(1).forEach(x=>{const {gopCu,...ban}=x;g.gopCu=[...(g.gopCu||[]),...(gopCu||[]),ban];
        Object.keys(ban).forEach(k=>{if(!co(g[k])&&co(ban[k]))g[k]=ban[k];});
        if(editingId===x.id)setEditing(g.id);db.sessions=db.sessions.filter(y=>y!==x);SYNC.remove('sessions',x.id);c++;});
      SYNC.touch('sessions',g);});
    return c;}
  const diem=s=>(s.portalPin?1e6:0)+((lich.plans||{})[s.id]?1e5:0)+((lich.days||{})[s.id]?1e4:0)+sessOf(s.id).length;
  const moi=s=>{const l=latestSess(s.id);return l?(l.fDate||''):'';};

  let ban=false;
  async function gop(nhom){ // nhom: [[hs,hs…],…]
    if(ban||window.TG_MODE)return;
    const ta=nhom.map(g=>`${g[0].name}:\n`+g.map(s=>{const d=moi(s);return `   • lớp ${s.cls||'chưa ghi'}, ${sessOf(s.id).length} phiếu${d?', mới nhất '+d.split('-').reverse().join('/'):''}`;}).join('\n')).join('\n');
    const pin=nhom.some(g=>g.filter(s=>s.portalPin).length>1);
    if(!confirm(`Gộp thành 1 hồ sơ cho mỗi em?\n\n${ta}\n\nTất cả phiếu, điểm, lịch học dồn về 1 hồ sơ. Chỉ gộp khi đúng là cùng một em, vì gộp xong không tách lại được. Web tự tải bản sao lưu trước khi gộp.${pin?'\nCó em đang có 2 tài khoản cổng học viên: chỉ giữ 1.':''}`))return;
    ban=true;toast('Đang gộp, Ms chờ một chút…');
    const ids=nhom.map(g=>g.map(s=>s.id));
    try{
      const p=await syncCall({action:'pull'});if(!p.ok)throw 'mang';
      // máy này phải có đủ phiếu trên Sheet thì mới gộp, khỏi sót
      const tat=ids.flat(),R=p.data||{};
      if(['sessions','reports'].some(c=>(R[c]||[]).some(r=>{if(r.deleted||!tat.includes(r.studentId))return false;const l=(db[c]||[]).find(x=>x.id===r.id);return !l||(r.updated||0)>(l.updated||0);}))||
        tat.some(id=>!stu(id)||(R.students||[]).some(r=>r.id===id&&r.deleted))){SYNC.now();throw 'cu';}
      const viec=ids.map(g=>{const a=g.map(stu).sort((x,y)=>diem(y)-diem(x)||moi(y).localeCompare(moi(x)));return {giu:a[0],bo:a.slice(1)};}),doi={};
      viec.forEach(v=>v.bo.forEach(b=>doi[b.id]=v.giu.id));
      const t=await syncCall({action:'tgList'});if(!t.ok)throw 'mang';
      download(new Blob([JSON.stringify({...db,tests:R.tests||[],checks:R.checks||[],lich},null,1)],{type:'application/json'}),`SaoLuu_TruocKhiGop_${today()}.json`);
      // trợ giảng đang phụ trách hồ sơ bị bỏ → chuyển sang hồ sơ giữ
      for(const a of t.items||[])if((a.hs||[]).some(i=>doi[i])){
        const r=await syncCall({action:'tgSave',user:a.user,ten:a.ten,on:a.on,role:a.role,hs:[...new Set(a.hs.map(i=>doi[i]||i))]});if(!r.ok)throw 'mang';}
      // điểm khảo từ + bài kiểm tra (trang Khảo từ, Báo cáo) không nằm trong trang này → sửa thẳng trên Sheet
      const items={};let k=0;['tests','checks'].forEach(c=>{items[c]=(R[c]||[]).filter(r=>!r.deleted&&doi[r.studentId]).map(r=>({...r,studentId:doi[r.studentId],updated:Date.now()}));k+=items[c].length;});
      if(k){const r=await syncCall({action:'push',items});if(!r.ok)throw 'mang';}
      let trungBuoi=0;const xem=[];
      viec.forEach(({giu,bo})=>{
        const moiNhat=[giu,...bo].sort((x,y)=>moi(y).localeCompare(moi(x)))[0],tk=[giu,...bo].find(s=>s.portalPin);
        if(moiNhat!==giu&&moi(moiNhat)){giu.total=moiNhat.total;if(co(moiNhat.cls))giu.cls=moiNhat.cls;}
        if(tk&&tk!==giu)['portalUser','portalPhone','portalPin'].forEach(f=>giu[f]=tk[f]);
        bo.forEach(b=>{
          Object.keys(b).forEach(f=>{if(!/^(id|updated|created|gopTu|portal.*)$/.test(f)&&!co(giu[f])&&co(b[f]))giu[f]=b[f];});
          if(co(b.note)&&!String(giu.note||'').includes(b.note))giu.note+='; '+b.note;
          giu.done=Math.max(+giu.done||0,+b.done||0);
          const coLt=(lich.plans||{})[b.id]&&!(lich.plans||{})[giu.id];
          gopPhieu(b.id,giu.id);gopLich(b.id,giu.id);if(coLt)(lich.ltSent=lich.ltSent||{})[giu.id]='';
          giu.gopTu=[...new Set([...(giu.gopTu||[]),...(b.gopTu||[]),b.id])];
          $$('#fStudent option, #lStudent option').forEach(x=>{if(x.value===b.id)x.value=giu.id;});
          if(editingS===b.id)resetSForm();
          db.students=db.students.filter(x=>x!==b);SYNC.remove('students',b.id);});
        trungBuoi+=gopBuoiTrung(giu.id);SYNC.touch('students',giu);
        const n={};sessOf(giu.id).forEach(x=>{if(x.fDate)n[x.fDate]=(n[x.fDate]||0)+1;});
        const d=Object.keys(n).filter(x=>n[x]>1).sort();if(d.length)xem.push(`${giu.name}: ngày ${d.map(x=>x.split('-').reverse().slice(0,2).join('/')).join(', ')}`);});
      persist();saveLich();ltSync();fillStudentSelects();renderStudents();updatePreview();SYNC.now();
      toast(`Đã gộp xong ${viec.length} em`);
      if(trungBuoi||xem.length)setTimeout(()=>alert((trungBuoi?`Có ${trungBuoi} buổi ghi 2 lần giống ngày và số buổi, web đã nhập làm 1 phiếu.\n`:'')+(xem.length?`Ngày còn 2 phiếu khác số buổi, Ms xem lại ở Phiếu đã lưu:\n${xem.join('\n')}`:'')),300);
    }catch(e){console.warn(e);
      alert(e==='cu'?'Máy này chưa có đủ phiếu mới nhất. Web đang tải về, Ms chờ nút đồng bộ báo xong rồi bấm gộp lại ạ.':'Chưa gộp được vì không nối được Sheet chung. Phiếu và hồ sơ vẫn giữ nguyên, Ms thử lại khi có mạng ạ.');}
    ban=false;
  }

  // máy khác đã gộp: chuyển lịch / phiếu còn theo id cũ trên máy này
  window.gopTheo=()=>{if(window.TG_MODE)return;let a=false,b=false;
    db.students.forEach(s=>(s.gopTu||[]).forEach(o=>{if(stu(o))return;if(gopPhieu(o,s.id))a=true;if(gopLich(o,s.id))b=true;}));
    if(a)persist();if(b)saveLich();};

  window.gopTag=s=>{const n=trung(s).length-1;if(n<1)return '';
    return `<div>${window.TG_MODE?`<span class="kt-tag late">👥 Trùng tên với ${n} hồ sơ khác – nhắn Ms Minh Thư gộp giúp</span>`
      :`<button type="button" class="kt-tag late" data-a="gop" data-id="${s.id}">👥 Trùng tên với ${n} hồ sơ khác – bấm để gộp làm 1</button>`}</div>`;};
  window.gopMot=s=>gop([trung(s)]);
  // gộp hàng loạt: chỉ các em giống hẳn tên (cả dấu) và cùng khối, hoặc có hồ sơ chưa ghi lớp
  const chac=()=>{const m={};db.students.forEach(s=>{const k=chat(s.name);if(k)(m[k]=m[k]||[]).push(s);});
    return Object.values(m).filter(g=>g.length>1&&new Set(g.map(khoi).filter(k=>k<99)).size<2);};
  window.gopSum=()=>{const n=window.TG_MODE?0:chac().length;return n?` <button type="button" class="kt-tag late" id="gopHet">👥 ${n} em trùng tên, cùng khối – gộp hết</button>`:'';};
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#gopHet'))gop(chac());});
  // thêm HS mới mà tên đã có → hỏi lại, khỏi sinh hồ sơ trùng
  window.gopHoi=name=>{const k=boDau(name),t=db.students.filter(x=>boDau(x.name)===k);
    return !t.length||confirm(`Đã có hồ sơ ${t.map(x=>x.name+(x.cls?' – lớp '+x.cls:'')).join(', ')}.\nVẫn thêm một hồ sơ mới cùng tên? (Chỉ thêm khi đây là một em khác.)`);};
  if($('#v-hs').classList.contains('on'))renderStudents();
})();
