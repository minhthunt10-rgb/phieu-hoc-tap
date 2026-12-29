/* ================= KHẢO TỪ VỰNG (trang riêng cho trợ giảng) =================
   TG gõ/dán danh sách từ → bài khảo 20–30 từ, nghĩa Việt → viết Anh.
   Chấm trên giấy (TG bấm ✓/✗) hoặc HS gõ trên máy (tự chấm). Lưu vào db.tests,
   từ sai vào db.vocab[hs] (từ chưa thuộc). Không nối với phiếu mặt trước. */
db.tests=db.tests||[]; db.vocab=db.vocab||{};
let kt=db.kt||{studentId:'',date:today(),no:'',unit:'Unit ',n:30,raw:'',items:[],testId:null};
if(!kt.testId&&kt.date!==today()){kt.date=today();kt.items.forEach(x=>{x.ans='';x.ok=null;});}
const VN=/[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
let ktTimer=null;
function ktKeep(){db.kt=kt;clearTimeout(ktTimer);ktTimer=setTimeout(()=>{persist();ktRender();},150);}

/* ---------- Đọc 1 dòng: "1. coupon (n) /ˈkuːpɒn/ – phiếu giảm giá" → {en,vi} ---------- */
function parseLine(line){
  let s=String(line).replace(/^[\s•·*>\-–—]*\(?\d{1,3}\s*[.)\/:\-–]?\s+/,'').replace(/^[\s•·*]+/,'').trim();
  if(!s)return null;
  s=s.replace(/\/[^\/]*[əˈˌʃʒθðŋæɪʊɔɑɜʌː':0-9][^\/]*\//g,' ').replace(/\[[^\]]*\]/g,' ')
     .replace(/\((?:n|v|a|adj|adv|prep|conj|pron|phr\.?\s*v|n\.?\s*phr|v\.?\s*phr|idm?|exp|np|vp)\.?\)/gi,' ').replace(/\s{2,}(?=\S)/g,m=>m.length>=3?m:' ');
  let en='',vi='';
  const m=/\s+-+\s*|\s*-+\s+|[–—]+|\s*[:=→⇒|\t]\s*|\s{3,}/.exec(s);
  if(m&&m.index>0){en=s.slice(0,m.index);vi=s.slice(m.index+m[0].length);
    if(VN.test(en)&&!VN.test(vi))[en,vi]=[vi,en];}
  else{const tk=s.split(/\s+/),i=tk.findIndex(t=>VN.test(t));
    if(i<0)en=s; else if(i===0)vi=s; else{en=tk.slice(0,i).join(' ');vi=tk.slice(i).join(' ');}}
  const cl=x=>x.replace(/\s+/g,' ').replace(/^[\s,.;:\-–]+|[\s,.;:\-–]+$/g,'');
  en=cl(en);vi=cl(vi);
  return en||vi?{en,vi}:null;
}
// dòng chỉ có tiếng Anh + dòng sau chỉ có nghĩa (chữ chép từ Lens hay tách dòng) → ghép thành 1 cặp
const parseRaw=t=>String(t).split(/\n/).map(parseLine).filter(Boolean)
  .reduce((a,w)=>{const p=a[a.length-1];if(p&&p.en&&!p.vi&&!w.en&&w.vi)p.vi=w.vi;else a.push(w);return a;},[]);
$('#kNorm').onclick=()=>{const w=parseRaw($('#kRaw').value);
  kt.raw=$('#kRaw').value=w.map(x=>`${x.en||'?'} – ${x.vi||'?'}`).join('\n');ktKeep();
  toast(`${w.length} từ`+(w.some(x=>!x.en||!x.vi)?' – sửa các chỗ có dấu "?"':''));};

/* ---------- Chấm: không phân biệt hoa thường, bỏ "to ", chấp nhận đáp án a/b ---------- */
const kNorm=s=>String(s||'').normalize('NFC').toLowerCase().replace(/\([^)]*\)/g,' ').replace(/[’‘`]/g,"'")
  .replace(/[^\p{L}\p{N}' -]/gu,' ').replace(/\s+/g,' ').trim().replace(/^to /,'');
function kCheck(ans,en){
  const a=kNorm(ans); if(!a)return false;
  const alts=String(en).split(/\s*[\/;,]\s*/).concat([en]).map(kNorm).filter(Boolean);
  return alts.includes(a);
}
const kScore=()=>kt.items.filter(x=>x.ok===true).length;

/* ---------- Giao diện ---------- */
function ktOpen(){
  ktFill();
  if(!stu(kt.studentId)){kt.studentId=$('#kStudent').value;ktDefaults();}
  if(kt.studentId)$('#kStudent').value=kt.studentId;
  ['date','no','unit','n'].forEach(k=>$('#k_'+k).value=kt[k]??'');ktNBtn();
  $('#kRaw').value=kt.raw||'';
  ktTable();ktHist();ktPool();ktRender();
}
const noMax=v=>Math.max(0,...(String(v??'').match(/\d+/g)||[]).map(Number));
function ktDefaults(){ // buổi số: bài khảo cùng ngày, không thì buổi khảo gần nhất + 1
  const s=stu(kt.studentId); if(!s)return;
  const ts=db.tests.filter(x=>x.studentId===s.id).sort((a,b)=>a.date.localeCompare(b.date)||a.created-b.created);
  const same=ts.find(x=>x.date===kt.date), last=ts[ts.length-1];
  const n=noMax(last&&last.no); // "5+6" = 2 ca trong 1 buổi
  if(same)kt.no=same.no; else if(n)kt.no=n>=(+s.total||12)?1:n+1; else kt.no=(+s.done||0)+1;
}
function ktPool(){
  const p=db.vocab[kt.studentId]||[];
  $('#kPoolN').textContent=p.length;
  $('#kPoolList').innerHTML=p.length?p.map(w=>`<span class="pill" title="Sai từ ${esc(w.since||'')}">${esc(w.en)} – ${esc(w.vi)}</span>`).join(' '):'<span class="hint">Chưa có từ nào.</span>';
}
// tìm tên không cần gõ dấu
const boDau=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/\s+/g,' ').trim();
const khop=(s,q)=>{const t=boDau(s.name+' '+(s.cls||''));return q.split(' ').every(w=>t.includes(w))||t.replace(/ /g,'').includes(q.replace(/ /g,''));};
function ktFill(){
  const q=boDau($('#kFind').value), all=db.students.slice().sort(byKhoi), found=q?all.filter(s=>khop(s,q)):all;
  $('#kStudent').innerHTML=!all.length?'<option value="">(Chưa có học sinh)</option>'
    :found.length?found.map(s=>`<option value="${s.id}">${esc(s.name)}${s.cls?' – '+esc(s.cls):''}</option>`).join(''):'<option value="">(Không tìm thấy học sinh)</option>';
  if(found.some(s=>s.id===kt.studentId))$('#kStudent').value=kt.studentId;
}
$('#kFind').addEventListener('input',()=>{ktFill();const v=$('#kStudent').value;if(v&&v!==kt.studentId)$('#kStudent').onchange();});
$('#kStudent').onchange=()=>{
  kt.studentId=$('#kStudent').value;
  if(kt.testId||kt.items.some(x=>x.ans||x.ok!=null)){kt.items.forEach(x=>{x.ans='';x.ok=null;});kt.testId=null;}
  ktDefaults();['no','unit','n'].forEach(k=>$('#k_'+k).value=kt[k]??'');ktNBtn();
  ktTable();ktHist();ktPool();ktKeep();
};
['date','no','unit','n'].forEach(k=>$('#k_'+k).addEventListener('input',()=>{kt[k]=$('#k_'+k).value;if(k==='date'){ktDefaults();$('#k_no').value=kt.no;}if(k==='n')ktNBtn();ktKeep();}));
// nút chọn nhanh số từ (20/25/30), ô số để gõ số khác
function ktNBtn(){$$('.kn button').forEach(b=>b.classList.toggle('on',+b.dataset.n===+kt.n));}
$$('.kn button').forEach(b=>b.onclick=()=>{kt.n=+b.dataset.n;$('#k_n').value=kt.n;ktNBtn();ktKeep();});
$('#kRaw').addEventListener('input',()=>{kt.raw=$('#kRaw').value;ktKeep();});

// ô Bài phải ghi rõ (giống Phiếu học tập): trống hoặc chỉ "Unit" thì viền đỏ, chưa cho lưu
const unitOk=v=>{v=String(v||'').trim();return !!v&&!/^unit\s*[.:\-]?$/i.test(v);};
function ktUnit(){const bad=!unitOk($('#k_unit').value);$('#k_unit').classList.toggle('bad',bad);$('#kUnitWarn').style.display=bad?'block':'none';return !bad;}

/* ---------- Tạo bài khảo ---------- */
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
$('#kMake').onclick=()=>{
  if(!kt.studentId){toast('Chọn học sinh trước đã ạ');return;}
  const n=+kt.n||30, seen=new Set(), uniq=w=>{const k=kNorm(w.en)||kNorm(w.vi);if(!k||seen.has(k))return false;seen.add(k);return true;};
  let pick=parseRaw($('#kRaw').value).filter(uniq);
  if(!pick.length){toast('Chưa có từ nào – gõ hoặc dán danh sách từ');return;}
  if(kt.items.some(x=>x.ans||x.ok!=null)&&!confirm('Tạo bài mới sẽ xoá phần chấm hiện tại. Tiếp tục?'))return;
  if(pick.length>n)pick=shuffle(pick.slice()).slice(0,n);
  if($('#kShuf').checked)shuffle(pick);
  kt.items=pick.map(w=>({en:w.en,vi:w.vi,ans:'',ok:null})); kt.testId=null;
  ktTable();ktKeep();
  const miss=kt.items.filter(x=>!x.vi||!x.en).length;
  toast(`Đã tạo bài khảo ${kt.items.length} từ`+(kt.items.length<n?` (danh sách chỉ có ${kt.items.length} từ)`:'')+(miss?` – ${miss} từ còn thiếu nghĩa/đáp án`:''));
};

function ktTable(){
  const T=$('#kTable');
  if(!kt.items.length){T.innerHTML='<p class="hint">Chưa có bài khảo – làm bước 2 trước.</p>';ktScoreTag();return;}
  // mỗi từ 1 khối: nghĩa + đáp án hiện đủ chữ (tự xuống dòng), dưới là ô HS viết + nút chấm
  T.innerHTML=kt.items.map((x,i)=>
    `<div class="kr" data-i="${i}"><b>${i+1}</b><div class="kr-w"><textarea rows="1" data-k="vi" placeholder="nghĩa">${esc(x.vi)}</textarea><textarea rows="1" data-k="en" placeholder="đáp án" autocapitalize="off" spellcheck="false">${esc(x.en)}</textarea></div>
     <div class="kr-g"><input type="text" data-k="ans" value="${esc(x.ans)}" placeholder="HS viết (nếu sai)" autocomplete="off" autocapitalize="off" spellcheck="false">
     <button type="button" class="mk ok">✓</button><button type="button" class="mk no">✗</button></div></div>`).join('');
  const grow=t=>{t.style.height='auto';if(t.scrollHeight)t.style.height=t.scrollHeight+2+'px';};
  T.querySelectorAll('textarea').forEach(grow);
  T.querySelectorAll('.kr').forEach(tr=>{
    const x=kt.items[+tr.dataset.i];
    tr.querySelectorAll('input,textarea').forEach(inp=>inp.addEventListener('input',()=>{
      if(inp.tagName==='TEXTAREA'){inp.value=inp.value.replace(/\n/g,' ');grow(inp);}
      x[inp.dataset.k]=inp.value.trim();
      if(inp.dataset.k!=='vi'&&x.ans)x.ok=kCheck(x.ans,x.en);
      ktMarks(tr,x);ktKeep();}));
    tr.querySelector('.ok').onclick=()=>{x.ok=x.ok===true?null:true;ktMarks(tr,x);ktKeep();};
    tr.querySelector('.no').onclick=()=>{x.ok=x.ok===false?null:false;ktMarks(tr,x);ktKeep();};
    ktMarks(tr,x);
  });
}
function ktMarks(tr,x){tr.querySelector('.ok').classList.toggle('on',x.ok===true);tr.querySelector('.no').classList.toggle('on',x.ok===false);ktScoreTag();}
function ktScoreTag(){const g=kt.items.filter(x=>x.ok!=null).length;
  $('#kScoreTag').textContent=kt.items.length?`Đúng ${kScore()}/${kt.items.length}`+(g<kt.items.length?` · còn ${kt.items.length-g} từ chưa chấm`:''):'';}
$('#kAllOk').onclick=()=>{kt.items.forEach(x=>x.ok=true);ktTable();ktKeep();toast('Đã tích đúng hết – bấm ✗ ở các từ HS viết sai');};
$('#kClear').onclick=()=>{kt.items.forEach(x=>x.ok=null);ktTable();ktKeep();};

/* ---------- HS làm trên máy ---------- */
$('#kStuMode').onclick=()=>{
  if(!kt.items.length){toast('Tạo bài khảo trước đã ạ');return;}
  const s=stu(kt.studentId)||{name:''};
  $('#kStuName').textContent=s.name;
  $('#kStuList').innerHTML=kt.items.map((x,i)=>`<div class="stu-row"><b>${i+1}</b><div class="vi">${esc(x.vi)||'<i class="hint">(chưa có nghĩa)</i>'}</div>
    <input type="text" data-i="${i}" value="${esc(x.ans)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="next" placeholder="Viết từ tiếng Anh…"></div>`).join('');
  const ins=$$('#kStuList input');
  ins.forEach((inp,i)=>inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();(ins[i+1]||$('#kSubmit')).focus();}}));
  $('#kStu').classList.add('on');document.body.style.overflow='hidden';$('#kStu').scrollTop=0;
  setTimeout(()=>ins[0]&&ins[0].focus(),50);
};
function ktStuClose(){$('#kStu').classList.remove('on');document.body.style.overflow='';}
$('#kSubmit').onclick=()=>{
  const ins=$$('#kStuList input'), blank=ins.filter(i=>!i.value.trim()).length;
  if(blank&&!confirm(`Con còn ${blank} từ chưa viết. Nộp bài luôn?`))return;
  ins.forEach(inp=>{const x=kt.items[+inp.dataset.i];x.ans=inp.value.trim();x.ok=kCheck(x.ans,x.en);});
  ktStuClose();ktTable();ktKeep();
  toast(`Con đúng ${kScore()}/${kt.items.length} từ. TG xem lại và sửa ✓/✗ nếu cần.`);
};
$('#kStuExit').onclick=()=>{
  $$('#kStuList input').forEach(inp=>{kt.items[+inp.dataset.i].ans=inp.value.trim();});
  ktStuClose();ktTable();ktKeep();
};

