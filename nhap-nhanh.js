/* Nhập phiếu một trang liền (2026-12-27):
   - ô gõ nhanh bài tập về nhà: gõ số bài, bấm Tab sang số trang (web tự điền trang nếu sách có bài đó)
   - danh sách dài nằm trong ngăn .mui, đóng sẵn, bấm mũi tên mới mở
   - khích lệ người ghi phiếu khi xong từng phần. */

/* ---------- Ngăn có mũi tên ---------- */
const muiMo=new Set(); // ngăn đang mở (vẽ lại vẫn giữ)
const ltMui=(id,ten,phu,trong,cl='')=>`<details class="mui ${cl}" data-mo="${id}"${muiMo.has(id)?' open':''}><summary><b>${ten}</b><span class="mui-p">${phu}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5"/></svg></summary><div class="mui-t">${trong}</div></details>`;
document.addEventListener('toggle',e=>{const d=e.target;if(d.dataset&&d.dataset.mo&&d.isConnected)d.open?muiMo.add(d.dataset.mo):muiMo.delete(d.dataset.mo);},true);

/* ---------- Ô gõ số bài, số trang ---------- */
const GN_T=[['NP','Ngữ pháp'],['TV','Từ vựng']];
const gnTen=(b,p)=>(/^(\d|[A-H]$|[A-H]\d)/.test(b)?'Ex ':'')+b.replace(/(\d)-(?=\d)/g,'$1–')+(p?'/'+p.replace(/(\d)-(?=\d)/g,'$1–'):'');
const gnLaEx=x=>!x.th&&/^Ex [A-H\d]+\//.test(x.s);
function gnNguon(){ // lộ trình có danh sách bài → ghi theo mã; không thì đọc/ghi thẳng trong ô chữ
  const it=ltCur&&ltIt(),sid=$('#fStudent').value;if(it&&ltCur.sid===sid){const ml=mlOf(khoi(stu(sid)),it.u);if(ml.length)return {it,ml,u:String(it.u)};}
  return {it:null,ml:null,u:''};}
const gnTim=(ml,g,b)=>(ml||[]).find(x=>x.g===g&&gnLaEx(x)&&x.s.startsWith('Ex '+b.toUpperCase()+'/'));
const gnTrang=x=>x.s.split('/')[1];
const gnCau=c=>/\|NP\|[A-H]2$/.test(c)?'câu 1–5, 11–15':/\|NP\|[A-H]3$/.test(c)?'câu 6–10, 16–20':'';
// dòng "Ngữ pháp Unit 6: Ex 4/10, Ex 5/11" trong ô chữ ↔ các ô số (em chưa có lộ trình)
const GN_D=/^(Ngữ pháp|Từ vựng|Link từ vựng)(?: Unit ([^:]+))?: (.+)$/;
function gnDocChu(t){
  const o={u:null,NP:[],TV:[],lk:'',dong:[]};
  String(t||'').split('\n').forEach(l=>{const m=GN_D.exec(l.trim());if(!m||(o.u!==null&&o.u!==(m[2]||'')))return;
    if(m[1][0]==='L'){const z=/^Link ([\d, ]+)$/.exec(m[3]);if(!z)return;o.lk=z[1];}
    else{const a=m[3].split(', ').map(x=>/^(?:Ex )?([^\/()]+?)(?:\/([\d–-]+))?$/.exec(x));if(a.some(x=>!x))return;o[m[1][0]==='N'?'NP':'TV'].push(...a.map(x=>({b:x[1],p:x[2]||''})));}
    o.u=m[2]||'';o.dong.push(l);});
  return o;}
