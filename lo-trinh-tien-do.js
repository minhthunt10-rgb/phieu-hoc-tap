/* ===== Lộ trình HK2 + tiến độ từng buổi (2026-12-25) =====
   - Phiếu ghi theo lộ trình mang thêm: lt = id buổi trong lộ trình · ltk = '1101…' việc đã làm trong bảng 90 phút (chưa đánh dấu gì = '')
     · ltb = [mục bù đã xong] · tdOn/td = dòng tiến độ in trên phiếu (chụp lại lúc lưu).
     Phiếu vốn đã đồng bộ 2 chiều nên cô và trợ giảng luôn thấy cùng một tiến độ, không cần sửa Apps Script.
   - Lộ trình của em gửi sang máy trợ giảng bằng bản ghi reports {id:<hs>_LT, month:'LT'}; chỉ máy cô ghi, trợ giảng chỉ xem.
     Buổi giống mẫu LT_HK chỉ gửi [id, số thứ tự] cho gọn (1 ô Google Sheet tối đa 50.000 ký tự).
   Dùng chung biến với index.html ($, db, lich, SYNC, stu…), nạp trước phần script chính. */
const HKF=['k','btvn','gram','next','prep','vNum','nvNum','kU','vU','th'];
/* ---------- Mở khóa nội dung lộ trình (lo-trinh-khoa.js đã mã hóa) ----------
   Chìa đi theo đăng nhập: máy cô lấy từ bản ghi reports id 'LTK' (không có studentId nên Sheet không gửi cho trợ giảng);
   máy trợ giảng lấy từ lộ trình của học sinh được giao (plan.mk). Lần đầu cô mở link #khoa=… một lần trên một máy đã đăng nhập. */
window.LT_HK=window.LT_HK||{};window.LT_UNIT=window.LT_UNIT||{};
const LTKK='gwe-lt-khoa',ltDoc=()=>{try{return localStorage.getItem(LTKK)||'';}catch(e){return '';}};
let ltMoXong=!window.LT_KHOA,ltDang=false,ltCham=false,ltChia='';const ltSai={};
{const m=/^#khoa=([\w-]{43})$/.exec(location.hash);if(m){history.replaceState(null,'',location.pathname+location.search+'#lotrinh');if(!window.TG_MODE)try{localStorage.setItem(LTKK,m[1]);}catch(e){}}}
// mở từ nút Ghi phiếu ở Lịch học (#ghi=HS@ngày): mở khóa xong thì điền lại đúng em, đúng ngày đó
const ltGhi=/^#ghi=([^@]+)@(\d{4}-\d{2}-\d{2})$/.exec(location.hash);
['input','change'].forEach(t=>document.addEventListener(t,e=>{if(e.isTrusted)ltCham=true;},true));
async function ltMo(){
  if(ltMoXong||ltDang)return;ltDang=true;
  try{const ds=[...new Set([ltDoc(),...(db.reports||[]).filter(r=>!r.deleted&&r.plan&&r.plan.mk).map(r=>r.plan.mk)])].filter(k=>k&&!ltSai[k]);
    for(const k of ds){try{
      const b=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),d=b(LT_KHOA),key=await crypto.subtle.importKey('raw',b(k),'AES-GCM',false,['decrypt']);
      const o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},key,d.slice(12))));
      Object.assign(LT_UNIT,o.U);Object.assign(LT_HK,o.H);ltChia=k;ltMoXong=true;try{localStorage.setItem(LTKK,k);}catch(e){}break;
    }catch(e){ltSai[k]=1;}}
  }finally{ltDang=false;}
  if(ltMoXong)ltVe();}
function ltVe(){ // vừa mở khóa: vẽ lại những chỗ cần nội dung lộ trình
  ltSync();ltPush();ltGuiChia();const v=($('nav.tabs button.on')||{}).dataset;if(v&&v.v==='lotrinh')renderPlan();if(v&&v.v==='lich'&&window.TG_MODE)renderLich();
  const sid=$('#fStudent').value;if(!sid)return;if(!ltCham&&!editingId){if(ltGhi&&$('#fDate').value===ltGhi[2])ghiPhieu(decodeURIComponent(ltGhi[1]),ltGhi[2]);else prefillFor(sid,false);}else ltPanel();}
function ltGuiChia(){ // máy cô: đưa chìa lên Sheet để các máy khác của cô tự mở
  if(window.TG_MODE||!ltChia)return;if(!SYNC.ready){setTimeout(ltGuiChia,1500);return;}
  let r=(db.reports||[]).find(x=>x.id==='LTK');if(r&&!r.deleted&&r.plan&&r.plan.mk===ltChia)return;
  if(!r){r={id:'LTK',month:'LTK',cmt:''};db.reports.push(r);}r.plan={mk:ltChia};SYNC.touch('reports',r);persist();}
let TGP={}; // lộ trình trên máy trợ giảng, dựng lại từ db.reports
const hkB=it=>{const m=/^(.+):(\d+)$/.exec((it&&it.r)||''),h=m&&(window.LT_HK||{})[m[1]];return h?h.buoi[m[2]-1]:null;};
const ltP=it=>(hkB(it)||it||{}).p||''; // trợ giảng chuẩn bị gì trước giờ học
const hkItem=(key,n,id)=>{const b=LT_HK[key].buoi[n-1],it={id:id||uid(),u:b.u,s:b.s,src:'hk',r:key+':'+n};HKF.forEach(f=>it[f]=b[f]??'');return it;};
const ltRec=sid=>(db.reports||[]).find(r=>r.studentId===sid&&r.month==='LT'&&!r.deleted);
const ltDays=sid=>lich.days[sid]||(window.TG_MODE&&(TGP[sid]||{}).days)||null;

/* ---------- gửi lộ trình sang máy trợ giảng ---------- */
function ltPack(sid){
  const p=lich.plans[sid],byLt={};sessOf(sid).forEach(x=>{if(x.lt&&!x.abs)byLt[x.lt]=1;});
  const o={d:lich.days[sid]||null,hk:p.hk||'',it:[]};if(ltChia)o.mk=ltChia;let len=0;const cu=new Set(p.items.filter(isDone).slice(0,-4)); // buổi đã học lâu: chỉ gửi tên cho gọn
  for(const it of p.items){const b=hkB(it);let e;
    if(b&&it.u===b.u&&HKF.every(f=>String(it[f]??'')===String(b[f]??'')))e=[it.id,it.r];
    else{e={...it};delete e.ses;delete e.date;if(tgOf(sid,it)&&(it.src==='hk'||it.src==='ct')){delete e.tg;delete e.fix;delete e.lop;}delete e.cv;delete e.bg;delete e.hwp;if(it.src==='tc'&&cu.has(it))e={u:it.u,s:it.s,src:'tc',hk:it.hk,k:it.k};else if(it.src==='tc'&&String(it.btvn||'').startsWith(it.next)){e.bd=it.btvn.slice(it.next.length);delete e.btvn;}e=[it.id,e];}
    if(it.ses&&!byLt[it.id])e.push(it.ses,it.date||''); // buổi học trước khi có dấu lt trên phiếu
    len+=JSON.stringify(e).length;if(len>42000){o.cat=1;break;}
    o.it.push(e);}
  return o;}
