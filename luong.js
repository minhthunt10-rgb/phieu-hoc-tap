// DÙNG CHUNG cho diem-danh.html (trợ giảng xem lương tạm tính) và tai-chinh.html (mục Lương trợ giảng của cô).
// DD_URL = link Web app Apps Script "Điểm danh trợ giảng" (apps-script/diem-danh.gs).
// Để trống = chế độ thử: dữ liệu lưu trong máy, mật khẩu của cô là 1234.
var DD_URL = 'https://script.google.com/macros/s/AKfycbx-C1ww--MTKMQXTNWNrcto5rVAdu5Kb5F8pJKBSSLcG632AvIM47N3sZYUeVSqDtV6lg/exec';

window.Luong = (function () {
  var GIO_VAO = '18:00';   // buổi tối, vào sau giờ này là đi muộn
  function mins(t) { var a = String(t || '').split(':'); return a.length < 2 ? NaN : +a[0] * 60 + +a[1]; }
  function lateMin(tin) { var m = mins(tin) - mins(GIO_VAO); return m > 0 ? m : 0; }
  // luong = { kieu: 'buoi' | 'gio', muc: tiền 1 buổi hoặc 1 giờ, tru: tiền trừ mỗi lần muộn (0 = không trừ) }
  // recs = các buổi ĐÃ DUYỆT của 1 trợ giảng trong tháng. Sau này thêm KPI: cộng vào hàm này.
  function tinh(recs, luong) {
    var L = luong || {}, kieu = L.kieu === 'gio' ? 'gio' : 'buoi', muc = +L.muc || 0, tru = +L.tru || 0;
    var r = { kieu: kieu, muc: muc, tru: tru, buoi: recs.length, gio: 0, muon: 0, phut: 0 };
    recs.forEach(function (x) { r.gio += +x.hours || 0; var l = lateMin(x.tin); if (l) { r.muon++; r.phut += l; } });
    r.gio = Math.round(r.gio * 100) / 100;
    r.cong = (kieu === 'gio' ? r.gio : r.buoi) * muc;
    r.truTien = r.muon * tru;
    r.thuc = Math.max(0, r.cong - r.truTien);
    return r;
  }
  function vnd(n) { return Math.round(n || 0).toLocaleString('vi-VN') + 'đ'; }
  function mucTxt(r) { return r.muc ? vnd(r.muc) + (r.kieu === 'gio' ? '/giờ' : '/buổi') : ''; }
  function api(action, data) {
    data.action = action;
    if (!DD_URL) return demo(data);
    // mạng treo thì sau 25 giây báo lỗi, không để chữ "đang lưu" mãi
    var ac = window.AbortController ? new AbortController() : null, to = ac && setTimeout(function () { ac.abort(); }, 25000);
    return fetch(DD_URL, { method: 'POST', body: JSON.stringify(data), signal: ac ? ac.signal : undefined })
      .then(function (r) { clearTimeout(to); return r.json(); }, function (e) { clearTimeout(to); throw new Error(e && e.name === 'AbortError' ? 'Mạng chậm, chưa gửi được lên Sheet.' : 'Không kết nối được máy chủ.'); })
      .then(function (r) { if (!r.ok) throw new Error(r.error || 'Có lỗi'); return r; });
  }
  // Chế độ thử của trang tài chính (DD_URL trống): đọc dữ liệu thử của trang điểm danh trong máy, MK cô 1234
  function demo(d) {
    var db; try { db = JSON.parse(localStorage.getItem('gwe-dd-demo-v1')) || { tas: [], recs: [] }; } catch (e) { db = { tas: [], recs: [] }; }
    if (String(d.pw) !== '1234') return Promise.reject(new Error('Sai mật khẩu của cô.'));
    if (d.action === 'admin') return Promise.resolve({ ok: true, records: db.recs,
      tas: db.tas.map(function (t) { return { name: t.name, status: t.status, created: t.created, luong: t.luong }; }) });
    if (d.action === 'ta_luong') {
      var t = db.tas.filter(function (x) { return x.name === d.name; })[0];
      if (!t) return Promise.reject(new Error('Không tìm thấy trợ giảng.'));
      t.luong = { kieu: d.kieu === 'gio' ? 'gio' : 'buoi', muc: Math.max(0, +d.muc || 0), tru: Math.max(0, +d.tru || 0) };
      try { localStorage.setItem('gwe-dd-demo-v1', JSON.stringify(db)); } catch (e) {}
      return Promise.resolve({ ok: true });
    }
    return Promise.reject(new Error('Lệnh không hợp lệ.'));
  }
  return { GIO_VAO: GIO_VAO, lateMin: lateMin, tinh: tinh, vnd: vnd, mucTxt: mucTxt, api: api };
})();