/* ---------- Gửi link cho HS làm trên máy của con (lam-khao-tu.html) ---------- */
$('#kLink').onclick=async()=>{
  if(!kt.studentId){toast('Chọn học sinh trước đã ạ');return;}
  if(!kt.items.length){toast('Tạo bài khảo trước đã ạ');return;}
  const miss=kt.items.filter(x=>!x.vi||!x.en).length;
  if(miss&&!confirm(`${miss} từ còn thiếu nghĩa hoặc đáp án. Vẫn gửi link?`))return;
  const s=stu(kt.studentId), unit=(kt.unit||'').trim();
  const mk=()=>{const c='abcdefghijkmnpqrstuvwxyz23456789';let r='';for(let i=0;i<6;i++)r+=c[Math.floor(Math.random()*c.length)];return r;};
  const pay=id=>({v:1,id,s:s.id,nm:s.name,c:s.cls||'',d:kt.date,no:kt.no,u:unit,w:kt.items.map(x=>[x.vi,x.en])});
  // LINK NGẮN: bài cất lên Sheet (trang LinkKhao), link chỉ chứa mã 6 kí tự. Sheet chưa cập nhật / mất mạng → link dài như cũ
  let url='', short=false;
  toast('⏳ Đang tạo link…');
  for(let k=0;k<2&&!url;k++){const id=mk();
    try{const r=await syncCall({action:'putLink',id,de:klEncode(pay(id)),nm:s.name,u:unit,n:kt.items.length});
      if(r&&r.ok){url=klUrl('lam-khao-tu.html','k='+id);short=true;} else if(!r||r.code!=='dup')break;}catch(e){break;}}
  if(!url)url=await klMake('lam-khao-tu.html','de','z',pay(uid()));
  const text=`Bài khảo từ vựng${unit&&unit!=='Unit'?' '+unit:''} của con ${tenRieng(s.name)} (${kt.items.length} từ). Con bấm link để làm bài`+(short?', nộp bài là điểm tự gửi về cô:':', làm xong bấm "Gửi kết quả cho cô" nhé:');
  if(!short)toast('⚠️ Chưa nối được Sheet (chưa cập nhật mã Apps Script hoặc chưa nhập mã nhóm) – dùng link dài');
  try{
    if(navigator.share&&/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)){await navigator.share({text:text+'\n'+url});return;}
    await navigator.clipboard.writeText(text+'\n'+url);toast(short?`Đã sao chép link bài của ${tenRieng(s.name)} – dán vào Zalo gửi con`:`Đã sao chép link (link DÀI vì chưa nối được Sheet – cô kiểm tra mã nhóm / bản Apps Script mới)`);
  }catch(e){if(e.name!=='AbortError')prompt('Sao chép link gửi HS:',url);}
};
// cô bấm link kết quả HS gửi về: khao-tu.html#kq=…
async function ktReceive(){
  const r=await klRead('kq','kz'); if(!r.found)return;
  history.replaceState(null,'',location.pathname+location.search);
  const P=r.data;
  if(!P||!Array.isArray(P.w)||!Array.isArray(P.a)){toast('Link kết quả bị lỗi (có thể bị cắt bớt) – nhờ HS gửi lại');return;}
  const tid='L'+P.id, old=db.tests.find(x=>x.id===tid);
  const open=t=>{$('#kFind').value='';Object.assign(kt,{studentId:t.studentId,date:t.date,no:t.no,unit:t.unit,n:t.n,items:t.items.map(x=>({...x})),testId:t.id});ktOpen();};
  if(old){open(old);toast(`Bài này đã lưu rồi: đúng ${old.score}/${old.n}`);return;}
  const n=P.w.filter((w,i)=>klCheck(P.a[i],w[1])).length;
  if(!confirm(`Nhận bài khảo từ của ${P.nm}${P.u&&P.u!=='Unit'?' – '+P.u:''} (ngày ${dmy(P.d)[0]}/${dmy(P.d)[1]}): đúng ${n}/${P.w.length} từ.\n\nLưu điểm này?`))return;
  const t=ktStoreResult(P); open(t); toast(`Đã lưu: đúng ${t.score}/${t.n}`);
}
// lưu bài HS nộp qua link vào db.tests (không đụng bài cô đang soạn) + cập nhật từ chưa thuộc
function ktStoreResult(P){
  const key=n=>String(n||'').normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();
  let s=stu(P.s)||db.students.find(x=>key(x.name)===key(P.nm));
  if(!s){s={id:uid(),name:P.nm,cls:P.c||'',total:12,done:0};db.students.push(s);SYNC.touch('students',s);}
  const items=P.w.map((w,i)=>({vi:w[0],en:w[1],ans:String(P.a[i]||'').trim(),ok:klCheck(P.a[i],w[1])}));
  const t={id:'L'+P.id,studentId:s.id,date:P.d,no:P.no,unit:P.u||'',n:items.length,items,score:items.filter(x=>x.ok).length,created:P.at||Date.now()};
  db.tests.push(t); SYNC.touch('tests',t);
  const p=db.vocab[s.id]||[];
  items.forEach(x=>{const k=kNorm(x.en);if(!k)return;const j=p.findIndex(w=>kNorm(w.en)===k);
    if(x.ok){if(j>=0)p.splice(j,1);} else if(j<0)p.push({en:x.en,vi:x.vi,since:t.date});});
  db.vocab[s.id]=p; persist();
  if(kt.studentId===s.id){ktHist();ktPool();}
  return t;
}
// tự lấy bài HS đã nộp qua link ngắn (Sheet, trang LinkKhao)
let linkBusy=false;
async function ktPullLinks(){
  if(linkBusy)return; linkBusy=true;
  try{const r=await syncCall({action:'linkResults'}); if(!r||!r.ok)return;
    const got=[];
    (r.items||[]).forEach(it=>{if(db.tests.some(x=>x.id==='L'+it.id))return;
      const P=klDecode(it.de); if(!P||!Array.isArray(P.w)||!it.kq)return;
      P.id=it.id; P.a=it.kq.a||[]; P.at=it.kq.at; const t=ktStoreResult(P); got.push(`${tenRieng(P.nm)} ${t.score}/${t.n}`);});
    if(got.length)toast(`📥 Đã nhận bài qua link: ${got.join(', ')}`);
  }catch(e){}finally{linkBusy=false;}
}