function ltUnpack(sid,o){
  const items=(o.it||[]).map(e=>{let it;if(typeof e[1]==='string'){const m=/^(.+):(\d+)$/.exec(e[1]);if(!m||!(window.LT_HK||{})[m[1]]||!LT_HK[m[1]].buoi[m[2]-1])return null;it=hkItem(m[1],+m[2],e[0]);}else{it={...e[1],id:e[0]};if(it.bd!==undefined){it.btvn=(it.next||'')+it.bd;delete it.bd;}}
    if(e[2]){it.ses=e[2];it.date=e[3]||'';}return it;}).filter(Boolean);
  return {items,hk:o.hk||'',days:o.d||null,cat:o.cat};}
let ltT=null;
const ltHash=s=>{let a=5381;for(let i=0;i<s.length;i++)a=(a*33^s.charCodeAt(i))>>>0;return s.length+'-'+a.toString(36);};
function ltPush(){ // gọi sau mỗi lần cô sửa lịch / lộ trình
  if(window.TG_MODE||!lich.on||!ltMoXong)return;clearTimeout(ltT);
  ltT=setTimeout(()=>{if(!SYNC.ready){ltPush();return;}
    const S=lich.ltSent=lich.ltSent||{},ids=new Set([...Object.keys(lich.plans||{}),...Object.keys(S)]);let ch=false;
    ids.forEach(sid=>{const r=ltRec(sid);
      if(!planOf(sid)||!stu(sid)){if(S[sid]){if(r){db.reports=db.reports.filter(x=>x!==r);SYNC.remove('reports',r.id);}delete S[sid];ch=true;}return;}
      const plan=ltPack(sid),h=ltHash(JSON.stringify(plan));if(S[sid]===h)return;
      // máy này chưa gửi lần nào mà Sheet đã có lộ trình của em → không đè bản của máy khác
      if(S[sid]===undefined&&r){S[sid]=h;ch=true;return;}
      S[sid]=h;ch=true;const q=r||{id:sid+'_LT',studentId:sid,month:'LT',cmt:''};if(!r)db.reports.push(q);q.plan=plan;SYNC.touch('reports',q);});
    if(ch){persist();try{localStorage.setItem(LKEY,JSON.stringify(lich));}catch(e){}}},900);}
/* ghép phiếu (do cô hoặc trợ giảng ghi) vào đúng buổi trong lộ trình */
function ltSync(){
  if(!ltMoXong)ltMo();
  if(window.TG_MODE){TGP={};(db.reports||[]).forEach(r=>{if(r.month==='LT'&&!r.deleted&&r.plan&&stu(r.studentId))TGP[r.studentId]=ltUnpack(r.studentId,r.plan);});}
  const by={};db.sessions.forEach(x=>{if(x.lt&&!x.abs)by[x.lt]=x;});let ch=false;
  Object.values(window.TG_MODE?TGP:lich.plans||{}).forEach(p=>p.items.forEach(it=>{const x=by[it.id];if(x&&(it.ses!==x.id||it.date!==x.fDate)){it.ses=x.id;it.date=x.fDate;ch=true;}}));
  if(ch&&!window.TG_MODE)saveLich();}

/* ---------- mức đạt cô chốt 25/12/2026 ---------- */
const MUC={khao:80,bt:80,kt:7};
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isNaN(n)?null:n;};
const pKhao=x=>{const a=num(x.fVScore),b=num(x.fVNum);return a===null||!(b>0)?null:Math.round(a/b*100);};
const pBt=x=>x.hw==='none'?null:num(x.fPct);
const pKt=x=>{if(!x.scOn)return null;const a=num(x.fScVal),b=num(x.fScMax)||10;return a===null?null:Math.round(a/b*100)/10;};
const vn1=n=>String(n).replace('.',',');
// mục chưa đạt của 1 phiếu: [{key, t: việc cần bù, g: ghi gọn lên phiếu}]
function ltNo(x,sid){
  if(x.abs)return [];const d=x.fDate?dm(x.fDate):'',o=[],a=pKhao(x),b=pBt(x),c=pKt(x);
  if(a!==null&&a<MUC.khao)o.push({key:x.id+':k',t:`Khảo lại từ vựng ${x.fVUnit} (buổi ${d} được ${x.fVScore}/${x.fVNum} từ)`,g:`khảo lại từ vựng ${x.fVUnit}`});
  if(b!==null&&b<MUC.bt)o.push({key:x.id+':b',t:`${b<50?'Làm bù 15 phút tại lớp':'Nộp bù'} bài tập về nhà kiểm tra ngày ${d} (mới làm ${b}%)`,g:'nộp bù bài tập về nhà'});
  if(c!==null&&c<MUC.kt)o.push({key:x.id+':t',t:`Làm lại câu sai: ${x.fScName||'bài kiểm tra'} ngày ${d} (${vn1(c)} điểm)`,g:'làm lại câu sai bài kiểm tra'});
  if(/1/.test(x.ltk||'')){const p=planOf(sid),it=p&&p.items.find(z=>z.id===x.lt),tg=it&&tgOf(sid,it)||[],du=tg.some((r,i)=>!/[lt]/.test(r[1])&&x.ltk[i]==='1'),un=tg.filter((r,i)=>(du?/[^gn]/:/[lt]/).test(r[1])&&x.ltk[i]==='0'); // chỉ tích ô bài (tab Lộ trình) thì chỉ xét các bài
    if(un.length)o.push({key:x.id+':l',t:`Phần chưa kịp làm buổi ${d}: ${un.map(r=>`${TGL[r[1]]} – ${tgTx(r).replace(/\s*·\s*khobaitap\S+/,'')}`).join('; ')}`,g:'phần trên lớp chưa kịp làm'});}
  return o;}
