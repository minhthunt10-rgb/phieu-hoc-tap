/* Nhập phiếu một trang liền (2026-12-27):
   - ô gõ nhanh bài tập về nhà: gõ số bài, bấm Tab sang số trang (web tự điền trang nếu sách có bài đó)
   - danh sách dài nằm trong ngăn .mui, đóng sẵn, bấm mũi tên mới mở
   - khích lệ người ghi phiếu khi xong từng phần. */

/* ---------- Ngăn có mũi tên ---------- */
const muiMo=new Set(); // ngăn đang mở (vẽ lại vẫn giữ)
const ltMui=(id,ten,phu,trong,cl='')=>`<details class="mui ${cl}" data-mo="${id}"${muiMo.has(id)?' open':''}><summary><b>${ten}</b><span class="mui-p">${phu}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5"/></svg></summary><div class="mui-t">${trong}</div></details>`;
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.mo&&d.isConnected)d.open?muiMo.add(d.dataset.mo):muiMo.delete(d.dataset.mo);},true);

/* ---------- Ô gõ số bài, số trang ----------
   Phiếu ghi theo mẫu Ms chốt 2026-12-28: "Làm BT ngữ pháp Unit 6 (Ex 4/tr 17; Ex 5/tr 19)", bài khác "Làm BT Reading (Ex 2/tr 15)".
   Thứ tự Tab: Unit → số bài → số trang → số bài…; ô số bài để trống mà bấm Tab thì nhảy sang mục sau. */
