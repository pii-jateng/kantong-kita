/* Riwayat browser (History API) untuk aplikasi satu halaman:
 *  - tombol Kembali (HP / browser) menutup jendela (modal) atau menu yang terbuka lebih dulu,
 *    lalu kembali ke halaman sebelumnya, BUKAN langsung keluar aplikasi;
 *  - alamat bisa dibagikan (#/halaman) dan dibuka langsung (deep link);
 *  - di aplikasi terpasang (standalone), dari halaman awal tekan Kembali dua kali untuk keluar.
 * Semua operasi riwayat diantrekan karena history.back() bersifat asinkron (mencegah entri ganda).
 *
 * Pemakaian:
 *   const first = NavHistory.init({
 *     home:     { name: 'home' },                       // route halaman awal
 *     toHash:   r => '#/' + r.name,                      // route -> hash
 *     fromHash: h => ({ name: h.replace(/^#\/?/, '') || 'home' }),   // hash -> route
 *     onRoute:  (route, fromPop) => showPage(route),     // dipanggil saat pengguna menekan Kembali/Maju
 *   });
 *   showPage(first);                                     // render halaman awal (dari alamat atau home)
 *   NavHistory.push(route);   showPage(route);           // pindah halaman baru (mis. di fungsi go())
 *   NavHistory.replace(route);                           // ganti entri tanpa menambah (mis. ganti tab)
 *   const h = NavHistory.overlay(closeFn);               // saat jendela/menu DIBUKA; closeFn(fromPop) menutupnya
 *   NavHistory.release(h);                               // saat jendela/menu DITUTUP lewat tombol di layar
 *   NavHistory.watchClass('.modal, .drawer', 'open');    // otomatis untuk elemen yang mendapat/melepas kelas 'open'
 *   NavHistory.reset();                                  // saat logout
 */
(function () {
  const NH = {}, Q = [], overlays = [];
  let busy = false, timer = 0, on = false, cfg = null, cur = null, guardAt = 0;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const safe = f => { try { f(); } catch (e) {} };

  function run() {
    if (busy) return;
    const o = Q.shift(); if (!o) return;
    if (o.t === 'push') safe(() => history.pushState({ r: o.r }, '', cfg.toHash(o.r)));
    else if (o.t === 'replace') safe(() => history.replaceState({ r: o.r }, '', cfg.toHash(o.r)));
    else if (o.t === 'overlay') safe(() => history.pushState({ o: 1, r: cur }, '', location.href));
    else if (o.t === 'back') { busy = true; safe(() => history.go(-o.n)); timer = setTimeout(done, 700); return; }
    run();
  }
  function done() { clearTimeout(timer); busy = false; run(); }
  function add(o) { if (on) { Q.push(o); run(); } }

  function closeAllSilently() {                 // dipakai sebelum pindah halaman
    const n = overlays.length; if (!n) return;
    while (overlays.length) { const o = overlays.pop(); safe(() => o.close(true)); }
    add({ t: 'back', n: n });
  }

  NH.init = function (c) {
    cfg = c; cur = c.home;
    let first = c.home;
    safe(() => {
      const hr = c.fromHash(location.hash), isHome = !hr || cfg.toHash(hr) === cfg.toHash(c.home);
      if (standalone()) { history.replaceState({ g: 1 }, '', cfg.toHash(c.home)); history.pushState({ r: c.home }, '', cfg.toHash(c.home)); }
      else history.replaceState({ r: c.home }, '', cfg.toHash(c.home));
      if (!isHome) { history.pushState({ r: hr }, '', cfg.toHash(hr)); first = hr; }
    });
    cur = first; on = true;
    return first;
  };
  NH.push = function (r) { closeAllSilently(); cur = r; add({ t: 'push', r: r }); };
  NH.replace = function (r) { cur = r; add({ t: 'replace', r: r }); };
  NH.overlay = function (close) { const h = { close: close }; overlays.push(h); add({ t: 'overlay' }); return h; };
  NH.release = function (h) {
    const i = overlays.indexOf(h); if (i < 0) return;     // sudah ditutup lewat tombol Kembali
    overlays.splice(i, 1); add({ t: 'back', n: 1 });
  };
  NH.reset = function () { on = false; Q.length = 0; overlays.length = 0; busy = false; clearTimeout(timer); };
  NH.count = () => overlays.length;

  NH.watchClass = function (selector, cls) {
    cls = cls || 'on';
    const reg = el => { if (!el._nh && el.classList.contains(cls)) el._nh = NH.overlay(() => { el._nh = null; el.classList.remove(cls); }); };
    const unreg = el => { if (el._nh) { const h = el._nh; el._nh = null; NH.release(h); } };
    new MutationObserver(ms => {
      ms.forEach(m => {
        if (m.type === 'attributes') { const el = m.target; if (el.matches && el.matches(selector)) (el.classList.contains(cls) ? reg : unreg)(el); }
        else {
          m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches(selector)) reg(n); n.querySelectorAll && n.querySelectorAll(selector).forEach(reg); } });
          m.removedNodes.forEach(n => { if (n.nodeType === 1) { if (n._nh) unreg(n); n.querySelectorAll && n.querySelectorAll(selector).forEach(unreg); } });
        }
      });
    }).observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
  };

  window.addEventListener('popstate', function (ev) {
    if (busy) { done(); return; }                // popstate hasil history.go() kita sendiri
    if (!on) return;
    const st = ev.state || {};
    if (st.g) {                                  // dasar riwayat aplikasi terpasang: tekan dua kali untuk keluar
      if (Date.now() - guardAt < 2500) { history.back(); return; }
      guardAt = Date.now();
      window.dispatchEvent(new CustomEvent('nav-exit-hint'));
      safe(() => history.pushState({ r: cfg.home }, '', cfg.toHash(cfg.home)));
      if (cur && cfg.toHash(cur) !== cfg.toHash(cfg.home)) { cur = cfg.home; cfg.onRoute(cfg.home, true); }
      return;
    }
    if (overlays.length) { const o = overlays.pop(); safe(() => o.close(true)); return; }   // Kembali = tutup jendela/menu
    cur = st.r || cfg.fromHash(location.hash) || cfg.home;
    cfg.onRoute(cur, true);
  });

  window.NavHistory = NH;
})();