// tình trạng của em: cur = phiếu đang nhập (thay cho bản đã lưu cùng id); mục đã tích bù ở bất kỳ phiếu nào thì hết nợ
function ltStat(sid,cur){
  let ss=sessOf(sid).filter(x=>x.lt&&(!cur||x.id!==cur.id));if(cur){ss=ss.filter(x=>(x.fDate||'')<=(cur.fDate||'9'));ss.push(cur);}
  ss.sort((a,b)=>(a.fDate||'').localeCompare(b.fDate||'')||(a===cur?1:b===cur?-1:0));
  const xong=new Set();ss.forEach(x=>(x.ltb||[]).forEach(k=>xong.add(k)));
  const no=[];ss.forEach(x=>ltNo(x,sid).forEach(o=>{if(!xong.has(o.key))no.push({...o,ses:x.id});}));
  const lui=Math.max(0,ss.filter(x=>x.abs).length-ss.filter(x=>x.bu&&!x.abs).length),nb=new Set(no.map(o=>o.ses)).size,n=nb+lui;
  const kh=ss.filter(x=>!x.abs&&pKhao(x)!==null),bt=ss.filter(x=>!x.abs&&pBt(x)!==null),kt=ss.filter(x=>!x.abs&&pKt(x)!==null).pop(),S=(a,f)=>a.reduce((s,x)=>s+f(x),0);
  return {no,lui,n,st:n>=2?2:n?1:0,v:kh.length?`${S(kh,x=>num(x.fVScore))}/${S(kh,x=>num(x.fVNum))}`:'',b:bt.length?Math.round(S(bt,pBt)/bt.length):null,kt:kt?pKt(kt):null,co:ss.length};}
const ST_T=['Đúng tiến độ','Cần bù','Chậm'];
const stChip=sid=>{const s=ltStat(sid);return s.co?`<span class="st-c s${s.st}">${ST_T[s.st]}${s.lui>=3?`, lùi ${s.lui} buổi`:s.st===2?` ${s.n} buổi`:''}</span>`:'';};
// vị trí trong lộ trình: buổi mấy / tổng, buổi mấy của Unit
function ltPos(p,it){const b=!p.items.some(x=>x.src==='tc')&&hkB(it),g=p.items.filter(x=>x.u===it.u);
  return {n:b?+it.r.split(':')[1]:p.items.indexOf(it)+1,N:b?LT_HK[it.r.split(':')[0]].buoi.length:p.items.length,i:g.indexOf(it)+1,m:g.length};}

/* ---------- Bài của từng buổi, mỗi bài 1 ô tích, tách Ngữ pháp / Từ vựng (2026-12-25) ----------
   Trên lớp = các dòng HS làm bài / HS kiểm tra trong bảng phút (dùng chung dấu ltk với Nhập phiếu).
   Về nhà = lth trên phiếu: ['<id buổi giao bài>|<tên bài>'], tích ở phiếu nào cũng tính là em đã làm. */
function ltBtvn(it){ // [{g:'NP'|'TV'|'', t, th}] tách "Làm BT … (a ; b)" thành từng bài
  const o=[],tach=(s,th)=>String(s||'').replace(/\)\. (?=Làm BT)/g,')\n').split('\n').map(x=>x.trim()).filter(x=>x&&!/^Không giao thêm/.test(x)).forEach(l=>{
    const g=/ngữ pháp/i.test(l)&&/từ vựng/i.test(l)?'':/ngữ pháp/i.test(l)||/Lỗi hay sai/.test(l)?'NP':/từ vựng|từ|flashcard|đọc \d/i.test(l)&&!/câu sai|tờ/i.test(l)?'TV':'';
    const m=/\/tr\d|c\d/.test(l)&&/^Làm BT .*?(Unit [\d–, ]+)?\s*\((.*)\)$/.exec(l),u=m&&m[1]&&m[1].trim()!=='Unit '+it.u?m[1].trim()+': ':'';
    if(m)m[2].split(' ; ').forEach(x=>o.push({g,t:u+x,th}));else o.push({g,t:l,th});});
  tach(it.btvn||it.next,0);tach(it.th,1);return o;}
const ltDaVe=(sid,bo)=>{const s=new Set();sessOf(sid).forEach(x=>{if(x.id!==bo)(x.lth||[]).forEach(k=>s.add(k));});return s;};
// buổi đã học ngay trước buổi đang mở (để sửa bài về nhà)
const ltTruoc=(p,it,ngay)=>p.items.filter(x=>x!==it&&isDone(x)&&(!ngay||(x.date||'')<ngay)).sort((a,b)=>(a.date||'').localeCompare(b.date||'')).pop();
const LTG=[['NP','Ngữ pháp','np'],['TV','Từ vựng','tv'],['','Chung','tvnp']];
function ltNhom(ds,o){ // ds: [{g,t,on,off,a,the}] → các cột theo môn, trong cột chia theo mục
  return '<div class="bai-c">'+LTG.map(([g,ten,c])=>{const a=ds.filter(x=>x.g===g);if(!a.length)return '';
    return `<div><b class="tg-m ${c}">${ten}</b>${[...new Set(a.map(x=>x.m))].map(m=>`${m?`<small>${m}</small>`:''}${a.filter(x=>x.m===m).map(x=>`<label class="${x.on?'ok':''}"><input type="checkbox" ${x.off&&x.on?'checked aria-disabled="true" onclick="return false"':x.a+(x.on?' checked':'')+(x.off?' disabled':'')}><span>${tgLink(esc(x.t))}</span></label>`).join('')}`).join('')}</div>`;}).join('')+'</div>';}
const ltDsVe=(sid,it,cho,bo,h)=>{const da=ltDaVe(sid,bo);return ltBtvn(it).map(x=>{const k=it.id+'|'+x.t;return {...x,m:x.th?'Làm thêm':'Về nhà',on:da.has(k)||h.includes(k),off:!cho||da.has(k),a:`data-ve="${esc(k)}"`};});};
// ống phần trăm: [đã làm, tổng]
const pTr=(a,b)=>b?Math.round(a/b*100):0;
const ltOng=(ten,a,b,dv='bài')=>`<span class="ong" role="img" aria-label="${ten||"Đã làm"} ${pTr(a,b)}%, ${a}/${b} ${dv}">${ten?`<span class="ong-t">${ten}</span>`:''}<span class="ong-o"><i style="width:${pTr(a,b)}%"></i></span><b>${pTr(a,b)}%</b><small>${a}/${b} ${dv}</small></span>`;
const ltDem=ds=>{const a=ds.filter(x=>!x.th);return ltOng('',a.filter(x=>x.on).length,a.length);};
// đếm bài đã tích (trên lớp + về nhà, không tính Làm thêm) của nhiều buổi; tính cả dấu tích chưa lưu trên máy này
function ltPt(sid,its,nxt){
  const t=(nxt&&ltTam()[sid+'@'+nxt.id])||{},da=ltDaVe(sid);(t.h||[]).forEach(k=>da.add(k));const o={NP:[0,0],TV:[0,0],'':[0,0],all:[0,0],trong:0};
  const cong=(g,on)=>{[o[g]||o[''],o.all].forEach(z=>{z[1]++;if(on)z[0]++;});};
  its.forEach(it=>{const x=isDone(it)&&db.sessions.find(z=>z.id===it.ses),k=it===nxt?(t.k||[]):x?(x.ltk||'').split('').map(c=>c==='1'):[],n0=o.all[0];
    (tgOf(sid,it)||[]).forEach((r,i)=>{if(/[lt]/.test(r[1]))cong(/\+/.test(tgMon(r))?'':tgMon(r),!!k[i]);});
    ltBtvn(it).forEach(z=>{if(!z.th)cong(z.g,da.has(it.id+'|'+z.t));});
    if(x&&o.all[0]===n0)o.trong++;});
  return o;}