const GN_T=[['NP','Ngữ pháp','Làm BT ngữ pháp'],['TV','Từ vựng','Làm BT từ vựng']];
const GN_K=['Reading','Listening','Writing','Speaking'];
const ltTr=s=>String(s).replace(/([^\s\/])\/(?=\d)/g,'$1/tr '); // "Ex 4/14" → "Ex 4/tr 14"
// phiếu ghi trong ngoặc; bên trong web vẫn đọc theo dạng hai chấm (nên phiếu cũ mở lại được)
const gnNg=l=>String(l).replace(/^([^:(]+): (.+)$/,(z,a,b)=>a+' ('+b.replace(/ \((câu|đoạn|cả) ([^()]*)\)/g,' $1 $2')+')');
const gnCu=l=>{const m=/^((?:Làm BT|(?:Làm )?link từ vựng|Học thuộc|Làm thêm)(?: [^:(]*[^:( ])?) \((.+)\)$/i.exec(l);return !m||/…/.test(m[2])||/^(tr|trang|câu|c|phần)[ .]*\d/i.test(m[2])?l:m[1]+': '+m[2].replace(/(\/tr [\d–]+) (câu|đoạn|cả) ([^;()]+)/g,'$1 ($2 $3)');};
const gnGach=s=>s.replace(/(\d)-(?=\d)/g,'$1–');
const gnTen=(b,p)=>(/^(\d|[A-H]$|[A-H]\d)/.test(b)?'Ex ':'')+gnGach(b)+(p?'/tr '+gnGach(p):'');
const gnU1=u=>String(u||'').trim().replace(/^unit\s*(?=\d|$)/i,''); // "Unit 7" → "7"
const gnUt=u=>!u?'':/^\d/.test(u)?' Unit '+u:' '+u;
const gnLaEx=x=>!x.th&&/^Ex [A-H\d]+\//.test(x.s);
function gnNguon(){ // lộ trình có danh sách bài → ghi theo mã; không thì đọc/ghi thẳng trong ô chữ
  const it=ltCur&&ltIt(),sid=$('#fStudent').value;if(it&&ltCur.sid===sid){const ml=mlOf(khoi(stu(sid)),it.u);if(ml.length)return {it,ml,u:String(it.u)};}
  return {it:null,ml:null,u:''};}
const gnMl=(n,u)=>{const s=stu($('#fStudent').value);return n.ml&&u===n.u?n.ml:s&&/^\d+$/.test(u)?mlOf(khoi(s),u):null;};
const gnTim=(ml,g,b)=>(ml||[]).find(x=>x.g===g&&gnLaEx(x)&&x.s.startsWith('Ex '+b.toUpperCase()+'/'));
const gnTrang=x=>x.s.split('/')[1];
const gnCau=c=>/\|NP\|[A-H]2$/.test(c)?'câu 1–5, 11–15':/\|NP\|[A-H]3$/.test(c)?'câu 6–10, 16–20':'';
const gnTach=s=>{const a=s.split(/;\s*|, (?=Ex )/).filter(x=>x.trim()).map(x=>/^(?:Ex )?([^\/();]+?)(?:\/(?:tr ?)?([\d–-]+)|\/tr ([^\/();]+))?$/.exec(x.trim()));return a.length&&a.every(Boolean)?a.map(x=>({b:x[1],p:x[2]||x[3]||''})):null;};
// các dòng bài tập trong ô chữ → ô số (đọc được cả phiếu cũ "Ngữ pháp Unit 6: Ex 4/10, Ex 5/11")
function gnDocChu(t){
  const o={NP:[],TV:[],uNP:null,uTV:null,lk:'',ulk:null,kh:[],dong:[],dKh:[],ch:'',dCh:[],tr:{}},tr=[];
  String(t||'').split('\n').forEach(l=>{const s=gnCu(l.trim());let m;
    // chỉ có Unit, chưa có số bài: "Làm BT ngữ pháp Unit 6"
    if(m=/^Làm BT (ngữ pháp|từ vựng) ([^:(…–]+)$/i.exec(l.trim())){const g=/^n/i.test(m[1])?'NP':'TV',u=gnU1(m[2]);tr.push([g,u,l]);return;}
    // ô ghi chữ của BT từ vựng: "Làm BT từ vựng Unit 22 – chép 3 lần (Ex 4/tr 17)"
    if(m=/^Làm BT từ vựng(?: (?!–)(.+?))? – (.+?)(?: \(((?:Ex |[^()]*\/tr ).*)\))?$/i.exec(l.trim())){if(o.ch)return;const a=m[3]?gnTach(m[3]):[];if(!a)return;o.ch=m[2];if(a.length&&o.uTV===null)o.TV=a;if(o.uTV===null)o.uTV=gnU1(m[1]);o.dong.push(l);o.dCh.push(l);return;}
    if(m=/^(?:Làm )?link từ vựng(?: ([^:]+))?: Link ([\d, ]+)$/i.exec(s)){if(o.ulk===null){o.ulk=gnU1(m[1]);o.lk=m[2];o.dong.push(l);}return;}
    if(m=/^(?:Làm BT )?(ngữ pháp|từ vựng)(?: ([^:]+?))?: (.+)$/i.exec(s)){const g=/^n/i.test(m[1])?'NP':'TV',a=gnTach(m[3]);if(!a||o['u'+g]!==null)return;o['u'+g]=gnU1(m[2]);o[g]=a;o.dong.push(l);return;}
    if((m=/^Làm BT ([^:(]+): (.+)$/.exec(s))&&!/^(ngữ pháp|từ vựng)/i.test(m[1])){const a=gnTach(m[2]);if(a){o.kh.push({t:m[1],a});o.dKh.push(l);}return;}
    if((m=/^Làm BT ([^:(…]+)$/.exec(s))&&!/^(ngữ pháp|từ vựng)/i.test(m[1])){o.kh.push({t:m[1],a:[]});o.dKh.push(l);}});
  tr.forEach(([g,u,l])=>{if(o['u'+g]===null){o['u'+g]=u;o.tr[g]=u;}else if(o['u'+g]!==u)return;o.dong.push(l);o.dCh.push(l);});
  return o;}
// Unit / tên bài ở các phiếu trước của em → điền sẵn cho Ms khỏi gõ lại
let gnNhoC={};
function gnNho(sid){if(gnNhoC.sid===sid)return gnNhoC;const o={sid,u:'',t:''};
  const ss=sessOf(sid).filter(x=>x.id!==editingId).sort((a,b)=>((b.fDate||'')+b.created).localeCompare((a.fDate||'')+a.created)).slice(0,6);
  for(const x of ss){const c=gnDocChu(x.fNext),chu=(x.fNext||'')+'\n'+(x.fNVUnit||''),m=/Làm BT[^\n(]*Unit (\d[\d, +–-]*\d|\d)/.exec(chu)||/Unit (\d[\d, +–-]*\d|\d)/.exec(chu);if(!o.u)o.u=c.uNP||c.uTV||(m?m[1]:'');const kt=c.kh.find(y=>!/^Unit/i.test(y.t));if(!o.t&&kt)o.t=kt.t;}
  return gnNhoC=o;}
const gnO=(x={})=>`<div class="gn-o${x.b?' co':''}"${x.c?` data-c="${esc(x.c)}"`:''}${x.u?` data-u="${esc(x.u)}"`:''}><label><span>Ex</span><input class="gn-b" value="${esc(x.b||'')}" autocomplete="off" aria-label="Số bài"></label><label><span>tr</span><input class="gn-p" value="${esc(x.p||'')}" autocomplete="off" inputmode="numeric" aria-label="Số trang"></label><small>${x.c?gnCau(x.c):x.u?'Unit '+esc(x.u):''}</small></div>`;
const gnLuoi=(a,it)=>`<div class="gn-l">${Array.from({length:Math.max(it,Math.ceil((a.length+1)/3)*3)},(_,i)=>gnO(a[i])).join('')}</div>`;
let gnRa=[]; // các dòng ô số vừa ghi ra: lần gõ sau bỏ đúng các dòng này rồi mới ghi lại, dù nội dung lạ cũng không nhân thêm dòng (Ms báo lỗi 2026-12-28)
// Luật Ms chốt 2026-12-28: ô Unit trống → không có dòng BT đó trên phiếu; ô Unit Ms ghi chữ hay số → có dòng, dù chưa có số bài.
let gnAn={}; // mục đang trống Unit: giữ bài trong ô số để ghi lại Unit là có
let gnUn={},gnTk=[]; // Unit Ms vừa gõ (chưa có bài nào), các mục tự ghi đang mở
function gnVe(ep){ // vẽ lại các ô từ dữ liệu; đang gõ trong ô thì để yên
  const box=$('#gn');if(!box||!ep&&box.contains(document.activeElement)&&document.activeElement!==document.body)return;
  const n=gnNguon(),sid=$('#fStudent').value,nho=sid?gnNho(sid):{u:'',t:''},c=gnDocChu($('#fNext').value),d={NP:[],TV:[],lk:'',kem:[]},U={};
  if(n.ml){const hom=ltHom(n.it),co=new Set(ltGCon(n.it,hom)),lk=[];
    n.ml.forEach(x=>x.o.forEach(([c])=>{if(!co.has(c)||!ltGOk(c))return;if(gnLaEx(x))d[x.g].push({b:/^Ex ([^\/]+)/.exec(x.s)[1],p:gnTrang(x),c});else if(/\|LK\d/.test(c))lk.push(c.split('LK')[1]);else d.kem.push([c,(x.th?'Làm thêm ':'')+ltTen(x,c)]);}));
    GN_T.forEach(([g])=>{const k=(ltCur.gk||[]).filter(x=>x.g===g),us=[...new Set(k.map(x=>x.u||n.u))];U[g]=!d[g].length&&us.length===1?us[0]:!d[g].length&&!k.length&&gnUn[g]!=null?gnUn[g]:n.u;
      k.forEach(x=>d[g].push({b:x.b,p:x.p,u:(x.u||n.u)!==U[g]?x.u||n.u:''}));});d.lk=lk.join(', ');}
  else{d.NP=c.NP;d.TV=c.TV;d.lk=c.lk;U.NP=c.uNP!==null?c.uNP:gnUn.NP!=null?gnUn.NP:c.uTV!==null?c.uTV:nho.u;U.TV=c.uTV!==null?c.uTV:gnUn.TV!=null?gnUn.TV:c.ulk?c.ulk:U.NP;}
  GN_T.forEach(([g])=>{if(!d[g].length&&c.tr[g]){gnUn[g]=U[g]=c.tr[g];}const a=gnAn[g];if(!a)return;if(d[g].length||c.tr[g]||g==='TV'&&(d.lk||c.ch)){delete gnAn[g];return;}d[g]=a.a;U[g]='';if(g==='TV'){d.lk=a.lk;c.ch=a.ch;}});
  const kh=c.kh.map(x=>({...x}));gnTk.forEach((t,i)=>{if(!kh[i])kh[i]={t,a:[]};});if(!kh.length)kh.push({t:nho.t,a:[],nho:1});
  const lkO=`<div class="gn-k"><label>Link số <input id="gnLk" value="${esc(d.lk)}" autocomplete="off" inputmode="numeric" placeholder="1, 2"></label><span id="gnLkT">${gnLkChu(n,d.lk)}</span></div>`;
  const h=GN_T.map(([g,t,lam])=>`<div class="gn-m${gnCoAn(g)?' an':''}" data-g="${g}"><div class="gn-d"><b>${lam}</b><label>Unit <input class="gn-un" value="${esc(U[g])}" autocomplete="off" aria-label="Unit ${t}"></label>${g==='NP'?'<span class="gn-us">'+[6,7,8,9,10,11,12].map(x=>`<button type="button" data-un="${x}" tabindex="-1" aria-label="Chọn Unit ${x}">${x}</button>`).join('')+'</span>':''}${g==='TV'?`<input id="gnCh" value="${esc(c.ch)}" autocomplete="off" placeholder="ghi thêm" aria-label="Ghi thêm cho BT từ vựng">`+lkO:''}</div>${g==='TV'?'<div id="lkBox" class="lk" style="display:none"></div>':''}${gnLuoi(d[g],3)}</div>`).join('')
    +kh.map((x,i)=>`<div class="gn-m" data-g="KH"><div class="gn-d"><b>Làm BT</b><input class="gn-ten" value="${esc(x.t)}"${x.nho?' data-nho="1"':''} autocomplete="off" placeholder="tự ghi: Reading…" aria-label="Tên bài tự ghi"><span class="gn-g">${GN_K.map(k=>`<button type="button" data-ten="${k}" tabindex="-1">${k}</button>`).join('')}</span></div>${gnLuoi(x.a,3)}</div>`).join('')
    +`<button type="button" class="gn-them" id="gnThem" tabindex="-1">Thêm một mục tự ghi</button>`
    +(d.kem.length?`<div class="gn-c"><span>Kèm theo</span>${d.kem.map(([c,t])=>`<button type="button" data-kem="${esc(c)}" title="Bỏ bài này" tabindex="-1">${ltTr(esc(t))}<i aria-hidden="true">×</i></button>`).join('')}</div>`:'');
  if(box._h===h&&box.innerHTML&&!ep){tuVe();return;}box.innerHTML=h;box._h=h;gnRa=[];tuVe();
  box.querySelectorAll('[data-kem]').forEach(b=>b.onclick=()=>{ltCur.g=(ltCur.g||ltGMac(ltCur.sid,n.it).ma).filter(c=>c!==b.dataset.kem);ltKeep();b.blur();box._h='';ltPanel();updatePreview();});}
const gnSo=t=>[...new Set((String(t).match(/\d+/g)||[]))];
function gnLkChu(n,v){const so=gnSo(v);if(!n.ml)return '';const L=n.ml.filter(x=>x.g==='TV'&&/\|LK\d/.test(x.o[0][0]));if(!L.length)return '';
  const sai=so.filter(s=>!L.some(x=>x.o[0][0].endsWith('LK'+s)));if(sai.length)return `<em>Unit ${esc(n.u)} không có link ${sai.join(', ')}</em>`;
  return so.length?so.map(s=>esc(L.find(x=>x.o[0][0].endsWith('LK'+s)).t.replace(/^Link \d+: /,''))).join('; '):'có '+L.length+' link';}
const gnUo=g=>{const e=$(`#gn [data-g=${g}] .gn-un`);return e?gnU1(e.value):'';};
const gnCoAn=g=>{const a=gnAn[g];return !!(a&&(a.a.length||a.lk||a.ch));};
function gnGhi(){ // đọc các ô → ghi vào phiếu
  let ds=[];const box=$('#gn'),n=gnNguon(),dung=new Set(),f=$('#fNext'),hom=n.ml?ltHom(n.it):new Set(),doc=o=>[o.querySelector('.gn-b').value.trim().replace(/^ex\s*/i,'').replace(/^[a-h]$/,z=>z.toUpperCase()),o.querySelector('.gn-p').value.trim()];
  GN_T.forEach(([g])=>{const U=gnUo(g);if(U)delete gnAn[g];else gnAn[g]=gnAn[g]||{a:[]};box.querySelectorAll(`[data-g=${g}] .gn-o`).forEach(o=>{const [b,p]=doc(o),u=o.dataset.u||U,sm=o.querySelector('small');
    o.classList.toggle('co',!!b);if(!b){delete o.dataset.c;delete o.dataset.u;sm.textContent='';return;}
    let c=gnAn[g]&&o.dataset.c||'';const x=n.ml&&u===n.u?gnTim(n.ml,g,b):null;
    if(x&&p===gnTrang(x)){const cu=o.dataset.c,m=x.o.map(y=>y[0]).filter(y=>ltGOk(y)&&!hom.has(y)&&!dung.has(y));c=m.includes(cu)?cu:m[m.length-1]||'';}
    if(c){o.dataset.c=c;dung.add(c);}else delete o.dataset.c;sm.textContent=c?gnCau(c):o.dataset.u?'Unit '+o.dataset.u:'';ds.push({g,b,p,c,u});});
    const m=box.querySelector(`[data-g=${g}]`);if(gnAn[g]){gnAn[g]={a:[...m.querySelectorAll('.gn-o')].map(o=>{const [b,p]=doc(o);return {b,p,c:o.dataset.c||'',u:o.dataset.u||''};}).filter(x=>x.b),lk:$('#gnLk').value,ch:$('#gnCh').value.trim()};ds=ds.filter(x=>x.g!==g);}m.classList.toggle('an',gnCoAn(g));});
  // mục tự ghi: có số bài, hoặc Ms vừa ghi / chọn tên thì mới lên phiếu
  gnTk=[];const kh=[...box.querySelectorAll('[data-g=KH]')].map(m=>{const e=m.querySelector('.gn-ten'),t=e.value.trim().replace(/^làm bt\s*/i,''),a=[...m.querySelectorAll('.gn-o')].map(o=>{const [b,p]=doc(o);o.classList.toggle('co',!!b);return b?gnTen(b,p):'';}).filter(Boolean);
    gnTk.push(e.dataset.nho?'':t);return a.length?gnNg(`Làm BT ${t||'thêm'}: ${a.join('; ')}`):t&&!e.dataset.nho?'Làm BT '+t:'';}).filter(Boolean);if(!gnTk.some(Boolean)&&gnTk.length<2)gnTk=[];
  const lk=gnAn.TV?'':$('#gnLk').value,ch=gnAn.TV?'':$('#gnCh').value.trim(),cu=gnDocChu(f.value);$('#gnLkT').innerHTML=gnLkChu(n,lk);
  const tron=g=>gnUn[g]&&gnUo(g)&&!ds.some(x=>x.g===g)&&!(g==='TV'&&(ch||gnSo(lk).length))?GN_T.find(x=>x[0]===g)[2]+gnUt(gnUo(g)):''; // Ms ghi Unit mà chưa có số bài
  if(n.ml){const la=c=>/\|LK\d/.test(c)||n.ml.some(x=>gnLaEx(x)&&x.o.some(o=>o[0]===c)),so=gnSo(lk);
    // giữ bài không nằm trong ô số (BTVN, bài đọc, học thuộc…) và bài hôm nay đã làm (đang được ẩn)
    const giu=(ltCur.g||ltGMac(ltCur.sid,n.it).ma).filter(c=>!la(c)||hom.has(c));
    const link=n.ml.flatMap(x=>x.o.map(o=>o[0])).filter(c=>/\|LK\d/.test(c)&&so.includes(c.split('LK')[1]));
    ltCur.g=[...new Set([...giu,...ds.filter(x=>x.c).map(x=>x.c),...link])];ltCur.gk=ds.filter(x=>!x.c).map(({g,b,p,u})=>u&&u!==n.u?{g,b,p,u}:{g,b,p});ltKeep();ltPanel();
    const con=f.value.split('\n').filter(l=>l.trim()&&!gnRa.includes(l)&&!cu.dKh.includes(l)&&!cu.dCh.includes(l));let i=con.length;while(i&&!ltGDong(con[i-1],'[^:]+'))i--;const tr=[tron('NP'),tron('TV')].filter(Boolean);gnRa=[...(ch?['Làm BT từ vựng'+gnUt(gnUo('TV'))+' – '+ch]:[]),...kh];con.splice(i,0,...gnRa);con.unshift(...tr);gnRa.push(...tr);f.value=con.join('\n');}
  else{const moi=GN_T.map(([g,,lam])=>{const a=ds.filter(x=>x.g===g).map(x=>gnTen(x.b,x.p));const dau=lam+gnUt(gnUo(g)),z=a.length?gnNg(dau+': '+a.join('; ')):'';return g==='TV'&&ch?dau+' – '+ch+z.slice(dau.length):z||tron(g);});if(gnSo(lk).length)moi.push(gnNg('Link từ vựng'+gnUt(gnUo('TV'))+': Link '+gnSo(lk).join(', ')));
    const cu0=gnRa;gnRa=[...moi.filter(Boolean),...kh];f.value=[...gnRa,...f.value.split('\n').filter(l=>l.trim()&&!cu0.includes(l)&&!cu.dong.includes(l)&&!cu.dKh.includes(l))].join('\n');}
  tuUnit(ds.some(x=>x.g==='TV')||ch||gnSo(lk).length?gnUo('TV'):ds.length?gnUo('NP'):'');tuVe();updatePreview();}
// xóa hết ô chữ → các ô số bài cũng trống theo, không để phiếu trống mà ô số vẫn còn bài
document.querySelector('#fNext').addEventListener('change',e=>{if(e.target.value.trim())return;const n=gnNguon();gnTk=[];gnAn={};gnUn={};if(n.ml){ltCur.g=[];ltCur.gk=[];ltKeep();ltPanel();}gnVe(1);updatePreview();});
{const box=document.querySelector('#gn');
 const trang=o=>{const b=o.querySelector('.gn-b'),p=o.querySelector('.gn-p'),g=o.closest('.gn-m').dataset.g;if(g==='KH'||p.value&&!p.dataset.tu&&!o.dataset.c)return;const x=gnTim(gnMl(gnNguon(),o.dataset.u||gnUo(g)),g,b.value.trim());p.value=x?gnTrang(x):'';p.dataset.tu=1;};
 box.addEventListener('input',e=>{const t=e.target,o=t.closest('.gn-o');
  if(o){if(t.classList.contains('gn-p'))delete t.dataset.tu;else trang(o);
   const l=o.parentNode;if(o===l.lastElementChild&&o.querySelector('.gn-b').value)l.insertAdjacentHTML('beforeend',gnO()+gnO()+gnO());}
  else if(t.classList.contains('gn-ten'))delete t.dataset.nho;
  else if(t.classList.contains('gn-un')){const g=t.closest('.gn-m').dataset.g,n=gnNguon(),v=gnU1(t.value);gnUn[g]=v;if(!v){gnGhi();return;}delete gnAn[g];
   if(!n.ml&&g==='NP'&&gnUn.TV==null&&!box.querySelector('[data-g=TV] .gn-o.co'))box.querySelector('[data-g=TV] .gn-un').value=t.value; // từ vựng thường cùng Unit
   if(n.ml&&v===n.u&&!box.querySelector(`[data-g=${g}] .gn-o.co`)&&ltGMac(ltCur.sid,n.it).ma.some(c=>c.split('|')[1]===g&&!/\|LK/.test(c)&&!ltHom(n.it).has(c))){ // gõ lại đúng Unit của buổi → trả lại bài theo lộ trình
    ltCur.g=[...new Set([...(ltCur.g||[]),...ltGMac(ltCur.sid,n.it).ma.filter(c=>c.split('|')[1]===g&&!/\|LK/.test(c))])];ltKeep();gnUn[g]=null;
    {const f=$('#fNext'),cu=gnRa;f.value=f.value.split('\n').filter(l=>!(cu.includes(l)||gnDocChu(l).tr[g])||!l.trim().startsWith(GN_T.find(x=>x[0]===g)[2])||/ – |\(/.test(l)).join('\n');}ltPanel();gnVe(1);const z=box.querySelector(`[data-g=${g}] .gn-un`);z.focus();z.setSelectionRange(9,9);updatePreview();return;}
   box.querySelectorAll(g==='NP'&&!n.ml?'[data-g=NP] .gn-o,[data-g=TV] .gn-o':`[data-g=${g}] .gn-o`).forEach(o=>{if(n.ml&&o.dataset.c&&v===n.u)return;if(n.ml&&o.dataset.c){o.outerHTML=gnO();return;}if(o.querySelector('.gn-b').value&&!o.dataset.u)trang(o);});}
  gnGhi();});
 box.addEventListener('click',e=>{const b=e.target.closest('[data-ten]'),m=b&&b.closest('.gn-m');
  if(b){const t=m.querySelector('.gn-ten');t.value=b.dataset.ten;delete t.dataset.nho;gnGhi();m.querySelector('.gn-b').focus();}
  else if(e.target.id==='gnThem'){const a=[...box.querySelectorAll('.gn-ten')];gnTk=a.map(x=>x.value.trim());gnTk.push('');gnVe(1);[...box.querySelectorAll('.gn-ten')].pop().focus();}});
 box.addEventListener('focusin',e=>{if(e.target.select)e.target.select();});
 box.addEventListener('focusout',()=>setTimeout(()=>{if(!box.contains(document.activeElement))gnVe();},0));
 box.addEventListener('keydown',e=>{const t=e.target;if(t.tagName!=='INPUT'||e.shiftKey||e.ctrlKey||e.metaKey||(e.key!=='Enter'&&e.key!=='Tab'))return;
  const a=[...box.querySelectorAll('input')].filter(x=>x.id!=='gnLk'),i=a.indexOf(t),m=t.closest('.gn-m');let k=a[i+1];if(k&&k.id==='gnCh'&&e.key==='Enter')k=a[i+2];if(t.id==='gnLk')k=m.nextElementSibling.querySelector('.gn-ten');
  if(t.classList.contains('gn-b')&&!t.value.trim()){k=m.querySelector('#gnLk')||(m.nextElementSibling&&m.nextElementSibling.matches('.gn-m')?m.nextElementSibling.querySelector('input'):null);} // hết bài của mục này
  else if(e.key==='Enter'&&t.classList.contains('gn-b')&&a[i+1]&&a[i+1].value)k=a[i+2]; // trang đã tự hiện → qua bài kế
  if(e.key==='Enter'&&k&&k.classList.contains('gn-ten')&&!k.value)k=null; // Enter: không có mục tự ghi thì qua luôn phần khảo từ
  else if(k&&k.classList.contains('gn-ten')&&k.value)k=k.closest('.gn-m').querySelector('.gn-b');
  if(k&&k.classList.contains('gn-un')&&k.value&&t.id!=='gnLk'&&!t.classList.contains('gn-un'))k=k.closest('.gn-m').querySelector('.gn-b'); // Unit điền sẵn rồi thì vào thẳng số bài
  e.preventDefault();(k||tuNut()||$('#fNext')).focus();});}

/* ---------- Khảo từ buổi sau: bấm "đã học tới từ số mấy" → chọn đoạn từ kế tiếp ---------- */
let tuToi=null,tuGoc=''; // số từ đã học tới (Ms bấm); chữ web tự điền ở ô Unit khảo
const tuDoan=s=>{const m=/từ (\d+) ?[–-] ?(\d+)/.exec(s||'');return m?[+m[1],+m[2]]:null;};
function tuUnit(u){const e=$('#fNVUnit'),v=e.value.trim();if(u&&/^\d/.test(u)&&(!v||v==='Unit'||v===tuGoc)&&v!=='Unit '+u)e.value=tuGoc='Unit '+u;}
function tuVe(){lkVe();const b=$('#tuBox');if(!b)return;const co=tuDoan($('#fNVUnit').value),uK=/Unit (\d+)/.exec($('#fVUnit').value),uG=gnUo('TV')||gnUo('NP'),cu=!uK||!uG||uK[1]===uG?tuDoan($('#fVUnit').value):null, // sang Unit mới thì đếm lại từ đầu
   toi=tuToi!=null?tuToi:co?co[0]-1:cu?cu[1]:0;
  const m=[...new Set([0,5,10,15,20,25,30,40,50,toi])].sort((a,b)=>a-b),dn=[5,10,15,20,30].map(x=>[toi+1,toi+x]);
  const h=`<div class="tu-d"><span>Đã học tới từ</span>${m.map(x=>`<button type="button" data-toi="${x}" tabindex="-1"${x===toi?' class="on"':''}>${x}</button>`).join('')}</div><div class="tu-d"><span>Buổi sau khảo từ</span>${dn.map(([a,z])=>`<button type="button" data-doan="${a}-${z}" tabindex="${(co&&co[0]===a?co[1]===z:z-a+1===(+$('#fVNum').value||10))?0:-1}"${co&&co[0]===a&&co[1]===z?' class="on"':''}>${a}–${z}</button>`).join('')}</div>`;
  if(b._h!==h){const f=b.contains(document.activeElement)&&document.activeElement,k=f&&(f.dataset.toi?'[data-toi="'+f.dataset.toi+'"]':'[data-doan="'+f.dataset.doan+'"]');b.innerHTML=b._h=h;if(k&&b.querySelector(k))b.querySelector(k).focus();}}
document.querySelector('#tuBox').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.toi){tuToi=+t.dataset.toi;tuVe();return;}
  const [a,z]=t.dataset.doan.split('-').map(Number),e0=$('#fNVUnit'),v=e0.value.trim().replace(/,? ?từ \d+ ?[–-] ?\d+/,'').trim();
  $('#fNVNum').value=z-a+1;e0.value=(!v||v==='Unit'?('Unit '+(gnUo('TV')||gnUo('NP'))).trim():v)+', từ '+a+'–'+z;tuToi=a-1;tuVe();updatePreview();if(e.detail===0)$('#bSaveNext').focus();});
const tuNut=()=>document.querySelector('#tuBox [data-doan][tabindex="0"]')||document.querySelector('#tuBox [data-doan]');
document.querySelector('#tuBox').addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key],b=e.target.closest('[data-doan]');if(!d||!b)return;e.preventDefault();const a=[...document.querySelectorAll('#tuBox [data-doan]')];(a[a.indexOf(b)+d]||b).focus();});

/* ---------- Đi nhanh bằng Enter: % bài về nhà → điểm khảo → số bài giao → đoạn từ khảo → Lưu, sang em tiếp ---------- */
const nbTay=()=>matchMedia('(pointer:fine)').matches; // máy tính mới tự đặt con trỏ (điện thoại sẽ bật bàn phím che trang)
const nbDau=()=>{if(nbTay()&&!$('#fPct').disabled)setTimeout(()=>{const e=$('#fPct');e.focus({preventScroll:true});e.select();},0);};
document.querySelector('#v-nhap').addEventListener('keydown',e=>{if(e.key!=='Enter'||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return;
  const gn=()=>{const u=$('#gn .gn-un');return u&&!u.value?u:$('#gn .gn-b');},k={fPct:()=>$('#fVScore'),fHwCmt:()=>$('#fVScore'),fVUnit:()=>$('#fVScore'),fVNum:()=>$('#fVScore'),fVScore:gn,fAttCmt:gn,fNVNum:()=>$('#fNVUnit'),fNVUnit:()=>$('#bSaveNext')}[e.target.id];if(!k)return;
  e.preventDefault();const x=k();x.focus();if(x.select)x.select();});
// câu mẫu có "Unit X" / "Unit …" → tự thay bằng Unit đang ghi
const mauUnit=(t,id)=>{const u=id==='fNext'||id==='fPrep'?gnUo('TV')||gnUo('NP'):'';return u&&/^\d/.test(u)?t.replace(/Unit (X\b|…)/g,'Unit '+u):t;};
/* ---------- Chép bài giao của em vừa ghi (khác lớp nhưng học giống nhau) ---------- */
let chepTu='';
function chepVe(){const b=$('#gnChep');if(!b)return;const x=chepTu&&db.sessions.find(y=>y.id===chepTu),me=$('#fStudent').value,co=x&&!x.deleted&&!x.abs&&x.studentId!==me&&!ltCur&&!editingId&&!$('#fNext').value.trim()&&String(x.fNext||'').trim();
  b.style.display=co?'':'none';if(co)b.textContent='Chép bài giao của '+((stu(x.studentId)||{}).name||'em trước');}
document.querySelector('#gnChep').addEventListener('click',()=>{const x=db.sessions.find(y=>y.id===chepTu);if(!x)return;['fNext','fNVNum','fNVUnit','fPrep'].forEach(k=>$('#'+k).value=x[k]||'');tuToi=null;gnVe(1);updatePreview();toast('Đã chép bài giao, Ms xem lại rồi lưu nhé');});

/* ---------- Danh sách em học hôm nay: bấm tên là ghi phiếu, web nhớ em nào xong ---------- */
// ca học lấy từ Lịch học: 1 = ca 1, 2 = học cả hai ca, 3 = ca 2, 4 = chưa xếp ca
const HQ_CA={1:'Ca 1',2:'Cả 2 ca',3:'Ca 2',4:'Chưa xếp ca'};
const hqCa=(sid,ngay)=>{const v=String((ltDays(sid)||{})[dowOf(ngay)]||''),a=/ca\s*1/i.test(v),b=/ca\s*2|ca\s*1\s*\+\s*2/i.test(v);return a&&b?2:a?1:b?3:4;};
const hqDs=ngay=>{const d=dowOf(ngay);return db.students.filter(s=>d in (ltDays(s.id)||{})||window.TG_MODE&&baiRec(s.id,ngay)).sort((a,b)=>hqCa(a.id,ngay)-hqCa(b.id,ngay)||String((ltDays(a.id)||{})[d]||'').localeCompare(String((ltDays(b.id)||{})[d]||''))||byKhoi(a,b));};
const hqCo=(sid,ngay)=>db.sessions.filter(x=>x.studentId===sid&&x.fDate===ngay&&!x.deleted).sort((a,b)=>String(a.created).localeCompare(String(b.created))).pop();
// đóng mở: cả khung nhớ trên máy, từng ca chỉ nhớ trong ngày đang ghi (Ms yêu cầu 2026-12-28)
let hqDong=false,hqCaDong=new Set();try{hqDong=localStorage.getItem('gwe-hq-dong')==='1';}catch(e){}
const hqNut=(s,ngay,me)=>{const co=hqCo(s.id,ngay),tb=!co&&tbRec(s.id,ngay);return `<button type="button" data-hq="${esc(s.id)}" class="${co?'ok':''}${s.id===me?' on':''}">${esc(s.name)}${tb?' <small title="Trợ giảng đã kiểm tra bài về nhà">'+(tb.kt.hw==='none'?'đã xem bài':esc(tb.kt.pct)+'%')+'</small>':''}</button>`;};
function hqVe(){const b=$('#hqBox'),ngay=$('#fDate').value;if(!b||!ngay)return;const ds=hqDs(ngay),me=$('#fStudent').value,xong=a=>a.filter(s=>hqCo(s.id,ngay)).length,x=xong(ds);b.style.display=ds.length?'':'none';if(!ds.length)return;
  const nhom=[1,2,3,4].map(c=>[c,ds.filter(s=>hqCa(s.id,ngay)===c)]).filter(g=>g[1].length);
  const f=document.activeElement,giu=f&&b.contains(f)?(f.id==='hqMo'?'#hqMo':f.dataset.hqca?`[data-hqca="${f.dataset.hqca}"]`:''):'';
  b.classList.toggle('dong',hqDong);
  b.innerHTML=`<button type="button" class="hq-t" id="hqMo" aria-expanded="${!hqDong}"><b>${ngay===today()?'Hôm nay':'Ngày '+dmy(ngay).slice(0,2).join('/')} có ${ds.length} em</b><span>${x===ds.length?'Đã ghi đủ phiếu, giỏi quá!':x?`Xong ${x}, còn ${ds.length-x} em`:hqDong?'Chưa ghi phiếu nào':'Bấm tên để ghi'}</span></button>${hqDong?'':
    nhom.map(([c,a])=>{const k=ngay+'|'+c,d=hqCaDong.has(k),n=xong(a);return `<div class="hq-c"><button type="button" class="hq-h" data-hqca="${k}" aria-expanded="${!d}"><b>${HQ_CA[c]}</b><span>${a.length} em${n===a.length?', đã xong':n?', xong '+n:''}</span></button>${d?'':`<div class="hq-l">${a.map(s=>hqNut(s,ngay,me)).join('')}</div>`}</div>`;}).join('')}`;
  if(giu){const e=b.querySelector(giu);if(e)e.focus({preventScroll:true});}}
document.querySelector('#hqBox').addEventListener('click',e=>{
  if(e.target.closest('#hqMo')){hqDong=!hqDong;try{localStorage.setItem('gwe-hq-dong',hqDong?'1':'0');}catch(z){}hqVe();return;}
  const h=e.target.closest('[data-hqca]');if(h){const k=h.dataset.hqca;hqCaDong.has(k)?hqCaDong.delete(k):hqCaDong.add(k);hqVe();return;}
  const t=e.target.closest('[data-hq]');if(!t)return;const ngay=$('#fDate').value,co=hqCo(t.dataset.hq,ngay);keepShared=false;ghiPhieu(t.dataset.hq,ngay,co&&co.id);});
const hqKe=(sid,ngay)=>{const ds=hqDs(ngay),i=ds.findIndex(s=>s.id===sid);if(i<0)return null;return {n:[...ds.slice(i+1),...ds.slice(0,i)].find(s=>!hqCo(s.id,ngay))||null};}; // em kế chưa có phiếu
document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||!document.querySelector('#v-nhap.on'))return;
  if(e.key==='Enter'){e.preventDefault();$('#bSaveNext').click();}else if(e.key.toLowerCase()==='s'){e.preventDefault();$('#bSave').click();}});

