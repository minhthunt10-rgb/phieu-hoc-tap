/* ===== Lộ trình HK2 + tiến độ từng buổi (2026-12-25) =====
   - Phiếu ghi theo lộ trình mang thêm: lt = id buổi trong lộ trình · ltk = '1101…' việc đã làm trong bảng 90 phút (chưa đánh dấu gì = '')
     · ltb = [mục bù đã xong]. Phiếu gửi phụ huynh KHÔNG in tiến độ (cô bỏ 2026-12-25).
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
  const by={},PL=window.TG_MODE?TGP:lich.plans||{},cua={},coLt=(sid,id)=>!!PL[sid]&&PL[sid].items.some(i=>i.id===id);let ch=false,go=false;
  Object.keys(PL).forEach(sid=>PL[sid].items.forEach(it=>cua[it.id]=sid));
  // phiếu của em này mà gắn buổi lộ trình của em khác (do lỗi đè phiếu cũ) → gỡ ra
  if(!window.TG_MODE)db.sessions.forEach(x=>{if(x.lt&&cua[x.lt]&&cua[x.lt]!==x.studentId&&!coLt(x.studentId,x.lt)){['lt','ltb','lth','ltg','ltgk','ltgd','ltk'].forEach(k=>delete x[k]);SYNC.touch('sessions',x);go=true;}});
  if(go)persist();
  db.sessions.forEach(x=>{if(x.lt&&!x.abs)by[x.studentId+'@'+x.lt]=x;});
  Object.keys(PL).forEach(sid=>PL[sid].items.forEach(it=>{const x=by[sid+'@'+it.id],s=it.ses&&db.sessions.find(y=>y.id===it.ses);
    if(!x&&s&&s.studentId!==sid){delete it.ses;delete it.date;ch=true;}
    if(x&&(it.ses!==x.id||it.date!==x.fDate)){it.ses=x.id;it.date=x.fDate;ch=true;}}));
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
    if(un.length){const D=mlDa(sid);for(let i=un.length;i--;)if(mlCo(D,tgMon(un[i]),tgTx(un[i]),it.u))un.splice(i,1);}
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
/* Link từ vựng trên Kho (kho-link.js): buổi thứ mấy của Unit có giao link thì làm link đó, học tiếp dần Link 1, 2, 3… */
const ltPl=it=>Object.entries(lich.plans||{}).find(([,p])=>p&&p.items&&p.items.some(x=>x.id===it.id))||[];
const ltUn=t=>[...(/Làm link[^\n]*\(Unit ([\d, –]+)\)/.exec(t||'')||['',''])[1].matchAll(/\d+/g)].map(z=>z[0]);
function ltLk(it,u){ // → [[số link, nội dung]] của buổi này; null = buổi ôn (làm tiếp link chưa làm)
  const [sid,p]=ltPl(it),H=it.r&&(window.LT_HK||{})[String(it.r).split(':')[0]],k=sid&&stu(sid)?khoi(stu(sid)):H&&H.khoi,L=(((window.KHO_LINK||{})[k]||{})[u]||{}).l;if(!L)return null;
  const co=x=>/^\d+$/.test(String(x.u))&&[x.btvn,x.next].some(t=>ltUn(t).includes(String(u))),ds=(p?p.items:[]).filter(co),i=ds.findIndex(x=>x.id===it.id),m=ds.length,n=L.length;
  if(i<0)return null;return m<=n?L.slice(Math.floor(i*n/m),Math.floor((i+1)*n/m)):i<n?[L[i]]:null;}
// chữ gọn: "Bài 4/tr10" → "Ex 4/10", "Ex A c6→10, c16→20/tr4" → "Ex A/4 (câu 6–10, 16–20)"
const ltCau=s=>'câu '+s.replace(/c(?=\d)/g,'').replace(/→/g,'–');
const ltEx=t=>String(t||'').replace(/Bài (?=\d)/g,'Ex ').replace(/((?:Ex|Luyện tập) [A-H\d]) (c\d+(?:→\d+)?(?:, c\d+(?:→\d+)?)*)\/tr([\d–]+)/g,(z,a,c,p)=>a+'/'+p+' ('+ltCau(c)+')')
  .replace(/(Ex \d) (đoạn [\d, ]+)\/tr([\d–]+)/g,'$1/$3 ($2)').replace(/\/tr(?=\d)/g,'/').replace(/, tr(?=\d)/g,', ').replace(/\bc\d+(?:→\d+)?(?:, c\d+(?:→\d+)?)*/g,ltCau);
function ltGonDong(l,sid,it){ // một dòng bài về nhà của lộ trình → chữ gọn ghi phiếu
  let m;if(/^Làm link/.test(l)&&ltUn(l).length){const D=sid?mlDa(sid):new Set(),k=sid&&stu(sid)?khoi(stu(sid)):0;
    return ltUn(l).map(u=>{const b=it&&ltLk(it,u);if(b)return gnNg('Link từ vựng Unit '+u+': Link '+b.map(x=>x[0]).join(', '));const L=(((window.KHO_LINK||{})[k]||{})[u]||{}).l||[],c=L.filter(x=>!D.has(u+'|TV|LK'+x[0])).map(x=>x[0]);return gnNg('Link từ vựng Unit '+u+': '+(c.length?'Link '+c[0]:'làm lại link sai nhiều nhất'));}).join('\n');}
  if((m=/^Làm BT (Ngữ pháp|từ vựng) (Unit \d+) \((.*)\)$/i.exec(l))&&/\/tr\d/.test(l))return gnNg((/ngữ/i.test(m[1])?'Làm BT ngữ pháp ':'Làm BT từ vựng ')+m[2]+': '+m[3].split(' ; ').map(x=>ltTr(ltEx(x))).join('; '));return ltEx(l);}
const ltGon=(t,sid,it)=>String(t||'').replace(/\)\. (?=Làm BT)/g,')\n').split('\n').map(l=>ltGonDong(l.trim(),sid,it)).filter(Boolean).join('\n');
function ltBtvn(it,goc){ // goc = theo lộ trình; không thì ưu tiên bài Ms đã tích giao trên phiếu (ltg)
  const g=!goc&&db.sessions.find(x=>x.lt===it.id&&x.ltg&&!x.abs);
  if(g){const [sid]=ltPl(it),ml=sid?mlOf(khoi(stu(sid)),it.u):[];
    return [...g.ltg.map(c=>{const x=ml.find(y=>y.o.some(o=>o[0]===c));return {g:c.split('|')[1],t:'G:'+c,d:x?ltTen(x,c):c,th:x&&x.th?1:0,lk:[c]};}),...(g.ltgd||[]).map(t=>({g:/ngữ pháp/i.test(t)&&!/từ vựng/i.test(t)?'NP':/từ vựng/i.test(t)&&!/ngữ pháp/i.test(t)?'TV':'',t,d:t,th:0,lk:[]}))];}
  return ltBtvnG(it).map(z=>{if(!/^Làm link/.test(z.t))return {...z,d:ltEx(z.t)};const us=ltUn(z.t).length?ltUn(z.t):[String(it.u)],a=us.map(u=>[u,ltLk(it,u)]);
    return {...z,lk:a.flatMap(([u,l])=>(l||[]).map(x=>u+'|TV|LK'+x[0])),d:a.map(([u,l])=>l?l.map(x=>'Link '+x[0]+' ('+x[1]+')').join(', '):'Link từ vựng Unit '+u+' còn lại').join(', ')};});}
function ltBtvnG(it){ // [{g:'NP'|'TV'|'', t, th}] tách "Làm BT … (a ; b)" thành từng bài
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
    return `<div><b class="tg-m ${c}">${ten}</b>${[...new Set(a.map(x=>x.m))].map(m=>`${m?`<small>${m}</small>`:''}${a.filter(x=>x.m===m).map(x=>`<label class="${x.on?'ok':''}"><input type="checkbox" ${x.off&&x.on?'checked aria-disabled="true" onclick="return false"':x.a+(x.on?' checked':'')+(x.off?' disabled':'')}><span>${tgLink(ltTr(esc(x.d||ltEx(x.t))))}</span></label>`).join('')}`).join('')}</div>`;}).join('')+'</div>';}