// thẻ bài trong tab Lộ trình. nxt = buổi tới (tích được); buổi đã học: xem lại, vẫn tích thêm được bài về nhà nộp trễ
function ltBai(sid,it,nxt){
  const p=planOf(sid),t=(nxt&&ltTam()[sid+'@'+nxt.id])||{},h=t.h||[],cur=it===nxt,done=isDone(it),x=done&&db.sessions.find(z=>z.id===it.ses),k=cur?(t.k||[]):x?(x.ltk||'').split('').map(c=>c==='1'):[];
  const lop=(tgOf(sid,it)||[]).map((r,i)=>({r,i})).filter(z=>/[lt]/.test(z.r[1])).map(({r,i})=>({g:/\+/.test(tgMon(r))?'':tgMon(r),t:tgTx(r),m:'Trên lớp',on:!!k[i],off:!cur,a:`data-lop="${i}"`}));
  const ve=ltDsVe(sid,it,nxt&&(cur||done),'',h),tr=cur&&ltTruoc(p,it),vt=tr?ltDsVe(sid,tr,true,'',h):[];
  return (vt.length?`<div class="bai bai-t"><div class="bai-h"><b>Sửa bài về nhà buổi trước${tr.date?' ('+dm(tr.date)+')':''}</b>${ltDem(vt)}</div>${ltNhom(vt.map(z=>({...z,m:z.th?z.m:''})))}</div>`:'')
    +(lop.length||ve.length?`<div class="bai"><div class="bai-h"><b>${cur?'Bài làm hôm nay':'Bài của buổi này'}</b>${lop.length?ltOng('Trên lớp',lop.filter(z=>z.on).length,lop.length):''}</div>${ltNhom([...lop,...ve])}
      ${cur?'<div class="bai-n"><span>Tích xong thì lưu phiếu để cô và trợ giảng cùng thấy.</span><button type="button" class="btn sm" data-ghi>Ghi phiếu buổi này</button></div>':!done?'<div class="bai-n"><span>Tới buổi này mới tích được.</span></div>':''}</div>`:'');}
function ltBaiWire(box,sid,nxt,ve){
  const ghi=box.querySelectorAll('[data-ghi]');ghi.forEach(b=>b.onclick=()=>ghiPhieu(sid,today()));if(!nxt)return;
  const luu=f=>{const o=ltTam(),K=sid+'@'+nxt.id,t=o[K]=o[K]||{k:[],b:[],h:[]};t.h=t.h||[];f(t);t.at=Date.now();try{localStorage.setItem(DKEY,JSON.stringify(o));}catch(e){}
    if(ltCur&&!ltCur.ed&&ltCur.sid===sid&&ltCur.id===nxt.id){ltCur.k=t.k;ltCur.b=t.b||[];ltCur.h=t.h;ltPanel();updatePreview();}ve();};
  box.querySelectorAll('[data-lop]').forEach(c=>c.onchange=()=>luu(t=>{t.k=Array.from({length:Math.max(t.k.length,+c.dataset.lop+1)},(_,i)=>!!t.k[i]);t.k[+c.dataset.lop]=c.checked;}));
  box.querySelectorAll('[data-ve]').forEach(c=>c.onchange=()=>luu(t=>{t.h=t.h.filter(k=>k!==c.dataset.ve);if(c.checked)t.h.push(c.dataset.ve);}));}

/* ---------- Nhập phiếu: bảng việc có ô tick ---------- */
let ltCur=null; // {sid,id,k:[…],b:[…],on} đang mở trên form
const DKEY='gwe-lt-tam'; // tick dở (chưa bấm Lưu phiếu) giữ trong máy, lỡ đóng trang không mất
const ltTam=()=>{try{return JSON.parse(localStorage.getItem(DKEY)||'{}');}catch(e){return {};}};
function ltOpen(){ // gọi mỗi khi form đổi HS / đổi phiếu
  const ed=editingId&&db.sessions.find(x=>x.id===editingId),id=ed?ed.lt:(planFill&&planFill.id),sid=ed?ed.studentId:(planFill&&planFill.sid);
  if(!id||!sid){ltCur=null;return;}
  if(ed)ltCur={sid,id,ed:1,k:(ed.ltk||'').split('').map(x=>x==='1'),b:[...(ed.ltb||[])],h:[...(ed.lth||[])],on:ed.tdOn!==0};
  else{const t=ltTam()[sid+'@'+id]||{};ltCur={sid,id,k:t.k||[],b:t.b||[],h:t.h||[],on:true};}}
function ltKeep(){if(!ltCur||ltCur.ed)return;const o=ltTam();o[ltCur.sid+'@'+ltCur.id]={k:ltCur.k,b:ltCur.b,h:ltCur.h,at:Date.now()};
  Object.keys(o).forEach(k=>{if(Date.now()-o[k].at>7*864e5)delete o[k];});try{localStorage.setItem(DKEY,JSON.stringify(o));}catch(e){}}
const ltIt=()=>{const p=ltCur&&planOf(ltCur.sid);return p&&p.items.find(x=>x.id===ltCur.id);};
// phần thêm vào phiếu khi đọc form (readForm)
function ltForm(r){
  if(!ltCur||ltCur.sid!==r.studentId)return {};const p=planOf(ltCur.sid),it=ltIt();
  const o={lt:ltCur.id,ltb:r.abs?[]:ltCur.b.slice(),lth:r.abs?[]:ltCur.h.slice(),tdOn:ltCur.on?1:0};if(!it)return o;
  const tg=tgOf(ltCur.sid,it)||[];o.ltk=!r.abs&&ltCur.k.some(Boolean)?tg.map((x,i)=>ltCur.k[i]?1:0).join(''):'';
  const x={...r,...o,id:editingId||'_moi'},s=ltStat(ltCur.sid,x),q=ltPos(p,it);
  // việc trên lớp chưa kịp là chuyện của lớp, chỉ hiện cho cô/trợ giảng, không tính vào tình trạng gửi phụ huynh
  const em=s.no.filter(z=>!/:l$/.test(z.key)),n=new Set(em.map(z=>z.ses)).size+s.lui;
  o.td={...q,u:uL(it.u),v:s.v,b:s.b,kt:s.kt,st:n>=2?2:n?1:0,bu:[...new Set(em.map(z=>z.g))].slice(0,3),nghi:r.abs?1:0};return o;}