/* ---------- Khích lệ khi xong từng phần ---------- */
const KHEN={1:['Giỏi quá, xong phần 1 rồi!','OK, phần 1 gọn gàng rồi!','Tốt lắm, bài về nhà đã xem kỹ!'],
 2:['Hay quá, buổi học hôm nay đủ rồi!','Tuyệt, bài học ghi xong rồi!','OK, phần bài học đâu vào đấy rồi!'],
 3:['Chu đáo quá, xong phần 3 rồi!','Xong thêm một phần nữa rồi!','Cảm ơn vì đã để ý từng em!'],
 4:['Giao bài xong rồi, giỏi quá!','OK, bài về nhà rõ ràng lắm!','Hoàn thành phần giao bài rồi!']};
const KHEN_X=['Tuyệt vời, đủ 4 phần rồi! Bấm Lưu phiếu thôi.','Giỏi quá, hoàn thành hết rồi! Lưu phiếu nhé.','Xong trọn phiếu rồi, quá đỉnh! Lưu lại thôi.'];
const KHEN_L=['Giỏi quá!','Làm tốt lắm!','Tuyệt vời!','Xuất sắc!'];
const khenBoc=a=>a[Math.floor(Math.random()*a.length)];
let nbCham=new Set(),nbRoi=new Set(),nbKhen={};
function nbGo(){nbCham=new Set();nbRoi=new Set();nbKhen={};muiMo.clear();gnUn={};gnAn={};gnTk=[];tuToi=null;tuGoc='';gnNhoC={};if(ltCur)ltPanel();const b=$('#gn');if(b)b._h='';nbTom(readForm());gnVe();napDoi(1);} // phiếu mới / mở phiếu khác
function nbMo(el){for(let d=el&&el.closest('details');d;d=d.parentElement.closest('details'))d.open=true;return el;} // mở ngăn chứa ô này rồi mới cuộn / gõ
function nbXong(n){for(const x of nbCham)if(x!==n)nbRoi.add(x);}
function nbTom(r){ // góc phải mỗi phần: đã ghi gì, còn thiếu gì, hoặc câu khen khi xong
  const kh=id=>!r.abs&&!unitOk(r[id]),t=[r.hw==='none'?'Không có':r.fPct!==''?r.fPct+'%':'Chưa ghi',kh('fVUnit')?'!Thiếu bài khảo':String(r.fGram||'').trim()?'':'!Chưa ghi',
    {tot:'Tốt',kha:'Khá',cct:'Cần cải thiện'}[r.att]||'',kh('fNVUnit')?'!Thiếu bài khảo':String(r.fNext||'').trim()?'':'!Chưa ghi'];
  let xong=0,cuoi='';
  $$('#v-nhap .nb').forEach(x=>{const n=+x.dataset.nbp,no=t[n-1][0]==='!',ok=nbRoi.has(n)&&!no,e=x.querySelector('h3 em');if(ok){xong++;if(!nbKhen[n])nbKhen[n]=khenBoc(KHEN[n]);}else delete nbKhen[n];
    x.classList.toggle('xong',ok);e.className=ok?'khen':no?'no':'';e.textContent=ok?nbKhen[n]:t[n-1].replace('!','');});
  if(xong===4)cuoi=nbKhen.x||(nbKhen.x=khenBoc(KHEN_X));else delete nbKhen.x;
  $('#nbTd').innerHTML=`<i style="--p:${xong*25}%"></i><span>${cuoi||(xong?`Xong ${xong}/4 phần. ${['','Khởi đầu tốt lắm!','Được một nửa rồi, giỏi quá!','Còn một phần nữa thôi!'][xong]}`:'Mình ghi phiếu cho em nhé!')}</span>`;$('#nbTd').classList.toggle('du',xong===4);}
{const v=document.querySelector('#v-nhap'),cham=e=>{if(!e.isTrusted&&!window.__thu)return;const p=e.target.closest('.nb');if(!p||e.target.closest('summary')||!e.target.closest('input,textarea,button,select,label'))return;
   const n=+p.dataset.nbp;for(let i=1;i<n;i++)nbCham.add(i);nbCham.add(n);nbXong(n);if(n===1||n===3)nbRoi.add(n);setTimeout(()=>nbTom(readForm()),0);};
 v.addEventListener('input',cham);v.addEventListener('click',cham);
 v.addEventListener('focusout',e=>{const p=e.target.closest('.nb');if(!p||!nbCham.has(+p.dataset.nbp)||!e.target.isConnected||p.contains(e.relatedTarget))return;nbRoi.add(+p.dataset.nbp);setTimeout(()=>nbTom(readForm()),0);});}
