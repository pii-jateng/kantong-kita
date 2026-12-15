/* PWA: tombol pasang aplikasi, pita offline, dan registrasi service worker.
 * - Elemen apa pun dengan atribut [data-install] otomatis menjadi tombol "Pasang aplikasi"
 *   (disembunyikan bila tidak perlu). Bila tidak ada satu pun, dibuat spanduk kecil otomatis.
 * - Teks bisa diganti lewat APP_CONFIG.texts.
 */
(function () {
  const T = Object.assign({
    offline: 'Anda sedang offline. Data terakhir tetap ditampilkan.', online: 'Kembali online.',
    install: 'Pasang aplikasi', installed: 'Aplikasi berhasil dipasang.', exitHint: 'Tekan Kembali sekali lagi untuk keluar',
    iosTitle: 'Pasang aplikasi', iosSteps: ['Buka halaman ini di <b>Safari</b>.', 'Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).', 'Pilih <b>Tambahkan ke Layar Utama</b>, lalu ketuk <b>Tambah</b>.'],
    otherHelp: 'Buka menu browser (⋮) lalu pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.', close: 'Mengerti'
  }, (window.APP_CONFIG && window.APP_CONFIG.texts) || {});
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferred = null, banner = null;

  const css = document.createElement('style');
  css.textContent = '.pwa-offline{position:fixed;top:0;left:0;right:0;z-index:99999;display:flex;justify-content:center;padding:calc(6px + env(safe-area-inset-top)) 12px 6px;background:#92400e;color:#fff;font:600 12.5px/1.4 system-ui,sans-serif;transform:translateY(-110%);transition:transform .25s}.pwa-offline.on{transform:none}' +
    '.pwa-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99999;background:#111827;color:#fff;padding:10px 16px;border-radius:12px;font:600 13px/1.4 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3);max-width:calc(100vw - 32px)}' +
    '.pwa-banner{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:99990;display:flex;gap:8px;align-items:center;background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:8px 8px 8px 14px;box-shadow:0 10px 30px rgba(0,0,0,.18);font:600 13px system-ui,sans-serif}.pwa-banner button{font:inherit;border:0;border-radius:10px;padding:9px 14px;cursor:pointer}.pwa-banner .go{background:var(--pwa-color,#2457d6);color:#fff}.pwa-banner .x{background:transparent;color:#6b7280;padding:9px}' +
    '.pwa-modal{position:fixed;inset:0;z-index:99995;display:grid;place-items:center;background:rgba(0,0,0,.5);padding:20px}.pwa-modal>div{background:#fff;color:#111827;border-radius:18px;padding:22px;max-width:380px;font:14px/1.5 system-ui,sans-serif}.pwa-modal h3{margin:0 0 10px}.pwa-modal ol{padding-left:18px;display:grid;gap:8px}.pwa-modal button{margin-top:16px;width:100%;border:0;border-radius:10px;padding:11px;background:#2457d6;color:#fff;font:600 14px system-ui;cursor:pointer}';
  document.head.appendChild(css);

  function toast(msg) { const e = document.createElement('div'); e.className = 'pwa-toast'; e.textContent = msg; document.body.appendChild(e); setTimeout(() => e.remove(), 2600); }
  window.PwaToast = toast;

  const bar = document.createElement('div'); bar.className = 'pwa-offline'; bar.setAttribute('role', 'status'); bar.textContent = T.offline;
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(bar); paintNet(); paintInstall(); });
  function paintNet() { bar.classList.toggle('on', !navigator.onLine); }
  window.addEventListener('offline', paintNet);
  window.addEventListener('online', function () { paintNet(); toast(T.online); window.dispatchEvent(new CustomEvent('app-online')); });
  window.addEventListener('nav-exit-hint', function () { toast(T.exitHint); });

  function canInstall() { return !standalone() && (!!deferred || isIOS); }
  function paintInstall() {
    const els = document.querySelectorAll('[data-install]');
    els.forEach(el => { el.hidden = !canInstall(); el.style.display = canInstall() ? '' : 'none'; });
    if (!els.length) {
      let dismissed = 0; try { dismissed = +localStorage.getItem('pwa_dismiss') || 0; } catch (e) {}
      if (canInstall() && Date.now() - dismissed > 7 * 864e5) {
        if (!banner) {
          banner = document.createElement('div'); banner.className = 'pwa-banner';
          banner.innerHTML = '<span></span><button class="go" type="button"></button><button class="x" type="button" aria-label="Tutup">✕</button>';
          banner.firstChild.textContent = document.title; banner.querySelector('.go').textContent = T.install;
          banner.querySelector('.go').onclick = install;
          banner.querySelector('.x').onclick = function () { try { localStorage.setItem('pwa_dismiss', Date.now()); } catch (e) {} banner.remove(); banner = null; };
          document.body.appendChild(banner);
        }
      } else if (banner) { banner.remove(); banner = null; }
    }
  }
  async function install() {
    if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch (e) {} deferred = null; paintInstall(); return; }
    const m = document.createElement('div'); m.className = 'pwa-modal';
    m.innerHTML = '<div><h3></h3>' + (isIOS ? '<ol>' + T.iosSteps.map(s => '<li>' + s + '</li>').join('') + '</ol>' : '<p>' + T.otherHelp + '</p>') + '<button type="button"></button></div>';
    m.querySelector('h3').textContent = T.iosTitle; m.querySelector('button').textContent = T.close;
    m.onclick = e => { if (e.target === m || e.target.tagName === 'BUTTON') m.remove(); };
    document.body.appendChild(m);
  }
  document.addEventListener('click', function (e) { const t = e.target.closest && e.target.closest('[data-install]'); if (t) { e.preventDefault(); install(); } });
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; paintInstall(); });
  window.addEventListener('appinstalled', function () { deferred = null; paintInstall(); toast(T.installed); });
  window.PwaInstall = install;

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