// dòng tiến độ in trên phiếu gửi phụ huynh
function tdHTML(r){const t=r.td;if(!r.tdOn||!t)return '';const pc=Math.round(t.n/t.N*100),c=(a,b)=>`<span>${a} <b>${esc(b)}</b></span>`;
  return `<div class="sh-td s${t.st}"><div class="sh-td-a"><b class="h">TIẾN ĐỘ LỘ TRÌNH</b><div class="bar"><i style="width:${pc}%"></i></div><b>Buổi ${t.n}/${t.N}</b><em>${ST_T[t.st]}</em></div>
    <div class="sh-td-b">${c(esc(t.u)+':',`buổi ${t.i}/${t.m}`)}${t.v?c('Từ vựng thuộc:',t.v):''}${t.b!=null?c('BTVN trung bình:',t.b+'%'):''}${t.kt!=null?c('Kiểm tra gần nhất:',vn1(t.kt)+' điểm'):''}</div>
    ${t.nghi?'<div class="sh-td-c">Con nghỉ, bài hôm nay dời sang buổi sau.</div>':t.bu&&t.bu.length?`<div class="sh-td-c">Buổi sau con cần: ${esc(t.bu.join('; '))}.</div>`:''}</div>`;}
// hướng dẫn xử lý theo kết quả vừa nhập – trợ giảng làm theo, không phải hỏi
function ltGuide(){
  const el=$('#ltGuide');if(!el||!ltCur)return;const r=readForm(),a=pKhao(r),b=pBt(r),c=pKt(r),o=[],add=(m,t)=>o.push(`<li class="m${m}">${t}</li>`);
  if(r.abs){el.innerHTML='<ul><li class="m1">Em nghỉ: lưu phiếu, web tự dời bài này sang buổi sau. Lùi từ 3 buổi thì báo cô Minh Thư.</li></ul>';return;}
  if(a!==null)a>=MUC.khao?add(0,`Khảo từ ${a}%: đạt.`):a>=50?add(1,`Khảo từ ${a}%: chép từ sai 3 lần, buổi sau khảo lại.`):add(2,`Khảo từ ${a}%: ở lại 10 phút học flashcard rồi khảo lại, ghi nhắc nhở trên phiếu.`);
  if(b!==null&&b<MUC.bt)b>=50?add(1,`Bài về nhà ${b}%: buổi sau nộp bù phần thiếu.`):add(2,`Bài về nhà ${b}%: làm bù 15 phút tại lớp, báo cô Minh Thư.`);
  if(c!==null)c>=MUC.kt?add(0,`Kiểm tra ${vn1(c)} điểm: đạt.`):c>=5?add(1,`Kiểm tra ${vn1(c)} điểm: chép câu sai 2 lần và làm lại.`):add(2,`Kiểm tra ${vn1(c)} điểm: báo cô Minh Thư trong ngày, xếp buổi phụ đạo.`);
  el.innerHTML=o.length?'<b>Cần làm theo kết quả hôm nay</b><ul>'+o.join('')+'</ul>':'';}
function ltPanel(){
  const el=$('#planTag'),it=ltIt();if(!it){el.style.display='none';return;}
  const p=planOf(ltCur.sid),q=ltPos(p,it),tg=tgOf(ltCur.sid,it),D=t=>esc(t).replace(/\n/g,'<br>');
  const truoc=ltStat(ltCur.sid),xong=ltCur.b,no=truoc.no.filter(o=>o.ses!==editingId);
  // phiếu đang sửa: mục nó đã bù không còn trong danh sách nợ → vẫn hiện để bỏ tích được
  if(ltCur.ed)db.sessions.filter(x=>x.studentId===ltCur.sid&&x.lt).forEach(x=>ltNo(x,ltCur.sid).forEach(o=>{if(xong.includes(o.key)&&!no.some(z=>z.key===o.key))no.push(o);}));
  const tr=ltTruoc(p,it,ltCur.ed?(db.sessions.find(x=>x.id===editingId)||{}).fDate:''),vt=tr?ltDsVe(ltCur.sid,tr,true,ltCur.ed?editingId:'',ltCur.h).map(z=>({...z,m:z.th?z.m:''})):[];
  let m=0;
  el.innerHTML=`<div class="lt-h"><b>Buổi ${q.n}/${q.N}: ${esc(it.k)}</b><span>${esc(uL(it.u))}, buổi ${q.i}/${q.m}</span>${truoc.co?stChip(ltCur.sid):''}</div>`
    +(ltP(it)&&!ltCur.ed?`<div class="lt-p"><b>Chuẩn bị trước giờ học:</b> ${esc(ltP(it))}</div>`:'')
    +(no.length?`<div class="lt-bu"><b>Bù đầu buổi</b>${no.map(o=>`<label><input type="checkbox" data-b="${o.key}"${xong.includes(o.key)?' checked':''}> ${esc(o.t)}</label>`).join('')}</div>`:'')
    +(vt.length?`<div class="bai bai-t"><div class="bai-h"><b>Sửa bài về nhà buổi trước${tr.date?' ('+dm(tr.date)+')':''}</b><span id="ltVe">${ltDem(vt)}</span></div>${ltNhom(vt)}</div>`:'')
    +(tg?`<div class="tbl-wrap"><table class="tg lt-tb"><tr><th>Phút</th><th>Môn</th><th>Hoạt động</th><th>Nội dung, trang</th><th>Xong</th></tr>${tg.map((r,i)=>{const a=m;m+=r[0];
      return `<tr class="tg-${r[1]}${ltCur.k[i]?' ok':''}"><td>${a}'–${m}'</td><td>${tgMon(r)?`<span class="tg-m ${/\+/.test(tgMon(r))?'tvnp':/NP/.test(tgMon(r))?'np':'tv'}">${tgMon(r)==='TV'?'Từ vựng':tgMon(r)==='NP'?'Ngữ pháp':'TV + NP'}</span>`:''}</td><td>${TGL[r[1]]||''}</td><td>${tgLink(esc(tgTx(r)))}</td><td><input type="checkbox" data-k="${i}" aria-label="Đã xong"${ltCur.k[i]?' checked':''}></td></tr>`;}).join('')}</table></div>
      <div class="lt-b"><button type="button" class="btn sm" id="ltAll">Đã làm hết</button><span id="ltCnt"></span></div>`
      :it.lop?`<div class="pt-d"><div><b>Khảo + sửa đầu giờ</b><br>${D(it.fix||'—')}</div><div><b>Trên lớp</b><br>${D(it.lop)}</div></div>`:it.npd?`<div>${esc(it.npd)}</div>`:'')
    +`<div class="lt-hw"><div><b>Bài tập về nhà</b><br>${D(it.btvn||it.next||'—')}</div>${it.th?`<div><b>Làm thêm (em nào xong sớm)</b><br>${D(it.th)}${/^Không/.test(it.th)?'':'<br><button type="button" class="btn sm g" id="ltTh">Ghi bài làm thêm vào phiếu</button>'}</div>`:''}</div>
    <div id="ltGuide" class="lt-g"></div>
    <label class="lt-on"><input type="checkbox" id="ltOn"${ltCur.on?' checked':''}> Hiện dòng tiến độ trên phiếu gửi phụ huynh</label>`;
  el.style.display='block';
  const cnt=()=>{const c=$('#ltCnt');if(!c)return;const n=tg.filter((r,i)=>ltCur.k[i]).length;c.textContent=n===0?'Chưa đánh dấu việc nào':n===tg.length?'Đã làm hết buổi học':`Đã làm ${n}/${tg.length} việc. Việc chưa tích sẽ hiện ở phần Bù đầu buổi của buổi sau.`;};
  el.querySelectorAll('[data-k]').forEach(c=>c.onchange=()=>{ltCur.k[+c.dataset.k]=c.checked;c.closest('tr').classList.toggle('ok',c.checked);ltKeep();cnt();updatePreview();});
  el.querySelectorAll('[data-b]').forEach(c=>c.onchange=()=>{ltCur.b=ltCur.b.filter(k=>k!==c.dataset.b);if(c.checked)ltCur.b.push(c.dataset.b);ltKeep();updatePreview();});
  el.querySelectorAll('[data-ve]').forEach(c=>c.onchange=()=>{const k=c.dataset.ve;ltCur.h=ltCur.h.filter(z=>z!==k);if(c.checked)ltCur.h.push(k);c.closest('label').classList.toggle('ok',c.checked);const z=vt.find(y=>y.a===`data-ve="${esc(k)}"`);if(z)z.on=c.checked;$('#ltVe').innerHTML=ltDem(vt);ltKeep();updatePreview();});
  if($('#ltAll'))$('#ltAll').onclick=()=>{ltCur.k=tg.map(()=>true);el.querySelectorAll('[data-k]').forEach(c=>{c.checked=true;c.closest('tr').classList.add('ok');});ltKeep();cnt();updatePreview();};
  if($('#ltTh'))$('#ltTh').onclick=()=>{const t=$('#fNext'),v='Làm thêm: '+it.th;if(!t.value.includes(v))t.value=(t.value.trim()?t.value.trim()+'\n':'')+v;updatePreview();toast('Đã ghi bài làm thêm vào ô BTVN buổi kế tiếp');};
  $('#ltOn').onchange=e=>{ltCur.on=e.target.checked;updatePreview();};
  cnt();ltGuide();}