/* ---------- Lưu: kết quả + từ chưa thuộc ---------- */
function ktSave(){
  if(!kt.studentId||!kt.items.length){toast('Chưa có bài khảo để lưu');return null;}
  if(!kt.date){toast('Chưa chọn ngày');return null;}
  if(!ktUnit()){ktToi($('#k_unit'));toast('Ghi rõ bài khảo (ví dụ Unit 5) rồi lưu lại');return null;}
  const left=kt.items.filter(x=>x.ok==null).length;
  if(left&&!confirm(`Còn ${left} từ chưa chấm (tính là chưa thuộc). Vẫn lưu?`))return null;
  kt.items.forEach(x=>{if(x.ok==null)x.ok=false;});
  const t={id:kt.testId||uid(),studentId:kt.studentId,date:kt.date,no:kt.no,unit:(kt.unit||'').trim(),n:kt.items.length,
    items:kt.items.map(x=>({en:x.en,vi:x.vi,ans:x.ans,ok:x.ok})),score:kScore(),created:Date.now()};
  const i=db.tests.findIndex(x=>x.id===t.id); if(i>=0)db.tests[i]=t; else db.tests.push(t); SYNC.touch('tests',t);
  kt.testId=t.id;
  // từ sai → danh sách chưa thuộc; từ đúng → bỏ khỏi danh sách
  let p=db.vocab[t.studentId]||[];
  t.items.forEach(x=>{const k=kNorm(x.en);if(!k)return;const j=p.findIndex(w=>kNorm(w.en)===k);
    if(x.ok){if(j>=0)p.splice(j,1);} else if(j<0)p.push({en:x.en,vi:x.vi,since:t.date}); else p[j].vi=x.vi||p[j].vi;});
  db.vocab[t.studentId]=p;
  persist();ktTable();ktHist();ktPool();ktRender();
  toast(`Đã lưu: đúng ${t.score}/${t.n}`);
  return t;
}
$('#kSave').onclick=ktSave;
$('#kNextStu').onclick=()=>{
  if(!ktSave())return;
  const list=$$('#kStudent option').map(o=>o.value), i=list.indexOf(kt.studentId), cls=(stu(kt.studentId).cls||'');
  const nxt=list.slice(i+1).find(id=>(stu(id).cls||'')===cls)||list[(i+1)%list.length];
  $('#kFind').value='';ktFill();
  $('#kStudent').value=nxt; kt.testId=null; kt.items.forEach(x=>{x.ans='';x.ok=null;});
  if($('#kShuf').checked)shuffle(kt.items);
  $('#kStudent').onchange(); window.scrollTo({top:0,behavior:'smooth'});
};

