/* TRANG KIỂM TRA BÀI VỀ NHÀ cho trợ giảng (Ms yêu cầu 2026-12-28)
   Trợ giảng gõ tên một em → thấy bài về nhà buổi trước của đúng em đó → tích bài đã làm, ghi phần trăm, nhận xét → Lưu.
   Kết quả là bản ghi reports id <hs>_B<ngày> {kt:{hw,pct,nx,thieu,tg,luc}}, tự đồng bộ về phiếu trên máy Ms (nhap-nhanh.js: tbVe).
   Máy chủ (quan-ly-hs.gs) có lệnh ktTim / ktLuu: chỉ trả về em vừa gõ tên, tìm được mọi em.
   Máy chủ chưa cập nhật → dùng tạm pull/push, khi đó chỉ tìm được các em đã giao cho trợ giảng. */
(() => {
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ACC = (() => { try { return JSON.parse(localStorage.getItem('gwe-tg') || 'null'); } catch (e) { return null; } })();
const vaoLai = het => location.replace('tro-giang.html?' + (het ? 'het=1&' : '') + 've=kiem-tra-btvn.html');
if (!ACC || !localStorage.getItem('gwe-sync-code')) { vaoLai(); return; }
$('#ai').textContent = ACC.ten || ACC.user;
const homNay = () => { const t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
const dm = s => String(s || '').split('-').reverse().slice(0, 2).join('/');
const noi = (t, c = '') => { $('#msg').className = c; $('#msg').textContent = t; };

/* cùng luật với ktLoc_ trong quan-ly-hs.gs */
function loc(data, q, ngay) {
  const kd = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const w = kd(q).split(' ').filter(Boolean); if (w.join('').length < 2) return { items: [] };
  const hs = (data.students || []).filter(s => !s.deleted && w.every(x => kd(s.name).split(' ').includes(x)));
  if (hs.length > 5) return { many: true, items: [] };
  return { items: hs.map(s => {
    const co = x => !!(String(x.fNext || '').trim() || String(x.fPrep || '').trim());
    const ss = (data.sessions || []).filter(x => !x.deleted && x.studentId === s.id && (!x.fDate || x.fDate < ngay) && co(x)).sort((a, b) => ((a.fDate || '') + a.created) < ((b.fDate || '') + b.created) ? -1 : 1), p = ss[ss.length - 1];
    const k = (data.reports || []).find(r => !r.deleted && r.id === s.id + '_B' + ngay);
    return { id: s.id, ten: s.name, lop: s.cls || '', truoc: p ? { ngay: p.fDate || '', buoi: p.fNo || '', next: p.fNext || '', khao: p.fNVNum && String(p.fNVUnit || '').trim() !== 'Unit' ? 'Khảo ' + p.fNVNum + ' từ vựng bài ' + p.fNVUnit : '', prep: p.fPrep || '' } : null, kt: k ? k.kt : null };
  }) };
}
const cu = r => !r.ok && /không dùng được lệnh|Lệnh không hợp lệ/i.test(r.error || ''); // máy chủ chưa có ktTim / ktLuu
let banCu = false;
async function goi(d) {
  if (!banCu) { const r = await syncCall(d); if (!cu(r)) { if (!r.ok && r.code === 'badcode') { ['gwe-tg', 'gwe-sync-code'].forEach(k => localStorage.removeItem(k)); vaoLai(1); } return r; } banCu = true; }
  if (d.action === 'ktTim') { const p = await syncCall({ action: 'pull' }); if (p.ok) return { ok: true, tam: true, ...loc(p.data || {}, d.q, homNay()) };
    if (p.code === 'badcode') { ['gwe-tg', 'gwe-sync-code'].forEach(k => localStorage.removeItem(k)); vaoLai(1); } return p; }
  return syncCall({ action: 'push', items: { reports: [{ id: d.id + '_B' + homNay(), studentId: d.id, month: 'B' + homNay(), cmt: '', kt: { ...d.kt, tg: ACC.ten || ACC.user, luc: Date.now() }, updated: Date.now() }] } });
}

/* "Làm BT ngữ pháp Unit 6 (Ex 4/tr 17; Ex 5/tr 19)" → từng bài một ô tích; dòng khác → một ô */
function tach(next) {
  return String(next || '').split('\n').map(l => l.trim().replace(/^\d{1,2}[.)] +/, '')).filter(Boolean).map(l => {
    const m = /^([^:(]+?)(?: \((.+)\)|: (.+))$/.exec(l), b = m && (m[2] || m[3]);
    return b && /^(Ex|Link) /.test(b) ? { t: m[1], a: b.split(/;\s*|, (?=Ex )/).filter(Boolean) } : { t: '', a: [l] };
  });
}
let em = null, ghim = false; // ghim: trợ giảng đã tự gõ phần trăm
const oTich = () => [...document.querySelectorAll('#the [data-b]')];
const datTt = v => { const r = document.querySelector(`#the input[name=hw][value=${v}]`); if (r) r.checked = true; };
function datPc(v) { $('#pc').value = v; if (v !== '') datTt(+v >= 80 ? 'done' : 'not'); $('#lThieu').hidden = !oTich().some(x => !x.checked) || !oTich().some(x => x.checked); }
function moEm(x) {
  em = x; ghim = false; $('#chon').innerHTML = ''; noi('');
  const p = x.truoc, nh = p ? tach(p.next) : [], k = x.kt, thieu = new Set(k ? k.thieu || [] : []);
  let i = 0; const viec = p ? [p.khao, ...String(p.prep || '').split('\n')].map(t => t.trim()).filter(Boolean) : [];
  const ten = (n, a) => (n.t ? n.t.replace(/^Làm BT /, '').replace(/^./, c => c.toUpperCase()) + ' ' : '') + a;
  $('#the').hidden = false;
  $('#the').innerHTML = `<h2>${esc(x.ten)} ${x.lop ? `<small>lớp ${esc(x.lop)}</small>` : ''}</h2>
   <p class="buoi">${p ? `Bài về nhà buổi ${esc(p.buoi)}${p.ngay ? ', ngày ' + dm(p.ngay) : ''}` : 'Em chưa có phiếu buổi trước.'}${k ? `<br>${esc(k.tg)} đã ghi hôm nay, lưu lại sẽ thay bản đó.` : ''}</p>
   ${nh.length ? nh.map(n => `<div class="nhom">${n.t ? `<b>${esc(n.t)}</b>` : ''}<div class="o">${n.a.map(a => `<label><input type="checkbox" data-b="${esc(ten(n, a))}" ${k && !thieu.has(ten(n, a)) && k.hw !== 'none' && (k.thieu || []).length ? 'checked' : k && +k.pct === 100 ? 'checked' : ''}><span>${esc(a)}</span></label>`).join('')}</div></div>`).join('') + '<button type="button" class="het" id="het">Em làm đủ hết</button>' : p ? '<p>Buổi trước không giao bài về nhà.</p>' : ''}
   <div class="phu"><label class="t" for="pc">Phần trăm hoàn thành</label><div class="pc"><input type="number" id="pc" min="0" max="100" inputmode="numeric">${[100, 90, 80, 50, 0].map(v => `<button type="button" class="m" data-pc="${v}">${v}%</button>`).join('')}</div>
   <div class="o tt">${[['done', 'Hoàn thành'], ['not', 'Chưa hoàn thành'], ['none', 'Không có bài']].map(([v, t]) => `<label><input type="radio" name="hw" value="${v}"><span>${t}</span></label>`).join('')}</div></div>
   <div class="phu"><label class="t" for="nx">Nhận xét bài về nhà</label><textarea id="nx" maxlength="400"></textarea><div class="mau">
    <button type="button" class="m">Con hoàn thành đầy đủ BTVN. Tiếp tục phát huy!</button><button type="button" class="m">Con làm bài cẩn thận, đúng gần hết.</button><button type="button" class="m">Con còn sai một số câu, cần xem lại.</button><button type="button" class="m" id="lThieu" data-thieu hidden>Ghi các bài con làm thiếu</button><button type="button" class="m">Con quên mang BTVN, buổi sau con mang đầy đủ ạ.</button></div></div>
   ${viec.length ? `<div class="phu"><b class="t">Hôm nay cần làm với em</b><ul class="viec">${viec.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
   <button type="button" class="c" id="luu">Lưu phiếu</button>`;
  if (k) { $('#pc').value = k.pct; datTt(k.hw); $('#nx').value = k.nx || ''; ghim = true; } else if (p && !nh.length) datTt('none');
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
  const b = $('#luu'); b.disabled = true; b.textContent = 'Đang gửi…';
  try {
    const kt = { hw, pct: hw === 'none' ? '' : String(Math.round(+pc)), nx: $('#nx').value.trim(), thieu }, r = await goi({ action: 'ktLuu', id: em.id, kt });
    if (!r.ok || r.saved === 0) throw r;
    const ul = $('#xong ul'), cuLi = [...ul.children].find(l => l.dataset.id === em.id); if (cuLi) cuLi.remove();
    const li = document.createElement('li'); li.dataset.id = em.id; li.innerHTML = `<span>${esc(em.ten)}</span><b>${hw === 'none' ? 'Không có bài' : esc(kt.pct) + '%'}</b>`; ul.prepend(li); $('#xong').hidden = false;
    noi('Đã gửi phiếu của ' + em.ten + ' cho Ms. Minh Thư.', 'ok'); em = null; $('#the').hidden = true; $('#q').value = ''; $('#q').focus(); scrollTo({ top: 0 });
  } catch (e) { b.disabled = false; b.textContent = 'Lưu phiếu'; noi('Chưa gửi được. Kiểm tra mạng rồi bấm Lưu phiếu lại nhé, nội dung vẫn còn đây.', 'no'); $('#msg').scrollIntoView({ block: 'center' }); }
}
$('#f').onsubmit = async e => {
  e.preventDefault(); const q = $('#q').value.trim(); if (q.length < 2) { noi('Gõ tên học sinh trước nhé.', 'no'); return; }
  const b = $('#bTim'); b.disabled = true; $('#the').hidden = true; $('#chon').innerHTML = ''; noi('Đang tìm…');
  try {
    const r = await goi({ action: 'ktTim', q }); if (!r.ok) throw r;
    if (r.many) noi('Có nhiều em trùng tên này. Gõ đầy đủ họ tên nhé.', 'no');
    else if (!r.items.length) noi('Không tìm thấy "' + q + '". Kiểm tra lại tên' + (r.tam ? ', hoặc nhờ Ms. Minh Thư giao em này cho bạn.' : ' giúp nhé.'), 'no');
    else if (r.items.length === 1) moEm(r.items[0]);
    else { noi('Chọn đúng em:'); $('#chon').innerHTML = r.items.map((x, i) => `<button type="button" data-i="${i}"><b>${esc(x.ten)}</b>${x.lop ? 'Lớp ' + esc(x.lop) : ''}</button>`).join(''); document.querySelectorAll('#chon button').forEach(z => z.onclick = () => moEm(r.items[+z.dataset.i])); }
  } catch (err) { noi('Chưa kết nối được. Kiểm tra mạng rồi bấm Tìm lại nhé.', 'no'); }
  b.disabled = false;
};
$('#ra').onclick = () => { if (!confirm('Đăng xuất tài khoản trên máy này?')) return; const tg = ACC.role !== 'co';
  ['gwe-tg', 'gwe-sync-code', ...(tg ? ['gwe-phieu-hoc-tap-v1', 'gwe-sync-del-phieu', 'gwe-sync-known-phieu'] : [])].forEach(k => localStorage.removeItem(k)); vaoLai(); };
$('#q').focus();
})();