/* lớp ghép: bấm "Lưu & HS tiếp theo" mà em sau cũng đang ở đúng buổi đó → gắn lộ trình + chép ô tick (nội dung chung giữ nguyên) */
let ltLast=null;
function ltShare(sid){planFill=null;if(!ltLast)return;const p=planOf(sid),it=p&&p.items.find(x=>!isDone(x));
  if(!it||(it.r||it.u+'|'+it.k)!==ltLast.r)return;planFill={sid,id:it.id};const o=ltTam(),k=sid+'@'+it.id;
  if(!o[k]){o[k]={k:ltLast.k.slice(),b:[],at:Date.now()};try{localStorage.setItem(DKEY,JSON.stringify(o));}catch(e){}}}
function ltSaved(){if(!ltCur)return;const it=ltIt();ltLast=it?{r:it.r||it.u+'|'+it.k,k:ltCur.k.slice()}:null;
  const o=ltTam();delete o[ltCur.sid+'@'+ltCur.id];try{localStorage.setItem(DKEY,JSON.stringify(o));}catch(e){}}

/* ---------- Lộ trình: chọn cả học kỳ cho 1 em hoặc nhiều em cùng khối ---------- */
function hkApply(sid,key,from){ // giữ buổi đã học + buổi của Unit không nằm trong HK2 (VD Unit 5 đang học dở)
  const H=LT_HK[key],us=new Set(H.buoi.map(b=>b.u)),old=(planOf(sid)||{}).items||[];
  const giu=old.filter(it=>isDone(it)||(!us.has(String(it.u))&&it.src!=='hk'));
  const p=lich.plans[sid]=lich.plans[sid]||{items:[]};p.hk=key;p.items=[...giu,...H.buoi.map((b,i)=>i+1).filter(n=>n>=from).map(n=>hkItem(key,n))];}
function hkUI(box,sid,key){
  const H=LT_HK[key],gr=[...new Set(H.buoi.map(b=>b.u))],cung=db.students.filter(s=>s.id!==sid&&khoi(s)===H.khoi).sort(byKhoi),old=planOf(sid);
  const bo=old?old.items.filter(it=>!isDone(it)&&(gr.includes(String(it.u))||it.src==='hk')).length:0;
  box.innerHTML=`<div class="sug"><div class="sug-u"><div class="sug-h">${esc(H.ten)}</div><p class="hint">${esc(H.mo)}<br><b>Tài liệu:</b> ${esc(H.tl)}<br>Bắt đầu từ ${dm(H.tu)}, nghỉ Tết ${H.nghi.map(r=>dm(r[0])+' đến '+dm(r[1])).join(', ')}.</p>`
    +gr.map(g=>{const a=H.buoi.map((b,i)=>({b,n:i+1})).filter(x=>x.b.u===g);return `<details><summary>${esc(uL(g))}: buổi ${a[0].n}–${a[a.length-1].n}</summary>${a.map(({b,n})=>`<details class="hk-b"><summary>Buổi ${n}. ${esc(b.k)}</summary>${tgHTML(b.tg,b.btvn)}<p><b>Bài tập về nhà:</b><br>${esc(b.btvn).replace(/\n/g,'<br>')}</p><p><b>Làm thêm:</b> ${esc(b.th)}</p></details>`).join('')}</details>`;}).join('')
    +`<label class="f">Bắt đầu từ buổi</label><select id="hkFrom">${H.buoi.map((b,i)=>`<option value="${i+1}">Buổi ${i+1}: ${esc(uL(b.u))}, ${esc(b.k)}</option>`).join('')}</select>`
    +(cung.length?`<div class="f" style="margin-top:8px"><b>Áp dụng luôn cho em khác cùng khối ${H.khoi}</b></div><div class="hk-hs">${cung.map(s=>`<label><input type="checkbox" value="${s.id}"> ${esc(s.name)}${s.cls?' – '+esc(s.cls):''}${planOf(s.id)?' <small>(đang có lộ trình)</small>':''}</label>`).join('')}</div>`:'')
    +(bo?`<p class="hint">${bo} buổi chưa học của lộ trình cũ (Unit 6–10) sẽ được thay. Buổi đã học và Unit khác giữ nguyên.</p>`:'')
    +`</div><div class="btns"><button class="btn" data-a="pick">Chọn lộ trình này</button><button class="btn g" data-a="x">Huỷ</button></div></div>`;
  box.querySelector('[data-a=x]').onclick=()=>box.innerHTML='';
  box.querySelector('[data-a=pick]').onclick=()=>{const ids=[sid,...[...box.querySelectorAll('.hk-hs input:checked')].map(c=>c.value)],cu=ids.filter(i=>i!==sid&&planOf(i));
    if(cu.length&&!confirm(`${cu.map(i=>stu(i).name).join(', ')} đang có lộ trình. Các buổi Unit 6–10 chưa học sẽ được thay bằng lộ trình HK2. Tiếp tục?`))return;
    const f=+box.querySelector('#hkFrom').value;ids.forEach(i=>hkApply(i,key,f));pTab='buoi';saveLich();renderPlan();toast('Đã chọn lộ trình HK2 cho '+ids.length+' học sinh');};}