const khenLuu=()=>{const h=new Date();h.setHours(0,0,0,0);const n=db.sessions.filter(x=>!x.deleted&&+x.created>=+h&&(!window.TG_MODE||tgOwn(x))).length;return khenBoc(KHEN_L)+(n>1?` Hôm nay đã xong ${n} phiếu.`:'');};

/* ---------- Kết quả trợ giảng kiểm tra bài về nhà (kiem-tra-btvn.html) ----------
   Bản ghi reports id <hs>_B<ngày>. Phiếu mới, phần 1 chưa ghi gì → tự điền; đã ghi rồi → chỉ hiện để Ms bấm lấy, không ghi đè. */
const tbRec=(sid,ngay)=>{const r=(db.reports||[]).find(x=>x.id===sid+'_B'+ngay&&!x.deleted&&x.kt);return r||null;};
let tbDa='';
const RE_TU=/^Khảo từ (\d+)\/(\d+)$/,tbKhao=k=>(k.thieu||[]).map(t=>RE_TU.exec(t)).find(Boolean)||null; // số từ khảo đúng / tổng, gửi kèm trong thieu
function tbLayTu(t){if(t){$('#fVScore').value=t[1];$('#fVNum').value=t[2];}}
function tbLay(k){$('#fPct').value=k.pct;$(`input[name=fHw][value=${/^(done|not|none)$/.test(k.hw)?k.hw:'done'}]`).checked=true;$('#fHwCmt').value=k.nx||'';}
function tbVe(ve){const b=$('#tbBox'),sid=$('#fStudent').value,ngay=$('#fDate').value,r=sid&&ngay?tbRec(sid,ngay):null;if(!b)return;
  if(!r||($('input[name=fAbs]:checked')||{}).value==='cp'||($('input[name=fAbs]:checked')||{}).value==='kp'){b.style.display='none';b.innerHTML='';return;}
  const k=r.kt,ma=r.id+'|'+(k.luc||r.updated),hw=()=>($('input[name=fHw]:checked')||{}).value,tu=tbKhao(k),khopTu=()=>!tu||String($('#fVScore').value)===tu[1]&&String($('#fVNum').value)===tu[2],khopBt=()=>String($('#fPct').value)===String(k.pct)&&hw()===k.hw&&$('#fHwCmt').value.trim()===(k.nx||'').trim(),khop=()=>khopBt()&&khopTu();
  const moiBt=$('#fPct').value==='100'&&hw()==='done'&&!$('#fHwCmt').value.trim(),moiTu=!!tu&&$('#fVScore').value==='';
  if(!editingId&&tbDa!==ma&&(moiBt||moiTu)){tbDa=ma;const a=moiBt&&!khopBt(),c=moiTu&&!khopTu();if(a||c){if(a)tbLay(k);if(c)tbLayTu(tu);if(document.activeElement===$('#fPct'))$('#fPct').select();if(ve){updatePreview();return;}}}
  const t=k.luc?new Date(+k.luc).toTimeString().slice(0,5):'',th=(k.thieu||[]).filter(x=>!RE_TU.test(x)).join('; ');
  b.style.display='';b.innerHTML=`<b>${esc(k.tg||'Trợ giảng')} đã kiểm tra${t?' lúc '+t:''}: ${k.hw==='none'?'không có bài':esc(k.pct)+'%'}${tu?`, khảo từ đúng ${tu[1]}/${tu[2]}`:''}</b>${th?`<span>Chưa làm: ${esc(th)}</span>`:''}${khop()?'<span>Đã điền vào phiếu.</span>':`${k.nx?`<span>Nhận xét: ${esc(k.nx)}</span>`:''}<button type="button" class="btn sm" tabindex="-1">Lấy kết quả này</button>`}`;
  const n=b.querySelector('button');if(n)n.onclick=()=>{tbDa=ma;tbLay(k);tbLayTu(tu);updatePreview();toast('Đã lấy kết quả trợ giảng, bấm lưu phiếu nhé');};}

