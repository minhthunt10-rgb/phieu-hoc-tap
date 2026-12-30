/* Khảo từ: dán link bài tập trên Kho (khobaitap.msminhthu.com) → đọc dữ liệu từ của trang đó → tick chọn từ → đưa vào danh sách khảo.
   Hỗ trợ: Word Form (window.WF, ?m=N → 20 câu nghĩa phần B như trên trang), Kho flashcard / FCE / idioms… (mảng bài có items {w, vi}, ?b=N). */
(function(){
/* Link /exec của trạm apps-script/tram-lay-tu.gs. Để trống = dùng cách chép – dán dữ liệu. */
const TRAM_LAY_TU='';
const box=$('#kUrlBox');
let found=null; // {title, unit, items:[{en,vi,tag,on}]}

async function getText(u){const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw new Error(r.status+' '+u);return r.text();}

async function loadPage(link){
  let u=new URL(link.trim());
  if(!/\.html?$/i.test(u.pathname)&&!u.pathname.endsWith('/'))u.pathname+='/';
  const html=await getText(u.href);
  const W={};
  const srcs=[...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map(m=>new URL(m[1],u.href))
    .filter(s=>s.origin===u.origin&&!/config\.js$/i.test(s.pathname));
  for(const s of srcs){
    try{const code=await getText(s.href);new Function('window','document','location',code)(W,undefined,undefined);}catch(e){/* file không phải dữ liệu – bỏ qua */}
  }
  return {u,html,W};
}

/* Word Form: chọn 20 câu phần B y như trang (pickB) */
function fromWF({u,html,W}){
  const WF=W.WF; if(!Array.isArray(WF)||!WF.length)return null;
  const PER=+(html.match(/var PER\s*=\s*(\d+)/)||[])[1]||30, NB=+(html.match(/NB\s*=\s*(\d+)/)||[])[1]||20;
  const bh=(html.match(/var BHINT\s*=\s*\[([^\]]*)\]/)||[])[1], BHINT=bh?bh.split(',').map(Number):[];
  const unit=(html.match(/var UNIT\s*=\s*'([^']+)'/)||[])[1]||'Word Form';
  const blanks=q=>q[0].split('___').length-1;
  const m=parseInt(u.searchParams.get('m'),10), nsec=Math.ceil(WF.length/PER);
  if(!(m>=1&&m<=nsec))throw new Error(`Link Word Form cần có số phần, ví dụ …/?m=6 (có Phần 1–${nsec})`);
  const k=m-1, pool=[]; let seed=(k+1)*7919;
  for(let i=k*PER;i<Math.min(WF.length,(k+1)*PER);i++)if(blanks(WF[i])===1)pool.push(i);
  const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  for(let j=pool.length-1;j>0;j--){const t=Math.floor(rnd()*(j+1));[pool[j],pool[t]]=[pool[t],pool[j]];}
  const items=pool.slice(0,NB).map(i=>{const q=WF[i];
    return {en:q[1].join(' / '),vi:q[4]+(BHINT.includes(i+1)?` (chữ đầu: ${q[1][0].charAt(0)})`:''),tag:q[3],on:true};});
  return {title:`${unit} · Phần ${m} – ${items.length} câu nghĩa → từ`,unit:`${unit.replace(/Chuyên Anh /,'Chuyên ')} P${m}`,items};
}

/* Flashcard / FCE / idioms…: mảng bài {t, items:[{w,vi,x?,p?}]} */
function fromLessons({u,W}){
  const key=Object.keys(W).find(k=>Array.isArray(W[k])&&W[k].some(l=>l&&Array.isArray(l.items)&&l.items.some(x=>x&&x.w&&x.vi)));
  if(!key)return null;
  const L=W[key], b=parseInt(u.searchParams.get('b'),10);
  const pick=b>=1&&b<=L.length?[L[b-1]]:L;
  const units=W.KHO_UNITS||{};
  const items=[];
  pick.forEach(l=>(l.items||[]).forEach(x=>{if(x&&x.w&&x.vi)items.push({en:x.w,vi:x.vi,tag:x.p||'',on:true});}));
  const l0=pick[0]||{}, uname=units[l0.u]||'';
  const title=(pick.length===1?`${uname?uname+' · ':''}Bài ${b}: ${l0.t||''}`:`${uname||'Cả trang'} (${pick.length} bài)`)+` – ${items.length} từ`;
  return {title,unit:uname?uname.split('·')[0].trim():'',items};
}

/* yourhomework.net/vocab/<mã>: trang đó chặn đọc thẳng từ web khác → đọc qua trạm Apps Script, trạm lỗi thì chép – dán */
const yhId=l=>(String(l).match(/^(?:https?:\/\/)?(?:www\.)?yourhomework\.net\/(?:[^?#]*\/)?vocab\/(\d+)/i)||[])[1];
function fromYH(j){
  const items=((j&&j.items)||[]).filter(x=>x&&x.word&&x.meaning)
    .map(x=>({en:String(x.word).trim(),vi:String(x.meaning).trim(),tag:'',on:true}));
  if(!items.length)throw new Error('Không thấy từ nào có nghĩa trong dữ liệu này');
  const t=String(j.vocabTitle||'yourhomework').trim();
  return {title:t+' – '+items.length+' từ',unit:(t.match(/^C\d+T\d+(?:P\d+)?/i)||[t])[0],items};
}
async function loadYH(id){
  if(!TRAM_LAY_TU)return null;
  try{const j=JSON.parse(await getText(TRAM_LAY_TU+'?id='+id));return j.ok?fromYH(j):null;}catch(e){return null;}
}
function askPaste(id){
  box.innerHTML=`<p class="hint">Link yourhomework cần thêm một bước:<br>1. Mở <a href="https://yourhomework.net/api/v1/vocab/${id}/activity-data" target="_blank" rel="noopener">trang dữ liệu của bộ từ</a>, bấm Ctrl+A rồi Ctrl+C.<br>2. Quay lại đây, dán (Ctrl+V) vào ô dưới.</p>
   <textarea id="kYh" rows="3" placeholder="Dán dữ liệu vào đây"></textarea><p class="hint" id="kYhErr" style="color:#b0391a"></p>`;
  $('#kYh').addEventListener('input',e=>{
    const v=e.target.value,a=v.indexOf('{'),b=v.lastIndexOf('}');
    try{found=fromYH(JSON.parse(v.slice(a,b+1)));render();}
    catch(err){$('#kYhErr').textContent=v.trim()?'Dữ liệu chưa đủ, Ms chép lại cả trang giúp nhé':'';}
  });
}

function render(){
  if(!found){box.innerHTML='';return;}
  const n=found.items.filter(x=>x.on).length;
  box.innerHTML=`<div class="ku-h"><b>${esc(found.title)}</b>
    <span><button type="button" class="ku-l" data-a="all">Chọn hết</button> · <button type="button" class="ku-l" data-a="none">Bỏ hết</button></span></div>
   <div class="ku-list">${found.items.map((x,i)=>`<label class="ku-it${x.on?' on':''}"><input type="checkbox" data-i="${i}"${x.on?' checked':''}>
     <span class="ku-n">${i+1}</span>${x.tag?`<span class="ku-t">${esc(x.tag)}</span>`:''}<span class="ku-vi">${esc(x.vi)}</span><span class="ku-en">${esc(x.en)}</span></label>`).join('')}</div>
   <div class="btns" style="margin-top:8px"><button type="button" class="btn" id="kUrlUse"${n?'':' disabled'}>➕ Đưa ${n} từ đã chọn vào danh sách</button>
    <button type="button" class="btn g" id="kUrlClose">Đóng</button></div>`;
}
box.addEventListener('change',e=>{const i=e.target.dataset.i;if(i==null)return;found.items[+i].on=e.target.checked;render();});
box.addEventListener('click',e=>{
  const a=e.target.dataset&&e.target.dataset.a;
  if(a){found.items.forEach(x=>x.on=a==='all');render();return;}
  if(e.target.id==='kUrlClose'){found=null;render();return;}
  if(e.target.id==='kUrlUse'){
    const sel=found.items.filter(x=>x.on); if(!sel.length)return;
    const lines=sel.map(x=>`${x.en} – ${x.vi}`).join('\n'), cur=$('#kRaw').value.trim();
    let txt=lines;
    if(cur&&!confirm(`Ô danh sách đang có từ.\nOK = THAY bằng ${sel.length} từ mới · Huỷ = THÊM vào cuối`))txt=cur+'\n'+lines;
    const ta=$('#kRaw');ta.value=txt;ta.dispatchEvent(new Event('input'));
    const nIn=$('#k_n');nIn.value=sel.length;nIn.dispatchEvent(new Event('input'));
    const un=$('#k_unit');if(found.unit&&(!un.value.trim()||/^unit\s*$/i.test(un.value.trim()))){un.value=found.unit;un.dispatchEvent(new Event('input'));}
    toast(`Đã đưa ${sel.length} từ vào danh sách – bấm ✨ Tạo bài khảo`);
    found=null;render();
  }
});

$('#kUrlGo').onclick=async()=>{
  const link=$('#kUrl').value.trim();
  if(!link){toast('Dán link bài tập trên Kho vào ô trước ạ');return;}
  const btn=$('#kUrlGo');btn.disabled=true;btn.textContent='⏳ Đang đọc…';
  try{
    const yid=yhId(link);
    if(yid){found=await loadYH(yid);if(found)render();else askPaste(yid);return;}
    const pg=await loadPage(link);
    found=fromWF(pg)||fromLessons(pg);
    if(!found||!found.items.length)throw new Error('Trang này chưa có dạng từ mà web đọc được (đang đọc được: Word Form, Kho flashcard, FCE, Idioms…)');
    render();
  }catch(e){found=null;render();toast('⚠️ '+(e.message||'Không đọc được link'));box.innerHTML=`<p class="hint" style="color:#b0391a">⚠️ ${esc(e.message||'Không đọc được link')}</p>`;}
  finally{btn.disabled=false;btn.textContent='📎 Lấy từ';}
};
$('#kUrl').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#kUrlGo').click();}});
})();