function ktHist(){
  const list=db.tests.filter(x=>x.studentId===kt.studentId).sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created);
  $('#kHist').innerHTML=list.length?'<tr><th>Ngày</th><th>Bài</th><th>Điểm</th><th></th></tr>'+list.map(t=>{const[d,m]=dmy(t.date);
    return `<tr><td>${d}/${m}</td><td>${esc(t.unit)}</td><td><b>${t.score}/${t.n}</b></td><td style="white-space:nowrap">
    <button class="btn" data-a="op" data-id="${t.id}" style="padding:5px 9px">Mở</button> <button class="btn r" data-a="del" data-id="${t.id}" style="padding:5px 9px">Xóa</button></td></tr>`;}).join('')
    :'<tr><td class="hint">Chưa có bài khảo nào của HS này.</td></tr>';
  $$('#kHist button').forEach(b=>b.onclick=()=>{const t=db.tests.find(x=>x.id===b.dataset.id);
    if(b.dataset.a==='op'){Object.assign(kt,{date:t.date,no:t.no,unit:t.unit,n:t.n,items:t.items.map(x=>({...x})),testId:t.id});
      ['date','no','unit','n'].forEach(k=>$('#k_'+k).value=kt[k]??'');ktTable();ktKeep();window.scrollTo({top:0,behavior:'smooth'});}
    if(b.dataset.a==='del'&&confirm('Xóa bài khảo này?')){SYNC.remove('tests',t.id);db.tests=db.tests.filter(x=>x.id!==t.id);if(kt.testId===t.id)kt.testId=null;persist();ktHist();}
  });
}
$('#kPoolClear').onclick=()=>{if(confirm('Xoá hết danh sách từ chưa thuộc của HS này?')){db.vocab[kt.studentId]=[];persist();ktPool();}};

