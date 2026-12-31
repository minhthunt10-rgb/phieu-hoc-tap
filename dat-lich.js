// ĐẶT LỊCH PHỎNG VẤN. Trang ứng viên: dat-lich.html · Trang của Ms: dat-lich.html#co
// DL_URL = link Ứng dụng web của Apps Script (apps-script/dat-lich.gs)
var DL_URL = 'https://script.google.com/macros/s/AKfycbxt44BiqemK0ZW9NkM9w0dPpKq7KTgm0AotDDD9pAiuuU5GseZ0x8LtGAxY4xxkuErk/exec';
if (location.hostname === 'localhost') DL_URL = '/api';   // chạy thử trên máy

(function () {
  var $ = function (id) { return document.getElementById(id); };
  var K = 'gwe-dl-may', KM = 'gwe-dl-mk', KU = 'gwe-dl-mkuv', PHUT = 20;
  var may, chon = null, lich = [], cua = null, mk = '', mkuv = doc(KU) || '', msLich = [], ngayChon = [], mkChung = '', ngayXem = '', coMeet = false, hen;

  function luu(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
  function doc(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function p2(n) { return ('0' + n).slice(-2); }
  function ngayObj(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function thu(s) { return ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][ngayObj(s).getDay()]; }
  function viNgay(s) { var p = s.split('-'); return thu(s) + ', ' + p[2] + '/' + p[1]; }
  function bao(m) { $('bao').textContent = m; $('bao').hidden = false; clearTimeout(hen); hen = setTimeout(function () { $('bao').hidden = true; }, 3200); }
  function loi(id, m) { $(id).textContent = m || ''; $(id).hidden = !m; }
  function theoNgay(ds) {
    var g = {};
    ds.slice().sort(function (a, b) { return a.ngay + a.tu < b.ngay + b.tu ? -1 : 1; }).forEach(function (r) { (g[r.ngay] = g[r.ngay] || []).push(r); });
    return g;
  }
  function api(action, d) {
    d = d || {}; d.action = action;
    if (!DL_URL) return Promise.reject(new Error('Trang chưa mở. Em nhắn Zalo cho Ms nhé.'));
    return fetch(DL_URL, { method: 'POST', body: JSON.stringify(d) }).then(function (r) { return r.json(); })
      .catch(function () { throw new Error('Chưa kết nối được. Kiểm tra mạng rồi thử lại nhé.'); })
      .then(function (r) { if (!r.ok) throw new Error(r.error); return r; });
  }

  function laMeet(u) { return /^https:\/\/meet\.google\.com\//.test(u || ''); }

  // ---------- Ứng viên ----------
  function nhan(r) {
    $('cong').hidden = true; $('than').hidden = false;
    lich = r.lich; cua = r.cua;
    $('ohoi').hidden = !(r.v >= 2);   // máy chủ bản cũ chưa lưu được câu hỏi
    if (chon && !lich.some(function (x) { return x.id === chon.id && x.trong; })) chon = null;
    $('cua').hidden = !cua;
    $('tieude').textContent = cua ? 'Em đã chốt lịch' : 'Chọn lịch phỏng\u00a0vấn';
    $('dan').textContent = cua ? 'Ms hẹn gặp em trên Google Meet nhé.' : 'Lịch phỏng vấn sẽ online qua Google Meet, khoảng 20 phút. Em vui lòng bật cam, mic và vào đúng giờ nhé.';
    if (cua) {
      $('cuagio').textContent = viNgay(cua.ngay); $('cuagio').append(el('b', '', cua.tu + '–' + cua.den));
      $('cuaten').textContent = cua.ten + ' · ' + cua.sdt;
      $('cuahoi').hidden = !cua.hoi; $('cuahoi').textContent = 'Câu hỏi của em: ' + cua.hoi;
      // Link Meet chỉ hiện cho ứng viên từ 2 tiếng trước giờ hẹn
      var moLink = laMeet(cua.meet) && Date.now() >= new Date(cua.ngay + 'T' + cua.tu + ':00+07:00') - 2 * 36e5;
      $('cuameet').hidden = !moLink; $('cualink').hidden = moLink;
      if (moLink) { $('linkmeet').href = cua.meet; $('chumeet').textContent = cua.meet; }
      $('cuanhan').textContent = r.ghichu || 'Lịch phỏng vấn sẽ online qua Google Meet, em vui lòng bật cam, mic và vào đúng giờ nhé.';
      if (!$('ten').value) { $('ten').value = cua.ten; $('sdt').value = cua.sdt; }
    }
    ve();
  }
  function ve() {
    var h = $('ds'), g = theoNgay(lich), cacNgay = Object.keys(g), cuon = h.querySelector('.tuan'), x0 = cuon ? cuon.scrollLeft : 0;
    h.textContent = '';
    $('dat').hidden = !!cua;
    var con = function (ng) { return g[ng].filter(function (r) { return r.trong; }).length; };
    if (!cacNgay.some(con)) {
      var o = el('div', 'o');
      o.append(el('h2', '', 'Hiện chưa có giờ trống'), el('p', '', 'Các giờ đã kín hoặc Ms chưa mở lịch mới. Em nhắn Zalo cho Ms để được xếp thêm giờ nhé.'));
      h.append(o);
    } else {
      if (!g[ngayXem]) ngayXem = cacNgay.filter(con)[0];
      h.append(el('h2', '', 'Chọn ngày'));
      var t = el('div', 'tuan');
      cacNgay.forEach(function (ng) {
        var b = el('button'), p = ng.split('-'), n = con(ng);
        b.type = 'button'; b.setAttribute('aria-pressed', ng === ngayXem);
        b.append(thu(ng), el('b', '', p[2] + '/' + p[1]), el('small', '', n ? 'Còn ' + n + ' giờ' : 'Đã kín'));
        b.onclick = function () { ngayXem = ng; if (chon && chon.ngay !== ng) chon = null; ve(); };
        t.append(b);
      });
      h.append(t); t.scrollLeft = x0;
      [['Buổi sáng', '00:00', '12:00'], ['Buổi chiều', '12:00', '18:00'], ['Buổi tối', '18:00', '24:00']].forEach(function (k) {
        var ds = g[ngayXem].filter(function (r) { return r.tu >= k[1] && r.tu < k[2]; });
        if (!ds.length) return;
        var o = el('div', 'gio');
        ds.forEach(function (r) {
          var b = el('button'); b.type = 'button';
          if (r.trong) {
            b.textContent = r.tu; b.setAttribute('aria-pressed', !!chon && chon.id === r.id);
            b.onclick = function () { chon = r; loi('loi'); ve(); $('form').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
          } else { b.disabled = true; b.append(el('s', '', r.tu), el('small', '', 'Đã kín')); }
          o.append(b);
        });
        h.append(el('h3', '', k[0]), o);
      });
    }
    $('form').hidden = !chon;
    $('dat').className = chon ? 'dat' : 'dat mot';
    if (chon) $('chon').textContent = chon.tu + '–' + chon.den + ', ' + viNgay(chon.ngay);
  }
  function tai() {
    return api('xem', { may: may, mk: mkuv }).then(nhan).catch(function (e) {
      if (/mật khẩu|chưa mở/.test(e.message)) { hoiMk(mkuv ? e.message : ''); return; }
      if (!lich.length) { $('ds').textContent = ''; $('ds').append(el('p', 'o loi', e.message)); }
    });
  }
  function dangXem() { return !document.hidden && !$('chot').disabled && $('cong').hidden; }
  function hoiMk(m) { $('than').hidden = true; $('cong').hidden = false; loi('loicong', m); }
  function moUV() {
    $('cong').onsubmit = function (e) {
      e.preventDefault();
      var b = $('cong').querySelector('button'); mkuv = $('mkuv').value.trim(); b.disabled = true; loi('loicong');
      api('xem', { may: may, mk: mkuv }).then(function (r) { luu(KU, mkuv); nhan(r); })
        .catch(function (er) { mkuv = ''; loi('loicong', er.message); }).then(function () { b.disabled = false; });
    };
    may = doc(K);
    if (!may) { may = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); luu(K, may); }
    tai();
    setInterval(function () { if (dangXem()) tai(); }, 30000);
    document.addEventListener('visibilitychange', function () { if (dangXem()) tai(); });
    $('form').onsubmit = function (e) {
      e.preventDefault(); if (!chon) return;
      var b = $('chot'); b.disabled = true; b.textContent = 'Đang chốt…'; loi('loi');
      api('dat', { id: chon.id, ten: $('ten').value, sdt: $('sdt').value, hoi: $('hoi').value, may: may, mk: mkuv }).then(function (r) {
        $('bao').hidden = true; chon = null; nhan(r); scrollTo({ top: 0, behavior: 'smooth' });
      }).catch(function (er) {
        loi('loi', er.message);
        return tai().then(function () { if (!chon) bao(er.message); });
      }).then(function () { b.disabled = false; b.textContent = 'Chốt lịch'; });
    };
  }

  // ---------- Ms ----------
  function nhanMs(r) {
    msLich = r.lich; coMeet = r.v >= 2;
    if (document.activeElement !== $('note')) $('note').value = r.ghichu;
    $('vao').hidden = true; $('trong').hidden = false;
    mkChung = r.mkuv; if (document.activeElement !== $('mkchung')) $('mkchung').value = mkChung;
    var sap = msLich.filter(function (x) { return !x.qua; }), d = sap.filter(function (x) { return x.dat; }).length;
    $('dem').textContent = sap.length ? d + ' bạn đã chốt, còn ' + (sap.length - d) + ' giờ trống.' : 'Chưa có giờ nào đang mở. Ms chọn ngày và khoảng giờ bên dưới để mở.';
    var h = $('dsms'); h.textContent = '';
    nhom(h, sap);
    var qua = msLich.filter(function (x) { return x.qua && x.dat; });
    if (qua.length) { var de = el('details'); de.append(el('summary', '', 'Lịch đã qua (' + qua.length + ')')); nhom(de, qua); h.append(de); }
    xemTruoc();
  }
  function chepTin(t) {
    navigator.clipboard.writeText(t).then(function () { bao('Đã chép, Ms dán vào Zalo.'); }, function () { prompt('Ms chép tin này:', t); });
  }
  function tinMeet(r) {
    return 'Chào ' + r.ten + ', Ms gửi em link phỏng vấn trợ giảng nhé.\n\nThời gian: ' + r.tu + '–' + r.den + ', ' + viNgay(r.ngay) +
      '\nHình thức: online qua Google Meet\nLink vào phòng: ' + r.meet +
      '\n\nĐến giờ hẹn, em bấm vào link rồi chờ Ms duyệt vào phòng. Em vui lòng bật cam, mic và vào đúng giờ giúp Ms nhé.\n\nNếu bận đột xuất, em nhắn Ms sớm để đổi giờ. Hẹn gặp em!';
  }
  function nhom(h, ds) {
    var g = theoNgay(ds);
    Object.keys(g).forEach(function (ng) {
      h.append(el('h3', '', viNgay(ng)));
      g[ng].forEach(function (r) {
        var o = el('div', 'dong' + (r.dat ? ' co' : ''));
        var tt = el('span', r.dat ? '' : 'mu', r.dat ? r.ten + ' · ' + r.sdt : 'Còn trống');
        if (r.dat && r.hoi) tt.append(el('small', '', 'Hỏi: ' + r.hoi));
        if (laMeet(r.meet)) {
          var sm = el('small'), a = el('a', '', 'Vào Google Meet'); a.href = r.meet; a.target = '_blank'; a.rel = 'noopener';
          sm.append(a); tt.append(sm);
          if (!r.qua) {
            var bc = el('button', 'tao chep', 'Chép tin nhắn'); bc.setAttribute('aria-label', 'Chép tin nhắn gửi ' + r.ten);
            bc.onclick = function () { chepTin(tinMeet(r)); };
            tt.append(bc);
          }
        }
        o.append(el('time', '', r.tu + '–' + r.den), tt);
        if (r.dat && !r.qua && !r.meet && coMeet) {
          var bm = el('button', 'tao', 'Tạo link Meet');
          bm.onclick = function () { bm.disabled = true; goi('taomeet', { id: r.id }, 'Đã tạo link Meet.').then(function () { bm.disabled = false; }); };
          o.append(bm);
        }
        if (!r.qua) {
          var b = el('button', '', r.dat ? 'Hủy lịch' : 'Đóng');
          b.setAttribute('aria-label', b.textContent + ' ' + r.tu + ' ' + viNgay(ng));
          b.onclick = function () {
            if (r.dat && !confirm('Hủy lịch của ' + r.ten + '? Giờ này sẽ trống lại, Ms nhớ nhắn cho bạn ấy.')) return;
            b.disabled = true; goi(r.dat ? 'tra' : 'dong', r.dat ? { id: r.id } : { ids: [r.id] }).then(function (ok) { if (!ok) b.disabled = false; });
          };
          o.append(b);
        }
        h.append(o);
      });
    });
  }
  function goi(a, d, m) {
    d = d || {}; d.pw = mk;
    return api(a, d).then(function (r) { nhanMs(r); if (m) bao(typeof m === 'function' ? m(r) : m); return true; })
      .catch(function (e) { bao(e.message); return false; });
  }
  function m2(s) { return +s.slice(0, 2) * 60 + +s.slice(3); }
  function g2(m) { return p2(Math.floor(m / 60)) + ':' + p2(m % 60); }
  function xemTruoc() {
    var a = m2($('tu').value), b = m2($('den').value), n = +$('nghi').value, t = [];
    for (var m = a; m + PHUT <= b; m += PHUT + n) t.push(g2(m));
    $('xemtruoc').textContent = !t.length ? 'Giờ kết thúc phải sau giờ bắt đầu ít nhất 20 phút.' : 'Mỗi ngày ' + t.length + ' lịch: ' + t.join(', ') + '.';
    $('nutmo').disabled = !t.length || !ngayChon.length;
  }
  function moMs() {
    $('uv').hidden = true; $('ms').hidden = false; document.body.className = 'co'; $('tieude').textContent = 'Lịch phỏng vấn'; $('dan').textContent = 'Trang riêng của Ms: mở giờ rảnh và xem ai đã chọn.'; document.title = 'Lịch phỏng vấn (Ms)';
    for (var m = 7 * 60; m <= 22 * 60; m += 10) { $('tu').add(new Option(g2(m))); $('den').add(new Option(g2(m))); }
    $('tu').value = '14:00'; $('den').value = '16:00';
    for (var i = 0; i < 14; i++) (function () {
      var d = new Date(); d.setDate(d.getDate() + i);
      var s = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), b = el('button');
      b.type = 'button'; b.setAttribute('aria-pressed', false); b.setAttribute('aria-label', viNgay(s));
      b.append(el('b', '', d.getDay() ? 'T' + (d.getDay() + 1) : 'CN'), d.getDate() + '/' + (d.getMonth() + 1));
      b.onclick = function () {
        var k = ngayChon.indexOf(s); k < 0 ? ngayChon.push(s) : ngayChon.splice(k, 1);
        b.setAttribute('aria-pressed', k < 0); xemTruoc();
      };
      $('ngay').append(b);
    })();
    ['tu', 'den', 'nghi'].forEach(function (x) { $(x).onchange = xemTruoc; });
    xemTruoc();
    $('mo').onsubmit = function (e) {
      e.preventDefault(); $('nutmo').disabled = true; $('nutmo').textContent = 'Đang mở…';
      goi('mo', { ngay: ngayChon, tu: $('tu').value, den: $('den').value, nghi: $('nghi').value }, function (r) {
        return r.them ? 'Đã mở ' + r.them + ' lịch.' : 'Không mở thêm: các giờ này đã có sẵn hoặc đã qua.';
      }).then(function (ok) {
        if (ok) { ngayChon = []; document.querySelectorAll('#ngay button').forEach(function (b) { b.setAttribute('aria-pressed', false); }); }
        $('nutmo').textContent = 'Mở lịch'; xemTruoc();
      });
    };
    $('fnote').onsubmit = function (e) { e.preventDefault(); $('note').blur(); goi('ghichu', { ghichu: $('note').value }, 'Đã lưu lời nhắn.'); };
    $('lai').onclick = function () { goi('co', {}, 'Đã tải lại.'); };
    $('fmkuv').onsubmit = function (e) { e.preventDefault(); goi('doimkuv', { moi: $('mkchung').value }, 'Đã lưu mật khẩu trợ giảng.'); };
    $('fmkco').onsubmit = function (e) {
      e.preventDefault(); var m = $('mkmoi').value;
      if (m !== $('mkmoi2').value) return bao('Hai lần nhập chưa giống nhau.');
      goi('doimkco', { moi: m }, function () { mk = m; luu(KM, m); $('fmkco').reset(); return 'Đã đổi mật khẩu của Ms.'; });
    };
    $('chep').onclick = function () {
      if (!mkChung) { $('mkchung').focus(); return bao('Ms đặt mật khẩu trợ giảng trước nhé.'); }
      var t = 'Chào em, Ms đã xem CV và muốn trò chuyện thêm với em về vị trí trợ giảng. Buổi phỏng vấn online qua Google Meet, khoảng 20 phút.\n\nEm bấm vào link này để chọn giờ phù hợp với em nhé:\n' + location.href.split('#')[0] + '\nMật khẩu: ' + mkChung + '\n\nGiờ nào đã có bạn chọn thì sẽ không bấm được nữa. Nếu không có giờ nào hợp, em nhắn lại cho Ms nhé.\n\nĐến giờ hẹn, em vui lòng bật cam, mic và vào đúng giờ giúp Ms nhé.';
      chepTin(t);
    };
    function vao(p, im) {
      return api('co', { pw: p }).then(function (r) { mk = p; luu(KM, p); nhanMs(r); })
        .catch(function (e) { if (/mật khẩu/.test(e.message)) luu(KM, null); if (!im || !/Sai/.test(e.message)) loi('loimk', e.message); });
    }
    $('vao').onsubmit = function (e) { e.preventDefault(); loi('loimk'); vao($('mk').value); };
    if (doc(KM)) vao(doc(KM), true);
  }

  if (location.hash === '#co') moMs(); else moUV();
  addEventListener('hashchange', function () { location.reload(); });
})();
