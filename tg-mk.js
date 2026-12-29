/* Tài khoản trợ giảng (Sao lưu & cài đặt): bảng tài khoản, xem mật khẩu, đổi mật khẩu tại chỗ, sao chép gửi trợ giảng (Ms yêu cầu 2026-12-29)
   Máy chủ chỉ giữ mã băm nên không đọc lại được mật khẩu cũ. Từ nay mỗi lần đặt mật khẩu, máy Ms lưu thêm một bản
   {id:'TGMK_<tên đăng nhập>', month:'TGMK', mkTg:{p: ghi phiếu, k: kiểm tra bài}} trong reports. Bản ghi KHÔNG có studentId
   nên Sheet chỉ đồng bộ giữa các máy của Ms, không gửi cho trợ giảng, học sinh hay phụ huynh. Không lưu mật khẩu tài khoản Cô. */
(()=>{
if(window.TG_MODE||!window.tgLoad)return;
const chuan=u=>String(u||'').toLowerCase().replace(/\s+/g,''),rid=u=>'TGMK_'+chuan(u);
const rec=u=>(db.reports||[]).find(r=>r.id===rid(u)&&!r.deleted),mk=u=>(rec(u)||{}).mkTg||{};
function ghi(u,o){let r=rec(u);if(!r){r={id:rid(u),month:'TGMK',cmt:''};db.reports.push(r);}r.mkTg={...r.mkTg,...o};SYNC.touch('reports',r);persist();}
function bo(u){if(!rec(u))return;db.reports=db.reports.filter(r=>r.id!==rid(u));SYNC.remove('reports',rid(u));persist();}
const goi=window.syncCall;
window.syncCall=async d=>{const r=await goi(d);
  if(r&&r.ok&&d.action==='tgDel')bo(d.user);
  if(r&&r.ok&&d.action==='tgSave'){const cu=tgItems.find(a=>a.user===chuan(d.user)),role=d.role||(cu&&cu.role)||'tg';
    if(role==='co')bo(d.user);else if(d.pw||d.pwKt)ghi(d.user,{...(d.pw?{p:d.pw}:{}),...(d.pwKt?{k:d.pwKt}:{})});}
  return r;};

/* ---------- bảng ---------- */
let doi=null,mo={}; // doi: ô mật khẩu đang đổi {u,kh}; mo: danh sách học sinh đang mở
document.head.insertAdjacentHTML('beforeend',`<style>#tgCard .tbl-wrap{max-height:none}#tgTable td{vertical-align:top;padding-top:12px;padding-bottom:12px}#tgTable .btn{padding:4px 11px;font-size:14px}
#tgTable .tgm{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;margin-bottom:8px}#tgTable .tgm>span{min-width:92px;color:#55645A}#tgTable .tgm code{font:700 15px Consolas,monospace;min-width:84px}
#tgTable .tgm input{width:150px;padding:5px 9px;font:700 15px Consolas,monospace}#tgTable details{max-width:300px;margin-bottom:8px}#tgTable summary{cursor:pointer;font-weight:600}#tgTable .xoa{background:none;border:0;color:#B3261E;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer;margin-left:28px;padding:4px}</style>`);
$('#tgTable').parentElement.insertAdjacentHTML('beforebegin','<label style="display:flex;align-items:center;gap:6px;font-size:14px;margin:18px 0 8px"><input type="checkbox" id="tgShow"> Hiện mật khẩu trợ giảng</label>');
function oMk(a,ten,kh,m){
  if(doi&&doi.u===a.user&&doi.kh===kh)return `<div class="tgm"><span>${ten}</span><input type="text" id="tgMoi" value="${esc(doi.v)}" autocomplete="off" aria-label="Mật khẩu mới">
    <button type="button" class="btn" data-mk="luu">Lưu</button><button type="button" class="btn g" data-mk="sinh">Tạo số khác</button><button type="button" class="btn g" data-mk="huy">Hủy</button></div>`;
  const nut=(v,t)=>`<button type="button" class="btn g" data-mk="${v}" data-kh="${kh}">${t}</button>`;
  if(a.role==='co')return `<div class="tgm">${nut('doi','Đổi mật khẩu')}</div>`;
  if(kh==='k'&&!a.kt)return tgCoKt?`<div class="tgm"><span>${ten}</span>Đang dùng chung mật khẩu ghi phiếu ${nut('doi','Đặt riêng')}</div>`:'';
  return `<div class="tgm"><span>${ten}</span>${m[kh]?`<code>${$('#tgShow').checked?esc(m[kh]):'••••••'}</code>`:`Chưa lưu ${nut('nhap','Nhập mật khẩu đang dùng')}`} ${nut('doi','Đổi')}</div>`;}
window.tgBang=()=>!tgItems.length?'':'<tr><th>Tài khoản</th><th>Mật khẩu</th><th>Học sinh phụ trách</th><th>Trạng thái</th></tr>'+tgItems.map(a=>{
  const co=a.role==='co',m=mk(a.user),hs=(a.hs||[]).map(id=>stu(id)).filter(Boolean);
  return `<tr data-u="${esc(a.user)}"><td><b>${esc(a.ten)}</b><div class="hint" style="margin:0">${esc(a.user)}</div>${co?'<div style="color:#B4501C;font-size:14px">Cô (quản lý)</div>':''}</td>
   <td>${oMk(a,'Ghi phiếu','p',m)}${co?'':oMk(a,'Kiểm tra bài','k',m)+'<button type="button" class="btn o" data-mk="chep">Sao chép tài khoản</button>'}</td>
   <td>${co?'Tất cả':(hs.length?`<details${mo[a.user]?' open':''}><summary>${hs.length} học sinh</summary><div class="hint" style="margin:4px 0 0">${hs.map(s=>esc(s.name)+(s.cls?' ('+esc(s.cls)+')':'')).join(', ')}</div></details>`:'<div style="margin-bottom:8px">Chưa giao em nào</div>')
     +`<button type="button" class="btn g" data-tg="hs" data-u="${esc(a.user)}">Chọn học sinh</button>`}</td>
   <td style="white-space:nowrap"><div style="margin-bottom:8px">${a.on?'<span style="color:#2E7D32">● Đang dùng</span>':'<span style="color:#6A6A6A">○ Đã tắt</span>'}</div>
     <button type="button" class="btn g" data-tg="on" data-u="${esc(a.user)}">${a.on?'Tắt':'Bật lại'}</button><button type="button" class="xoa" data-tg="del" data-u="${esc(a.user)}">Xóa</button></td></tr>`;}).join('');
const ve=()=>{$('#tgTable').innerHTML=tgBang();};
$('#tgShow').onchange=ve;
$('#tgTable').addEventListener('toggle',e=>{const r=e.target.closest('tr');if(r)mo[r.dataset.u]=e.target.open;},true);

/* ---------- nhập mật khẩu cũ, đổi mật khẩu, sao chép ---------- */
const TEN={p:'ghi phiếu',k:'kiểm tra bài'};
async function nhap(a,kh){const v=(prompt(`Mật khẩu ${TEN[kh]} mà ${a.ten} đang dùng:`)||'').trim();if(!v)return;
  try{const r=await goi({action:'tgLogin',user:a.user,pw:v,...(kh==='k'?{khu:'kt'}:{})}); // máy chủ xác nhận đúng mật khẩu mới lưu; 'off' = đúng nhưng tài khoản đang tắt
    if(!r.ok&&r.code!=='off'){toast(r.code==='locked'?'Sai quá nhiều lần, thử lại sau 15 phút':`Không đúng mật khẩu ${TEN[kh]} của ${a.ten}`);return;}
    ghi(a.user,{[kh]:v});ve();toast(`Đã lưu mật khẩu ${TEN[kh]} của ${a.ten}`);
  }catch(e){toast('Chưa nối được máy chủ (mất mạng?)');}}
async function luu(a,nut){const v=$('#tgMoi').value.trim(),kh=doi.kh,co=a.role==='co';doi.v=v;
  if(v.length<6){toast('Mật khẩu cần ít nhất 6 ký tự');$('#tgMoi').focus();return;}
  if(co&&!confirm(`Đổi mật khẩu tài khoản Cô "${a.user}" thành: ${v}\n\nCác máy đang dùng tài khoản này phải đăng nhập lại bằng mật khẩu mới. Ms nhớ ghi lại nhé.`))return;
  nut.disabled=true;nut.textContent='Đang lưu…';
  // giữ nguyên trạng thái bật/tắt và quyền của tài khoản
  if(await tgDo({action:'tgSave',user:a.user,ten:a.ten,on:a.on,[kh==='k'?'pwKt':'pw']:v},co?'Đã đổi mật khẩu':`Đã đổi mật khẩu ${TEN[kh]} của ${a.ten}. Bấm "Sao chép tài khoản" để gửi`)){doi=null;if(kh==='k')a.kt=true;}
  ve();}
function chep(a){const m=mk(a.user),k=a.kt?m.k:m.p,p=[],thieu=[];
  const khoi=(t,l,x)=>`${t}:\n🌐 ${l}\n👤 Tên đăng nhập: ${a.user}\n🔑 Mật khẩu: ${x}`;
  m.p?p.push(khoi('Tài khoản ghi phiếu học tập',$('#tgLink').value,m.p)):thieu.push('ghi phiếu');
  k?p.push(khoi('Tài khoản kiểm tra bài về nhà',$('#tbLink').value,k)):a.kt&&thieu.push('kiểm tra bài');
  if(!p.length){toast(`Chưa lưu mật khẩu của ${a.ten}. Bấm "Nhập mật khẩu đang dùng" hoặc "Đổi" trước`);return;}
  navigator.clipboard.writeText(p.join('\n\n')).then(()=>toast(thieu.length?`Đã sao chép, nhưng còn thiếu mật khẩu ${thieu.join(', ')} của ${a.ten}`:`Đã sao chép tài khoản của ${a.ten}, dán vào Zalo để gửi`),()=>toast('Trình duyệt chưa cho sao chép, Ms bấm lại nhé'));}
$('#tgTable').addEventListener('click',e=>{const b=e.target.closest('[data-mk]');if(!b)return;const a=tgItems.find(x=>x.user===b.closest('tr').dataset.u);if(!a)return;const v=b.dataset.mk;
  if(v==='doi'){doi={u:a.user,kh:b.dataset.kh,v:tgGenPw()};ve();$('#tgMoi').select();}
  if(v==='sinh'){$('#tgMoi').value=doi.v=tgGenPw();$('#tgMoi').select();}
  if(v==='huy'){doi=null;ve();} if(v==='luu')luu(a,b); if(v==='nhap')nhap(a,b.dataset.kh); if(v==='chep')chep(a);});
$('#tgTable').addEventListener('keydown',e=>{if(e.target.id!=='tgMoi')return;if(e.key==='Enter'){e.preventDefault();$('#tgTable [data-mk=luu]').click();}if(e.key==='Escape'){doi=null;ve();}});

/* ---------- thêm tài khoản: gõ tên là tự điền phần còn lại (ô nào Ms đã tự sửa thì giữ) ---------- */
const O=['tgUser','tgPw','tgPwKt'],tu={}; // tu[ô] = giá trị do web tự điền
const conTu=i=>!$('#'+i).value||$('#'+i).value===tu[i],dat=(i,v)=>{if(conTu(i))$('#'+i).value=tu[i]=v;};
const cuUser=()=>tgItems.find(a=>a.user===chuan($('#tgUser').value));
window.tgDatNut=()=>{$('#tgSave').textContent=cuUser()?'Cập nhật tài khoản':'Tạo tài khoản';};
function tenDn(t){let u=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/^\s*(co|thay|chi|anh|ms|mr)\.?\s+(?=\S)/,'').replace(/[^a-z0-9]/g,'').slice(0,24);
  if(!u)return '';if(u.length<3)u+='tg';let k=u,n=2;while(tgItems.some(a=>a.user===k))k=u+n++;return k;}
$('#tgTen').oninput=()=>{const t=$('#tgTen').value.trim();dat('tgUser',tenDn(t));
  if(!t||cuUser()){dat('tgPw','');dat('tgPwKt','');}else{if(!$('#tgPw').value)dat('tgPw',tgGenPw());if(tgCoKt&&!$('#tgPwKt').value)dat('tgPwKt',tgGenPw());}tgDatNut();};
$('#tgUser').oninput=()=>{if(cuUser()){dat('tgPw','');dat('tgPwKt','');}tgDatNut();}; // tên đã có: không lỡ tay đổi mật khẩu của người đang dùng
})();