/* ---------- Ảnh mặt sau: cùng mẫu C với Phiếu học tập (.sheet.c2) ---------- */
function ktSheetHTML(blank){
  const s=stu(kt.studentId)||{name:'',cls:''}, [d,m,y]=dmy(kt.date), L=window.LOGO||'';
  const its=kt.items, rows=Math.max(1,Math.ceil(its.length/3));
  const cell=(x,i)=>{
    let a='',mk='';
    if(!blank){
      if(x.ok===true){a=`<span class="hw bl">${esc(x.ans||x.en)}</span>`;mk='✓';}
      else if(x.ok===false){a=(x.ans?`<span class="hw bl st">${esc(x.ans)}</span> `:'')+`<span class="hw">${esc(x.en)}</span>`;mk='✗';}
      else if(x.ans)a=`<span class="hw bl">${esc(x.ans)}</span>`;
    }
    return `<div class="kt-it" data-to="w${i}"><span class="kt-n">${i+1}</span><div class="kt-c"><div class="kt-vi">${esc(x.vi)}</div><div class="kt-a">${a}</div></div><span class="kt-mk">${mk}</span></div>`;
  };
  const wrong=its.filter(x=>x.ok===false), graded=its.length>0&&its.every(x=>x.ok!=null);
  // chấm xong và thuộc từ 80% trở lên thì đóng dấu, như ô BTVN của Phiếu học tập
  const stamp=!blank&&graded&&kScore()/its.length>=.8;
  // 1 dòng nhắc cuối phiếu (từ sai đã sửa đỏ ngay trong ô, không liệt kê lại cho gọn); chưa chấm thì chưa hiện
  const miss=blank||(!wrong.length&&!graded)?'':`<div class="kt-nhac">${wrong.length?`Con học lại <b class="hw">${wrong.length} từ</b> có dấu <b class="hw">✗</b>, viết mỗi từ 3 lần, buổi sau Ms khảo lại nhé.`:'<span class="hw">Con thuộc hết các từ hôm nay. Giỏi lắm!</span>'}</div>`;
  const unit=(kt.unit||'').trim();
  return `<div class="sheet c2 kt f-lora${blank?' trong':''}">
   <img class="wm" src="${L}">
   <div class="in">
    <div class="sh-top"><img class="logo" src="logo-c2.png"><div class="sh-motto">KIÊN TRÌ - YÊU THƯƠNG - TIẾN BỘ</div><div class="sh-tag">MS. MINH THƯ</div></div>
    <div class="sh-title">PHIẾU HỌC TẬP</div>
    <div class="sh-badge">2</div>
    <div class="sh-sub">THEO DÕI TIẾN ĐỘ HỌC TẬP VÀ ĐÁNH GIÁ CỦA HỌC VIÊN</div>
    <div class="sh-info">
      <div><div class="sh-lab">HỌ TÊN HỌC VIÊN | LỚP</div><div class="sw o"><div class="sh-box" data-to="kFind"><span class="hw">${esc(s.name)}${s.cls?' | '+esc(s.cls):''}</span></div></div></div>
      <div><div class="sh-lab">NGÀY HỌC</div><div class="sw o"><div class="sh-box" data-to="k_date"><span class="hw">${d}</span>&nbsp;<b>/</b>&nbsp;<span class="hw">${m}</span>&nbsp;<b>/ ${y||'2026'}</b></div></div></div>
      <div><div class="sh-lab">SỐ BUỔI / 1 KHÓA</div><div class="sw o"><div class="sh-box" data-to="k_no"><span class="hw">${esc(two(kt.no))}</span>&nbsp;<b>/</b>&nbsp;<span class="hw">${esc(s.total||'')}</span></div></div></div>
    </div>
    <div class="sh-h n1" data-to="k_unit"><span>KHẢO TỪ VỰNG${unitOk(unit)?' – '+esc(unit):''}</span></div>
    <div class="kt-bar"><div class="kt-sub">Đọc nghĩa tiếng Việt – viết từ tiếng Anh</div><div class="kt-tot">TỔNG: <div class="sh-box"><span class="hw">${blank||!its.some(x=>x.ok!=null)?'....':kScore()}</span>&nbsp;<b>/ ${its.length}</b></div></div></div>
    <div class="sw p"><div class="kt-box">
      <div class="kt-grid" style="grid-template-rows:repeat(${rows},auto)">${its.map(cell).join('')}</div>
      ${stamp?'<img class="stamp" src="stamp.png" alt="">':''}
    </div></div>
    ${miss}
   </div>
   <div class="sh-foot"><div><span>THÔNG TIN LIÊN HỆ</span><span>SĐT: 0966.101.957 (Ms. Minh Thư)</span><span>GROW WITH ENGLISH</span></div></div>
  </div>`;
}
const KT_CAO=949; // chiều cao Phiếu học tập (khổ 630px)
function ktFitAll(root){root.querySelectorAll('.kt-vi,.kt-a').forEach(el=>{
  if(!el.firstChild)return;
  // ưu tiên 1 dòng, không được thì 2 dòng, cỡ chữ to nhất có thể
  const max=el.classList.contains('kt-vi')?14:15;
  for(const n of [1,2])for(let s=max;s>=(n===1?13:12.5);s-=.5){el.style.fontSize=s+'px';if(ktH(el)<=s*1.2*n+3)return;}});
  // phiếu cao ngang Phiếu học tập: còn dư chỗ thì chia đều cho các hàng từ (mỗi hàng không quá 68px)
  root.querySelectorAll('.sheet.kt').forEach(sh=>{const g=sh.querySelector('.kt-grid'),n=Math.ceil(g.children.length/3);g.style.height='';if(!n)return;
    const du=KT_CAO-sh.offsetHeight;if(du>0)g.style.height=Math.max(g.offsetHeight,Math.min(g.offsetHeight+du,n*73-5))+'px';});}