const mlCo=(D,g,t,u,lk)=>{const c=mlMa(g,t,u,lk);return c.length>0&&c.every(x=>D.has(x));};
const ltDsVe=(sid,it,cho,bo,h,D,D0)=>{const da=ltDaVe(sid,bo);return ltBtvn(it).map(x=>{const k=it.id+'|'+x.t,cu=da.has(k)||mlCo(D0,x.g,x.t,it.u,x.lk);return {...x,m:x.th?'Làm thêm':'Về nhà',on:cu||h.includes(k)||mlCo(D,x.g,x.t,it.u,x.lk),off:!cho||cu,a:`data-ve="${esc(k)}"`};});};
// ống phần trăm: [đã làm, tổng]
const pTr=(a,b)=>b?Math.round(a/b*100):0;
const ltOng=(ten,a,b,dv='bài')=>`<span class="ong" role="img" aria-label="${ten||"Đã làm"} ${pTr(a,b)}%, ${a}/${b} ${dv}">${ten?`<span class="ong-t">${ten}</span>`:''}<span class="ong-o"><i style="width:${pTr(a,b)}%"></i></span><b>${pTr(a,b)}%</b><small>${a}/${b} ${dv}</small></span>`;
const ltDem=ds=>{const a=ds.filter(x=>!x.th);return ltOng('',a.filter(x=>x.on).length,a.length);};
// đếm bài đã tích (trên lớp + về nhà, không tính Làm thêm) của nhiều buổi; tính cả dấu tích chưa lưu trên máy này
function ltPt(sid,its,nxt,D){
  const t=(nxt&&ltTam()[sid+'@'+nxt.id])||{},da=ltDaVe(sid);(t.h||[]).forEach(k=>da.add(k));const o={NP:[0,0],TV:[0,0],'':[0,0],all:[0,0],trong:0};
  const cong=(g,on)=>{[o[g]||o[''],o.all].forEach(z=>{z[1]++;if(on)z[0]++;});};
  its.forEach(it=>{const x=isDone(it)&&db.sessions.find(z=>z.id===it.ses),k=it===nxt?(t.k||[]):x?(x.ltk||'').split('').map(c=>c==='1'):[],n0=o.all[0];
    (tgOf(sid,it)||[]).forEach((r,i)=>{if(/[lt]/.test(r[1]))cong(/\+/.test(tgMon(r))?'':tgMon(r),!!k[i]||mlCo(D,tgMon(r),tgTx(r),it.u));});
    ltBtvn(it).forEach(z=>{if(!z.th)cong(z.g,da.has(it.id+'|'+z.t)||mlCo(D,z.g,z.t,it.u,z.lk));});
    if(x&&o.all[0]===n0)o.trong++;});
  return o;}
// thẻ bài trong tab Lộ trình. nxt = buổi tới (tích được); buổi đã học: xem lại, vẫn tích thêm được bài về nhà nộp trễ
function ltBai(sid,it,nxt,D,D0){
  const p=planOf(sid),t=(nxt&&ltTam()[sid+'@'+nxt.id])||{},h=t.h||[],cur=it===nxt,done=isDone(it),x=done&&db.sessions.find(z=>z.id===it.ses),k=cur?(t.k||[]):x?(x.ltk||'').split('').map(c=>c==='1'):[];
  const lop=(tgOf(sid,it)||[]).map((r,i)=>({r,i})).filter(z=>/[lt]/.test(z.r[1])).map(({r,i})=>({g:/\+/.test(tgMon(r))?'':tgMon(r),t:tgTx(r),m:'Trên lớp',on:!!k[i]||mlCo(D,tgMon(r),tgTx(r),it.u),off:!cur||mlCo(D0,tgMon(r),tgTx(r),it.u),a:`data-lop="${i}"`}));
  const ve=ltDsVe(sid,it,nxt&&(cur||done),'',h,D,D0),tr=cur&&ltTruoc(p,it),vt=tr?ltDsVe(sid,tr,true,'',h,D,D0):[];
  return (vt.length?`<div class="bai bai-t"><div class="bai-h"><b>Sửa bài về nhà buổi trước${tr.date?' ('+dm(tr.date)+')':''}</b>${ltDem(vt)}</div>${ltNhom(vt.map(z=>({...z,m:z.th?z.m:''})))}</div>`:'')
    +(lop.length||ve.length?`<div class="bai"><div class="bai-h"><b>${cur?'Bài làm hôm nay':'Bài của buổi này'}</b>${lop.length?ltOng('Trên lớp',lop.filter(z=>z.on).length,lop.length):''}</div>${ltNhom([...lop,...ve])}
      ${cur?'<div class="bai-n"><span>Tích xong thì lưu phiếu để cô và trợ giảng cùng thấy.</span><button type="button" class="btn sm" data-ghi>Ghi phiếu buổi này</button></div>':!done?'<div class="bai-n"><span>Tới buổi này mới tích được.</span></div>':''}</div>`:'');}
function ltBaiWire(box,sid,nxt,ve,D0){
  const ghi=box.querySelectorAll('[data-ghi]');ghi.forEach(b=>b.onclick=()=>ghiPhieu(sid,today()));if(!nxt)return;
  const luu=f=>{const o=ltTam(),K=sid+'@'+nxt.id,t=o[K]=o[K]||{k:[],b:[],h:[]};t.h=t.h||[];f(t);t.at=Date.now();try{localStorage.setItem(DKEY,JSON.stringify(o));}catch(e){}
    if(ltCur&&!ltCur.ed&&ltCur.sid===sid&&ltCur.id===nxt.id){ltCur.k=t.k;ltCur.b=t.b||[];ltCur.h=t.h;ltPanel();updatePreview();}ve();};
  box.querySelectorAll('[data-lop]').forEach(c=>c.onchange=()=>luu(t=>{t.k=Array.from({length:Math.max(t.k.length,+c.dataset.lop+1)},(_,i)=>!!t.k[i]);t.k[+c.dataset.lop]=c.checked;const r=tgOf(sid,nxt)[+c.dataset.lop];if(!c.checked)mlDat(sid,nxt,t,mlMa(tgMon(r),tgTx(r),nxt.u),false,D0);}));
  box.querySelectorAll('[data-ve]').forEach(c=>c.onchange=()=>luu(t=>{t.h=t.h.filter(k=>k!==c.dataset.ve);if(c.checked)t.h.push(c.dataset.ve);else ltBoVe(sid,nxt,t,c.dataset.ve,D0);}));
  const p=planOf(sid),ds=[...new Set(p.items.map(x=>String(x.u)))].flatMap(u=>mlOf(khoi(stu(sid)),u));mlWire(box,sid,nxt,ds,luu,D0);}
// bỏ tích một bài về nhà: bỏ luôn dấu tương ứng ở Danh sách bài
function ltBoVe(sid,it,t,key,D0){const z=planOf(sid).items.find(i=>key.startsWith(i.id+'|')),y=z&&ltBtvn(z).find(q=>z.id+'|'+q.t===key);if(y)mlDat(sid,it,t,mlMa(y.g,y.t,z.u,y.lk),false,D0);}

/* ---------- Danh sách bài có sẵn của từng Unit (2026-12-25) ----------
   Mỗi Unit 1 bài Ngữ pháp + 1 bài Từ vựng, trong đó liệt kê sẵn từng mục; tích lúc nào cũng được, không phụ thuộc buổi.
   Mã 'Unit|môn|mục'. Lưu trong lth của phiếu: 'M:mã' = đã học, '!mã' = bỏ tích (phiếu sau đè phiếu trước).
   Ô tích của buổi (ltk, lth) tự đổi sang mã bằng mlMa nên hai nơi luôn khớp. */
