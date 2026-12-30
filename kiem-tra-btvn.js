/* TRANG KIỂM TRA BÀI VỀ NHÀ cho trợ giảng (Ms yêu cầu 2026-12-28)
   Trợ giảng gõ tên → chọn đúng em theo tên + lớp → thấy bài về nhà buổi trước của đúng em đó → tích bài đã làm, ghi phần trăm, nhận xét → Lưu.
   Kết quả là bản ghi reports id <hs>_B<ngày> {kt:{hw,pct,nx,thieu,tg,luc}}, tự đồng bộ về phiếu trên máy Ms (nhap-nhanh.js: tbVe).
   Máy chủ (quan-ly-hs.gs) có lệnh ktTim / ktLuu: chỉ trả về em vừa gõ tên, tìm được mọi em.
   Máy chủ chưa cập nhật → dùng tạm pull/push, khi đó chỉ tìm được các em đã giao cho trợ giảng. */
(() => {
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ACC = window.KT_ACC; // đăng nhập riêng gwe-kt / gwe-kt-code (kiem-tra-btvn.html), tách khỏi trang ghi phiếu từ 29/12/2026
const vaoLai = het => (window.KT_BAN2 ? parent : window).location.replace('tro-giang.html?' + (het ? 'het=1&' : '') + 've=kiem-tra-btvn.html');
if (!ACC || !localStorage.getItem(KT_KEYS[1])) { vaoLai(); return; }
$('#ai').textContent = ACC.ten || ACC.user;
const homNay = () => { const t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
const dm = s => String(s || '').split('-').reverse().slice(0, 2).join('/');
const thuNgay = s => { const a = String(s || '').split('-').map(Number), d = new Date(a[0], a[1] - 1, a[2]); return isNaN(d) ? '' : ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'][d.getDay()] + ', ' + dm(s); };
const noi = (t, c = '') => { $('#msg').className = c; $('#msg').textContent = t; };

const kd = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// chữ cuối đang gõ dở vẫn khớp đầu tên, các chữ trước phải đúng: 2 = đúng hẳn, 1 = đang gõ dở, 0 = không khớp
const khop = (ten, w) => { const t = kd(ten).split(' '), c = w[w.length - 1]; return !w.slice(0, -1).every(x => t.includes(x)) ? 0 : t.includes(c) ? 2 : t.some(x => x.startsWith(c)) ? 1 : 0; };
/* cùng luật với ktLoc_ trong quan-ly-hs.gs */
function loc(data, q, ngay) {
  const w = kd(q).split(' ').filter(Boolean); if (w.join('').length < 2) return { items: [] };
  const hs = (data.students || []).filter(s => !s.deleted && khop(s.name, w)).sort((a, b) => khop(b.name, w) - khop(a.name, w) || String(a.name).localeCompare(String(b.name), 'vi') || String(a.cls || '').localeCompare(String(b.cls || ''), 'vi', { numeric: true }));
  return { many: hs.length > 8, items: hs.slice(0, 8).map(s => {
    const co = x => !!(String(x.fNext || '').trim() || String(x.fPrep || '').trim());
    const ss = (data.sessions || []).filter(x => !x.deleted && x.studentId === s.id && (!x.fDate || x.fDate < ngay) && co(x)).sort((a, b) => ((a.fDate || '') + a.created) < ((b.fDate || '') + b.created) ? -1 : 1), p = ss[ss.length - 1];
    const k = (data.reports || []).find(r => !r.deleted && r.id === s.id + '_B' + ngay);
    return { id: s.id, ten: s.name, lop: s.cls || '', truoc: p ? { ngay: p.fDate || '', buoi: p.fNo || '', next: p.fNext || '', khao: p.fNVNum && String(p.fNVUnit || '').trim() !== 'Unit' ? 'Khảo ' + p.fNVNum + ' từ vựng bài ' + p.fNVUnit : '', prep: p.fPrep || '' } : null, kt: k ? k.kt : null };
  }) };
}
const cu = r => !r.ok && /không dùng được lệnh|Lệnh không hợp lệ/i.test(r.error || ''); // máy chủ chưa có ktTim / ktLuu
let banCu = false, kho = null, khoLuc = 0, khoCho = null; // máy chủ cũ: tải một lần rồi tìm ngay trên máy, quá 3 phút thì tải lại
function taiKho() {
  if (kho && Date.now() - khoLuc < 180000) return Promise.resolve({ ok: true });
  return khoCho || (khoCho = syncCall({ action: 'pull' }).then(p => { if (p.ok) { kho = p.data || {}; khoLuc = Date.now(); } return p; }).finally(() => { khoCho = null; }));
}
async function goi(d) {
  if (!banCu) { const r = await syncCall(d); if (!cu(r)) { if (!r.ok && r.code === 'badcode') { KT_KEYS.forEach(k => localStorage.removeItem(k)); vaoLai(1); } return r; } banCu = true; }
  if (d.action === 'ktTim') { const p = await taiKho(); if (p.ok) return { ok: true, tam: true, ...loc(kho, d.q, homNay()) };
    if (p.code === 'badcode') { KT_KEYS.forEach(k => localStorage.removeItem(k)); vaoLai(1); } return p; }
  khoLuc = 0; // lưu xong thì lần tìm sau lấy dữ liệu mới
  return syncCall({ action: 'push', items: { reports: [{ id: d.id + '_B' + homNay(), studentId: d.id, month: 'B' + homNay(), cmt: '', kt: { ...d.kt, tg: ACC.ten || ACC.user, luc: Date.now() }, updated: Date.now() }] } });
}

/* "Làm BT ngữ pháp Unit 6 (Ex 4/tr 17; Ex 5/tr 19)" → từng bài một ô tích; dòng khác → một ô */
function tach(next) {
  return String(next || '').split('\n').map(l => l.trim().replace(/^\d{1,2}[.)] +/, '')).filter(Boolean).map(l => {
    const m = /^([^:(]+?)(?: \((.+)\)|: (.+))$/.exec(l), b = m && (m[2] || m[3]);
    return b && /^(Ex|Link) /.test(b) ? { t: m[1], a: b.split(/;\s*|, (?=Ex )/).filter(Boolean) } : { t: '', a: [l] };
  });
}
/* Kết quả khảo từ đi kèm trong mảng thieu ("Khảo từ 25/30") vì máy chủ chỉ nhận các ô hw, pct, nx, thieu; nhap-nhanh.js (tbKhao) đọc lại */
const RE_TU = /^Khảo từ (\d+)\/(\d+)$/;
let em = null, ghim = false; // ghim: trợ giảng đã tự gõ phần trăm
const oTich = () => [...document.querySelectorAll('#the [data-b]')];
const datTt = v => { const r = document.querySelector(`#the input[name=hw][value=${v}]`); if (r) r.checked = true; };
function datPc(v) { $('#pc').value = v; if (v !== '') datTt(+v >= 80 ? 'done' : 'not'); $('#lThieu').hidden = !oTich().some(x => !x.checked) || !oTich().some(x => x.checked); }
function moEm(x) {
  em = x; ghim = false; clearTimeout(hen); $('#chon').innerHTML = ''; noi('');
  const p = x.truoc, nh = p ? tach(p.next) : [], k = x.kt && { ...x.kt, thieu: (x.kt.thieu || []).filter(t => !RE_TU.test(t)) }, thieu = new Set(k ? k.thieu || [] : []);
  const tu = ((x.kt && x.kt.thieu) || []).map(t => RE_TU.exec(t)).find(Boolean), giao = /^Khảo (\d+) từ vựng bài (.+)$/.exec(p && p.khao || '');
  let i = 0; const viec = p ? [p.khao, ...String(p.prep || '').split('\n')].map(t => t.trim()).filter(Boolean) : [];
  const ten = (n, a) => (n.t ? n.t.replace(/^Làm BT /, '').replace(/^./, c => c.toUpperCase()) + ' ' : '') + a;
  $('#the').hidden = false; KTu.ve(); // cất bảng từ ra ngoài trước khi vẽ lại phiếu
  $('#the').innerHTML = `<h2>${esc(x.ten)} ${x.lop ? `<small>lớp ${esc(x.lop)}</small>` : ''}</h2>
   <p class="buoi">${p ? `<b>Bài về nhà buổi ${esc(p.buoi)}${p.ngay ? ' – ' + thuNgay(p.ngay) : ''}</b>` : 'Em chưa có phiếu buổi trước.'}${k ? `<br>${esc(k.tg)} đã ghi hôm nay, lưu lại sẽ thay bản đó.` : ''}</p>
   ${nh.length ? nh.map(n => `<div class="nhom">${n.t ? `<b>${esc(n.t)}</b>` : ''}<div class="o">${n.a.map(a => `<label><input type="checkbox" data-b="${esc(ten(n, a))}" ${k && !thieu.has(ten(n, a)) && k.hw !== 'none' && (k.thieu || []).length ? 'checked' : k && +k.pct === 100 ? 'checked' : ''}><span>${esc(a)}</span></label>`).join('')}</div></div>`).join('') + '<button type="button" class="het" id="het">Em làm đủ hết</button>' : p ? '<p>Buổi trước không giao bài về nhà.</p>' : ''}
   <div class="phu"><label class="t" for="pc">Phần trăm hoàn thành</label><div class="pc"><input type="number" id="pc" min="0" max="100" inputmode="numeric">${[100, 90, 80, 50, 0].map(v => `<button type="button" class="m" data-pc="${v}">${v}%</button>`).join('')}</div>
   <div class="o tt">${[['done', 'Hoàn thành'], ['not', 'Chưa hoàn thành'], ['none', 'Không có bài']].map(([v, t]) => `<label><input type="radio" name="hw" value="${v}"><span>${t}</span></label>`).join('')}</div></div>
   <div class="phu"><label class="t" for="nx">Nhận xét bài về nhà</label><textarea id="nx" maxlength="400"></textarea><div class="mau">
    <button type="button" class="m">Con hoàn thành đầy đủ BTVN. Tiếp tục phát huy!</button><button type="button" class="m">Con làm bài cẩn thận, đúng gần hết.</button><button type="button" class="m">Con còn sai một số câu, cần xem lại.</button><button type="button" class="m" id="lThieu" data-thieu hidden>Ghi các bài con làm thiếu</button><button type="button" class="m">Con quên mang BTVN, buổi sau con mang đầy đủ ạ.</button></div></div>
   <div class="phu"><label class="t" for="tuD">Khảo từ vựng${giao ? ': ' + esc(giao[2]) : ''}</label><div class="pc tu"><input type="number" id="tuD" min="0" step="1" inputmode="numeric" aria-label="Số từ đúng" placeholder="Đúng"><b>/</b><input type="number" id="tuT" min="1" step="1" inputmode="numeric" aria-label="Tổng số từ" placeholder="Tổng" value="${tu ? tu[2] : giao ? esc(giao[1]) : 30}"><span>từ</span><span id="tuP"></span></div><p class="ghi">Chưa khảo thì để trống ô số từ đúng.</p><div id="kvCho"></div></div>
   ${viec.length ? `<div class="phu"><b class="t">Hôm nay cần làm với em</b><ul class="viec">${viec.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
   <button type="button" class="c" id="luu">Lưu phiếu</button>`;
  window.ktMo && ktMo(x.ten);
  KTu.vao($('#kvCho'), { lop: x.lop, giao: p && p.khao });
  if (k) { $('#pc').value = k.pct; datTt(k.hw); $('#nx').value = k.nx || ''; ghim = true; } else if (p && !nh.length) datTt('none');
  const tuP = () => { const d = $('#tuD').value, t = +$('#tuT').value; $('#tuP').textContent = d !== '' && t > 0 && +d <= t ? '= ' + Math.round(+d / t * 100) + '%' : ''; };
  if (tu) $('#tuD').value = tu[1]; $('#tuD').oninput = $('#tuT').oninput = tuP; tuP();
  oTich().forEach(c => c.onchange = () => { ghim = false; const a = oTich(); datPc(Math.round(a.filter(z => z.checked).length / a.length * 100)); });
  if ($('#het')) $('#het').onclick = () => { oTich().forEach(c => c.checked = true); ghim = false; datPc(100); };
  $('#pc').oninput = () => { ghim = true; datPc($('#pc').value); };
  document.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => { ghim = true; if (b.dataset.pc === '100') oTich().forEach(c => c.checked = true); if (b.dataset.pc === '0') oTich().forEach(c => c.checked = false); datPc(b.dataset.pc); });
  document.querySelectorAll('#the input[name=hw]').forEach(r => r.onchange = () => { if (r.value === 'none') $('#pc').value = ''; });
  document.querySelectorAll('.mau .m').forEach(b => b.onclick = () => { $('#nx').value = 'thieu' in b.dataset ? 'Con làm thiếu: ' + oTich().filter(c => !c.checked).map(c => c.dataset.b).join('; ') + '. Buổi sau con nộp bổ sung ạ.' : b.textContent; $('#nx').focus(); });
  $('#luu').onclick = luu;
}
async function luu() {
  const hw = (document.querySelector('#the input[name=hw]:checked') || {}).value, pc = $('#pc').value.trim();
  if (!hw || hw !== 'none' && (pc === '' || !(+pc >= 0 && +pc <= 100))) { noi('Ghi phần trăm hoàn thành từ 0 đến 100 rồi lưu nhé.', 'no'); $('#pc').focus(); return; }
  const a = oTich(), thieu = hw !== 'none' && a.some(c => c.checked) ? a.filter(c => !c.checked).map(c => c.dataset.b) : [];
  const oD = $('#tuD'), oT = $('#tuT'), d = oD.value.trim(), t = oT.value.trim(), loi = (o, m) => { noi(m, 'no'); $('#msg').scrollIntoView({ block: 'center' }); o.focus({ preventScroll: false }); };
  if (oD.validity.badInput || d !== '' && !/^\d+$/.test(d)) return loi(oD, 'Số từ đúng phải là số nguyên, ví dụ 25.');
  if (d !== '' && !(/^\d+$/.test(t) && +t > 0)) return loi(oT, 'Ghi tổng số từ đã khảo rồi lưu nhé.');
  if (d !== '' && +d > +t) return loi(oD, 'Số từ đúng đang lớn hơn tổng số từ, kiểm tra lại nhé.');
  const tu = d !== '' ? +d + '/' + +t : ''; if (tu) thieu.unshift('Khảo từ ' + tu);
  const b = $('#luu'); b.disabled = true; b.textContent = 'Đang gửi…';
  try {
    const kt = { hw, pct: hw === 'none' ? '' : String(Math.round(+pc)), nx: $('#nx').value.trim(), thieu }, r = await goi({ action: 'ktLuu', id: em.id, kt });
    if (!r.ok || r.saved === 0) throw r;
    const ul = $('#xong ul'), cuLi = [...ul.children].find(l => l.dataset.id === em.id); if (cuLi) cuLi.remove();
    const li = document.createElement('li'); li.dataset.id = em.id; li.innerHTML = `<span>${esc(em.ten)}</span><b>${hw === 'none' ? 'Không có bài' : esc(kt.pct) + '%'}${tu ? ' · ' + tu + ' từ' : ''}</b>`; ul.prepend(li); $('#xong').hidden = false;
    noi('Đã gửi phiếu của ' + em.ten + ' cho Ms. Minh Thư.', 'ok'); em = null; dangCo = null; window.ktMo && ktMo(''); $('main').scrollTop = 0; KTu.ve(); $('#the').hidden = true; $('#q').value = ''; $('#q').focus(); scrollTo({ top: 0 });
  } catch (e) { b.disabled = false; b.textContent = 'Lưu phiếu'; noi('Chưa gửi được. Kiểm tra mạng rồi bấm Lưu phiếu lại nhé, nội dung vẫn còn đây.', 'no'); $('#msg').scrollIntoView({ block: 'center' }); }
}
/* Gõ tới đâu hiện tên + lớp tới đó để chọn (Ms yêu cầu 2026-12-28). Không hiện danh sách khi chưa gõ, không báo tổng số em. */
let luot = 0, hen = null, dangCo = null; // dangCo: kết quả đủ của lần tìm trước, gõ thêm chữ thì lọc tiếp ngay trên máy
const tenLop = x => x.lop ? (/^l[ơớ]p/i.test(x.lop) ? x.lop : 'Lớp ' + x.lop) : 'Chưa ghi lớp';
function hien(r, q) {
  if (!r.items.length) { $('#chon').innerHTML = ''; noi('Không tìm thấy "' + q + '". Kiểm tra lại tên' + (r.tam && ACC.role !== 'co' ? ', hoặc nhờ Ms. Minh Thư giao em này cho bạn.' : ' giúp nhé.'), 'no'); return; }
  noi(r.many ? 'Còn em khác trùng tên, gõ thêm họ hoặc tên đệm để thấy.' : 'Chọn đúng tên và lớp:');
  $('#chon').innerHTML = r.items.map((x, i) => `<button type="button" data-i="${i}"><b>${esc(x.ten)}</b><span>${esc(tenLop(x))}</span>${x.truoc && x.truoc.ngay ? `<small>Buổi trước ${thuNgay(x.truoc.ngay)}</small>` : ''}</button>`).join('');
  document.querySelectorAll('#chon button').forEach(z => z.onclick = () => { const x = r.items[+z.dataset.i]; luot++; $('#q').value = x.ten; moEm(x); });
}
async function tim(enter) {
  clearTimeout(hen); const q = $('#q').value.trim(), k = kd(q), lan = ++luot; window.ktMo && ktMo(''); KTu.ve(); $('#the').hidden = true; em = null;
  if (k.replace(/ /g, '').length < 2) { $('#chon').innerHTML = ''; noi(enter ? 'Gõ ít nhất 2 chữ cái của tên nhé.' : '', enter ? 'no' : ''); return; }
  let r = null; const w = k.split(' ');
  if (dangCo && !dangCo.r.many && k.startsWith(dangCo.k) && Date.now() - dangCo.luc < 60000) r = { ...dangCo.r, items: dangCo.r.items.filter(x => khop(x.ten, w)).sort((a, b) => khop(b.ten, w) - khop(a.ten, w)) };
  else {
    if (!$('#chon').children.length) noi('Đang tìm…');
    try { r = await goi({ action: 'ktTim', q }); if (!r.ok) throw r; } catch (e) { if (lan === luot) { $('#chon').innerHTML = ''; noi('Chưa kết nối được. Kiểm tra mạng rồi bấm Tìm lại nhé.', 'no'); } return; }
    if (lan !== luot) return;
    dangCo = { k, r, luc: Date.now() };
  }
  hien(r, q);
  if (enter && r.items.length === 1) $('#chon button').focus();
}
$('#f').onsubmit = e => { e.preventDefault(); tim(true); };
$('#q').oninput = () => { clearTimeout(hen); luot++; hen = setTimeout(tim, banCu ? 80 : 300); };
$('#q').onkeydown = e => { if (e.key === 'ArrowDown') { const b = $('#chon button'); if (b) { e.preventDefault(); b.focus(); } } };
$('#chon').onkeydown = e => { const t = e.key === 'ArrowDown' ? 'nextElementSibling' : e.key === 'ArrowUp' ? 'previousElementSibling' : ''; if (!t) return; e.preventDefault(); (document.activeElement[t] || (t[0] === 'p' ? $('#q') : document.activeElement)).focus(); };
goi({ action: 'ktTim', q: '' }).catch(() => {}); // vừa mở trang đã kết nối sẵn, gõ tên là có ngay
$('#ra').onclick = () => { if (!confirm('Đăng xuất tài khoản trên máy này?')) return;
  KT_KEYS.forEach(k => localStorage.removeItem(k)); vaoLai(); };
$('#q').focus();
})();