/* ---------- Bấm vào ô trên phiếu xem trước → kéo tới đúng ô nhập (Ms yêu cầu 2026-12-28) ---------- */
function pvO(el){ // phần tử trên phiếu → ô nhập tương ứng
  const pv=document.querySelector('#preview');if(!el||!pv.contains(el))return null;
  const gn=()=>{const u=$('#gn .gn-un'),b=[...document.querySelectorAll('#gn .gn-b')];return u&&!u.value?u:b.find(x=>!x.value)||b[0]||$('#fNext');},att=()=>$('input[name=fAtt]:checked')||$('input[name=fAtt]');
  const prep=()=>unitOk($('#fNVUnit').value)?$('#fPrep'):$('#fNVUnit');
  if(el.closest('.sc-hl'))return $('#fScVal');
  const h=el.closest('.sh-h');if(h)return h.classList.contains('n1')?$('#fPct'):h.classList.contains('n2')?$('#fGram'):h.classList.contains('n3')?att():gn();
  if(el.closest('.sh-opt'))return att();
  if(el.closest('.sh-warn'))return $('#vpShow');
  const z=(el.closest('[data-ocr]')||{dataset:{}}).dataset.ocr;
  if(z==='vocab'){const s=el.closest('div.hw');return $(s?'#fVScore':'#fVUnit');}
  if(z==='prep')return el.closest('div.hw')?$('#fPrep'):el.closest('span.hw')?$('#fNVUnit'):prep();
  if(z==='next')return gn();
  const m={name:'fFind',date:'fDate',no:'fNo',hwcmt:'fHwCmt',gram:'fGram',attcmt:'fAttCmt'}[z];if(m)return $('#'+m);
  if(el.closest('.sh-rbox'))return $('#fPct');
  const cot=el.closest('.sh-info>div,.sh-2>div');return cot?pvO(cot.querySelector('.sh-box,.sh-rbox,.sh-sbox')):null;}