function mlOf(k,u){ // → [{g, n: nhóm, t: tên mục, o:[[mã, chữ]], th: 1 = không tính phần trăm}]
  u=String(u);if(!/^\d+$/.test(u))return [];
  const H=Object.values(window.LT_HK||{}).find(h=>h.khoi===k&&h.raw&&h.raw[u]),x=H&&H.raw[u],np=((window.NP_UNIT||{})[k]||{})[u],o=[];
  const c=(g,n,t,ds,th,s)=>o.push({g,n,t,th,s:s||t,o:ds.map(([m,l])=>[u+'|'+g+'|'+m,l])}),L='ABCDEFGH',m1=(g,n,ma,t,th,s)=>c(g,n,t,[[ma,'']],th,s);
  const KL=((window.KHO_LINK||{})[k]||{})[u],lk=()=>{if(KL)KL.l.forEach(([b,l])=>m1('TV','Link từ vựng trên Kho','LK'+b,`Link ${b}: ${l}`,0,'Link '+b));else m1('TV','Link từ vựng trên Kho','LK1','Link bài tập từ vựng',0,'Link bài tập');};
  if(x){const nt=H.nt||52,P=j=>x.P?x.P[j]:x.A+j,Q=j=>x.Q?x.Q[j]:x.A+j,N='Luyện tập tổng hợp',B='Bài tập',X='Bài tập làm thêm (không tính phần trăm)';
    x.m.forEach((t,j)=>c('NP','Các mục ngữ pháp',`${L[j]}. ${t} (tr${P(j)===Q(j)?P(j):P(j)+'–'+Q(j)})`,[[L[j]+1,'Lý thuyết'],[L[j]+2,'Câu 1–5, 11–15'],[L[j]+3,'Câu 6–10, 16–20']],0,`Ex ${L[j]}/${Q(j)}`));
    x.b.forEach((p,j)=>m1('NP',N,'P'+(j+1),`Ex ${j+1}/${p}`));x.bt.forEach((p,j)=>m1('NP',N,'V'+'ABC'[j],`BTVN ${'ABC'[j]}/${p}`));
    m1('NP',N,'BK',`Tự kiểm tra/${x.tk}`);m1('NP','Kiểm tra','KT',`Bài test 50 câu/${x.ts}`);
    c('TV','Học từ',`Từ 1–${nt/2} (tr${x.w[0]})`,[['T1','Đã học'],['T1b','Đã thuộc']],0,`từ 1–${nt/2} (tr${x.w[0]})`);c('TV','Học từ',`Từ ${nt/2+1}–${nt} (tr${x.w[1]})`,[['T2','Đã học'],['T2b','Đã thuộc']],0,`từ ${nt/2+1}–${nt} (tr${x.w[1]})`);
    m1('TV','Học từ','MR',`Mở rộng: họ từ, collocation (tr${x.mr})`);c('TV','Học từ',`Cụm từ và cấu trúc (tr${x.c})`,[['CT','Đã học'],['CTb','Đã thuộc']],0,`cụm từ (tr${x.c})`);
    x.tv.forEach((p,j)=>m1('TV',B,'B'+(j+1),`Ex ${j+1}/${p}`));lk();x.d.forEach((p,j)=>m1('TV','Bài đọc','D'+(j+1),`Bài đọc ${j+1}/${p}`));
    m1('TV','Kiểm tra','KT','Từ vựng + đọc hiểu: '+ltEx(x.kt));
    [...x.e1.map(t=>/^Ex/.test(t)?t:'Ex 1 '+t),x.sx,x.th||''].join(' ; ').split(' ; ').filter(Boolean).forEach(t=>m1('TV',X,'X'+t,ltEx(t),1));
  }else{
    if(np){np.a.forEach((t,j)=>c('NP','Các mục ngữ pháp',`${j+1}. ${t}`,[['m'+(j+1)+'a','Lý thuyết'],['m'+(j+1)+'b','Bài trên lớp'],['m'+(j+1)+'c','Bài về nhà']],0,`mục ${j+1}. ${t}`));m1('NP','Luyện tập','TH','Luyện tập tổng hợp');m1('NP','Luyện tập','KT','Kiểm tra ngữ pháp');}
    c('TV','Học từ','Nửa đầu bảng từ',[['T1','Đã học'],['T1b','Đã thuộc']],0,'nửa đầu bảng từ');c('TV','Học từ','Nửa sau bảng từ',[['T2','Đã học'],['T2b','Đã thuộc']],0,'nửa sau bảng từ');m1('TV','Học từ','MR','Mở rộng: họ từ, cụm từ');
    m1('TV','Bài tập','BT','Bài tập từ vựng');lk();m1('TV','Bài tập','D1','Bài đọc');m1('TV','Bài tập','KT','Kiểm tra từ vựng');}
  return o;}