const hkKeys=sid=>{const s=stu(sid);return s?Object.keys(window.LT_HK||{}).filter(k=>LT_HK[k].khoi===khoi(s)):[];};
// ngày trùng lễ
const hkLe=(it,d)=>{const h=it&&it.r&&(window.LT_HK||{})[it.r.split(':')[0]];return h&&h.le&&h.le[d]?`<span class="pi-le">trùng ${esc(h.le[d])}, xếp học bù</span>`:'';};

/* ---------- Tự chia lộ trình: chọn buổi hiện tại, đích, số buổi còn lại (hoặc ngày), số phút → xem ngay → áp dụng ---------- */
// số buổi học được từ nay đến ngày d theo lịch của em (trừ Tết, trừ các buổi Unit khác còn dở phải học trước)
function tcBuoi(sid,d,H){const o=ltDays(sid);if(!o||!Object.keys(o).length||!d)return null;const last=sessOf(sid).map(x=>x.fDate||'').sort().pop()||'',x=new Date(today()+'T00:00:00');
  if(last>=today()){x.setTime(new Date(last+'T00:00:00').getTime());x.setDate(x.getDate()+1);}let n=0;
  for(let g=0;g<400;g++){const i=isoOf(x);if(i>d)break;if(dowOf(i) in o&&!H.nghi.some(r=>i>=r[0]&&i<=r[1]))n++;x.setDate(x.getDate()+1);}return n;}