function pvToi(o){if(!o)return;nbMo(o);const em=matchMedia('(prefers-reduced-motion:reduce)').matches;
  o.scrollIntoView({behavior:em?'auto':'smooth',block:'center'});o.focus({preventScroll:true});
  if(/^(fPct|fNo|fVScore|fScVal)$/.test(o.id))o.select();else if(o.tagName==='TEXTAREA'||o.type==='text')try{o.setSelectionRange(o.value.length,o.value.length);}catch(e){}
  const v=o.type==='radio'||o.type==='checkbox'?o.closest('.seg,label')||o:o;document.querySelectorAll('.pv-toi').forEach(x=>x.classList.remove('pv-toi'));void v.offsetWidth;v.classList.add('pv-toi');setTimeout(()=>v.classList.remove('pv-toi'),1800);}
// riêng ô "Nội dung và vị trí trang tài liệu": bấm 1 lần → ô số bài, bấm 2 lần liên tiếp → ô chữ "Phiếu sẽ ghi" để sửa tay (Ms yêu cầu 2026-12-28)
let pvHen=0;
function pvSua(){const f=$('#fNext');clearTimeout(pvHen);pvHen=0;getSelection().removeAllRanges();f.style.height='';if(f.scrollHeight>f.clientHeight)f.style.height=f.scrollHeight+6+'px';pvToi(f);}
document.querySelector('#preview').addEventListener('mouseover',e=>{e.currentTarget.title=e.target.closest('[data-ocr=next]')?'Bấm 1 lần: nhập số bài. Bấm 2 lần: sửa chữ trực tiếp':'Bấm vào ô nào để nhập ô đó';});
document.querySelector('#preview').addEventListener('click',e=>{const s=getSelection(),nx=e.target.closest('[data-ocr=next]');
  if(nx&&(e.detail>1||pvHen)){pvSua();return;}clearTimeout(pvHen);pvHen=0;if(s&&!s.isCollapsed&&s.toString()&&e.currentTarget.contains(s.anchorNode))return; // đang bôi đen chữ trên phiếu thì thôi
  if(nx){pvHen=setTimeout(()=>{pvHen=0;pvToi(pvO($('#preview [data-ocr=next]')));},300);return;} // đợi xem có lần bấm thứ hai không
  pvToi(pvO(e.target)||pvO(document.elementFromPoint(e.clientX,e.clientY)));});