const gnO=(x={})=>`<div class="gn-o${x.b?' co':''}"${x.c?` data-c="${esc(x.c)}"`:''}><label><span>Ex</span><input class="gn-b" value="${esc(x.b||'')}" autocomplete="off" aria-label="Số bài"></label><label><span>trang</span><input class="gn-p" value="${esc(x.p||'')}" autocomplete="off" inputmode="numeric" aria-label="Số trang"></label><small>${x.c?gnCau(x.c):''}</small></div>`;
let gnU=''; // Unit Ms gõ cho em chưa có lộ trình
function gnVe(){ // vẽ lại các ô từ dữ liệu; đang gõ trong ô thì để yên
  const box=$('#gn');if(!box||box.contains(document.activeElement)&&document.activeElement!==document.body)return;
  const n=gnNguon(),d={NP:[],TV:[],lk:'',kem:[]};
  if(n.ml){const hom=ltHom(n.it),co=new Set(ltGCon(n.it,hom)),lk=[];
    n.ml.forEach(x=>x.o.forEach(([c])=>{if(!co.has(c)||!ltGOk(c))return;if(gnLaEx(x))d[x.g].push({b:/^Ex ([^\/]+)/.exec(x.s)[1],p:gnTrang(x),c});else if(/\|LK\d/.test(c))lk.push(c.split('LK')[1]);else d.kem.push([c,(x.th?'Làm thêm ':'')+ltTen(x,c)]);}));
    (ltCur.gk||[]).forEach(x=>d[x.g].push({b:x.b,p:x.p}));d.lk=lk.join(', ');}
  else{const c=gnDocChu($('#fNext').value);d.NP=c.NP;d.TV=c.TV;d.lk=c.lk;if(c.u)gnU=c.u;}
  const h=(n.ml?'':`<div class="gn-u"><label>Unit <input id="gnUnit" value="${esc(gnU)}" autocomplete="off" aria-label="Unit bài về nhà"></label></div>`)
    +GN_T.map(([g,t])=>{const a=d[g],k=Math.max(6,Math.ceil((a.length+1)/3)*3);return `<div class="gn-m" data-g="${g}"><b>${t}${n.ml?' <small>Unit '+esc(n.u)+'</small>':''}</b><div class="gn-l">${Array.from({length:k},(_,i)=>gnO(a[i])).join('')}</div></div>`;}).join('')
    +`<div class="gn-k"><label>Link từ vựng số <input id="gnLk" value="${esc(d.lk)}" autocomplete="off" inputmode="numeric" placeholder="1, 2"></label><span id="gnLkT">${gnLkChu(n,d.lk)}</span></div>`
    +(d.kem.length?`<div class="gn-c"><span>Kèm theo</span>${d.kem.map(([c,t])=>`<button type="button" data-kem="${esc(c)}" title="Bỏ bài này">${esc(t)}<i aria-hidden="true">×</i></button>`).join('')}</div>`:'');
  if(box._h===h&&box.innerHTML)return;box.innerHTML=h;box._h=h;
  box.querySelectorAll('[data-kem]').forEach(b=>b.onclick=()=>{ltCur.g=(ltCur.g||ltGMac(ltCur.sid,n.it).ma).filter(c=>c!==b.dataset.kem);ltKeep();b.blur();box._h='';ltPanel();updatePreview();});}
const gnSo=t=>[...new Set((String(t).match(/\d+/g)||[]))];
function gnLkChu(n,v){const so=gnSo(v);if(!n.ml)return '';const L=n.ml.filter(x=>x.g==='TV'&&/\|LK\d/.test(x.o[0][0]));if(!L.length)return '';
  const sai=so.filter(s=>!L.some(x=>x.o[0][0].endsWith('LK'+s)));if(sai.length)return `<em>Unit ${esc(n.u)} không có link ${sai.join(', ')}</em>`;
  return so.length?so.map(s=>esc(L.find(x=>x.o[0][0].endsWith('LK'+s)).t.replace(/^Link \d+: /,''))).join('; '):'có '+L.length+' link';}
