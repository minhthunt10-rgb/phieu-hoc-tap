/* KHẢO 2 BẠN CÙNG LÚC (Ms yêu cầu 2026-12-30) – trang kiem-tra-btvn.html.
   Bạn 1 = trang đang mở, bạn 2 = trang này lần nữa (?ban=2) trong khung bên cạnh, nên mỗi bạn có tên, bài, dấu Sai và nút Lưu riêng.
   Tắt chế độ này chỉ ẩn khung bạn 2, phiếu đang làm dở vẫn còn; bấm lại là thấy. ktMo(tên): báo em đang mở ở mỗi bên. */
(() => {
if (window.KT_BAN2) { window.ktMo = t => { try { parent.ktTen(2, t); } catch (e) {} }; return; }
const nut = document.getElementById('b2'), tab = [...document.querySelectorAll('#tab2 button')], than = document.body, ten = { 1: '', 2: '' };
let khung = null;
const ve = () => {
  const bat = than.classList.contains('doi'); nut.setAttribute('aria-pressed', bat);
  nut.textContent = bat ? 'Về 1 bạn' : ten[2] ? 'Bạn 2 chưa lưu' : 'Khảo 2 bạn';
  tab.forEach(b => { const n = b.dataset.ban; b.textContent = ten[n] || 'Bạn ' + n; b.setAttribute('aria-pressed', than.dataset.ban === n); });
};
window.ktTen = (n, t) => { ten[n] = t || ''; ve(); };
window.ktMo = t => ktTen(1, t);
nut.onclick = () => {
  const bat = than.classList.toggle('doi');
  if (bat && !khung) { khung = document.createElement('iframe'); khung.id = 'khung2'; khung.title = 'Phiếu bạn 2'; khung.src = 'kiem-tra-btvn.html?ban=2'; document.getElementById('hai').append(khung); }
  if (khung) khung.hidden = !bat;
  than.dataset.ban = bat && ten[1] ? '2' : '1'; ve(); // điện thoại: bạn 1 đã mở phiếu thì qua luôn bạn 2
};
tab.forEach(b => b.onclick = () => { than.dataset.ban = b.dataset.ban; ve(); });
})();