function ktH(el){const r=document.createRange();r.selectNodeContents(el);const b=r.getBoundingClientRect(),k=el.offsetWidth?el.getBoundingClientRect().width/el.offsetWidth:1;return b.height/(k||1);}
function ktRender(){ktUnit();$('#kPrev').innerHTML=ktSheetHTML();ktFitPrev();ktPre();}
// máy tính: phiếu xem trước luôn hiện TRỌN, đứng yên, to hết chiều cao màn hình (giống Phiếu học tập)
function ktFitPrev(){
  const wrap=$('#kPrevWrap'),el=$('#kPrev'),card=wrap.closest('.card'),big=innerWidth>900;
  const w=wrap.parentElement.clientWidth-(big?152:0);if(w<=0)return; // 152 = cột nút bên phải
  ktFitAll(el);
  const sh=el.firstElementChild?el.firstElementChild.offsetHeight:0;let k=w/630;
  if(big&&sh){const r=card.getBoundingClientRect(),other=wrap.getBoundingClientRect().top-r.top+12;k=Math.max(.4,Math.min(k,(innerHeight-76-8-other)/sh));}
  wrap.style.width=630*k+'px';el.style.transform=`scale(${k})`;wrap.style.height=sh*k+'px';
}
window.addEventListener('resize',ktFitPrev);
// bấm vào ô nào trên phiếu xem trước thì tới đúng ô nhập
function ktToi(el){if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});el.focus({preventScroll:true});
  el.classList.add('k-toi');setTimeout(()=>el.classList.remove('k-toi'),1800);}
