/* BẢNG TỪ ĐỂ TRỢ GIẢNG KHẢO (Ms yêu cầu 2026-12-30) – dùng trong kiem-tra-btvn.html, cần kho-link.js nạp trước.
   Chọn khối, Unit, đoạn từ (vd 1–30) → hiện từ của Kho flashcard, xáo trộn, che một cột, bấm Sai từng từ → ghi số từ đúng vào phiếu.
   Từ đọc thẳng từ data.js của Kho nên Kho sửa từ thì ở đây tự đổi theo.
   KTu.ve(): đưa bảng về chỗ riêng dưới ô tìm tên; KTu.vao(chỗ, {lop, giao}): đặt vào phiếu của em đang mở, chọn sẵn đúng bài được giao. */
(() => {
const KHO = 'https://khobaitap.msminhthu.com/grow-with-english-kit/', K = window.KHO_LINK || {}, NHO = 'gwe-kt-tu', MOI = 30;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const so = o => Object.keys(o).sort((a, b) => a - b), nha = document.getElementById('kvNha');
let mo = false, khoi = '', unit = '', bai = null, nhom = '', tu = 1, den = MOI, tron = false, che = '', ds = [], sai = new Set(), lo = new Set(), trongPhieu = false, lan = 0, soTu = 0, rut = []; // soTu: số từ muốn khảo (0 = hết đoạn); rut: các từ đã rút ngẫu nhiên trong đoạn
try { const n = JSON.parse(localStorage.getItem(NHO)) || {}; if (K[n.k] && K[n.k][n.u]) { khoi = n.k; unit = n.u; } } catch (e) {}

const o = document.createElement('div'); o.id = 'kv';
o.innerHTML = `<button type="button" class="m kv-mo" id="kvMo" aria-expanded="false" aria-controls="kvThan">Mở bảng từ để khảo</button>
<div id="kvThan" hidden>
 <div class="kv-chon"><label>Khối<select id="kvK"><option value="">Chọn</option>${so(K).map(k => `<option value="${k}">Lớp ${k}</option>`).join('')}</select></label><label>Unit<select id="kvU"></select></label></div>
 <div id="kvBai"></div><p class="ghi" id="kvNoi" role="status"></p><div id="kvDs"></div></div>`;
nha.append(o);
const $ = s => o.querySelector(s);

const cache = {};
function tai(d) { // đọc data.js của Kho: window.KHO_LESSONS = [{items:[{w,p,i,vi}]}]
  return cache[d] || (cache[d] = fetch(KHO + d + '/data.js').then(r => { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(c => { const W = {}; new Function('window', 'document', 'location', c)(W); return W.KHO_LESSONS; }).catch(e => { delete cache[d]; throw e; }));
}
/* các link "từ 1–22", "từ 23–45"… nối lại thành một dãy đánh số liền; họ từ, cụm từ để riêng từng nhóm */
function gom(L, l) {
  const g = {};
  l.forEach(([n, t]) => { const ten = /^từ \d/.test(t) ? '' : t.replace(/ \d+$/, ''); (g[ten] = g[ten] || []).push(...((L[n - 1] || {}).items || []).filter(x => x.w && x.vi)); });
  if (!g['']) { const k = Object.keys(g)[0]; if (k) { g[''] = g[k]; delete g[k]; } }
  return g;
}
const goc = () => (bai && bai[nhom]) || [];
function veUnit() { $('#kvK').value = khoi; $('#kvU').innerHTML = '<option value="">Chọn</option>' + (K[khoi] ? so(K[khoi]).map(u => `<option value="${u}">Unit ${u}</option>`).join('') : ''); $('#kvU').value = unit; }

async function lay() { // tải từ của Unit đang chọn
  const l = ++lan; bai = null; ds = []; $('#kvBai').innerHTML = $('#kvDs').innerHTML = '';
  const x = (K[khoi] || {})[unit]; if (!x) { $('#kvNoi').textContent = 'Chọn khối và Unit để hiện từ.'; return; }
  try { localStorage.setItem(NHO, JSON.stringify({ k: khoi, u: unit })); } catch (e) {}
  $('#kvNoi').textContent = 'Đang tải từ…';
  try { const L = await tai(x.d); if (l !== lan) return; bai = gom(L, x.l); } catch (e) { if (l === lan) $('#kvNoi').innerHTML = 'Chưa tải được từ. Kiểm tra mạng rồi <button type="button" class="het" data-lai>tải lại</button>.'; return; }
  chonDoan(tu, den);
}
function chonDoan(a, b) {
  const n = goc().length; a = Math.round(+a) || 1; b = Math.round(+b) || n; if (a > b) [a, b] = [b, a];
  if (a > n) { a = 1; b = Math.min(MOI, n); } // đoạn được giao không có trong Unit này
  tu = Math.max(1, a); den = Math.min(n, b); rutTu();
}
const xao = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; // Fisher–Yates
const tong = () => den - tu + 1, soKhao = () => soTu && soTu < tong() ? soTu : tong();
function rutTu() { // rút ngẫu nhiên số từ cần khảo trong đoạn; đổi bộ từ thì bỏ các dấu Sai cũ
  const a = []; for (let i = tu - 1; i < den; i++) a.push(i);
  rut = (soKhao() < a.length ? xao(a).slice(0, soKhao()) : a).sort((x, y) => x - y); sai.clear(); xep();
}
function xep() { // chỉ đổi thứ tự, giữ nguyên bộ từ và dấu Sai
  ds = tron ? xao([...rut]) : [...rut];
  lo.clear(); veBai(); veDs();
}
function veBai() {
  const n = goc().length, doan = []; for (let a = 1; a <= n; a += MOI) doan.push([a, Math.min(n, a + MOI - 1)]); if (doan.length > 1) doan.push([1, n]);
  const nut = (thuoc, chu, on) => `<button type="button" class="m${on ? ' on' : ''}" aria-pressed="${!!on}" ${thuoc}>${esc(chu)}</button>`;
  $('#kvBai').innerHTML = `<div class="kv-h">${doan.map(([a, b], i) => nut(`data-doan="${a}-${b}"`, i && a === 1 ? `Cả ${n} từ` : `${a}–${b}`, a === tu && b === den)).join('')}</div>
  <div class="kv-h kv-so"><label for="kvA">Từ số</label><input type="number" id="kvA" min="1" max="${n}" inputmode="numeric" value="${tu}"><label for="kvB">đến</label><input type="number" id="kvB" min="1" max="${n}" inputmode="numeric" value="${den}"></div>
  <div class="kv-h kv-so"><label for="kvN">Số từ khảo</label>${[5, 10, 15, 20, 25].filter(x => x < tong()).map(x => nut(`data-n="${x}"`, x, x === soKhao())).join('')}${nut('data-n="0"', `Hết ${tong()} từ`, soKhao() === tong())}<input type="number" id="kvN" min="1" max="${tong()}" inputmode="numeric" value="${soKhao()}"></div>
  ${Object.keys(bai).length > 1 ? `<div class="kv-h">${Object.keys(bai).sort((a, b) => a ? b ? 0 : 1 : -1).map(t => nut(`data-nhom="${esc(t)}"`, t ? t[0].toUpperCase() + t.slice(1) : 'Từ vựng chính', t === nhom)).join('')}</div>` : ''}
  <div class="kv-h kv-lam"><button type="button" class="c" data-tron="1">${tron ? 'Xáo trộn lại' : 'Xáo trộn'}</button>${tron ? '<button type="button" class="m" data-tron="0">Về thứ tự</button>' : ''}${soKhao() < tong() ? '<button type="button" class="m" data-doi>Đổi từ khác</button>' : ''}${nut('data-che="en"', 'Che tiếng Anh', che === 'en')}${nut('data-che="vi"', 'Che nghĩa', che === 'vi')}</div>`;
}
function veDs() {
  const g = goc(), chu = (i, cot, lop, t) => che === cot && !lo.has(i) ? `<button type="button" class="${lop} kv-che" data-lo="${i}">Bấm để xem</button>` : `<span class="${lop}">${t}</span>`;
  $('#kvDs').innerHTML = `<ol class="kv-ds">${ds.map((i, k) => { const x = g[i], s = sai.has(i);
    return `<li class="${s ? 'sai' : ''}"><i>${k + 1}</i><div>${chu(i, 'en', 'kv-en', `<b>${esc(x.w)}</b>${x.p ? ` <small>(${esc(x.p)})</small>` : ''}${x.i ? ` <small>${esc(x.i)}</small>` : ''}`)}${chu(i, 'vi', 'kv-vi', esc(x.vi))}</div><button type="button" class="m kv-sai" data-sai="${i}" aria-pressed="${s}" aria-label="Đánh dấu sai: từ ${k + 1}">Sai</button></li>`; }).join('')}</ol>
  <div class="kv-kq"><span id="kvKq"></span>${trongPhieu ? '<button type="button" class="c" data-ghi>Ghi vào phiếu</button>' : ''}</div>`;
  dem();
}
function dem() { $('#kvKq').innerHTML = `Đúng <b>${ds.length - sai.size}/${ds.length}</b> từ`; $('#kvNoi').textContent = 'Từ nào em không thuộc thì bấm Sai.'; }

o.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'kvK') { khoi = t.value; unit = ''; nhom = ''; tu = 1; den = MOI; veUnit(); lay(); }
  else if (t.id === 'kvU') { unit = t.value; nhom = ''; tu = 1; den = MOI; lay(); }
  else if (t.id === 'kvA' || t.id === 'kvB') chonDoan($('#kvA').value, $('#kvB').value);
  else if (t.id === 'kvN') { soTu = Math.max(0, Math.round(+t.value) || 0); rutTu(); }
});
o.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  const tra = s => { const n = $(s); if (n) n.focus({ preventScroll: true }); }; // vẽ lại xong giữ con trỏ bàn phím
  if (b.id === 'kvMo') { mo = !mo; $('#kvThan').hidden = !mo; b.setAttribute('aria-expanded', mo); b.textContent = mo ? 'Đóng bảng từ' : 'Mở bảng từ để khảo'; if (mo && !bai) { veUnit(); lay(); } }
  else if ('lai' in d) lay();
  else if (d.doan) { chonDoan(...d.doan.split('-')); tra(`[data-doan="${d.doan}"]`); }
  else if (d.nhom != null) { nhom = d.nhom; chonDoan(1, nhom ? goc().length : MOI); }
  else if (d.n) { soTu = +d.n; rutTu(); tra(`[data-n="${d.n}"]`); }
  else if ('doi' in d) { rutTu(); tra('[data-doi]'); }
  else if (d.tron) { tron = d.tron === '1'; xep(); tra('[data-tron="1"]'); }
  else if (d.che) { che = che === d.che ? '' : d.che; lo.clear(); veBai(); veDs(); tra(`[data-che="${d.che}"]`); }
  else if (d.lo) { lo.add(+d.lo); veDs(); tra(`[data-sai="${d.lo}"]`); }
  else if (d.sai) { const i = +d.sai, s = !sai.has(i); s ? sai.add(i) : sai.delete(i); b.setAttribute('aria-pressed', s); b.closest('li').classList.toggle('sai', s); dem(); }
  else if ('ghi' in d) { const D = document.getElementById('tuD'), T = document.getElementById('tuT'); if (!D) return;
    D.value = ds.length - sai.size; T.value = ds.length; T.dispatchEvent(new Event('input')); $('#kvNoi').textContent = ''; $('#kvKq').innerHTML += ' – đã ghi vào phiếu'; D.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
});

window.KTu = {
  ve() { if (o.parentNode === nha) return; nha.append(o); trongPhieu = false; if (bai) veDs(); },
  vao(cho, { lop, giao }) { // giao: "Khảo 30 từ vựng bài Unit 6 từ 31–60"
    cho.append(o); trongPhieu = true; sai.clear();
    const k = (/\d+/.exec(lop || '') || [])[0], u = (/unit\s*(\d+)/i.exec(giao || '') || [])[1], r = /từ (\d+)\s*[–-]\s*(\d+)/.exec(giao || ''), n = +(/^Khảo (\d+)/.exec(giao || '') || [])[1] || MOI;
    if (K[k]) { if (k !== khoi) unit = ''; khoi = k; if (K[k][u]) unit = u; }
    nhom = ''; tu = r ? +r[1] : 1; den = r ? +r[2] : n; tron = false; soTu = r && n < den - tu + 1 ? n : 0;
    bai = null; if (mo) { veUnit(); lay(); }
  }
};
})();
