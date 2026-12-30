// ĐIỂM DANH TRỢ GIẢNG – link Web app (DD_URL) và cách tính lương nằm ở luong.js (dùng chung với tai-chinh.html).

(function () {
  var $ = function (id) { return document.getElementById(id); };
  var LS_TA = 'gwe-dd-ta', LS_CO = 'gwe-dd-co', LS_DEMO = 'gwe-dd-demo-v1';
  var me = null, co = null, coData = null, buoi = 'Tối';   // chỉ dạy buổi tối
  var GIO_TOI = ['18:00', '21:00'];

  if (window.LOGO) $('appLogo').src = window.LOGO;
  if (!DD_URL) $('demoNote').hidden = false;

  function toast(m) { var t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 2600); }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return ymd(d); }
  function viDate(s) { var p = String(s).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : s; }
  function thu(s) { var p = String(s).split('-'); if (p.length !== 3) return ''; return ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][new Date(+p[0], +p[1] - 1, +p[2]).getDay()]; }
  function viThu(s) { var t = thu(s); return (t ? t + ', ' : '') + viDate(s); }
  var SO_NGAY_LUI = 2;   // trợ giảng chỉ điểm danh được hôm nay và 2 ngày trước
  function show(v) { ['v-login', 'v-load', 'v-ta', 'v-co'].forEach(function (x) { $(x).classList.toggle('on', x === v); }); }

  // ---------- Gọi máy chủ (Apps Script) hoặc bản thử trong máy ----------
  function api(action, data) {
    data.action = action;
    if (!DD_URL) return demo(data);
    return fetch(DD_URL, { method: 'POST', body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (r) { if (!r.ok) throw new Error(r.error || 'Có lỗi'); return r; });
  }

  function sha(s) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
      return Array.from(new Uint8Array(b)).map(function (x) { return pad16(x); }).join('');
    });
    function pad16(x) { return ('0' + x.toString(16)).slice(-2); }
  }

  // Bản thử: cùng quy tắc với diem-danh.gs
  function demo(d) {
    var db = load(LS_DEMO) || { tas: [], recs: [] };
    var fail = function (m) { return Promise.reject(new Error(m)); };
    var done = function (o) { save(LS_DEMO, db); o.ok = true; return Promise.resolve(o); };
    var find = function (n) { return db.tas.filter(function (t) { return norm(t.name) === norm(n); })[0]; };
    var isCo = function () { return String(d.pw) === '1234'; };
    return sha(norm(d.name) + '|' + d.pw).then(function (h) {
      var ta = find(d.name);
      var taOk = ta && ta.hash === h && ta.status !== 'Nghỉ';
      switch (d.action) {
        case 'login': return taOk ? done({ name: ta.name, luong: ta.luong }) : fail(ta && ta.status === 'Nghỉ' ? 'Tài khoản này đã tạm khoá.' : 'Sai tên hoặc mật khẩu.');
        case 'checkin':
          if (!taOk) return fail('Sai tên hoặc mật khẩu.');
          if (db.recs.some(function (x) { return norm(x.name) === norm(ta.name) && x.date === d.date && x.buoi === d.buoi && x.status !== 'Từ chối'; }))
            return fail('Đã điểm danh buổi ' + d.buoi + ' ngày ' + viDate(d.date) + ' rồi.');
          var id = Math.random().toString(16).slice(2, 10);
          db.recs.push({ id: id, sent: new Date().toLocaleString('vi-VN'), name: ta.name, date: d.date, buoi: d.buoi, tin: d.tin, tout: d.tout,
            hours: d.hours, lop: d.lop, note: d.note, status: 'Chờ duyệt', reviewed: '', reason: '' });
          return done({ id: id });
        case 'mine': return taOk ? done({ records: db.recs.filter(function (x) { return norm(x.name) === norm(ta.name); }), luong: ta.luong }) : fail('Sai tên hoặc mật khẩu.');
        case 'admin': return isCo() ? done({ tas: db.tas.map(function (t) { return { name: t.name, status: t.status, created: t.created, luong: t.luong }; }), records: db.recs }) : fail('Sai mật khẩu của cô.');
        case 'ta_luong':
          if (!isCo()) return fail('Sai mật khẩu của cô.');
          if (!find(d.name)) return fail('Không tìm thấy trợ giảng.');
          find(d.name).luong = { kieu: d.kieu === 'gio' ? 'gio' : 'buoi', muc: Math.max(0, +d.muc || 0), tru: Math.max(0, +d.tru || 0) };
          return done({});
        case 'review':
          if (!isCo()) return fail('Sai mật khẩu của cô.');
          var r = db.recs.filter(function (x) { return x.id === d.id; })[0];
          if (!r) return fail('Không tìm thấy dòng điểm danh.');
          r.status = d.status; r.reviewed = new Date().toLocaleString('vi-VN'); r.reason = d.reason || '';
          return done({});
        case 'ta_save':
          if (!isCo()) return fail('Sai mật khẩu của cô.');
          var t = find(d.name);
          return sha(norm(d.name) + '|' + d.tapw).then(function (h2) {
            if (t) t.hash = h2; else db.tas.push({ name: String(d.name).trim(), hash: h2, status: 'Đang làm', created: new Date().toLocaleString('vi-VN') });
            return done({});
          });
        case 'ta_status':
          if (!isCo()) return fail('Sai mật khẩu của cô.');
          if (!find(d.name)) return fail('Không tìm thấy trợ giảng.');
          find(d.name).status = d.status; return done({});
      }
      return fail('Lệnh không hợp lệ.');
    });
  }

  function busy(btn, on) { btn.disabled = on; btn.style.opacity = on ? .6 : 1; }

  // Tính lương: luong.js (dùng chung với trang Quản lý tài chính)
  var vnd = Luong.vnd, tinhLuong = Luong.tinh;

  // ---------- Đăng nhập ----------
  var mode = 'ta';
  function setMode(m) {
    mode = m;
    $('lgTitle').textContent = m === 'co' ? 'Cô Minh Thư đăng nhập' : 'Trợ giảng đăng nhập';
    $('lgTA').hidden = m === 'co'; $('lgHint').hidden = m === 'co';
    $('toCo').hidden = m === 'co'; $('toTA').hidden = m !== 'co';
    $('lgPw').value = '';
  }
  $('toCo').onclick = function (e) { e.preventDefault(); setMode('co'); };
  $('toTA').onclick = function (e) { e.preventDefault(); setMode('ta'); };
  $('lgPw').onkeydown = function (e) { if (e.key === 'Enter') $('lgGo').click(); };

  $('lgGo').onclick = function () {
    var pw = $('lgPw').value, btn = this;
    if (!pw) return toast('Nhập mật khẩu');
    busy(btn, true);
    if (mode === 'co') {
      api('admin', { pw: pw }).then(function (r) {
        co = { pw: pw }; if ($('lgRemember').checked) save(LS_CO, co);
        openCo(r);
      }).catch(function (e) { toast(e.message); }).then(function () { busy(btn, false); });
    } else {
      var name = $('lgName').value.trim();
      if (!name) { busy(btn, false); return toast('Nhập tên trợ giảng'); }
      api('login', { name: name, pw: pw }).then(function (r) {
        me = { name: r.name, pw: pw }; if ($('lgRemember').checked) save(LS_TA, me);
        openTA();
      }).catch(function (e) { toast(e.message); }).then(function () { busy(btn, false); });
    }
  };

  // ---------- Trang trợ giảng ----------
  // Buổi nào cũng tính đủ 3 giờ. Vào sau 18:00 chỉ ghi "Muộn N phút", không trừ giờ.
  var SO_GIO = 3;
  function mins(t) { var a = String(t || '').split(':'); return a.length < 2 ? NaN : +a[0] * 60 + +a[1]; }
  function lateMin(tin) { var m = mins(tin) - mins(GIO_TOI[0]); return m > 0 ? m : 0; }
  function hours() {
    var a = mins($('cIn').value), b = mins($('cOut').value);
    if (isNaN(a) || isNaN(b) || b <= a) return 0;
    return SO_GIO;
  }
  function calc() {
    var l = lateMin($('cIn').value);
    $('cHours').innerHTML = hours() + (l ? ' <span style="color:#b42318">(muộn ' + l + ' phút)</span>' : ' (đúng giờ)');
  }
  $('cIn').oninput = $('cOut').oninput = calc;

  function showThu() { $('cThu').textContent = thu($('cDate').value); }
  $('cDate').oninput = $('cDate').onchange = showThu;
  function resetForm() {
    $('cDate').min = daysAgo(SO_NGAY_LUI); $('cDate').max = today();
    $('cDate').value = today(); showThu();
    $('cIn').value = GIO_TOI[0]; $('cOut').value = GIO_TOI[1]; calc();
    $('cNote').value = '';
  }

  var myRecs = [];
  function openTA() {
    show('v-ta'); $('taName').textContent = me.name;
    if (!$('mMonth').value) $('mMonth').value = today().slice(0, 7);
    resetForm(); loadMine();
  }
  function loadMine() {
    api('mine', { name: me.name, pw: me.pw }).then(function (r) { myRecs = r.records; renderMine(); })
      .catch(function (e) { toast(e.message); });
  }
  function byDate(a, b) { return (a.date + a.tin) < (b.date + b.tin) ? 1 : -1; }
  // Ghi chú trong Sheet có sẵn "Muộn N phút." – trên thẻ đã có nhãn đỏ nên bỏ đi
  function noteOf(x) { return String(x.note || '').replace(/^Muộn \d+ phút\.\s*/, '').trim(); }
  // Một buổi = một dòng. co = true: dòng chờ duyệt của cô (ô chọn, tên, nút); false: dòng của trợ giảng
  function dong(x, co) {
    var id = esc(x.id), l = lateMin(x.tin), on = co && chon[x.id];
    var nd = [x.lop, noteOf(x)].filter(Boolean).map(esc).join(' · ');
    if (x.reason) nd += (nd ? '<br>' : '') + '<span style="color:#b42318">Lý do: ' + esc(x.reason) + '</span>';
    return '<div class="dong' + (on ? ' chon' : '') + '">' +
      (co ? '<label class="ten"><input type="checkbox" data-chon="' + id + '"' + (on ? ' checked' : '') + '>' + esc(x.name) + '</label>'
        : '<span class="ten d">' + esc(viThu(x.date)) + '</span>') +
      '<span class="g">' + esc(x.tin) + '<i>–</i>' + esc(x.tout) + '</span>' +
      (l ? '<span class="st no">Muộn ' + l + ' phút</span>' : '') +
      (+x.hours !== SO_GIO ? '<span class="st cho">' + esc(x.hours) + ' giờ</span>' : '') +
      (!co && x.status !== 'Đã duyệt' ? '<span class="st ' + (x.status === 'Từ chối' ? 'no' : 'cho') + '">' + esc(x.status) + '</span>' : '') +
      '<div class="nd">' + nd + '</div>' +
      (co && !(tuChoi && tuChoi.id === x.id) ? '<div class="btns"><button class="btn" data-ok="' + id + '">Duyệt</button><button class="btn r" data-no="' + id + '">Từ chối</button></div>' : '') +
      (co && tuChoi && tuChoi.id === x.id ? '<div class="tuchoi"><input type="text" id="lyDo" aria-label="Lý do từ chối" placeholder="Lý do từ chối (trợ giảng sẽ thấy)" value="' + esc(tuChoi.text) + '"><button class="btn r" data-gui="1">Gửi từ chối</button><button class="btn g" data-huy="1">Huỷ</button></div>' : '') +
      '</div>';
  }
  function renderMine() {
    var m = $('mMonth').value;
    var ok = myRecs.filter(function (x) { return x.status === 'Đã duyệt' && x.date.slice(0, 7) === m; }).sort(byDate);
    var wait = myRecs.filter(function (x) { return x.status !== 'Đã duyệt'; }).sort(byDate);
    $('sBuoi').textContent = ok.length;
    $('sGio').textContent = Math.round(ok.reduce(function (s, x) { return s + (+x.hours || 0); }, 0) * 100) / 100;
    $('sCho').textContent = wait.filter(function (x) { return x.status === 'Chờ duyệt'; }).length;
    // Lương KHÔNG hiện cho trợ giảng (cô chốt 2026-12-02) – chỉ cô xem ở tai-chinh.html#luong
    $('taOk').innerHTML = ok.length ? ok.map(function (x) { return dong(x); }).join('') : '<div class="empty">Tháng này chưa có buổi nào được duyệt.</div>';
    $('taWait').innerHTML = wait.length ? wait.map(function (x) { return dong(x); }).join('') : '<div class="empty">Không có buổi nào đang chờ.</div>';
  }
  $('mMonth').onchange = renderMine;

  $('cSend').onclick = function () {
    var btn = this, h = hours();
    var dd = $('cDate').value;
    if (!dd) return toast('Chọn ngày');
    if (dd > today()) return toast('Chưa tới ngày này, chưa điểm danh được.');
    if (dd < daysAgo(SO_NGAY_LUI)) return toast('Quá ' + SO_NGAY_LUI + ' ngày rồi, không điểm danh được nữa. Nhắn cô Minh Thư nếu cần.');
    if (!h) return toast('Giờ ra phải sau giờ vào');
    busy(btn, true);
    api('checkin', { name: me.name, pw: me.pw, date: $('cDate').value, buoi: buoi, tin: $('cIn').value, tout: $('cOut').value,
      hours: h, lop: $('cLop').value.trim(),
      note: (lateMin($('cIn').value) ? 'Muộn ' + lateMin($('cIn').value) + ' phút. ' : '') + $('cNote').value.trim() })
      .then(function () { toast('Đã gửi – chờ cô duyệt'); resetForm(); loadMine(); })
      .catch(function (e) { toast(e.message); }).then(function () { busy(btn, false); });
  };
  $('taOut').onclick = function () { me = null; save(LS_TA, null); setMode('ta'); show('v-login'); };

  // ---------- Trang của cô ----------
  function openCo(r) {
    coData = r; show('v-co');
    if (!$('coMonth').value) $('coMonth').value = today().slice(0, 7);
    renderCo();
  }
  // Chờ lưu xong các lượt duyệt rồi mới tải, để dữ liệu cũ không đè lên
  function reloadCo() {
    return hang.then(function () { return co && api('admin', { pw: co.pw }); })
      .then(function (r) { if (r && co) { coData = r; renderCo(); } return true; })
      .catch(function (e) { toast(e.message); return false; });
  }
  $('coReload').onclick = function () {
    var btn = this; busy(btn, true);
    reloadCo().then(function (ok) { busy(btn, false); if (ok) toast('Đã tải lại'); });
  };

  // ---------- Danh sách chờ duyệt ----------
  var chon = {}, loc = '', tuChoi = null;
  function dangCho() { return coData.records.filter(function (x) { return x.status === 'Chờ duyệt'; }).sort(function (a, b) { return -byDate(a, b); }); }
  function dangHien() { return dangCho().filter(function (x) { return !loc || norm(x.name) === loc; }); }
  function daChon() { return dangHien().filter(function (x) { return chon[x.id]; }); }
  function renderWait() {
    var all = dangCho(), dem = {}, ten = {};
    all.forEach(function (x) { var k = norm(x.name); dem[k] = (dem[k] || 0) + 1; ten[k] = x.name; });
    if (loc && !dem[loc]) loc = '';
    $('nWait').textContent = all.length;
    if (!all.length) { $('coWait').innerHTML = '<div class="empty">Không có buổi nào chờ duyệt.</div>'; return; }
    var list = dangHien(), n = daChon().length, keys = Object.keys(dem).sort(), ngay = '';
    var chip = function (k, t, c) { return '<button type="button" data-loc="' + esc(k) + '" class="' + (loc === k ? 'on' : '') + '" aria-pressed="' + (loc === k) + '">' + esc(t) + ' (' + c + ')</button>'; };
    $('coWait').innerHTML = '<div class="bar"><label><input type="checkbox" id="chonHet"' + (n === list.length ? ' checked' : '') + '> Chọn hết</label>' +
      '<div class="chips">' + (keys.length > 1 ? chip('', 'Tất cả', all.length) + keys.map(function (k) { return chip(k, ten[k], dem[k]); }).join('') : '') + '</div>' +
      '<button class="btn" type="button" id="duyetNhieu">' + (n ? 'Duyệt ' + n + ' buổi đã chọn' : 'Duyệt tất cả ' + list.length + ' buổi') + '</button></div>' +
      list.map(function (x) {
        var h = x.date !== ngay ? '<div class="ngay">' + esc(viThu(x.date)) + '</div>' : '';
        ngay = x.date; return h + dong(x, true);
      }).join('');
    $('chonHet').indeterminate = n > 0 && n < list.length;
  }
  $('coWait').addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'chonHet') dangHien().forEach(function (x) { if (t.checked) chon[x.id] = 1; else delete chon[x.id]; });
    else if (t.dataset.chon) { if (t.checked) chon[t.dataset.chon] = 1; else delete chon[t.dataset.chon]; }
    else return;
    var id = t.dataset.chon; renderWait();
    // vẽ lại xong trả con trỏ bàn phím về đúng ô vừa bấm
    var o = id ? [].filter.call(document.querySelectorAll('[data-chon]'), function (b) { return b.dataset.chon === id; })[0] : $('chonHet');
    if (o) o.focus({ preventScroll: true });
  });
  $('coWait').addEventListener('input', function (e) { if (e.target.id === 'lyDo') tuChoi.text = e.target.value; });
  $('coWait').addEventListener('keydown', function (e) {
    if (e.target.id !== 'lyDo') return;
    if (e.key === 'Enter' && !e.isComposing) guiTuChoi(); else if (e.key === 'Escape') { tuChoi = null; renderWait(); }
  });
  function guiTuChoi() { var t = tuChoi; tuChoi = null; review([t.id], 'Từ chối', t.text.trim()); }

  function renderCo() {
    var recs = coData.records;
    renderWait();

    var sel = $('coTA'), cur = sel.value;
    sel.innerHTML = '<option value="">Tất cả trợ giảng</option>' + coData.tas.map(function (t) { return '<option>' + esc(t.name) + '</option>'; }).join('');
    sel.value = cur;
    var m = $('coMonth').value, who = sel.value;
    var ok = recs.filter(function (x) { return x.status === 'Đã duyệt' && x.date.slice(0, 7) === m && (!who || norm(x.name) === norm(who)); }).sort(function (a, b) { return -byDate(a, b); });
    var tot = {};
    ok.forEach(function (x) {
      var t = tot[x.name] || (tot[x.name] = { n: 0, h: 0, ml: 0, lm: 0 });
      t.n++; t.h += +x.hours || 0; if (lateMin(x.tin)) { t.ml++; t.lm += lateMin(x.tin); }
    });
    var names = Object.keys(tot);
    $('coTotal').innerHTML = '<tr><th>Trợ giảng</th><th>Số buổi tối</th><th>Tổng giờ</th><th>Đi muộn</th></tr>' +
      (names.length ? names.map(function (n) { var t = tot[n]; return '<tr><td><b>' + esc(n) + '</b></td><td><b>' + t.n + '</b></td><td><b>' + Math.round(t.h * 100) / 100 + '</b></td><td>' + (t.ml ? '<span style="color:#b42318">' + t.ml + ' lần · ' + t.lm + ' phút</span>' : '–') + '</td></tr>'; }).join('')
        : '<tr><td colspan="4" class="empty">Chưa có buổi nào được duyệt trong tháng.</td></tr>');
    $('coDetail').innerHTML = '<tr><th>Ngày</th><th>Trợ giảng</th><th>Giờ vào</th><th>Giờ ra</th><th>Số giờ</th><th>Lớp / công việc</th><th>Ghi chú</th><th></th></tr>' +
      ok.map(function (x) { return '<tr><td>' + esc(viThu(x.date)) + '</td><td>' + esc(x.name) + '</td><td><b style="color:var(--orange)">' + esc(x.tin) + '</b></td><td>' + esc(x.tout) + '</td><td>' + x.hours + '</td><td>' + esc(x.lop) + '</td><td>' +
        (lateMin(x.tin) ? '<span class="st no">Muộn ' + lateMin(x.tin) + ' phút</span> ' : '') + esc(noteOf(x)) +
        '</td><td><button class="btn r" style="padding:4px 8px;font-size:12px" data-undo="' + esc(x.id) + '">Bỏ duyệt</button></td></tr>'; }).join('');

    $('taList').innerHTML = '<tr><th>Trợ giảng</th><th>Trạng thái</th><th>Ngày tạo</th><th></th></tr>' +
      (coData.tas.length ? coData.tas.map(function (t) {
        var off = t.status === 'Nghỉ';
        return '<tr><td><b>' + esc(t.name) + '</b></td><td><span class="st ' + (off ? 'no' : 'ok') + '">' + esc(t.status || 'Đang làm') + '</span></td><td>' + esc(t.created) + '</td>' +
          '<td><button class="btn g" style="padding:4px 10px;font-size:12px" data-tg="' + esc(t.name) + '" data-s="' + (off ? 'Đang làm' : 'Nghỉ') + '">' + (off ? 'Mở lại' : 'Khoá') + '</button></td></tr>';
      }).join('') : '<tr><td colspan="4" class="empty">Chưa có trợ giảng. Thêm ở trên.</td></tr>');

  }
  $('coMonth').onchange = $('coTA').onchange = renderCo;


  document.querySelector('#v-co nav').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); });
    [].forEach.call(document.querySelectorAll('.cot'), function (c) { c.hidden = c.id !== b.dataset.t; });
  };

  // Duyệt: đổi trên màn hình ngay, gửi lên Sheet lần lượt ở phía sau (Apps Script chậm).
  // Lượt nào lỗi thì tải lại từ Sheet để màn hình luôn đúng với dữ liệu thật.
  var hang = Promise.resolve(), conLai = 0, soLoi = 0;
  function hienLuu() { $('luu').textContent = conLai ? 'Đang lưu, còn ' + conLai + ' buổi…' : ''; }
  function gui(id, status, reason) {
    var pw = co.pw;
    conLai++; hienLuu();
    hang = hang.then(function () { return api('review', { pw: pw, id: id, status: status, reason: reason }); })
      .catch(function () { soLoi++; })
      .then(function () {
        conLai--; hienLuu();
        if (conLai || !soLoi) return;
        var n = soLoi; soLoi = 0; anHoanTac();
        setTimeout(function () {
          reloadCo().then(function (ok) { toast(n + ' buổi chưa lưu được. ' + (ok ? 'Danh sách đã cập nhật lại, cô kiểm tra và duyệt lại.' : 'Kiểm tra mạng rồi bấm Tải lại.')); });
        }, 0);
      });
  }
  window.addEventListener('beforeunload', function (e) { if (conLai) { e.preventDefault(); e.returnValue = ''; } });

  function doiTrangThai(ds) {   // ds: [{id, status, reason}]
    ds.forEach(function (d) {
      coData.records.forEach(function (x) { if (x.id === d.id) { x.status = d.status; x.reason = d.reason; } });
      delete chon[d.id]; gui(d.id, d.status, d.reason);
    });
    renderCo();
  }
  function anHoanTac() { $('hoantac').hidden = true; clearTimeout(anHoanTac.h); }
  function review(ids, status, reason) {
    var cu = coData.records.filter(function (x) { return ids.indexOf(x.id) >= 0; }).map(function (x) { return { id: x.id, status: x.status, reason: x.reason || '' }; });
    if (!cu.length) return;
    doiTrangThai(cu.map(function (x) { return { id: x.id, status: status, reason: reason || '' }; }));
    $('htMsg').textContent = (status === 'Đã duyệt' ? 'Đã duyệt ' : status === 'Từ chối' ? 'Đã từ chối ' : 'Đã chuyển về chờ duyệt ') + cu.length + ' buổi';
    $('hoantac').hidden = false;
    $('htBtn').onclick = function () { anHoanTac(); doiTrangThai(cu); };
    clearTimeout(anHoanTac.h); anHoanTac.h = setTimeout(anHoanTac, 8000);
  }
  $('v-co').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.ok) review([t.dataset.ok], 'Đã duyệt');
    else if (t.id === 'duyetNhieu') { var ds = daChon(); review((ds.length ? ds : dangHien()).map(function (x) { return x.id; }), 'Đã duyệt'); }
    else if (t.dataset.loc != null) { loc = t.dataset.loc; chon = {}; renderWait(); }
    else if (t.dataset.no) { tuChoi = { id: t.dataset.no, text: '' }; renderWait(); $('lyDo').focus(); }
    else if (t.dataset.gui) guiTuChoi();
    else if (t.dataset.huy) { tuChoi = null; renderWait(); }
    else if (t.dataset.undo) review([t.dataset.undo], 'Chờ duyệt');
    else if (t.dataset.tg) {
      api('ta_status', { pw: co.pw, name: t.dataset.tg, status: t.dataset.s }).then(reloadCo).catch(function (er) { toast(er.message); });
    }
  });
  $('nSave').onclick = function () {
    var n = $('nName').value.trim(), p = $('nPw').value.trim(), btn = this;
    if (!n || p.length < 4) return toast('Cần tên và mật khẩu ít nhất 4 ký tự');
    busy(btn, true);
    api('ta_save', { pw: co.pw, name: n, tapw: p }).then(function () {
      toast('Đã lưu tài khoản ' + n); $('nName').value = ''; $('nPw').value = ''; return reloadCo();
    }).catch(function (e) { toast(e.message); }).then(function () { busy(btn, false); });
  };
  $('coOut').onclick = function () {
    if (conLai) return toast('Đang lưu, chờ một chút rồi đăng xuất.');
    anHoanTac(); chon = {}; loc = ''; tuChoi = null; co = null; save(LS_CO, null); setMode('ta'); show('v-login'); };

  // ---------- Mở trang: tự đăng nhập nếu đã ghi nhớ ----------
  var savedCo = load(LS_CO), savedTA = load(LS_TA);
  if (location.hash === '#co') setMode('co');
  // Chỉ quên đăng nhập khi sai mật khẩu / bị khoá; rớt mạng thì vẫn giữ để lần sau vào lại
  function hong(key) {
    return function (e) {
      if (/^Sai |tạm khoá/.test(e.message)) { save(key, null); toast(e.message); }
      else toast('Chưa tải được dữ liệu. Kiểm tra mạng rồi mở lại trang.');
      show('v-login');
    };
  }
  if (savedCo && location.hash === '#co') { co = savedCo; show('v-load'); api('admin', { pw: co.pw }).then(openCo).catch(hong(LS_CO)); }
  else if (savedTA) { me = savedTA; show('v-load'); api('login', { name: me.name, pw: me.pw }).then(openTA).catch(hong(LS_TA)); }
})();