const tcGiu=(sid,H)=>{const us=new Set(H.buoi.map(b=>b.u)),p=planOf(sid);return ((p&&p.items)||[]).filter(it=>isDone(it)||(!us.has(String(it.u))&&it.src!=='hk'&&it.src!=='tc'));};
function tcUI(box,sid,key){
  const H=LT_HK[key],s=stu(sid),p=planOf(sid),old=(p&&p.tc&&p.tc.key===key)?p.tc:null,dn=p?p.items.filter(isDone):[],tcD=dn.filter(it=>it.src==='tc');
  const hkD=dn.filter(it=>it.src==='hk').map(it=>+it.r.split(':')[1]),tu0=old?old.tu:Math.min(48,(hkD.length?Math.max(...hkD):0)+1);
  const het=H.buoi.map((b,i)=>H.buoi[i+1]&&H.buoi[i+1].u===b.u?0:i+1).filter(Boolean),den0=old?old.den:(het.filter(x=>x>=tu0+5)[0]||H.buoi.length);
  const op=(sel,tu)=>H.buoi.map((b,i)=>i+1<tu?'':`<option value="${i+1}"${i+1===sel?' selected':''}>Buổi ${i+1}: ${esc(uL(b.u))}, ${esc(b.k)}</option>`).join('');
  const cung=db.students.filter(x=>x.id!==sid&&khoi(x)===H.khoi).sort(byKhoi),kt=(old&&old.kt)||{np:true,tv:true,nhanh:true};
  box.innerHTML=`<div class="sug tc"><div class="sug-h">Tự chia lộ trình cho ${esc(s.name)}</div>
    <div class="tc-f"><label>Em đang ở buổi<select id="tcTu">${op(tu0,1)}</select></label><label>Muốn học xong đến hết<select id="tcDen">${op(den0,tu0)}</select></label></div>
    <div class="tc-q">Chọn nhanh: ${het.map(x=>`<button type="button" class="btn sm g" data-het="${x}">Hết ${esc(uL(H.buoi[x-1].u))}</button>`).join('')}</div>
    <div class="tc-f"><label>Còn mấy buổi<input type="number" id="tcN" min="1" max="80" value="${old?Math.max(1,old.n-tcD.length):8}"></label><label>Hoặc xong trước ngày<input type="date" id="tcNgay"></label>
      <label>Mỗi buổi<select id="tcT">${[60,75,90,105,120,135,150,180].map(t=>`<option value="${t}"${t===(old?old.phut:120)?' selected':''}>${t} phút${t===90?' (1,5 giờ)':t===120?' (2 giờ)':t===150?' (2,5 giờ)':t===180?' (3 giờ)':t===60?' (1 giờ)':''}</option>`).join('')}</select></label></div>
    <div class="tc-k"><b>Kiểm tra:</b><label><input type="checkbox" id="tcNh"${kt.nhanh?' checked':''}> Nhanh 10 câu</label><label><input type="checkbox" id="tcNp"${kt.np?' checked':''}> Ngữ pháp mỗi Unit 45 phút</label><label><input type="checkbox" id="tcTv"${kt.tv?' checked':''}> Từ vựng + đọc hiểu mỗi Unit 45 phút</label></div>
    <p class="hint" id="tcD"></p><div id="tcKQ"></div>
    <label class="lt-on"><input type="checkbox" id="tcTiep" checked> Học xong phần này thì đi tiếp lộ trình chuẩn từ buổi kế tiếp</label>
    ${cung.length?`<details><summary>Áp dụng luôn cho em khác cùng khối ${H.khoi}</summary><div class="hk-hs">${cung.map(x=>`<label><input type="checkbox" value="${x.id}"> ${esc(x.name)}${x.cls?' – '+esc(x.cls):''}${planOf(x.id)?' <small>(đang có lộ trình)</small>':''}</label>`).join('')}</div></details>`:''}
    <div class="btns"><button class="btn" id="tcOk">Chọn lộ trình này</button><button class="btn g" id="tcX">Huỷ</button></div></div>`;
  let kq=null;const q=x=>box.querySelector(x),bo=id=>{const a=((planOf(id)||{}).items||[]).filter(it=>it.src==='tc'&&isDone(it));return {cv:a.flatMap(i=>i.cv||[]),bg:a.flatMap(i=>i.bg||[])};};
  const opt=()=>({key,tu:+q('#tcTu').value,den:+q('#tcDen').value,n:+q('#tcN').value,phut:+q('#tcT').value,kt:{nhanh:q('#tcNh').checked,np:q('#tcNp').checked,tv:q('#tcTv').checked}});
  const tinh=(id,o)=>{const l=(planOf(id)||{items:[]}).items.filter(isDone).pop();return lapLT({...o,bo:bo(id),dau:l?{vNum:l.nvNum,kU:l.vU}:null});};
  const ve=()=>{const o=opt();if(o.den<o.tu)o.den=o.tu;kq=tinh(sid,o);const K=q('#tcKQ'),d=q('#tcNgay').value,no=tcGiu(sid,H).filter(it=>!isDone(it)).length;
    if(d){const c=tcBuoi(sid,d,H);q('#tcD').textContent=c===null?'Em chưa có lịch học, xếp lịch ở tab Lịch học rồi mới tính theo ngày được. Cô có thể gõ số buổi.':`Từ nay đến ${dm(d)} em có ${c} buổi theo lịch${no?`, trừ ${no} buổi Unit khác còn dở`:''}.`;}else q('#tcD').textContent=no?`Em còn ${no} buổi Unit khác chưa học xong, phần này xếp sau các buổi đó.`:'';
    q('#tcOk').disabled=!!kq.loi;
    if(kq.loi){K.innerHTML=kq.loi==='thieu'?`<div class="tc-w"><b>${o.n} buổi × ${o.phut} phút chưa đủ để dạy hết phần đã chọn.</b> Chọn một cách:<br>${kq.n2?`<button type="button" class="btn sm" data-n="${kq.n2}">Tăng lên ${kq.n2} buổi</button> `:''}${kq.T2?`<button type="button" class="btn sm" data-t="${kq.T2}">${o.n} buổi, mỗi buổi ${kq.T2} phút</button> `:''}${!kq.n2&&!kq.T2?'Bớt nội dung, chọn buổi kết thúc gần hơn.':''}</div>`:`<p class="hint">${esc(kq.loi)}</p>`;
      K.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{q('#tcN').value=b.dataset.n;q('#tcNgay').value='';ve();});
      K.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const t=q('#tcT');if(![...t.options].some(x=>x.value===b.dataset.t))t.add(new Option(b.dataset.t+' phút',b.dataset.t));t.value=b.dataset.t;ve();});return;}
    const nang=kq.hw>90;
    K.innerHTML=`<div class="tc-r"><b>${kq.items.length} buổi × ${o.phut} phút</b>, có ${kq.kt} bài kiểm tra 45 phút trở lên. Bài về nhà khoảng <b>${kq.hw} phút</b> mỗi buổi (nhiều nhất ${kq.hwMax} phút).${kq.gon?`<br>${kq.gon} phần dạy rút gọn trên lớp, câu còn lại chuyển về nhà.`:''}${kq.du?`<br>Dư giờ nên thêm ${kq.du} buổi ôn phần yếu.`:''}${nang?'<br><span class="no">Bài về nhà khá nặng. Nên thêm buổi hoặc thêm phút.</span>':''}</div>`
      +kq.items.map((it,i)=>`<details class="hk-b"><summary><b>Buổi ${i+1}.</b> ${/^Unit/.test(it.k)?'':esc(uL(it.u))+': '}${esc(it.k)} <small>· về nhà ~${it.hwp} phút</small></summary>${tgHTML(it.tg,it.btvn)}<p><b>Bài tập về nhà:</b><br>${esc(it.btvn).replace(/\n/g,'<br>')}</p></details>`).join('');};
  q('#tcTu').onchange=()=>{const t=+q('#tcTu').value,d=Math.max(t,+q('#tcDen').value);q('#tcDen').innerHTML=op(d,t);ve();};
  box.querySelectorAll('[data-het]').forEach(b=>b.onclick=()=>{const x=+b.dataset.het;if(x<+q('#tcTu').value){toast('Em đã học qua phần này');return;}q('#tcDen').value=x;ve();});
  ['#tcDen','#tcT','#tcNh','#tcNp','#tcTv'].forEach(x=>q(x).onchange=ve);q('#tcN').oninput=()=>{q('#tcNgay').value='';ve();};
  q('#tcNgay').onchange=()=>{const c=tcBuoi(sid,q('#tcNgay').value,H);if(c!==null)q('#tcN').value=Math.max(1,c-tcGiu(sid,H).filter(it=>!isDone(it)).length);ve();};
  q('#tcX').onclick=()=>box.innerHTML='';
  q('#tcOk').onclick=()=>{const o=opt(),tiep=q('#tcTiep').checked,ids=[sid,...[...box.querySelectorAll('.hk-hs input:checked')].map(c=>c.value)],bad=[];
    const thay=ids.filter(i=>planOf(i)&&planOf(i).items.some(it=>!isDone(it)&&(it.src==='hk'||it.src==='tc'||H.buoi.some(b=>b.u===String(it.u)))));
    if(thay.length&&!confirm(`Các buổi chưa học trong lộ trình của ${thay.map(i=>stu(i).name).join(', ')} sẽ được thay bằng lộ trình vừa chia. Buổi đã học giữ nguyên. Tiếp tục?`))return;
    ids.forEach(i=>{const r=tinh(i,o);if(r.loi){bad.push(stu(i).name);return;}const g=tcGiu(i,H),P=lich.plans[i]=lich.plans[i]||{items:[]},da=g.filter(it=>it.src==='tc').length;P.hk=key;P.tc={...o,n:o.n+da};
      P.items=[...g,...r.items.map(it=>({id:uid(),...it})),...(tiep?H.buoi.map((b,j)=>j+1).filter(j=>j>o.den).map(j=>hkItem(key,j)):[])];
      const c={};P.items.forEach(it=>{if(it.src==='tc')it.s=c[it.u]=(c[it.u]||0)+1;});});
    pTab='buoi';saveLich();renderPlan();toast(bad.length?'Chưa chia được cho: '+bad.join(', '):'Đã chọn lộ trình '+o.n+' buổi cho '+ids.length+' học sinh');};
  ve();if(planOf(sid))box.scrollIntoView({behavior:'smooth',block:'start'});}
