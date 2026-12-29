/* ================= ĐỒNG BỘ NHIỀU MÁY – Google Sheet "Quản lý học sinh" =================
   Mỗi trang vẫn lưu trong máy (localStorage) như cũ để mất mạng vẫn dùng được;
   sync.js đưa thay đổi lên Sheet chung và lấy thay đổi của máy khác về.
   - Mỗi bản ghi có id + updated (mốc giờ sửa). Bản sửa sau cùng thắng.
   - Xoá = gửi "bia mộ" {id, deleted:1} để máy khác cũng xoá.
   - HS trùng tên giữa các máy được gộp vào 1 id (id trên Sheet).
   SYNC_URL trống = chế độ thử: "máy chủ" giả nằm trong localStorage của trình duyệt. */
var SYNC_URL = 'https://script.google.com/macros/s/AKfycbyTeTQOBHySLBjd1FTP5st8gnoOdeK92T2gXVAsjWSyVsH4mxZkIDnXtlwO6p6MRQya/exec';

try { if (location.hostname === 'localhost' && localStorage.getItem('gwe-sync-demo')) SYNC_URL = ''; } catch (e) {} // thử trên máy
(function () {
  const CODE_KEY = window.SYNC_CODE_KEY || 'gwe-sync-code', /* trang kiểm tra bài dùng vé riêng gwe-kt-code */ DEMO_KEY = 'gwe-sync-demo-server';
  const nameKey = n => String(n || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
  const getCode = () => { try { return localStorage.getItem(CODE_KEY) || ''; } catch (e) { return ''; } };
  const setCode = c => { try { c ? localStorage.setItem(CODE_KEY, c) : localStorage.removeItem(CODE_KEY); } catch (e) {} };

  /* ---------- "máy chủ" giả cho chế độ thử (cùng luật với Apps Script) ---------- */
  function demoCall(d) {
    let srv = {}; try { srv = JSON.parse(localStorage.getItem(DEMO_KEY) || '{}'); } catch (e) {}
    if (/link/i.test(d.action)) { // link khảo từ ngắn (giống Apps Script)
      const L = srv.__links = srv.__links || {}, x = L[d.id], done = o => { localStorage.setItem(DEMO_KEY, JSON.stringify(srv)); return Promise.resolve(o); };
      if (d.action === 'putLink') { if (x) return done({ ok: false, code: 'dup' }); L[d.id] = { de: d.de, kq: '' }; return done({ ok: true }); }
      if (d.action === 'getLink') return done(x ? { ok: true, de: x.de, kq: x.kq || null } : { ok: false, code: 'nolink' });
      if (d.action === 'submitLink') { if (!x) return done({ ok: false, code: 'nolink' }); if (!x.kq) x.kq = { a: d.a, at: d.at }; return done({ ok: true }); }
      if (d.action === 'linkResults') return done({ ok: true, items: Object.keys(L).filter(k => L[k].kq).map(k => ({ id: k, de: L[k].de, kq: L[k].kq })) });
    }
    if (/^tg/.test(d.action)) { // tài khoản trợ giảng (giống Apps Script, mật khẩu để nguyên vì chỉ là thử)
      const T = srv.__tg = srv.__tg || {}, u = String(d.user || '').toLowerCase().replace(/\s+/g, ''), done = o => { localStorage.setItem(DEMO_KEY, JSON.stringify(srv)); return Promise.resolve(o); };
      const lastCo = k => { const c = Object.keys(T).filter(x => T[x].role === 'co' && T[x].on); return c.length === 1 && c[0] === k; };
      if (d.action === 'tgLogin') { const a = T[u]; const kt = d.khu === 'kt' && a && a.role !== 'co' && a.pwKt; if (!a || (kt ? a.pwKt : a.pw) !== d.pw) return done({ ok: false, code: 'wrong' }); if (!a.on) return done({ ok: false, code: 'off' });
        return done({ ok: true, user: u, ten: a.ten, role: a.role, token: (kt ? 'kt:' : 'tg:') + u + ':' + '0'.repeat(32) }); }
      if (d.action === 'tgList') return done({ ok: true, coKt: true, items: Object.keys(T).map(k => ({ user: k, ten: T[k].ten, on: T[k].on, at: T[k].at, role: T[k].role, hs: T[k].hs || [], kt: !!T[k].pwKt })) });
      if (d.action === 'tgSave') { const a = T[u]; if (!a && String(d.pw || '').length < 6) return done({ ok: false, error: 'Mật khẩu cần ít nhất 6 ký tự.' });
        const role = d.role || (a && a.role) || 'tg';
        if (a && (d.on === false || role !== 'co') && lastCo(u)) return done({ ok: false, error: 'Đây là tài khoản Cô duy nhất – tạo thêm 1 tài khoản Cô khác trước rồi mới tắt/đổi quyền.' });
        const pM = d.pw || (a && a.pw), pK = d.pwKt || (a && a.pwKt) || ''; if (pK && pK === pM) return done({ ok: false, error: 'Mật khẩu ghi phiếu và mật khẩu kiểm tra bài phải khác nhau.' });
        T[u] = { pwKt: pK, ten: d.ten || (a && a.ten) || u, pw: d.pw || (a && a.pw), on: d.on !== false, at: a ? a.at : new Date().toISOString(), role, hs: Array.isArray(d.hs) ? d.hs : ((a && a.hs) || []) }; return done({ ok: true }); }
      if (d.action === 'tgDel') { if (lastCo(u)) return done({ ok: false, error: 'Đây là tài khoản Cô duy nhất – không xoá được.' }); delete T[u]; return done({ ok: true }); }
    }
    if (/^kt:/.test(getCode()) && !/^kt(Tim|Luu)$/.test(d.action)) return Promise.resolve({ ok: false, code: 'badcode' }); // vé kiểm tra bài không kéo/gửi được phiếu
    const T = srv.__tg || {}, tgm = /^tg:([^:]+):/.exec(getCode()), acc = tgm ? T[tgm[1]] : null;
    if (d.action === 'pull' || d.action === 'push') {
      if (tgm) { if (!acc || !acc.on) return Promise.resolve({ ok: false, code: 'badcode' }); }
      else if (Object.values(T).some(a => a.role === 'co' && a.on)) return Promise.resolve({ ok: false, code: 'badcode' }); // đã có tài khoản Cô → mã nhóm trần hết dùng
    }
    const isTg = acc && acc.role !== 'co', S = {}; if (isTg) (acc.hs || []).forEach(id => S[id] = 1);
    if (d.action === 'pull') {
      const data = {}; Object.keys(srv).forEach(k => { if (k.indexOf('__') !== 0) data[k] = Object.values(srv[k]).filter(r => !isTg || (!r.deleted && (k === 'students' ? S[r.id] : S[r.studentId]))); });
      return Promise.resolve({ ok: true, data });
    }
    if (isTg) { // trợ giảng: chỉ sửa HS được giao; HS mới tự giao
      const it = d.items || {}, ex = k => (srv[k] || {});
      const own = o => o.tgUser ? o.tgUser === tgm[1] : !!o.tg && o.tg === acc.ten; // phiếu do chính TG này ghi
      it.students = (it.students || []).filter(r => { if (r.deleted && Object.values(ex('sessions')).some(x => !x.deleted && x.studentId === r.id && !own(x))) return false;
        if (S[r.id]) return true; const o = ex('students')[r.id]; if (!r.deleted && (!o || o.deleted)) { S[r.id] = 1; acc.hs = (acc.hs || []).concat(r.id); return true; } return false; });
      Object.keys(it).forEach(k => { if (k !== 'students') it[k] = it[k].filter(r => { const o = ex(k)[r.id]; if (o && !o.deleted && !S[o.studentId]) return false;
        if (k === 'sessions') { const td = new Date(), t = td.getFullYear() + '-' + String(td.getMonth() + 1).padStart(2, '0') + '-' + String(td.getDate()).padStart(2, '0');
          const cd = Number(o && o.created) > 1e12 ? new Date(Number(o.created)) : null, cs = cd ? cd.getFullYear() + '-' + String(cd.getMonth() + 1).padStart(2, '0') + '-' + String(cd.getDate()).padStart(2, '0') : '';
          const co = o && !o.deleted && !own(o) && !o.tgUser && !o.tg && (cs === t || o.fDate === t); // phiếu cô lưu hôm nay: TG sửa được, không xoá
          if (o && !o.deleted && !own(o) && !(co && !r.deleted)) return false;
          if (co) { delete r.tgUser; delete r.tg; r.tgSua = acc.ten; } else if (!r.deleted) { r.tgUser = tgm[1]; r.tg = acc.ten; } }
        return r.deleted ? true : !!S[r.studentId]; }); });
    }
    let saved = 0;
    Object.keys(d.items || {}).forEach(k => {
      srv[k] = srv[k] || {};
      d.items[k].forEach(r => { const o = srv[k][r.id]; if (o && o.updated > r.updated) return;
        srv[k][r.id] = r.deleted ? { id: r.id, deleted: 1, updated: r.updated } : r; saved++; });
    });
    localStorage.setItem(DEMO_KEY, JSON.stringify(srv));
    return new Promise(res => setTimeout(() => res({ ok: true, saved }), 250));
  }
  function call(d) {
    if (!SYNC_URL) return demoCall(d);
    return fetch(SYNC_URL, { method: 'POST', body: JSON.stringify({ ...d, code: getCode() }) }).then(r => r.json());
  }
  window.syncCall = call; // link khảo từ ngắn (khao-tu.js, lam-khao-tu.html)

  /* opts: app, cols[], get(col)→mảng, set(col,mảng), save(), onChange(), remap(cũ,mới) */
  window.createSync = function (opts) {
    const DEL_KEY = 'gwe-sync-del-' + opts.app, KNOWN_KEY = 'gwe-sync-known-' + opts.app;
    let dels = {}, known = {};
    try { dels = JSON.parse(localStorage.getItem(DEL_KEY) || '{}'); } catch (e) {}
    try { known = JSON.parse(localStorage.getItem(KNOWN_KEY) || '{}'); } catch (e) {}
    const keep = () => { try { localStorage.setItem(DEL_KEY, JSON.stringify(dels)); localStorage.setItem(KNOWN_KEY, JSON.stringify(known)); } catch (e) {} };
    let running = false, again = false, timer = null, state = 'idle', lastOk = 0, pulled = false;
    let PRUNE = false; try { const a = JSON.parse(localStorage.getItem('gwe-tg') || 'null'); PRUNE = !!(a && a.role !== 'co'); } catch (e) {}

    /* ---------- nút trạng thái trên đầu trang ---------- */
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sync-btn';
    (document.querySelector('header.app') || document.body).appendChild(btn);
    btn.onclick = () => {
      if (SYNC_URL && !getCode()) { askCode(); return; }
      if (state === 'badcode') { askCode(); return; }
      run(true);
    };
    function show(s, txt) { state = s; btn.dataset.s = s; btn.textContent = txt; }
    // Từ 28/11/2026: không nhập mã nhóm nữa – mọi máy đăng nhập bằng tài khoản ở tro-giang.html
    function askCode() {
      const ve = (location.pathname.split('/').pop() || 'index.html');
      location.href = 'tro-giang.html?het=1&ve=' + encodeURIComponent(ve);
    }
    const hhmm = t => new Date(t).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

    function pendingList() {
      const items = {}; let n = 0;
      opts.cols.forEach(col => {
        const kn = known[col] || {}, list = [];
        opts.get(col).forEach(r => {
          if (!r.updated) r.updated = Number(r.created) || 1;
          if (!(r.id in kn) || r.updated > kn[r.id]) list.push(r);
        });
        Object.keys(dels[col] || {}).forEach(id => list.push({ id, deleted: 1, updated: dels[col][id] }));
        if (list.length) { items[col] = list; n += list.length; }
      });
      return { items, n };
    }

    function merge(data) {
      let changed = false;
      opts.cols.forEach(col => {
        const remote = data[col] || [], prev = known[col] || {}, kn = known[col] = {};
        let arr = opts.get(col).slice();
        remote.forEach(r => {
          kn[r.id] = r.updated || 0;
          if ((dels[col] || {})[r.id]) return; // máy này đã xoá, chờ gửi
          const i = arr.findIndex(x => x.id === r.id), l = arr[i];
          if (r.deleted) { if (l && (l.updated || 0) <= r.updated) { arr.splice(i, 1); changed = true; } return; }
          if (!l) {
            // HS trùng tên mà máy này chưa từng gửi lên → gộp vào id trên Sheet
            if (col === 'students') {
              const j = arr.findIndex(x => nameKey(x.name) === nameKey(r.name) && !remote.some(y => y.id === x.id));
              if (j >= 0) { const old = arr[j].id; arr[j] = { ...arr[j], ...r }; remapAll(old, r.id); changed = true; return; }
            }
            arr.push(r); changed = true; return;
          }
          if (r.updated > (l.updated || 0)) { arr[i] = r; changed = true; }
        });
        // máy trợ giảng: HS cô thôi giao (đã từng đồng bộ mà Sheet không gửi về nữa) → bỏ khỏi máy; bản đang sửa chưa gửi thì giữ
        if (PRUNE) {
          const rid = {}; remote.forEach(r => rid[r.id] = 1);
          const n0 = arr.length; arr = arr.filter(x => rid[x.id] || !(x.id in prev) || (x.updated || 0) > prev[x.id]);
          if (arr.length !== n0) changed = true;
        }
        opts.set(col, arr);
      });
      return changed;
    }
    function remapAll(oldId, newId) {
      opts.cols.forEach(col => { if (col !== 'students') opts.get(col).forEach(x => { if (x.studentId === oldId) { x.studentId = newId; x.updated = Date.now(); } }); });
      opts.remap && opts.remap(oldId, newId);
    }

    async function run(manual) {
      if (SYNC_URL && !getCode()) { show('nocode', '🔑 Đăng nhập'); askCode(); return; }
      if (running) { again = true; return; }
      running = true; show('busy', '⏳ Đang đồng bộ…');
      try {
        const p = await call({ action: 'pull' });
        if (!p.ok) throw p;
        const changed = merge(p.data || {}); pulled = true;
        const { items, n } = pendingList();
        if (n) {
          const r = await call({ action: 'push', items });
          if (!r.ok) throw r;
          Object.keys(items).forEach(col => {
            known[col] = known[col] || {};
            items[col].forEach(x => { known[col][x.id] = x.updated; if (x.deleted && dels[col]) delete dels[col][x.id]; });
          });
        }
        keep(); opts.save();
        if (changed) opts.onChange && opts.onChange();
        lastOk = Date.now();
        show('ok', (SYNC_URL ? '☁️ Đã đồng bộ ' : '🧪 Chế độ thử · ') + hhmm(lastOk));
        if (manual) toast(n ? `Đã gửi ${n} thay đổi lên Sheet` : 'Dữ liệu đã khớp với Sheet chung');
      } catch (e) {
        if (e && e.code === 'badcode') { setCode(''); try { localStorage.removeItem('gwe-tg'); } catch (x) {} show('badcode', '🔑 Đăng nhập lại'); askCode(); }
        else { const n = pendingList().n; show('err', n ? `⚠️ ${n} thay đổi chờ gửi` : '⚠️ Chưa nối được Sheet');
          if (manual) toast('Chưa gửi được (mất mạng?) – phiếu vẫn lưu trong máy, có mạng web tự gửi lại'); console.warn(e); }
      } finally {
        running = false;
        if (again) { again = false; run(); }
      }
    }
    const soon = () => { clearTimeout(timer); timer = setTimeout(run, 1200); };

    setTimeout(run, 300);
    setInterval(() => { if (document.visibilityState === 'visible') run(); }, 60000);
    addEventListener('online', () => run());
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - lastOk > 20000) run(); });
    show('busy', '⏳ Đang đồng bộ…');

    return {
      /* gọi sau khi thêm/sửa 1 bản ghi */
      touch(col, rec) { rec.updated = Date.now(); soon(); },
      /* gọi sau khi xoá 1 bản ghi khỏi mảng của trang */
      remove(col, id) { (dels[col] = dels[col] || {})[id] = Date.now(); keep(); soon(); },
      now: () => run(true),
      pending: () => pendingList().n,
      get ready() { return pulled; }
    };
  };
})();