/* ---------- Tự giữ phiếu đang ghi dở (Ms yêu cầu 2026-12-28) ----------
   Mỗi lần gõ / bấm là giữ ngay trên máy này (không đợi 5 phút), tải lại hay lỡ tắt thì mở lại đúng phiếu đó.
   Bản ghi dở CHƯA phải phiếu đã lưu: không tính buổi, không gửi lên bảng chung, chỉ khi bấm Lưu phiếu mới thành phiếu.
   Khóa: <hs>|<ngày>|<id phiếu đang sửa, trống nếu phiếu mới>. */
const NAPK='gwe-phieu-do',NAPT='gwe-phieu-do-mo';
const napDoc=()=>{try{return JSON.parse(localStorage.getItem(NAPK)||'{}')||{};}catch(e){return {};}};
let nap=napDoc(),napGoc=null,napKhoa='',napMoLai='',napDau=true,napCham=false,napLoi=false;
const napAi=()=>window.ACC?String(ACC.user||''):'';
const napK=r=>r.studentId+'|'+r.fDate+'|'+(editingId||'');
const napNgay=iso=>iso?['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','Chủ nhật'][dowOf(iso)]+' '+dmy(iso).slice(0,2).join('/'):'chưa có ngày';
const napGio=t=>new Date(t).toTimeString().slice(0,5);
const napPhieu=d=>d.ed?db.sessions.find(x=>x.id===d.ed&&!x.deleted):null;
const napDung=d=>d&&d.r&&stu(d.r.studentId)&&d.ai===napAi()&&(!d.ed||(napPhieu(d)||{}).studentId===d.r.studentId); // còn dùng được với tài khoản đang mở
const napCu=d=>d.ed?(napPhieu(d)||{}).updated!==d.up:!!hqCo(d.r.studentId,d.r.fDate); // sau đó đã có phiếu lưu / phiếu đã được sửa ở nơi khác → không tự mở
function napViet(f){nap=napDoc();f(nap);const a=Object.keys(nap).sort((x,y)=>nap[y].at-nap[x].at);a.forEach((k,i)=>{if(i>39||Date.now()-nap[k].at>14*864e5)delete nap[k];});
  try{localStorage.setItem(NAPK,JSON.stringify(nap));napLoi=false;return true;}catch(e){if(!napLoi)toast('Bộ nhớ trình duyệt đầy, chưa tự giữ được phiếu. Ms bấm Lưu phiếu nhé');napLoi=true;return false;}}
const napNhoTab=k=>{try{k?sessionStorage.setItem(NAPT,k):sessionStorage.removeItem(NAPT);}catch(e){}};
function napGhi(){ // giữ lại phiếu đang ghi nếu khác lúc mới mở
  if(napGoc===null)return;const r=readForm();if(!r.studentId)return;
  if(editingId&&!tgCanEdit(db.sessions.find(x=>x.id===editingId)))return;
  const k=napK(r),cu=napKhoa,s=JSON.stringify(r);
  if(s===napGoc){if(cu){napViet(o=>{delete o[cu];});napKhoa='';napNhoTab('');napVe();}return;}
  const x=editingId&&db.sessions.find(y=>y.id===editingId),{gx,gl,...lt}=ltCur||{};
  if(!napViet(o=>{if(cu&&cu!==k)delete o[cu];o[k]={r,ed:editingId||'',up:x?x.updated:undefined,pf:editingId?null:planFill,lt:ltCur?lt:null,auto:ltAuto,kc:keepShared?1:0,ai:napAi(),at:Date.now()};}))return;
  if(napMoLai&&napMoLai===cu)napMoLai=k;napKhoa=k;napNhoTab(k);napVe();}