function gnGhi(){ // đọc các ô → ghi vào phiếu
  const box=$('#gn'),n=gnNguon(),ds=[],dung=new Set();
  const hom=n.ml?ltHom(n.it):new Set();
  GN_T.forEach(([g])=>box.querySelectorAll(`[data-g=${g}] .gn-o`).forEach(o=>{const b=o.querySelector('.gn-b').value.trim().replace(/^ex\s*/i,'').replace(/^[a-h]$/,z=>z.toUpperCase()),p=o.querySelector('.gn-p').value.trim();
    o.classList.toggle('co',!!b);if(!b){delete o.dataset.c;o.querySelector('small').textContent='';return;}
    let c='';const x=gnTim(n.ml,g,b);
    if(x&&p===gnTrang(x)){const cu=o.dataset.c,m=x.o.map(y=>y[0]).filter(y=>ltGOk(y)&&!hom.has(y)&&!dung.has(y));c=m.includes(cu)?cu:m[m.length-1]||'';}
    if(c){o.dataset.c=c;dung.add(c);}else delete o.dataset.c;o.querySelector('small').textContent=c?gnCau(c):'';ds.push({g,b,p,c});}));
  const lk=$('#gnLk').value;$('#gnLkT').innerHTML=gnLkChu(n,lk);
  if(n.ml){const la=c=>/\|LK\d/.test(c)||n.ml.some(x=>gnLaEx(x)&&x.o.some(o=>o[0]===c)),so=gnSo(lk);
    // giữ bài không nằm trong ô số (BTVN, bài đọc, học thuộc…) và bài hôm nay đã làm (đang được ẩn)
    const giu=(ltCur.g||ltGMac(ltCur.sid,n.it).ma).filter(c=>!la(c)||hom.has(c));
    const link=n.ml.flatMap(x=>x.o.map(o=>o[0])).filter(c=>/\|LK\d/.test(c)&&so.includes(c.split('LK')[1]));
    ltCur.g=[...new Set([...giu,...ds.filter(x=>x.c).map(x=>x.c),...link])];ltCur.gk=ds.filter(x=>!x.c).map(({g,b,p})=>({g,b,p}));ltKeep();ltPanel();}
  else{const f=$('#fNext'),cu=gnDocChu(f.value).dong,ue=$('#gnUnit');gnU=ue?ue.value.trim().replace(/^unit\s*/i,''):gnU;const U=gnU?' Unit '+gnU:'';
    const moi=GN_T.map(([g,t])=>{const a=ds.filter(x=>x.g===g).map(x=>gnTen(x.b,x.p));return a.length?t+U+': '+a.join(', '):'';});if(gnSo(lk).length)moi.push('Link từ vựng'+U+': Link '+gnSo(lk).join(', '));
    f.value=[...moi.filter(Boolean),...f.value.split('\n').filter(l=>l.trim()&&!cu.includes(l))].join('\n');}
  updatePreview();}
{const box=document.querySelector('#gn');
 box.addEventListener('input',e=>{const o=e.target.closest('.gn-o');
  if(o){const g=o.closest('.gn-m').dataset.g,b=o.querySelector('.gn-b'),p=o.querySelector('.gn-p');
   if(e.target===p)delete p.dataset.tu;
   else if(!p.value||p.dataset.tu||o.dataset.c){const n=gnNguon(),ue=$('#gnUnit'),u=ue&&ue.value.replace(/\D/g,''),ml=n.ml||(u&&stu($('#fStudent').value)?mlOf(khoi(stu($('#fStudent').value)),u):null),x=gnTim(ml,g,b.value.trim());p.value=x?gnTrang(x):'';p.dataset.tu=1;}
   const l=o.parentNode;if(o===l.lastElementChild&&b.value)l.insertAdjacentHTML('beforeend',gnO()+gnO()+gnO());}
  gnGhi();});
 box.addEventListener('focusin',e=>{if(e.target.select)e.target.select();});
 box.addEventListener('focusout',()=>setTimeout(()=>{if(!box.contains(document.activeElement))gnVe();},0));
 box.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.target.tagName!=='INPUT')return;e.preventDefault();const a=[...box.querySelectorAll('input')];(a[a.indexOf(e.target)+1]||$('#fNext')).focus();});}

/* ---------- Khích lệ khi xong từng phần ---------- */
const KHEN={1:['Giỏi quá, xong phần 1 rồi!','OK, phần 1 gọn gàng rồi!','Tốt lắm, bài về nhà đã xem kỹ!'],
 2:['Hay quá, buổi học hôm nay đủ rồi!','Tuyệt, bài học ghi xong rồi!','OK, phần bài học đâu vào đấy rồi!'],
 3:['Chu đáo quá, xong phần 3 rồi!','Xong thêm một phần nữa rồi!','Cảm ơn vì đã để ý từng em!'],
 4:['Giao bài xong rồi, giỏi quá!','OK, bài về nhà rõ ràng lắm!','Hoàn thành phần giao bài rồi!']};
const KHEN_X=['Tuyệt vời, đủ 4 phần rồi! Bấm Lưu phiếu thôi.','Giỏi quá, hoàn thành hết rồi! Lưu phiếu nhé.','Xong trọn phiếu rồi, quá đỉnh! Lưu lại thôi.'];
const KHEN_L=['Giỏi quá!','Làm tốt lắm!','Tuyệt vời!','Xuất sắc!'];
const khenBoc=a=>a[Math.floor(Math.random()*a.length)];
let nbCham=new Set(),nbRoi=new Set(),nbKhen={};
function nbGo(){nbCham=new Set();nbRoi=new Set();nbKhen={};muiMo.clear();gnU='';if(ltCur)ltPanel();const b=$('#gn');if(b)b._h='';nbTom(readForm());gnVe();} // phiếu mới / mở phiếu khác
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