$('#kPrev').addEventListener('click',e=>{const b=e.target.closest('[data-to]');if(!b)return;const t=b.dataset.to;
  ktToi(/^w\d+$/.test(t)?$(`#kTable .kr[data-i="${t.slice(1)}"] [data-k=ans]`):$('#'+t));});

const ktName=blank=>{const s=stu(kt.studentId);const[d,m,y]=dmy(kt.date);
  return `${blank?'DeKhaoTu':'KhaoTu'}_${(s?s.name:'HS').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/\s+/g,'_')}_${d}-${m}-${y}.png`;};
// ảnh dựng trong khung riêng (không đụng phiếu đang xem) và dựng sẵn ngầm → bấm sao chép là có ngay
let ktCache={key:null,job:null};
function ktImg(html){
  if(ktCache.key===html)return ktCache.job;
  const job=(async()=>{
    const h=document.createElement('div');h.style.cssText='position:fixed;left:-10000px;top:0';h.innerHTML=html;$('#ktExport').appendChild(h);
    try{await document.fonts.ready;ktFitAll(h);await Promise.all([...h.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));
      const c=await html2canvas(h.firstElementChild,{scale:2,backgroundColor:'#ffffff',logging:false});
      const s=atob(c.toDataURL('image/png').split(',')[1]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
      return new Blob([u],{type:'image/png'}); // toBlob có máy chậm 7 giây → dùng toDataURL
    }finally{h.remove();}})();
  ktCache={key:html,job}; job.catch(()=>{if(ktCache.job===job)ktCache={key:null,job:null};});
  return job;
}
function ktPre(){clearTimeout(ktPre.t);ktPre.t=setTimeout(()=>{if(window.html2canvas&&kt.items.length)ktImg(ktSheetHTML());},800);}
function ktReady(blank){ // kiểm tra + lưu ngay trong cú bấm, xong mới dựng ảnh
  if(!window.html2canvas){toast('Chưa tải được công cụ chụp ảnh – kiểm tra mạng internet');return false;}
  if(!kt.items.length){toast('Chưa có bài khảo');return false;}
  return blank||!!ktSave();
}
// link nhóm Zalo: dùng chung link đã lưu ở trang Phiếu học tập trên máy này; chưa có thì hỏi 1 lần
function ktZalo(){
  let l=db.cfg.zalo;
  if(!l)try{l=JSON.parse(localStorage.getItem('gwe-phieu-hoc-tap-v1')||'{}').cfg?.zalo;}catch(e){}
  if(!l){l=(prompt('Dán link nhóm Zalo để sao chép ảnh xong tự mở nhóm (chỉ cần làm 1 lần):')||'').trim();
    if(!/^https:\/\/zalo\.me\//.test(l)){if(l)toast('Link phải bắt đầu bằng https://zalo.me/');return;}
    db.cfg.zalo=l;persist();}
  if(!window.open(l,'_blank'))location.href=l;
}
function ktMsg(){const s=stu(kt.studentId)||{name:''};const[d,m]=dmy(kt.date);const w=kt.items.filter(x=>x.ok===false).length;
  return `Ms. Minh Thư gửi phụ huynh kết quả khảo từ vựng ngày ${d}/${m} của con ${s.name.split(' ').pop()}: đúng ${kScore()}/${kt.items.length} từ.`+
    (w?` ${w} từ con chưa thuộc có dấu ✗ trên phiếu, PH nhắc con học lại giúp cô ạ.`:' Con thuộc hết, PH khen con giúp cô nhé ạ!');}
$('#kDown').onclick=async()=>{if(!ktReady())return;try{download(await ktImg(ktSheetHTML()),ktName());}catch(e){console.error(e);}};
$('#kBlank').onclick=async()=>{if(!ktReady(true))return;try{download(await ktImg(ktSheetHTML(true)),ktName(true));}catch(e){console.error(e);}};
$('#kCopy').onclick=async()=>{if(!ktReady())return;const job=ktImg(ktSheetHTML());
  try{await navigator.clipboard.write([new ClipboardItem({'image/png':job})]);toast('Đã lưu và sao chép ảnh – vào nhóm Zalo bấm Ctrl+V');ktZalo();}
  catch(e){console.error(e);toast('Trình duyệt không cho sao chép ảnh – đã tải ảnh về máy, kéo ảnh vào nhóm Zalo');try{download(await job,ktName());ktZalo();}catch(_){}}};
// chỉ gửi ảnh, không kèm lời nhắn (giống Phiếu học tập)
$('#kShare').onclick=async()=>{if(!ktReady())return;try{const b=await ktImg(ktSheetHTML());const f=new File([b],ktName(),{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});
  else{download(b,ktName());toast('Máy này không hỗ trợ chia sẻ trực tiếp – đã tải ảnh về');}}catch(e){if(e.name!=='AbortError')console.error(e);}};
$('#kMsg').onclick=async()=>{try{await navigator.clipboard.writeText(ktMsg());toast('Đã sao chép lời nhắn');}catch(e){prompt('Sao chép lời nhắn:',ktMsg());}};

/* ---------- Học sinh (danh sách riêng của trang khảo từ) ---------- */
let sEditing=null;
function sFormShow(s){sEditing=s?s.id:null;$('#sForm').style.display='';$('#sDel').style.display=s?'':'none';
  $('#sName').value=s?s.name:'';$('#sClass').value=s?s.cls||'':'';$('#sTotal').value=s?s.total||12:12;$('#sName').focus();}
$('#sNew').onclick=()=>sFormShow(null);
$('#sEdit').onclick=()=>{const s=stu(kt.studentId);if(s)sFormShow(s);else toast('Chưa có học sinh – bấm HS mới');};
$('#sCancel').onclick=()=>$('#sForm').style.display='none';
$('#sSave').onclick=()=>{
  const name=$('#sName').value.trim(); if(!name){toast('Nhập họ tên học sinh');return;}
  const o={name,cls:$('#sClass').value.trim(),total:+$('#sTotal').value||12};
  if(sEditing)SYNC.touch('students',Object.assign(stu(sEditing),o)); else{const s={id:uid(),done:0,...o};db.students.push(s);SYNC.touch('students',s);kt.studentId=s.id;kt.testId=null;kt.items.forEach(x=>{x.ans='';x.ok=null;});ktDefaults();}
  $('#sForm').style.display='none';persist();ktOpen();toast(sEditing?'Đã cập nhật':'Đã thêm '+name);
};
$('#sDel').onclick=()=>{const s=stu(sEditing);if(!s)return;const n=db.tests.filter(x=>x.studentId===s.id).length;
  if(!confirm(`Xóa học sinh ${s.name}${n?` và ${n} bài khảo đã lưu`:''}?`))return;
  db.tests.filter(x=>x.studentId===s.id).forEach(x=>SYNC.remove('tests',x.id));SYNC.remove('students',s.id);
  db.students=db.students.filter(x=>x.id!==s.id);db.tests=db.tests.filter(x=>x.studentId!==s.id);delete db.vocab[s.id];
  kt.studentId='';$('#sForm').style.display='none';persist();ktOpen();};

/* ---------- Sao lưu / nhập danh sách HS ---------- */
$('#bExport').onclick=()=>{db.lastBackup=Date.now();persist();
  download(new Blob([JSON.stringify({kind:'khao-tu',...db},null,1)],{type:'application/json'}),`SaoLuu_KhaoTu_${today()}.json`);};
$('#fImport').onchange=e=>{const f=e.target.files[0];if(!f)return;const rd=new FileReader();
  rd.onload=()=>{try{const o=JSON.parse(rd.result);if(!Array.isArray(o.students))throw 0;
    if(o.kind==='khao-tu'){if(!confirm(`Khôi phục ${o.students.length} học sinh, ${(o.tests||[]).length} bài khảo? Dữ liệu hiện tại trên máy sẽ bị thay thế.`))return;
      delete o.kind;db={...db,...o};kt=db.kt||kt;persist();ktOpen();toast('Đã khôi phục dữ liệu');return;}
    // file danh sách HS (hoặc sao lưu phiếu học tập): chỉ lấy tên/lớp/số buổi, gộp theo tên
    const key=n=>n.normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim();let add=0,upd=0;
    o.students.forEach(n=>{if(!n.name)return;const s=db.students.find(x=>key(x.name)===key(n.name));
      if(s){if(n.cls)s.cls=n.cls;if(n.total)s.total=n.total;SYNC.touch('students',s);upd++;}
      else{const s1={id:uid(),name:n.name,cls:n.cls||'',total:n.total||12,done:n.done||0};db.students.push(s1);SYNC.touch('students',s1);add++;}});
    persist();ktOpen();toast(`Đã thêm ${add} HS, cập nhật ${upd} HS`);}catch(_){toast('File không đúng định dạng');}};
  rd.readAsText(f);e.target.value='';};

/* ---------- Đồng bộ Sheet chung (sync.js) ---------- */
const SYNC=createSync({app:'khao-tu',cols:['students','tests'],get:c=>db[c],set:(c,a)=>db[c]=a,save:persist,
  remap:(o,n)=>{if(kt.studentId===o)kt.studentId=n;if(db.vocab[o]){db.vocab[n]=(db.vocab[n]||[]).concat(db.vocab[o]);delete db.vocab[o];}},
  onChange:()=>{ktFill();if(!stu(kt.studentId)){kt.studentId=$('#kStudent').value;ktDefaults();}ktHist();ktPool();ktRender();}});

ktOpen();
ktReceive(); addEventListener('hashchange',ktReceive);
setTimeout(ktPullLinks,1500); setInterval(()=>{if(document.visibilityState==='visible')ktPullLinks();},60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')ktPullLinks();});
document.fonts&&document.fonts.ready.then(()=>ktRender());