function mlMa(g,t,u,lk){ // chữ của một việc trong buổi → các mã mục (không khớp thì []); lk = mã đã biết sẵn (link số mấy, bài Ms tích giao)
  if(lk)return lk;
  t=String(t);let m=/^Unit (\d+): /.exec(t)||/\(Unit (\d+)\)$/.exec(t)||/^Bài đọc \d Unit (\d+)/.exec(t);if(m&&!/^Làm link/.test(t)){u=m[1];t=t.replace(/^Unit \d+: /,'').replace(/ \(Unit \d+\)$/,'');}
  const o=[],a=(mon,x)=>o.push(u+'|'+mon+'|'+x),het=(r,f)=>[...t.matchAll(r)].forEach(z=>f(z[1]));
  if(/^Làm link/.test(t))return o;
  if(/^(Làm lại|Copy|Ôn |Đọc lại|Gom|Phần Ex|Bấm slide)/.test(t))return o;
  if(g==='NP'){
    if(m=/^Slide .*mục ([A-H]):/.exec(t))a('NP',m[1]+1);else if(m=/^Luyện tập ([A-H]) c/.exec(t))a('NP',m[1]+2);else if(m=/^Ex ([A-H]) c/.exec(t))a('NP',m[1]+3);
    else if(/^Bài test/.test(t))a('NP','KT');else{het(/BTVN ([ABC])/g,x=>a('NP','V'+x));if(/Bảng tự kiểm tra/.test(t))a('NP','BK');het(/Bài (\d)(?=\/)/g,x=>a('NP','P'+x));}
  }else if(g==='TV'){
    if(m=/flashcard Unit \d+ từ (\d+)–/.exec(t))a('TV',m[1]==='1'?'T1':'T2');else if(m=/^Học thuộc \d+ từ.*\(từ (\d+)–/.exec(t))a('TV',m[1]==='1'?'T1b':'T2b');
    else if(/^Phần Mở rộng/.test(t))a('TV','MR');else if(/^Cụm từ và cấu trúc/.test(t))a('TV','CT');else if(/^Học thuộc cụm từ/.test(t))a('TV','CTb');else if(/^Từ vựng \+ đọc hiểu/.test(t))a('TV','KT');
    else if(m=/^Bài đọc (\d)/.exec(t))a('TV','D'+m[1]);else{const s=t.replace(/^Từ vựng /,'').replace(/^Sắp xếp câu: /,'').replace(/ các câu còn lại$/,'');if(/^Ex \d/.test(s))s.split(' ; ').forEach(x=>a('TV','X'+x));else het(/Bài (\d)(?=\/)/g,x=>a('TV','B'+x));}}
  return o;}
// mã đã học của em: phiếu theo ngày + dấu tích đang ghi dở. bo = phiếu đang sửa (không tính bản đã lưu), t = {k,h} đang dở, it = buổi của t
// kết quả là Set mã đã học; .g = mã đã giao về nhà ở các phiếu (tính vào phần trăm, nhưng ô tích chỉ hiện khi em đã làm)
function mlGiao(sid,bo){const G=new Set(),p=planOf(sid);if(p)sessOf(sid).forEach(x=>{const z=x.id!==bo&&!x.abs&&x.lt&&p.items.find(i=>i.id===x.lt);
  if(z)(x.ltg?x.ltg:ltBtvn(z,1).filter(y=>!y.th).flatMap(y=>mlMa(y.g,y.t,z.u,y.lk))).forEach(c=>G.add(c));});return G;}
function mlDa(sid,bo,t,it){
  const D=new Set(),p=planOf(sid),nap=(i,k,h)=>{if(i){(tgOf(sid,i)||[]).forEach((r,j)=>{if(k[j])mlMa(tgMon(r),tgTx(r),i.u).forEach(c=>D.add(c));});}
    const own=new Set(h);if(p)p.items.forEach(z=>{if([...own].some(x=>x.startsWith(z.id+'|')))ltBtvn(z).forEach(y=>{if(own.has(z.id+'|'+y.t))mlMa(y.g,y.t,z.u,y.lk).forEach(c=>D.add(c));});});
    h.forEach(x=>{if(x.startsWith('M:'))D.add(x.slice(2));else if(x[0]==='!')D.delete(x.slice(1));});};
  sessOf(sid).filter(x=>bo!=='*'&&x.id!==bo&&!x.abs&&(x.ltk||(x.lth||[]).length)).sort((a,b)=>(a.fDate||'').localeCompare(b.fDate||'')).forEach(x=>nap(p&&p.items.find(z=>z.id===x.lt),(x.ltk||'').split('').map(c=>c==='1'),x.lth||[]));
  if(t)nap(it,t.k||[],t.h||[]);if(bo!=='-'&&bo!=='*')D.g=mlGiao(sid,bo);return D;}
const mlDem=(ds,g,D)=>{const a=ds.filter(x=>x.g===g&&!x.th).flatMap(x=>x.o);return [a.filter(c=>D.has(c[0])||D.g&&D.g.has(c[0])).length,a.length];}; // đã làm + đã giao
const mlOng=(ds,D)=>[['NP','Ngữ pháp'],['TV','Từ vựng']].map(([g,t])=>{const q=mlDem(ds,g,D);return q[1]?ltOng(t,q[0],q[1],'mục'):'';}).join('');
// bấm/bỏ các mã: t = {k,h} đang dở của buổi it; D0 = đã có từ các phiếu trước
function mlDat(sid,it,t,ds,on,D0){
  t.h=(t.h||[]).filter(x=>!ds.includes(x.slice(x.startsWith('M:')?2:1))||!/^(M:|!)/.test(x));
  if(!on){const co=(g,s,u,lk)=>mlMa(g,s,u,lk).some(c=>ds.includes(c));(tgOf(sid,it)||[]).forEach((r,i)=>{if(t.k&&t.k[i]&&co(tgMon(r),tgTx(r),it.u))t.k[i]=false;});
    const p=planOf(sid);t.h=t.h.filter(x=>{const z=p.items.find(i=>x.startsWith(i.id+'|'));if(!z)return true;const y=ltBtvn(z).find(q=>z.id+'|'+q.t===x);return !y||!co(y.g,y.t,z.u,y.lk);});}
  const D=mlDa(sid,'-',{h:t.h,k:t.k},it);ds.forEach(c=>{if(on?!D.has(c):D0.has(c))t.h.push((on?'M:':'!')+c);});}
const mlNhom=(n,a,f,g)=>{const b=a.filter(x=>x.n===n),l=b.filter(x=>x.o.length<2);return `<small>${esc(n)}</small>`+b.filter(x=>x.o.length>1).map(x=>`<div class="ml-r"><span>${esc(x.t)}</span><div>${f(x)}</div></div>`).join('')+(l.length?`<div class="ml-1">${l.map(g).join('')}</div>`:'');};
function mlHTML(ds,D,cho,nay){ // 2 cột Ngữ pháp | Từ vựng
  const o=(c,l)=>`<label class="${D.has(c)?'ok':''}${nay&&nay.has(c)?' nay':''}${l.length>22?' dai':''}"><input type="checkbox" data-ml="${esc(c)}"${D.has(c)?' checked':''}${cho?'':' disabled'}><span>${ltTr(esc(l))}${!D.has(c)&&D.g&&D.g.has(c)?' <em>đã giao</em>':''}</span></label>`;
  return '<div class="ml-c">'+[['NP','Ngữ pháp','np'],['TV','Từ vựng','tv']].map(([g,ten,cl])=>{const a=ds.filter(x=>x.g===g);if(!a.length)return '';const q=mlDem(ds,g,D),[het]=mlDem(ds,g,{has:c=>D.has(c)});
    return `<div class="ml-m"><div class="ml-h"><b class="tg-m ${cl}">${ten}</b>${ltOng('',q[0],q[1],'mục')}${cho?`<button type="button" class="btn sm g" data-mlh="${g}" data-u="${esc(a[0].o[0][0].split('|')[0])}">${het===q[1]?'Bỏ hết':'Tích hết'}</button>`:''}</div>`
      +[...new Set(a.map(x=>x.n))].map(n=>mlNhom(n,a,x=>x.o.map(([c,l])=>o(c,l)).join(''),x=>o(x.o[0][0],x.t))).join('')+'</div>';}).join('')+'</div>';}
function mlWire(box,sid,it,ds,luu,D0){ // luu(f): f nhận {k,h} đang dở
  const dat=(c,on)=>luu(t=>mlDat(sid,it,t,c,on,D0));
  box.querySelectorAll('[data-ml]').forEach(c=>c.onchange=()=>dat([c.dataset.ml],c.checked));
  box.querySelectorAll('[data-mlh]').forEach(b=>b.onclick=()=>{const on=b.textContent==='Tích hết',c=ds.filter(x=>x.g===b.dataset.mlh&&!x.th).flatMap(x=>x.o.map(y=>y[0])).filter(x=>x.split('|')[0]===b.dataset.u);
    if(!on&&!confirm('Bỏ hết dấu tích của phần này?'))return;dat(c,on);});}
const mlMo=new Set(); // Unit đang mở trong tab Danh sách bài
function mlTab(sid,nxt,D){const p=planOf(sid),k=khoi(stu(sid)),us=[...new Set(p.items.map(x=>String(x.u)))].filter(u=>/^\d+$/.test(u));
  if(!us.length)return '<p class="hint">Lộ trình này không chia theo Unit nên chưa có danh sách bài.</p>';
  return `<p class="hint ml-g">${nxt?'Buổi nào học tới đâu thì tích tới đó. Tích xong bấm Ghi phiếu rồi lưu phiếu để Ms và trợ giảng cùng thấy.':'Lộ trình đã học xong, muốn tích thêm thì thêm buổi ở tab Thay đổi.'}</p>${nxt?'<div class="ml-g"><button type="button" class="btn sm" data-ghi>Ghi phiếu buổi này</button></div>':''}`
    +us.map(u=>{const ds=mlOf(k,u),lt=ltOf(sid,u),mo=mlMo.has(sid+u)||(nxt&&String(nxt.u)===u&&!mlMo.has('-'+sid+u));
      return `<details class="ml-u" data-mu="${esc(u)}"${mo?' open':''}><summary><b>Unit ${esc(u)}${lt?' · '+esc(lt.ten):''}</b><span class="ml-o">${mlOng(ds,D)}</span></summary>${mlHTML(ds,D,!!nxt)}</details>`;}).join('');}

/* ---------- Nhập phiếu: bảng việc có ô tick ---------- */
let ltCur=null; // {sid,id,k:[…],b:[…],on} đang mở trên form
const DKEY='gwe-lt-tam'; // tick dở (chưa bấm Lưu phiếu) giữ trong máy, lỡ đóng trang không mất
const ltTam=()=>{try{return JSON.parse(localStorage.getItem(DKEY)||'{}');}catch(e){return {};}};
function ltOpen(){ // gọi mỗi khi form đổi HS / đổi phiếu
  const ed=editingId&&db.sessions.find(x=>x.id===editingId),id=ed?ed.lt:(planFill&&planFill.id),sid=ed?ed.studentId:(planFill&&planFill.sid);
  if(!id||!sid){ltCur=null;return;}
  if(ed)ltCur={sid,id,ed:1,k:(ed.ltk||'').split('').map(x=>x==='1'),b:[...(ed.ltb||[])],h:[...(ed.lth||[])],g:ed.ltg?[...ed.ltg]:null,gk:(ed.ltgk||[]).slice()};
  else{const t=ltTam()[sid+'@'+id]||{};ltCur={sid,id,k:t.k||[],b:t.b||[],h:t.h||[],g:t.g||null,gk:t.gk||[]};}}
function ltKeep(){if(!ltCur||ltCur.ed)return;const o=ltTam();o[ltCur.sid+'@'+ltCur.id]={k:ltCur.k,b:ltCur.b,h:ltCur.h,g:ltCur.g||undefined,gk:ltCur.gk,at:Date.now()};
  Object.keys(o).forEach(k=>{if(Date.now()-o[k].at>7*864e5)delete o[k];});try{localStorage.setItem(DKEY,JSON.stringify(o));}catch(e){}}
const ltIt=()=>{const p=ltCur&&planOf(ltCur.sid);return p&&p.items.find(x=>x.id===ltCur.id);};
// phần thêm vào phiếu khi đọc form (readForm)
function ltForm(r){
  if(!ltCur||ltCur.sid!==r.studentId)return {};const p=planOf(ltCur.sid),it=ltIt();
  const o={lt:ltCur.id,ltb:r.abs?[]:ltCur.b.slice(),lth:r.abs?[]:ltCur.h.slice()};if(!it)return o;
  // bài Ms tích giao về nhà → buổi sau phần Sửa bài về nhà hiện đúng các bài này
  const ml=mlOf(khoi(stu(r.studentId)),it.u);if(ml.length&&!r.abs&&(!ltCur.ed||ltCur.g)){const m=ltGMac(ltCur.sid,it);o.ltg=ltCur.gl=ltGCon(it,ltHom(it));o.ltgk=ltCur.gk||[];o.ltgd=[...m.du.filter(x=>String(r.fNext||'').includes(x)),...o.ltgk.map(x=>(x.g==='NP'?'Ngữ pháp ':'Từ vựng ')+(x.u?'Unit '+x.u+' ':'')+gnTen(x.b,x.p)),...(z=>[...z.dCh,...z.dKh])(gnDocChu(r.fNext)).map(x=>x.trim())];}
  const tg=tgOf(ltCur.sid,it)||[];o.ltk=!r.abs&&ltCur.k.some(Boolean)?tg.map((x,i)=>ltCur.k[i]?1:0).join(''):'';
  // ghi luôn mã mục đã học vào phiếu: đổi lộ trình hay xem ở máy trợ giảng vẫn đúng phần trăm
  if(!r.abs)mlDa(r.studentId,'*',ltCur,it).forEach(c=>{if(!o.lth.includes('M:'+c))o.lth.push('M:'+c);});
  return o;}
// hướng dẫn xử lý theo kết quả vừa nhập – trợ giảng làm theo, không phải hỏi
function ltGuide(){
  const el=$('#ltGuide');if(!el)return;if(!ltCur){el.innerHTML='';return;}const r=readForm(),a=pKhao(r),b=pBt(r),c=pKt(r),o=[],add=(m,t)=>o.push(`<li class="m${m}">${t}</li>`);
  if(r.abs){el.innerHTML='<ul><li class="m1">Em nghỉ: lưu phiếu, web tự dời bài này sang buổi sau. Lùi từ 3 buổi thì báo cô Minh Thư.</li></ul>';return;}
  if(a!==null)a>=MUC.khao?add(0,`Khảo từ ${a}%: đạt.`):a>=50?add(1,`Khảo từ ${a}%: chép từ sai 3 lần, buổi sau khảo lại.`):add(2,`Khảo từ ${a}%: ở lại 10 phút học flashcard rồi khảo lại, ghi nhắc nhở trên phiếu.`);
  if(b!==null&&b<MUC.bt)b>=50?add(1,`Bài về nhà ${b}%: buổi sau nộp bù phần thiếu.`):add(2,`Bài về nhà ${b}%: làm bù 15 phút tại lớp, báo cô Minh Thư.`);
  if(c!==null)c>=MUC.kt?add(0,`Kiểm tra ${vn1(c)} điểm: đạt.`):c>=5?add(1,`Kiểm tra ${vn1(c)} điểm: chép câu sai 2 lần và làm lại.`):add(2,`Kiểm tra ${vn1(c)} điểm: báo cô Minh Thư trong ngày, xếp buổi phụ đạo.`);
  el.innerHTML=o.length?'<b>Cần làm theo kết quả hôm nay</b><ul>'+o.join('')+'</ul>':'';}
/* ---------- Bước 4: tích bài trong danh sách → web tự ghi bài về nhà kèm số trang ---------- */
const ltTen=(x,c)=>{const m=c.split('|')[2],np=x.g==='NP';return np&&/^[A-H]2$/.test(m)?x.s+' (câu 1–5, 11–15)':np&&/^[A-H]3$/.test(m)?x.s+' (câu 6–10, 16–20)':/^(T1b|T2b|CTb)$/.test(m)?'Học thuộc '+x.s:/^LK/.test(m)&&/: /.test(x.t)?x.t.replace(': ',' (')+')':/^m\d+b$/.test(m)?x.s+' (bài trên lớp)':x.s;};
const ltGOk=c=>!/\|(NP\|([A-H]1|m\d+a|KT)|TV\|(T1|T2|MR|CT|KT))$/.test(c); // mục giao về nhà được
// link đã giao ở các buổi trước hoặc đã làm → link tiếp theo là link đầu tiên ngoài danh sách này
const ltLkDa=(sid,it)=>{const s=new Set([...mlDa(sid)].filter(c=>/\|LK/.test(c)));((planOf(sid)||{}).items||[]).forEach(x=>{if(x.id!==it.id&&String(x.u)===String(it.u)&&isDone(x))ltBtvn(x).forEach(z=>(z.lk||[]).forEach(c=>{if(/\|LK/.test(c))s.add(c);}));});return s;};
function ltGMac(sid,it){ // mặc định theo lộ trình → {ma:[mã], du:[dòng không có trong danh sách]}
  const ml=new Set(mlOf(khoi(stu(sid)),it.u).flatMap(x=>x.o.map(o=>o[0]))),ma=[],du=[];
  String(it.next||'').split('\n').map(x=>x.trim()).filter(Boolean).forEach(l=>{const b=ltBtvn({...it,next:l,btvn:l,th:''},1).map(z=>[z,z.lk||mlMa(z.g,z.t,it.u)]);
    const co=b.filter(([,c])=>c.length&&c.every(x=>ml.has(x)));if(!co.length){du.push(ltGonDong(l,sid));return;}co.forEach(([,c])=>ma.push(...c));b.filter(x=>!co.includes(x)).forEach(([z])=>du.push(z.d));});
  if(!isDone(it)){const n=ma.filter(c=>/\|LK/.test(c)).length;if(n){const da=ltLkDa(sid,it),con=[...ml].filter(c=>/\|LK/.test(c)&&!da.has(c)).slice(0,n);return {ma:[...new Set([...ma.filter(c=>!/\|LK/.test(c)),...con])],du};}}
  return {ma:[...new Set(ma)],du};}
function ltGTxt(ml,ma,u,gk){ // mã đã tích → các dòng "Làm BT ngữ pháp Unit 6 (Ex A/tr 4; Ex B/tr 5 câu 6–10, 16–20; Ex 4/tr 10)"
  const s=new Set(ma),d={np:[],tv:[],lk:[],ht:[],th:[]},nh={2:[],3:[],23:[]};
  ml.forEach(x=>{const c=x.o.map(o=>o[0]).filter(c=>s.has(c)&&ltGOk(c));if(!c.length)return;const m=c.map(y=>y.split('|')[2]);
    if(x.th)d.th.push(x.s);else if(x.g==='NP'&&/^[A-H]\d$/.test(m[0]))nh[m.map(y=>y[1]).join('')].push(x.s);else if(x.g==='NP')d.np.push(x.s);else if(/^LK/.test(m[0]))d.lk.push(x.s.replace('Link ',''));else if(/b$/.test(m[0]))d.ht.push(x.s);else d.tv.push(x.s);});
  const kh={};(gk||[]).forEach(x=>x.u&&x.u!==String(u)?(kh[x.g+x.u]=kh[x.g+x.u]||[x.g,x.u,[]])[2].push(gnTen(x.b,x.p)):d[x.g==='NP'?'np':'tv'].push(gnTen(x.b,x.p)));const LB={NP:'Làm BT ngữ pháp',TV:'Làm BT từ vựng'};
  const np=[...[[3,' (câu 6–10, 16–20)'],[2,' (câu 1–5, 11–15)'],[23,' (cả 20 câu)']].filter(([k])=>nh[k].length).map(([k,t])=>nh[k].join('; ')+t),...d.np],U=' Unit '+u+': ';
  const dn=[[np,LB.NP],[d.tv,LB.TV],[d.lk.length?['Link '+d.lk.join(', ')]:[],'Link từ vựng'],[d.ht,'Học thuộc'],[d.th,'Làm thêm']].filter(x=>x[0].length).map(([a,t])=>ltTr(t+U+a.join('; ')));return [...dn,...Object.values(kh).map(([g,w,a])=>LB[g]+gnUt(w)+': '+a.join('; '))].map(gnNg);}
const ltGDong=(l,u)=>new RegExp('^(Làm BT ngữ pháp|Làm BT từ vựng|Ngữ pháp|Từ vựng|Link từ vựng|Học thuộc|Làm thêm) Unit '+u+': ').test(gnCu(l));
function ltGDien(sid,it,g,gk){const m=ltGMac(sid,it);return [...ltGTxt(mlOf(khoi(stu(sid)),it.u),g||m.ma,it.u,gk),...m.du].join('\n');} // chữ điền sẵn khi mở phiếu
let ltK4='NP',ltAuto='';
// bài em vừa làm trong buổi này (tích ở bước 1, 2) → không giao về nhà nữa
const ltHom=it=>{const b=ltCur.ed?editingId:'',D0=mlDa(ltCur.sid,b);return new Set([...mlDa(ltCur.sid,b,ltCur,it)].filter(c=>!D0.has(c)));};
const ltGCon=(it,hom)=>(ltCur.g||ltGMac(ltCur.sid,it).ma).filter(c=>!hom.has(c)); // mã thực sự giao về nhà
function ltGVe(it,ml,hom,cx=[]){ // viết lại các dòng bài tập trong ô bài về nhà, giữ nguyên dòng Ms tự gõ
  const f=$('#fNext'),du=ltGMac(ltCur.sid,it).du.flatMap(l=>l.split('\n')),cu=f.value.split('\n').filter(l=>l.trim()&&!cx.includes(l)&&(du.includes(l)||!ltGDong(ltGonDong(l.trim(),ltCur.sid,it),it.u))),ra=ltGTxt(ml,ltGCon(it,hom),it.u,ltCur.gk);
  f.value=[...ra,...cu.filter(l=>!/^Làm BT (ngữ pháp|từ vựng) [^:(–]+$/.test(l.trim())||!ra.some(x=>x.startsWith(l.trim()+' (')))].join('\n');}
const ltGMo=it=>ltGVe(it,mlOf(khoi(stu(ltCur.sid)),it.u),ltHom(it)); // mở lại phiếu đang tích dở
let ltCuHien=false;
function ltGiao(C,it,ml,DA){ // danh sách tích ở bước 4
  const hom=ltHom(it),gx=ltGTxt(ml,ltGCon(it,hom),it.u,ltCur.gk).join('\n');
  if(ltCur.gx!==undefined&&ltCur.gx!==gx&&(!ltCur.ed||ltCur.g))ltGVe(it,ml,hom,ltCur.gx.split('\n'));
  // vừa mở phiếu mới mà ô chữ trống trong khi có bài đang giao (VD bản ghi dở cũ) → ghi các bài đó ra phiếu
  else if(ltCur.gx===undefined&&!ltCur.ed&&gx&&!$('#fNext').value.trim()&&!/^[ck]p$/.test(($('input[name=fAbs]:checked')||{}).value||'')){ltGVe(it,ml,hom);setTimeout(updatePreview,0);}
  ltCur.gx=gx;
  const g=new Set(ltCur.g||ltGMac(ltCur.sid,it).ma),ds0=ml.map(x=>({...x,o:x.o.filter(o=>ltGOk(o[0])&&!hom.has(o[0]))})).filter(x=>x.o.length),cu=c=>DA.has(c)&&!g.has(c),nCu=ds0.flatMap(x=>x.o).filter(o=>cu(o[0])).length,ds=ltCuHien?ds0:ds0.map(x=>({...x,o:x.o.filter(o=>!cu(o[0]))})).filter(x=>x.o.length),dem=k=>ds.filter(x=>x.g===k).flatMap(x=>x.o).filter(o=>g.has(o[0])).length;
  const cac=['NP','TV'].filter(k=>ml.some(x=>x.g===k)),k=cac.includes(ltK4)?ltK4:cac[0],a=ds.filter(x=>x.g===k),lkDa=ltLkDa(ltCur.sid,it),tiep=(ds.flatMap(x=>x.o).find(o=>/\|LK/.test(o[0])&&!DA.has(o[0])&&!lkDa.has(o[0]))||[])[0];
  const o=(c,l)=>`<label class="${DA.has(c)?'da':''}${c===tiep?' nay':''}${l.length>22?' dai':''}"><input type="checkbox" data-gi="${esc(c)}"${g.has(c)?' checked':''}><span>${ltTr(esc(l))}${DA.has(c)?' <em>đã làm</em>':c===tiep?' <em>tiếp theo</em>':''}</span></label>`;
  C.innerHTML=ltMui('giao','Chọn từ danh sách bài',`đang giao ${dem('NP')+dem('TV')} mục`,`<p class="hint">Bài hôm nay đã làm không hiện ở đây.</p><div class="lt-kieu">${cac.map(x=>`<button type="button" data-k4="${x}"${x===k?' class="on"':''}>${x==='NP'?'Ngữ pháp':'Từ vựng'} (${dem(x)})</button>`).join('')}</div><div class="ml-u ml-f"><div class="ml-c"><div class="ml-m">`
    +[...new Set(a.map(x=>x.n))].map(n=>mlNhom(n,a.map(x=>x.o.length<2&&/^(T1b|T2b|CTb|m\d+c)$/.test(x.o[0][0].split('|')[2])?{...x,t:ltTen(x,x.o[0][0])}:x),x=>x.o.map(([c,l])=>o(c,l)).join(''),x=>o(x.o[0][0],x.t))).join('')+(a.length?'':'<p class="hint">Phần này em đã làm hết, không còn bài để giao.</p>')+'</div></div></div>'+(nCu?`<button type="button" class="btn sm g" id="ltCu">${ltCuHien?'Ẩn bài đã làm buổi trước':'Hiện bài đã làm buổi trước ('+nCu+')'}</button>`:''));
  if($('#ltCu'))$('#ltCu').onclick=()=>{ltCuHien=!ltCuHien;ltPanel();};
  C.querySelectorAll('[data-k4]').forEach(b=>b.onclick=()=>{ltK4=b.dataset.k4;ltPanel();});
  C.querySelectorAll('[data-gi]').forEach(c=>c.onchange=()=>{const s=new Set(g);c.checked?s.add(c.dataset.gi):s.delete(c.dataset.gi);ltCur.g=ml.flatMap(x=>x.o.map(z=>z[0])).filter(x=>s.has(x));ltKeep();ltPanel();updatePreview();});}
// phần "Nội dung ghi trên phiếu" tự theo các mục vừa tích, trừ khi Ms đã tự gõ khác
function ltTuGhi(it,ep){const s=ltCur.sid,b=ltCur.ed?editingId:'',D0=mlDa(s,b),D=mlDa(s,b,ltCur,it),p=planOf(s),tr=ltTruoc(p,it,ltCur.ed?(db.sessions.find(x=>x.id===editingId)||{}).fDate:''),ml=mlOf(khoi(stu(s)),it.u);
  const v=ltGhiMuc(it,ml,D,D0,tr?ltDsVe(s,tr,true,b,ltCur.h,D,D0):[]),f=$('#fGram'),cu=f.value.trim(),g=ltGramGon(it,s);
  if(!ep&&cu&&cu!==g&&cu!==ltEx(it.gram).trim()&&cu!==ltAuto)return false;f.value=v||g;ltAuto=f.value.trim();return true;}
// các mục mới tích trong buổi này → chữ ghi lên phiếu. Ms chốt 2026-12-28: phiếu chỉ ghi nội dung cơ bản (Unit mấy, dạng ngữ pháp gì) cho chữ to;
// từng mục A, B, Ex… chỉ để tính phần trăm, không liệt kê lên phiếu.
const ltNpTen=(k,u)=>{const H=Object.values(window.LT_HK||{}).find(h=>h.khoi===k&&h.raw&&h.raw[u]);return (H&&H.raw[u].np)||(((window.NP_UNIT||{})[k]||{})[u]||{}).t||'';};
const ltNpDong=(viec,k,u)=>{const t=ltNpTen(k,String(u)).replace(/^[^:]+: /,'');return t?viec+' Unit '+u+': '+t[0].toUpperCase()+t.slice(1):viec+' ngữ pháp Unit '+u;}; // "Học Unit 6: Have / get something done"
function ltGramGon(it,sid){ // nội dung buổi theo lộ trình → bản gọn: gom các mục ngữ pháp thành một dòng
  const s=stu(sid),k=s?khoi(s):0,o=[],them=x=>{if(!o.includes(x))o.push(x);},ds=ltEx(it.gram).trim().split('\n').map(x=>x.trim()).filter(Boolean);
  if(!/^\d+$/.test(String(it.u)))return ds.join('\n');
  const hoc=ds.some(l=>/^Ngữ pháp [A-H]\. /.test(l));
  ds.forEach(l=>{if(/^Ngữ pháp [A-H]\. /.test(l))them(ltNpDong('Học',k,it.u));else if(/^Ngữ pháp Ex /.test(l)){if(!hoc)them(ltNpDong('Luyện tập',k,it.u));}else if(/^Từ vựng Ex /.test(l))them('Làm bài tập từ vựng Unit '+it.u);else them(l);});
  return o.join('\n');}
function ltGhiMuc(it,ml,D,D0,vt){
  const nha=new Set(vt.filter(z=>z.on).flatMap(z=>mlMa(z.g,z.t,it.u,z.lk))),co=new Set(),k=khoi(stu(ltCur.sid)),u=it.u;let sua=nha.size>0;
  ml.forEach(x=>x.o.map(y=>y[0]).filter(c=>D.has(c)&&!D0.has(c)&&!nha.has(c)).map(c=>c.split('|')[2]).forEach(c=>{
    if(x.g==='NP'){if(/^([A-H]3|V[ABC]|m\d+c)$/.test(c))sua=true;else co.add(c==='KT'?'nk':/^([A-H]1|m\d+a)$/.test(c)?'nh':'nl');}
    else if(!/^(T1b|T2b|CTb|LK\d+)$/.test(c))co.add(c==='KT'?'tk':/^(T1|T2|MR|CT)$/.test(c)?'th':/^D\d/.test(c)?'td':'tl');}));
  if(!co.size)return '';
  return [sua&&'Sửa BTVN',co.has('nh')?ltNpDong('Học',k,u):co.has('nl')&&ltNpDong('Luyện tập',k,u),co.has('nk')&&'Kiểm tra ngữ pháp Unit '+u,
    (co.has('th')||co.has('tl')||co.has('td'))&&[co.has('th')?'Học từ vựng':co.has('tl')&&'Bài tập từ vựng',co.has('td')&&(co.has('th')||co.has('tl')?'đọc hiểu':'Đọc hiểu')].filter(Boolean).join(', ')+(co.has('nh')||co.has('nl')?'':' Unit '+u),co.has('tk')&&'Kiểm tra từ vựng Unit '+u].filter(Boolean).join('\n');}
let ltPc='';
// thanh phần trăm của từng Unit trong lộ trình, nằm ngay dưới tên buổi
function ltUnitOng(it,D){const k=khoi(stu(ltCur.sid)),us=[...new Set(planOf(ltCur.sid).items.map(x=>String(x.u)))].filter(u=>/^\d+$/.test(u)&&mlOf(k,u).length);
  const hg=u=>`<div class="uo-r${u===String(it.u)?' on':''}"><b>Unit ${esc(u)}</b>${mlOng(mlOf(k,u),D)}</div>`,nay=us.filter(u=>u===String(it.u)),kh=us.filter(u=>u!==String(it.u));
  return us.length?`<div class="uo">${nay.map(hg).join('')}${kh.length?ltMui('unit','Các Unit khác',kh.length+' Unit',kh.map(hg).join('')+'<p class="hint">Phần trăm tính cả bài đã làm và bài đã giao.</p>','nhe'):''}</div>`:'';}
// dòng "GV sửa BTVN": ghi đúng bài đã giao ở phiếu trước, đủ Unit, số bài, số trang (Ms khoanh 2026-12-28)
function ltSua(it,goc){const d=$('#fDate').value,la=l=>/^(Làm BT|Ngữ pháp|Từ vựng) /.test(l),p=sessOf(ltCur.sid).filter(x=>x.id!==editingId&&(!d||!x.fDate||x.fDate<d)&&String(x.fNext||'').trim()).sort((a,b)=>((a.fDate||'')+a.created).localeCompare((b.fDate||'')+b.created)).pop(),P=planOf(ltCur.sid),tr=P.items[P.items.indexOf(it)-1];
  let ds=p?String(p.fNext).split('\n').map(x=>x.trim()).filter(la):[];if(!ds.length&&tr)ds=ltGon(tr.next,ltCur.sid).split('\n').filter(la);if(!ds.length)return ltTr(esc(ltEx(goc)));
  return ds.map(l=>'Sửa BT '+esc(gnNg(ltTr(l.replace(/^Làm BT /,'').replace(/^(Ngữ pháp|Từ vựng)/,z=>z.toLowerCase()).replace(/, (?=Ex )/g,'; '))))).join('<br>')+'<br>Chữa câu nhiều em sai'+(/trả bài/.test(goc)?', trả bài kiểm tra':'');}
function ltPanel(){ltPc='';
  const el=$('#planTag'),it=ltIt(),A=$('#ltA'),B=$('#ltB'),C=$('#ltC');$('#prevHw').style.display='';if(!it){el.style.display='none';A.innerHTML=B.innerHTML=C.innerHTML='';return;}
  const p=planOf(ltCur.sid),q=ltPos(p,it),tg=tgOf(ltCur.sid,it),D=t=>esc(t).replace(/\n/g,'<br>');
  const truoc=ltStat(ltCur.sid),xong=ltCur.b,no=truoc.no.filter(o=>o.ses!==editingId);
  // phiếu đang sửa: mục nó đã bù không còn trong danh sách nợ → vẫn hiện để bỏ tích được
  if(ltCur.ed)db.sessions.filter(x=>x.studentId===ltCur.sid&&x.lt).forEach(x=>ltNo(x,ltCur.sid).forEach(o=>{if(xong.includes(o.key)&&!no.some(z=>z.key===o.key))no.push(o);}));
  const tr=ltTruoc(p,it,ltCur.ed?(db.sessions.find(x=>x.id===editingId)||{}).fDate:''),D0=mlDa(ltCur.sid,ltCur.ed?editingId:''),DA=mlDa(ltCur.sid,ltCur.ed?editingId:'',ltCur,it),ml=mlOf(khoi(stu(ltCur.sid)),it.u),vt=tr?ltDsVe(ltCur.sid,tr,true,ltCur.ed?editingId:'',ltCur.h,DA,D0).map(z=>({...z,m:z.th?z.m:''})):[];
  const ok=tg&&tg.map((r,i)=>!!ltCur.k[i]||mlCo(DA,tgMon(r),tgTx(r),it.u)); // tích ở Danh sách bài thì bảng cũng tích
  if(ml.length)DA.g=new Set([...D0.g,...ltGCon(it,ltHom(it))]);
  let m=0;const veC=vt.filter(z=>!z.th),veN=veC.filter(z=>z.on).length,veP=veC.length?Math.round(veN/veC.length*100):0;
  
  const nay=new Set((tg||[]).flatMap(r=>mlMa(tgMon(r),tgTx(r),it.u))),pc=g=>{const q=mlDem(ml,g,DA);return q[1]?Math.round(q[0]/q[1]*100)+'%':'';},cacK=['NP','TV'].filter(pc);
  ltPc=ml.length?cacK.map(g=>g+' '+pc(g)).join(', '):'';
  el.innerHTML=`<div class="lt-h"><b>Buổi ${q.n}/${q.N}: ${esc(it.k)}</b><span>${esc(uL(it.u))}, buổi ${q.i}/${q.m}</span>${truoc.co?stChip(ltCur.sid):''}</div>`
    +(ltP(it)&&!ltCur.ed?`<div class="lt-p"><b>Chuẩn bị trước giờ học:</b> ${esc(ltP(it))}</div>`:'')+ltUnitOng(it,DA);
  A.innerHTML=(no.length?ltMui('bu','Bù đầu buổi',`<em class="nhac">${no.length} việc</em>`,`<div class="lt-bu">${no.map(o=>`<label><input type="checkbox" data-b="${o.key}"${xong.includes(o.key)?' checked':''}> ${esc(ltEx(o.t))}</label>`).join('')}</div>`):'')
    +(vt.length?ltMui('ve','Sửa bài về nhà buổi trước'+(tr.date?' ('+dm(tr.date)+')':''),`<span id="ltVe">${veN}/${veC.length} bài</span>`,`<div class="bai bai-t">${ltNhom(vt)}<p class="hint">Tích các bài em đã làm, web tính phần trăm giúp.</p></div>`)+(veN?`<button type="button" class="btn sm g" id="ltPct">Ghi ${veP}% vào phiếu (${veN}/${veC.length} bài)</button>`:''):'');
  const f0=$('#fGram').value.trim(),tay=f0&&f0!==ltEx(it.gram).trim()&&f0!==ltAuto;
  const hetNay=ok&&ok.length&&ok.every(Boolean);
  B.innerHTML=(tg&&tg.length?`<div class="hn"><span>Hôm nay học đủ theo lộ trình thì bấm một lần là xong.</span><button type="button" class="btn sm${hetNay?' g':''}" id="ltAll"${hetNay?' disabled':''}>${hetNay?'Đã tích đủ bài hôm nay':'Đã học hết bài hôm nay'}</button></div>`:'')
    +(ml.length?cacK.map(k=>{const q=mlDem(ml,k,DA);return ltMui(k,k==='NP'?'Ngữ pháp':'Từ vựng',ltOng('',q[0],q[1],'mục'),(nay.size?'<p class="hint">Ô viền cam là bài của buổi hôm nay. Học tới đâu tích tới đó.</p>':'')+`<div class="ml-u ml-f">${mlHTML(ml.filter(x=>x.g===k),DA,true,nay)}</div>`);}).join('')+(tay?'<button type="button" class="btn sm g" id="ltGhi">Ghi lại nội dung theo mục vừa tích</button>':''):'')
    +(ml.length&&tg?`<details class="mui" data-mo="lich"${muiMo.has('lich')?' open':''}><summary><b>Lịch dạy</b><span class="mui-p">${tg.reduce((a,r)=>a+r[0],0)} phút</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5"/></svg></summary><div class="mui-t">`:'<div>')+(tg?`<div class="tbl-wrap"><table class="tg lt-tb"><tr><th>Phút</th><th>Môn</th><th>Hoạt động</th><th>Nội dung, trang</th><th>Xong</th></tr>${tg.map((r,i)=>{const a=m;m+=r[0];
      return `<tr class="tg-${r[1]}${ok[i]?' ok':''}"><td>${a}'–${m}'</td><td>${tgMon(r)?`<span class="tg-m ${/\+/.test(tgMon(r))?'tvnp':/NP/.test(tgMon(r))?'np':'tv'}">${tgMon(r)==='TV'?'Từ vựng':tgMon(r)==='NP'?'Ngữ pháp':'TV + NP'}</span>`:''}</td><td>${TGL[r[1]]||''}</td><td>${r[1]==='s'?ltSua(it,tgTx(r)):tgLink(ltTr(esc(ltEx(tgTx(r)))))}</td><td><input type="checkbox" data-k="${i}" aria-label="Đã xong"${ok[i]?' checked':''}></td></tr>`;}).join('')}</table></div>
      <div class="lt-b"><span id="ltCnt"></span></div>`
      :it.lop?`<div class="pt-d"><div><b>Khảo + sửa đầu giờ</b><br>${D(it.fix||'—')}</div><div><b>Trên lớp</b><br>${D(it.lop)}</div></div>`:it.npd?`<div>${esc(it.npd)}</div>`:'')+(ml.length&&tg?'</div></details>':'</div>');
  if(ml.length)ltGiao(C,it,ml,DA);else C.innerHTML='';
  if(it.th&&!/^Không/.test(it.th))(C.querySelector('.mui-t')||C).insertAdjacentHTML('beforeend',`<div class="lt-them"><span><b>Làm thêm (em nào xong sớm):</b> ${D(ltGon(it.th,ltCur.sid))}</span><button type="button" class="btn sm g" id="ltTh">Thêm vào phiếu</button></div>`);
  el.style.display='block';
  const q$=s=>[...A.querySelectorAll(s),...B.querySelectorAll(s)];
  const cnt=()=>{const c=$('#ltCnt');if(!c)return;const n=ok.filter(Boolean).length;c.textContent=n===0?'Chưa đánh dấu việc nào':n===tg.length?'Đã làm hết buổi học':`Đã làm ${n}/${tg.length} việc. Việc chưa tích sẽ hiện ở phần Bù đầu buổi của buổi sau.`;};
  q$('[data-k]').forEach(c=>c.onchange=()=>{const i=+c.dataset.k;ltCur.k[i]=c.checked;if(!c.checked)mlDat(ltCur.sid,it,ltCur,mlMa(tgMon(tg[i]),tgTx(tg[i]),it.u),false,D0);ltKeep();ltPanel();updatePreview();});
  q$('[data-b]').forEach(c=>c.onchange=()=>{ltCur.b=ltCur.b.filter(k=>k!==c.dataset.b);if(c.checked)ltCur.b.push(c.dataset.b);ltKeep();updatePreview();});
  q$('[data-ve]').forEach(c=>c.onchange=()=>{const k=c.dataset.ve;ltCur.h=ltCur.h.filter(z=>z!==k);if(c.checked)ltCur.h.push(k);else ltBoVe(ltCur.sid,it,ltCur,k,D0);ltKeep();ltPanel();updatePreview();});
  if($('#ltPct'))$('#ltPct').onclick=()=>{const h=$('input[name=fHw]:checked');if(h&&h.value==='none')$('input[name=fHw][value=done]').checked=true;$('#fPct').value=veP;$('#fPct').dispatchEvent(new Event('input'));toast('Đã ghi '+veP+'% vào phiếu');};
  if($('#ltGhi'))$('#ltGhi').onclick=()=>{ltTuGhi(it,1);ltPanel();updatePreview();toast('Đã ghi các mục vừa tích vào phiếu');};
  if(ml.length){mlWire(B,ltCur.sid,it,ml,f=>{f(ltCur);ltKeep();ltTuGhi(it);ltPanel();updatePreview();},D0);}
  if($('#ltAll'))$('#ltAll').onclick=()=>{ltCur.k=tg.map(()=>true);ltKeep();ltPanel();updatePreview();};
  if($('#ltTh'))$('#ltTh').onclick=()=>{const t=$('#fNext'),v=ltGon(it.th,ltCur.sid).split('\n').map(l=>'Làm thêm: '+l).join('\n');if(!t.value.includes(v))t.value=(t.value.trim()?t.value.trim()+'\n':'')+v;updatePreview();toast('Đã ghi bài làm thêm vào ô BTVN buổi kế tiếp');};
  cnt();ltGuide();gnVe();}
/* lớp ghép: bấm "Lưu & HS tiếp theo" mà em sau cũng đang ở đúng buổi đó → gắn lộ trình + chép ô tick (nội dung chung giữ nguyên) */
let ltLast=null;
function ltShare(sid){planFill=null;if(!ltLast)return;const p=planOf(sid),it=p&&p.items.find(x=>!isDone(x));
  if(!it||(it.r||it.u+'|'+it.k)!==ltLast.r)return;planFill={sid,id:it.id};const o=ltTam(),k=sid+'@'+it.id;
  if(!o[k]){o[k]={k:ltLast.k.slice(),b:[],g:ltLast.g||undefined,gk:ltLast.gk||[],at:Date.now()};try{localStorage.setItem(DKEY,JSON.stringify(o));}catch(e){}}}
function ltSaved(){if(!ltCur)return;const it=ltIt();ltLast=it?{r:it.r||it.u+'|'+it.k,k:ltCur.k.slice(),g:ltCur.gl||ltCur.g,gk:ltCur.gk}:null;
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
