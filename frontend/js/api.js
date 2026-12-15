/* Penghubung ke backend Apps Script.
 * Menyediakan emulator `google.script.run` sehingga kode frontend lama (withSuccessHandler,
 * withFailureHandler, withUserObject, google.script.run.namaFungsi(...)) tetap jalan tanpa diubah.
 * Panggilan dikirim lewat fetch POST (text/plain = tanpa preflight CORS) ke Web App /exec.
 * API:  AppApi.call('namaFungsi', [arg1, arg2], timeoutMs) -> Promise
 */
(function () {
  const cfg = window.APP_CONFIG || {};
  const TIMEOUT = 45000;
  const inflight = new Map();
  // Fungsi "baca" aman diulang saat jaringan putus dan permintaan kembarnya digabung.
  const isRead = cfg.isRead || function (fn) { return /^(get|list|load|fetch|read|search|find|cek|check|verif|ambil|daftar)/i.test(fn); };

  async function once(fn, args, ms) {
    if (!cfg.API_URL || /GANTI_DENGAN/.test(cfg.API_URL)) throw new Error('API_URL belum diatur di config.js');
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || TIMEOUT);
    try {
      const res = await fetch(cfg.API_URL, {
        method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ fn: fn, args: args || [] }), signal: ctl.signal
      });
      if (!res.ok) throw new Error('Server membalas ' + res.status);
      const j = await res.json();
      if (!j.ok) throw new Error(j.error || 'Terjadi kesalahan di server.');
      return j.data;
    } catch (err) {
      if (err.name === 'AbortError') throw new Error('Server tidak merespons (timeout). Periksa koneksi lalu coba lagi.');
      if (err instanceof TypeError) throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
      throw err;
    } finally { clearTimeout(t); }
  }

  async function run(fn, args, ms) {
    try { return await once(fn, args, ms); }
    catch (err) {
      if (/terhubung|Server membalas 5/.test(err.message) && isRead(fn, args)) {
        await new Promise(r => setTimeout(r, 700));
        return once(fn, args, ms);
      }
      throw err;
    }
  }

  function call(fn, args, ms) {
    if (!isRead(fn, args)) return run(fn, args, ms);
    const key = fn + '|' + JSON.stringify(args || []);
    if (inflight.has(key)) return inflight.get(key);
    const p = run(fn, args, ms).finally(() => inflight.delete(key));
    inflight.set(key, p);
    return p;
  }

  /* Emulator google.script.run */
  function runner(ok, fail, user) {
    return new Proxy({}, {
      get: function (_, name) {
        if (typeof name !== 'string' || name === 'then') return undefined;
        if (name === 'withSuccessHandler') return function (f) { return runner(f, fail, user); };
        if (name === 'withFailureHandler') return function (f) { return runner(ok, f, user); };
        if (name === 'withUserObject') return function (u) { return runner(ok, fail, u); };
        return function () {
          const a = Array.prototype.slice.call(arguments);
          call(name, a).then(function (d) { if (ok) ok(d, user); },
            function (e) { if (fail) fail(e, user); else console.error(name + ':', e); });
        };
      }
    });
  }

  window.google = window.google || {};
  window.google.script = {
    run: runner(),
    host: { close: function () {}, setHeight: function () {}, setWidth: function () {}, origin: location.origin, editor: { focus: function () {} } },
    url: { getLocation: function (cb) {
      const p = {}, ps = {}; new URLSearchParams(location.search).forEach(function (v, k) { p[k] = v; (ps[k] = ps[k] || []).push(v); });
      cb({ hash: location.hash.replace(/^#/, ''), parameter: p, parameters: ps, queryString: location.search.replace(/^\?/, '') });
    } }
  };
  window.AppApi = { call: call };
})();