function napBo(k){if(!k)return;napViet(o=>{delete o[k];});if(napKhoa===k){napKhoa='';napNhoTab('');}if(napMoLai===k)napMoLai='';}
function napXong(r,id){ // đã bấm Lưu phiếu
  [napKhoa,r.studentId+'|'+r.fDate+'|',r.studentId+'|'+r.fDate+'|'+id].forEach(napBo);napMoLai='';napDoi();}
function napMo(k){ // đưa bản ghi dở trở lại form
  const d=nap[k];if(!napDung(d))return false;ocrHide();$('#fFind').value='';fillStudentSelects();
  writeForm(d.r);keepShared=!!d.kc;setEditing(d.ed||null);planFill=d.pf||null;renderPlanTag();
  if(ltCur&&d.lt&&d.lt.id===ltCur.id)Object.assign(ltCur,d.lt);ltAuto=d.auto||'';ltCham=true; // mở khóa lộ trình xong cũng không điền đè
  updatePreview();nbGo();napGoc='';napKhoa=napMoLai=k;napCham=true;napNhoTab(k);napVe();return true;}
let napHen=0,napTim=false;
function napDoi(tim){ // form vừa đổi sang phiếu khác: ghi nhớ trạng thái đầu, rồi xem phiếu này có bản ghi dở không
  napGoc=null;napKhoa='';napMoLai='';napCham=false;if(tim)napTim=true;clearTimeout(napHen);
  napHen=setTimeout(()=>{const tm=napTim;napTim=false;if(napGoc!==null)return;const r=readForm();napGoc=JSON.stringify(r);
    if(!r.studentId){napVe();return;}
    nap=napDoc();
    if(napDau){napDau=false;let t='';try{t=sessionStorage.getItem(NAPT)||'';}catch(e){} // mở trang: phiếu đang ghi ở thẻ này, không có thì phiếu ghi dở mới nhất
      const k=[t,...Object.keys(nap).sort((a,b)=>nap[b].at-nap[a].at)].find(k=>nap[k]&&napDung(nap[k])&&!napCu(nap[k]));if(k&&napMo(k))return;}
    const k=napK(r);if(tm&&nap[k]&&napDung(nap[k])&&!napCu(nap[k])&&napMo(k))return;
    napNhoTab('');napVe();},0);}
function napVe(){const b=$('#napBox');if(!b)return;const d=napMoLai&&nap[napMoLai],t=x=>esc((stu(x.r.studentId)||{}).name||'')+', '+napNgay(x.r.fDate);
  const kh=Object.keys(nap).filter(k=>k!==napKhoa&&napDung(nap[k])).sort((x,y)=>nap[y].at-nap[x].at);
  const h=(d?`<div class="nap-d"><span><b>Đang ghi tiếp phiếu dở của ${t(d)}</b> Phiếu này chưa lưu, ghi xong nhớ bấm Lưu phiếu.</span><button type="button" class="btn sm g" data-napbo="${esc(napMoLai)}" tabindex="-1">Bỏ, ghi lại từ đầu</button></div>`:'')
    +(kh.length?`<div class="nap-k"><b>${d?'Phiếu dở khác':'Phiếu ghi dở, chưa lưu'}</b>${kh.map(k=>`<span><button type="button" data-napmo="${esc(k)}" tabindex="-1" title="Giữ lúc ${napGio(nap[k].at)}">${t(nap[k])}${napCu(nap[k])?' <small>đã có bản lưu</small>':''}</button><button type="button" class="nap-x" data-napbo="${esc(k)}" tabindex="-1" aria-label="Bỏ phiếu dở của ${t(nap[k])}">×</button></span>`).join('')}</div>`:'');
  if(b._h!==h){b.innerHTML=b._h=h;b.style.display=h?'':'none';}
  const l=$('#napLuc'),x=napKhoa&&nap[napKhoa];if(l)l.textContent=x?'Đã tự giữ lúc '+napGio(x.at)+', chưa lưu phiếu':'';if(x)$('#saveNote').style.display='none';}
document.querySelector('#napBox').addEventListener('click',e=>{const m=e.target.closest('[data-napmo]'),b=e.target.closest('[data-napbo]');
  if(m){napMo(m.dataset.napmo);return;}if(!b)return;const k=b.dataset.napbo,d=nap[k];if(!d)return;
  if(!confirm('Bỏ phiếu ghi dở của '+((stu(d.r.studentId)||{}).name||'em này')+', '+napNgay(d.r.fDate)+'? Phần đã ghi dở sẽ mất.'))return;
  const dang=k===napKhoa;napBo(k);if(dang){keepShared=false;ghiPhieu(d.r.studentId,d.r.fDate,d.ed||undefined);}else napVe();});
{const v=document.querySelector('#v-nhap'),f=()=>{napCham=true;setTimeout(napGhi,0);};['input','change','click'].forEach(t=>v.addEventListener(t,f));
 const cuoi=()=>{if(napCham)napGhi();};addEventListener('pagehide',cuoi);document.addEventListener('visibilitychange',()=>{if(document.hidden)cuoi();});
 addEventListener('storage',e=>{if(e.key===NAPK){nap=napDoc();napVe();}});}

/* ---------- Link Kho từ vựng để gửi học sinh (Ms yêu cầu 2026-12-28): ghi Link số mấy thì hiện đúng link bài đó, Link 1 = Bài 1 ---------- */
function lkVe(){const uN=gnUo('NP');document.querySelectorAll('#gn [data-un]').forEach(x=>x.classList.toggle('on',x.dataset.un===uN));const b=$('#lkBox');if(!b)return;const s=stu($('#fStudent').value),k=s?khoi(s):0,u=gnUo('TV'),so=gnSo(($('#gnLk')||{}).value||''),co=((window.KHO_LINK||{})[k]||{})[u];
  const ds=s&&window.linkPhieu?linkPhieu($('#fNext').value,k):[],thieu=so.length&&/^\d+$/.test(u)?(co?so.filter(x=>!co.l.some(y=>y[0]===+x)):so):[];
  const ten=x=>'Unit '+x.u+(x.so?', Link '+x.so:'')+' ('+x.ten+')';
  const h=(ds.length?`<div class="lk-h"><b>Link gửi học sinh</b><button type="button" class="btn sm" id="lkCopy" tabindex="-1">${ds.length>1?'Sao chép '+ds.length+' link':'Sao chép link'}</button></div>`+ds.map(x=>`<div class="lk-d"><span>${esc(ten(x))}</span><a href="${esc(x.url)}" target="_blank" rel="noopener" tabindex="-1">${esc(x.url.replace('https://',''))}</a></div>`).join(''):'')
    +(thieu.length?`<em>${co?`Unit ${esc(u)} trên Kho không có Link ${thieu.join(', ')}`:`Lớp ${esc(k)} chưa có link Unit ${esc(u)} trên Kho`}</em>`:'');
  if(b._h===h)return;b.innerHTML=b._h=h;b.style.display=h?'':'none';
  const c=b.querySelector('#lkCopy');if(c)c.onclick=()=>{const t=ds.map(x=>'Link từ vựng '+ten(x)+':\n'+x.url).join('\n\n');navigator.clipboard.writeText(t).then(()=>toast('Đã sao chép, Ms dán vào Zalo gửi học sinh nhé'),()=>toast('Chưa sao chép được, Ms bấm mở link rồi chép trên thanh địa chỉ'));};}
/* bấm số Unit 6–12 thay cho gõ (Ms yêu cầu 2026-12-28) – chạy đúng như khi Ms gõ vào ô Unit */
document.querySelector('#gn').addEventListener('click',e=>{const b=e.target.closest('[data-un]');if(!b)return;const o=$('#gn [data-g=NP] .gn-un');o.value=b.dataset.un;o.dispatchEvent(new Event('input',{bubbles:true}));
  if(nbTay()){const a=[...document.querySelectorAll('#gn [data-g=NP] .gn-b')],x=a.find(z=>!z.value)||a[0];if(x)x.focus({preventScroll:true});}});
