  /* Data awal (tema, nama aplikasi, dll) dulu disuntik server lewat scriptlet. Sekarang diambil lewat API
     aksi 'boot'; salinan terakhir disimpan di localStorage agar start berikutnya instan. */
  window.BOOT = (function () {
    try { var c = localStorage.getItem('kk_boot'); return c ? JSON.parse(c) : {}; } catch (e) { return {}; }
  })();

/*==============================================================================
  Js_Util — fondasi bersama: namespace App, ikon, format angka & tanggal, escape.
  File lain menambah fungsi ke objek App yang sama (App.Store, App.E, dst.).
==============================================================================*/
var App = window.App || {};
(function (A) {
  'use strict';
  var S = A.S = {
    boot: window.BOOT || {},
    token: '',
    modul: 'beranda',
    me: null          // {id, username, nama, peran} — diisi saat login & sync
  };
  /* -------------------------------- Peran -------------------------------- */
  /** Klien hanya menyembunyikan kontrol; server yang menegakkan hak akses. */
  function peran() { return (S.me && S.me.peran) || ''; }
  function bisaTulis() { var p = peran(); return p === 'ADMIN' || p === 'STAF'; }
  function bisaMaster() { return peran() === 'ADMIN'; }
  function bisaUbahTrx(t) {
    var p = peran();
    if (p === 'ADMIN') return true;
    if (p === 'STAF') return !!(t && t.dibuat_oleh && S.me && t.dibuat_oleh === S.me.id);
    return false;
  }
  /* -------------------------------- Ikon --------------------------------- */
  var IC = {
    wallet:'M3 8a3 3 0 013-3h12a2 2 0 012 2v1M3 8v9a3 3 0 003 3h12a2 2 0 002-2v-2M3 8h15a2 2 0 012 2v2h-4a2 2 0 100 4h4',
    home:'M3 10.5L12 3l9 7.5M5.5 9.5V20h13V9.5M9.5 20v-6h5v6',
    list:'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
    plus:'M12 5v14M5 12h14',
    minus:'M5 12h14',
    chart:'M3 20h18M6.5 20V11M11 20V5M15.5 20v-6M20 20v-9',
    grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    bank:'M3 10l9-6 9 6M5 10v9M9.5 10v9M14.5 10v9M19 10v9M3 21h18',
    cash:'M2.5 6.5h19v11h-19zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM6 9.5h.01M18 14.5h.01',
    card:'M2.5 6.5h19v11h-19zM2.5 10.5h19M6 14.5h3',
    shield:'M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6l8-3z',
    swap:'M7 4l-4 4 4 4M3 8h13M17 20l4-4-4-4M21 16H8',
    masuk:'M12 4v12M6.5 11.5L12 17l5.5-5.5M4 20h16',
    keluar:'M12 20V8M6.5 12.5L12 7l5.5 5.5M4 4h16',
    kalender:'M4 6h16v15H4zM4 10h16M8.5 3v4M15.5 3v4',
    kalk:'M5 3h14v18H5zM8 7h8M8 11h2M12 11h2M16 11h.5M8 15h2M12 15h2M16 15h.5M8 18.5h6',
    gear:'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 14.5a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5v.2a2 2 0 11-4 0v-.1a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H3a2 2 0 110-4h.1a1.6 1.6 0 001.5-1 1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V3a2 2 0 114 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1h.2a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z',
    lock:'M6 10.5h12v10H6zM8.5 10.5V7a3.5 3.5 0 017 0v3.5M12 14.5v2.5',
    trash:'M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6',
    pensil:'M4 20h4l11-11a2.5 2.5 0 10-3.5-3.5L4.5 16.5 4 20z',
    cek:'M4.5 12.5l5 5 10-11',
    x:'M6 6l12 12M18 6L6 18',
    kanan:'M9 5l7 7-7 7',
    kiri:'M15 5l-7 7 7 7',
    bawah:'M6 9l6 6 6-6',
    cari:'M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4',
    filter:'M3 5h18l-7 8v6l-4 2v-8L3 5z',
    unduh:'M12 3v12M7 10.5l5 5 5-5M4 20h16',
    info:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 7.5h.01',
    awas:'M12 3l9.5 17H2.5L12 3zM12 10v4M12 17h.01',
    naik:'M3 17l6-6 4 4 8-8M15 7h6v6',
    turun:'M3 7l6 6 4-4 8 8M15 17h6v-6',
    target:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 17a5 5 0 100-10 5 5 0 000 10zM12 13a1 1 0 100-2 1 1 0 000 2z',
    tag:'M3 11.5V4h7.5l9.5 9.5-7.5 7.5L3 11.5zM7.5 8h.01',
    briefcase:'M3 8h18v12H3zM8.5 8V5.5h7V8M3 13h18',
    gift:'M3 11h18v9H3zM3 7.5h18V11H3zM12 7.5V20M12 7.5S10 3 7.5 4.2C5.6 5.1 7 7.5 12 7.5zM12 7.5s2-4.5 4.5-3.3C18.4 5.1 17 7.5 12 7.5z',
    store:'M4 10v10h16V10M3 6h18l-1 4H4L3 6zM9.5 20v-6h5v6',
    food:'M6 3v8a2.5 2.5 0 005 0V3M8.5 11v10M17 3c-1.5 2-2 4-2 6s.7 2.5 2 2.5V21',
    car:'M4 16v-4l2-5h12l2 5v4M4 16h16M4 16v2.5h3V16M17 16v2.5h3V16M7.5 12.5h.01M16.5 12.5h.01',
    cart:'M3 4h2.5l2.5 11h9l2.5-8H7M9.5 20h.01M17 20h.01',
    bolt:'M13.5 2.5L5 13.5h6l-1.5 8L18 10.5h-6l1.5-8z',
    heart:'M12 20s-7.5-4.6-7.5-9.5A4.5 4.5 0 0112 7.8 4.5 4.5 0 0119.5 10.5C19.5 15.4 12 20 12 20z',
    book:'M4 4.5h7a2.5 2.5 0 012.5 2.5v13A2 2 0 0012 18.5H4zM20 4.5h-7A2.5 2.5 0 0010.5 7v13A2 2 0 0112 18.5h8z',
    play:'M8 5l11 7-11 7V5z',
    doc:'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
    hand:'M8 12V5.5a1.5 1.5 0 013 0V11M11 11V4.5a1.5 1.5 0 013 0V11M14 11V6.5a1.5 1.5 0 013 0V15c0 3.3-2.4 6-6 6-2 0-3.6-.8-4.7-2.3L4 14.5a1.6 1.6 0 012.6-1.9L8 14.5',
    dots:'M6 12h.01M12 12h.01M18 12h.01',
    kilau:'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z',
    segar:'M20 11a8 8 0 10-2.3 5.6M20 16v-5h-5',
    mata:'M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
    hapusTik:'M20 5H9l-6 7 6 7h11a1 1 0 001-1V6a1 1 0 00-1-1zM17 9.5l-5 5M12 9.5l5 5',
    matahari:'M12 17a5 5 0 100-10 5 5 0 000 10zM12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    bulan:'M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z',
    orang:'M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20.5a7.5 7.5 0 0115 0',
    jam:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5.5l3.5 2',
    pie:'M12 3v9h9a9 9 0 10-9-9z',
    kunciBuka:'M6 10.5h12v10H6zM8.5 10.5V7a3.5 3.5 0 016.9-.8',
    bantu:'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.2-1.5 2.3M12 17h.01',
    bendera:'M5 21V4M5 4h11l-1.5 3.5L16 11H5',
    dompet2:'M4 6.5h14a2 2 0 012 2v9a2 2 0 01-2 2H6a2 2 0 01-2-2v-11zM4 6.5A1.5 1.5 0 015.5 5H16M17 13h.01'
  };
  function ic(nama, kelas) {
    var d = IC[nama] || IC.dots;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round"' + (kelas ? ' class="' + kelas + '"' : '') + '><path d="' + d + '"/></svg>';
  }
  var _icCache = {};
  /** SVG ikon. Hasilnya di-cache karena dipanggil ratusan kali per layar. */
  function ic(nama, kelas) {
    var k = nama + '|' + (kelas || '');
    if (_icCache[k]) return _icCache[k];
    var d = IC[nama] || IC.dots;
    return (_icCache[k] = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round"' + (kelas ? ' class="' + kelas + '"' : '') + '><path d="' + d + '"/></svg>');
  }
  /* ------------------------------- Menu ---------------------------------- */
  var MENU = [
    { id:'beranda',   nama:'Beranda',     ikon:'home',     tab:true,  grup:'Utama' },
    { id:'transaksi', nama:'Transaksi',   ikon:'list',     tab:true,  grup:'Utama' },
    { id:'rekening',  nama:'Rekening',    ikon:'wallet',   tab:false, grup:'Utama' },
    { id:'tumbuh',    nama:'Tumbuh',      ikon:'naik',     tab:true,  grup:'Rencana' },
    { id:'kalkulator',nama:'Kalkulator',  ikon:'kalk',     tab:false, grup:'Rencana' },
    { id:'utang',     nama:'Utang & Piutang', ikon:'hand', tab:false, grup:'Rencana' },
    { id:'laporan',   nama:'Laporan',     ikon:'pie',      tab:false, grup:'Rencana' },
    { id:'kategori',  nama:'Bagan Akun',  ikon:'tag',      tab:false, grup:'Pengaturan' },
    { id:'pengaturan',nama:'Pengaturan',  ikon:'gear',     tab:false, grup:'Pengaturan' },
    { id:'lainnya',   nama:'Lainnya',     ikon:'grid',     tab:true,  grup:null }
  ];
  var JUDUL = {};
  MENU.forEach(function (m) { JUDUL[m.id] = m.nama; });
  /* ----------------------------- Format angka ---------------------------- */
  function simbol() { return (S.boot.mata_uang || 'Rp'); }
  function desimal() { return Number(S.boot.desimal || 0) === 2 ? 2 : 0; }
  function pisahRibuan(n, des) {
    des = des === undefined ? desimal() : des;
    var v = Number(n);
    if (!isFinite(v)) v = 0;
    var neg = v < 0;
    v = Math.abs(v);
    var bulat = Math.floor(v);
    var sisa = des > 0 ? (v - bulat) : 0;
    var s = String(bulat).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    if (des > 0) s += ',' + String(Math.round(sisa * 100)).padStart(2, '0');
    return (neg ? '-' : '') + s;
  }
  /** Format akuntansi: minus ditulis dalam kurung. */
  function rp(n, tanpaSimbol) {
    var v = Number(n) || 0;
    var s = pisahRibuan(Math.abs(v));
    var awal = tanpaSimbol ? '' : simbol() + ' ';
    return v < 0 ? '(' + awal + s + ')' : awal + s;
  }
  function rpTanda(n) {
    var v = Number(n) || 0;
    return (v > 0 ? '+' : v < 0 ? '−' : '') + simbol() + ' ' + pisahRibuan(Math.abs(v));
  }
  function rpPendek(n) {
    var v = Math.abs(Number(n) || 0);
    var neg = (Number(n) || 0) < 0;
    var s;
    if (v >= 1e12) s = (v / 1e12).toFixed(v >= 1e13 ? 0 : 1).replace('.', ',') + ' T';
    else if (v >= 1e9) s = (v / 1e9).toFixed(v >= 1e10 ? 0 : 1).replace('.', ',') + ' M';
    else if (v >= 1e6) s = (v / 1e6).toFixed(v >= 1e7 ? 0 : 1).replace('.', ',') + ' jt';
    else if (v >= 1e3) s = (v / 1e3).toFixed(v >= 1e4 ? 0 : 1).replace('.', ',') + ' rb';
    else s = pisahRibuan(v, 0);
    s = s.replace(',0 ', ' ');
    return (neg ? '(' : '') + simbol() + ' ' + s + (neg ? ')' : '');
  }
  function pct(n, des) {
    var v = Number(n) || 0;
    return (des === undefined ? v.toFixed(1) : v.toFixed(des)).replace('.', ',') + '%';
  }
  function angkaBersih(teks) {
    var s = String(teks === null || teks === undefined ? '' : teks);
    s = s.replace(/[^\d,-]/g, '').replace(/(?!^)-/g, '');
    var neg = s.charAt(0) === '-';
    s = s.replace(/-/g, '');
    var bagi = s.split(',');
    var utuh = bagi[0].replace(/\D/g, '');
    var des = bagi.length > 1 ? bagi[1].replace(/\D/g, '').substring(0, 2) : '';
    var n = Number((utuh || '0') + (des ? '.' + des : ''));
    if (!isFinite(n)) n = 0;
    return neg ? -n : n;
  }
  /** Pasang pemisah ribuan otomatis saat mengetik di sebuah input. */
  function inpNominal(el) {
    if (!el || el._nominalSiap) return;
    el._nominalSiap = true;
    el.setAttribute('inputmode', 'numeric');
    el.classList.add('nominal');
    function rapikan() {
      var posAkhir = el.value.length - el.selectionStart;
      var n = angkaBersih(el.value);
      el.value = n === 0 && el.value.replace(/\D/g, '') === '' ? '' : pisahRibuan(n, 0);
      var pos = Math.max(0, el.value.length - posAkhir);
      try { el.setSelectionRange(pos, pos); } catch (e) {}
    }
    el.addEventListener('input', rapikan);
    el.addEventListener('blur', rapikan);
    if (el.value) rapikan();
  }
  function pasangSemuaNominal(akar) {
    (akar || document).querySelectorAll('input[data-nominal]').forEach(inpNominal);
  }
  /* ------------------------------- Tanggal ------------------------------- */
  var BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var BULAN_S = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  var HARI = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  function tglId(s, panjang) {
    if (!s) return '';
    var b = String(s).split('-');
    if (b.length < 3) return String(s);
    var d = new Date(Number(b[0]), Number(b[1]) - 1, Number(b[2]));
    if (isNaN(d.getTime())) return String(s);
    var nb = panjang ? BULAN[d.getMonth()] : BULAN_S[d.getMonth()];
    return d.getDate() + ' ' + nb + ' ' + d.getFullYear();
  }
  /** Tanggal hari ini menurut jam perangkat (bukan UTC — toISOString keliru sebelum jam 07:00 WIB). */
  function hariIni() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function tglRelatif(s) {
    var hariIni_ = hariIni();
    if (s === hariIni_) return 'Hari ini';
    var b = String(s).split('-');
    var d = new Date(Number(b[0]), Number(b[1]) - 1, Number(b[2]));
    var h = new Date(Number(hariIni_.substring(0,4)), Number(hariIni_.substring(5,7)) - 1, Number(hariIni_.substring(8,10)));
    var beda = Math.round((h - d) / 86400000);
    if (beda === 1) return 'Kemarin';
    if (beda === -1) return 'Besok';
    if (beda > 1 && beda < 7) return HARI[d.getDay()] + ', ' + tglId(s);
    return tglId(s);
  }
  function namaPeriode(p) {
    if (!p || p.length < 7) return p || '';
    return BULAN[Number(p.substring(5, 7)) - 1] + ' ' + p.substring(0, 4);
  }
  function periodeKini() { return hariIni().substring(0, 7); }
  function geserPeriode(p, n) {
    var th = Number(p.substring(0, 4));
    var bl = Number(p.substring(5, 7)) - 1 + n;
    th += Math.floor(bl / 12);
    bl = ((bl % 12) + 12) % 12;
    return th + '-' + String(bl + 1).padStart(2, '0');
  }
  /* -------------------------------- Escape ------------------------------- */
  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function jsq(s) { return String(s === null || s === undefined ? '' : s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"); }
  function getar(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  /* ------------------------------ Unduh CSV ------------------------------ */
  function unduhCsv(namaFile, csv) {
    try {
      var blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = namaFile;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
      A.toast('Berkas diunduh', 'sukses');
    } catch (e) {
      salinTeks(csv);
    }
  }
  function salinTeks(teks) {
    try {
      navigator.clipboard.writeText(teks).then(function () { A.toast('Disalin ke papan klip', 'sukses'); });
    } catch (e) {
      var ta = document.createElement('textarea');
      ta.value = teks; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); A.toast('Disalin ke papan klip', 'sukses'); } catch (e2) { A.toast('Gagal menyalin', 'galat'); }
      ta.remove();
    }
  }
  /** Bulatkan 2 desimal (sama persis dengan server). */
  function bulat2(n) { return isFinite(n) ? Math.round(n * 100) / 100 : 0; }
  Object.assign(A, {
    IC: IC, ic: ic, MENU: MENU, JUDUL: JUDUL,
    peran: peran, bisaTulis: bisaTulis, bisaMaster: bisaMaster, bisaUbahTrx: bisaUbahTrx,
    esc: esc, jsq: jsq, getar: getar, bulat2: bulat2,
    rp: rp, rpTanda: rpTanda, rpPendek: rpPendek, pct: pct,
    pisahRibuan: pisahRibuan, angkaBersih: angkaBersih, simbol: simbol,
    inpNominal: inpNominal, pasangSemuaNominal: pasangSemuaNominal,
    hariIni: hariIni, tglId: tglId, tglRelatif: tglRelatif, namaPeriode: namaPeriode,
    periodeKini: periodeKini, geserPeriode: geserPeriode, BULAN: BULAN, BULAN_S: BULAN_S, HARI: HARI,
    unduhCsv: unduhCsv, salinTeks: salinTeks
  });
})(App);

/*==============================================================================
  Js_Data — data lokal (Store), jembatan ke server, antrean simpan, sinkron latar.

  ALUR v3:
   1. Setelah login berhasil, server mengirim SELURUH data sekali (snapshot).
   2. Semua menu membaca dari Store di memori → pindah menu instan.
   3. Simpan/hapus langsung diterapkan ke Store (tampilan berubah seketika),
      lalu dikirim ke server lewat antrean berurutan. Gagal → dibatalkan + pesan.
   4. Saat aplikasi kembali dibuka / tiap beberapa menit, cek versi data di server
      (jawaban sangat kecil). Bila berubah (mis. diedit dari Sheets), muat ulang diam-diam.
==============================================================================*/
(function (A) {
  'use strict';

  var Store = A.Store = {
    siap: false,
    ver: '',
    setting: {},
    rek: [],
    kat: [],
    trx: [],
    rev: 0,          // naik setiap ada perubahan → dipakai Engine untuk membuang hasil hitungan lama
    terakhirSync: 0
  };

  /* --------------------------- Bentuk data ------------------------------- */
  function dariRingkas(a) {
    return {
      id: String(a[0]), tanggal: String(a[1] || ''), tipe: String(a[2] || ''),
      kategori_id: String(a[3] || ''), rekening_id: String(a[4] || ''), rekening_tujuan_id: String(a[5] || ''),
      nominal: Number(a[6]) || 0, biaya_admin: Number(a[7]) || 0, catatan: String(a[8] || ''),
      periode: a[9] ? String(a[9]) : String(a[1] || '').substring(0, 7),
      pihak: a[10] ? String(a[10]) : '', dibuat_oleh: a[11] ? String(a[11]) : ''
    };
  }
  function keRingkas(t) {
    // indeks 9 selalu periode agar indeks 10 (pihak) dan 11 (dibuat_oleh) stabil
    return [t.id, t.tanggal, t.tipe, t.kategori_id, t.rekening_id, t.rekening_tujuan_id, t.nominal, t.biaya_admin, t.catatan,
      t.periode || String(t.tanggal || '').substring(0, 7), t.pihak || '', t.dibuat_oleh || ''];
  }

  function terapkanSnap(snap) {
    Store.ver = snap.ver || '';
    Store.setting = snap.setting || {};
    Store.rek = snap.rekening || [];
    Store.kat = snap.kategori || [];
    Store.trx = (snap.trx || []).map(dariRingkas);
    Store.siap = true;
    Store.terakhirSync = Date.now();
    selarasBoot();
    ubah();
  }

  /** Pengaturan tampilan ikut disalin ke boot (dipakai format angka & tema). */
  function selarasBoot() {
    var s = Store.setting || {};
    ['app_nama', 'app_subjudul', 'pemilik', 'mata_uang', 'desimal', 'tema', 'aksen', 'kunci_idle_menit', 'versi']
      .forEach(function (k) { if (s[k] !== undefined) A.S.boot[k] = s[k]; });
  }

  function ubah() { Store.rev++; jadwalSimpanSesi(); }

  /* -------------------- Simpanan sesi (muat ulang cepat) ------------------ */
  /*
   * Snapshot disalin ke sessionStorage (hilang saat tab ditutup, sama seperti token sesi),
   * sehingga memuat ulang halaman langsung menampilkan data tanpa menunggu server.
   * Dihapus saat aplikasi dikunci. (Data pengguna `me` tidak ikut disimpan di snapshot bersama.)
   */
  var KUNCI_SESI = 'uangku_snap_v3', jamSesi = null;
  function jadwalSimpanSesi() {
    clearTimeout(jamSesi);
    jamSesi = setTimeout(simpanSesi, 900);
  }
  function simpanSesi() {
    if (!A.S.token || !Store.siap || tertunda > 0) return;
    try {
      sessionStorage.setItem(KUNCI_SESI, JSON.stringify({
        ver: Store.ver, setting: Store.setting, rekening: Store.rek, kategori: Store.kat,
        trx: Store.trx.map(keRingkas)
      }));
    } catch (e) { try { sessionStorage.removeItem(KUNCI_SESI); } catch (e2) {} }
  }
  function bacaSesi() {
    try { var s = sessionStorage.getItem(KUNCI_SESI); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function kosongkan() {
    clearTimeout(jamSesi);
    Store.siap = false; Store.ver = ''; Store.rek = []; Store.kat = []; Store.trx = []; Store.setting = {};
    Store.rev++;
    petaTmp = {};
    A.S.me = null;
    try { sessionStorage.removeItem(KUNCI_SESI); sessionStorage.removeItem('uangku_me'); } catch (e) {}
  }

  /* ----------------------------- Server ---------------------------------- */
  /** Aksi yang aman diulang otomatis bila jaringan putus. */
  var BOLEH_ULANG = { 'sync': 1, 'boot': 1, 'ping': 1, 'trx.simpan': 1, 'trx.hapus': 1, 'sistem.cek': 1 };

  function server(aksi, p) {
    p = Object.assign({}, p || {});
    if (A.S.token && !p.token) p.token = A.S.token;
    var coba = 0;

    function sekali() {
      return new Promise(function (resolve, reject) {
        var selesai = false;
        var jam = setTimeout(function () {
          if (selesai) return;
          selesai = true;
          reject(new Error('Server tidak menjawab. Periksa koneksi lalu coba lagi.'));
        }, 45000);

        google.script.run
          .withSuccessHandler(function (r) {
            if (selesai) return;
            selesai = true; clearTimeout(jam);
            if (!r) { reject(new Error('Balasan kosong dari server (' + aksi + ').')); return; }
            if (!r.ok) { var e = new Error(r.error || 'Terjadi kesalahan.'); e.code = r.code; reject(e); return; }
            if (r.json) { try { resolve(JSON.parse(r.json)); } catch (x) { reject(x); } return; }
            resolve(r.data);
          })
          .withFailureHandler(function (err) {
            if (selesai) return;
            selesai = true; clearTimeout(jam);
            var e = new Error((err && err.message ? err.message : String(err)));
            e.jaringan = true;
            reject(e);
          })
          .api(aksi, p);
      });
    }

    function jalan() {
      return sekali().catch(function (err) {
        if (err.code === 'SESI_HABIS') { if (A.kunciSekarang) A.kunciSekarang(true, 'Sesi berakhir. Masuk kembali.'); throw err; }
        coba++;
        if (BOLEH_ULANG[aksi] && err.code !== 'GAGAL' && coba <= 2) {
          return new Promise(function (r) { setTimeout(r, 600 * coba); }).then(jalan);
        }
        throw err;
      });
    }
    return jalan();
  }

  /* ---------------------------- Sinkron ---------------------------------- */
  var perluSync = false, sedangSync = null;

  /** Ambil data dari server. paksa=true → selalu snapshot penuh. Hasil: true bila data berubah. */
  function sync(paksa) {
    if (sedangSync) return sedangSync;
    sedangSync = server('sync', { ver: paksa ? '' : Store.ver }).then(function (d) {
      Store.terakhirSync = Date.now();
      var meBeda = d && d.me ? terapkanMe(d.me) : false;
      if (d && d.sama) return meBeda;
      if (tertunda > 0) { perluSync = true; return false; }   // jangan timpa perubahan yang belum terkirim
      terapkanSnap(d.snap);
      return true;
    });
    var beres = function () { sedangSync = null; };
    sedangSync.then(beres, beres);
    return sedangSync;
  }

  /** Cek perubahan di latar; bila ada, tampilan dirender ulang diam-diam. */
  function syncLatar() {
    if (!A.S.token || !Store.siap) return;
    if (tertunda > 0) { perluSync = true; return; }
    sync(false).then(function (berubah) {
      if (berubah && A.renderSenyap) A.renderSenyap();
    }).catch(function () {});
  }

  /* --------------------------- Antrean tulis ----------------------------- */
  var antrean = Promise.resolve(), tertunda = 0, petaTmp = {};

  /** id sementara → id asli (setelah server menyimpan). */
  function idAsli(id) { return (id && petaTmp[id]) || id; }
  function idTmp(awalan) { return 'tmp_' + awalan + Date.now().toString(36) + Math.random().toString(36).substring(2, 6); }

  function antre(aksi, ambilPayload, kembalikan, berhasil) {
    tertunda++;
    tandaSinkron();
    var janji = antrean.then(function () {
      return server(aksi, ambilPayload());
    }).then(function (d) {
      catatVer(d);
      if (berhasil) berhasil(d);
      return d;
    }, function (err) {
      if (kembalikan) { try { kembalikan(); } catch (x) {} }
      ubah();
      if (A.toast) A.toast(pesanGagal(err), 'galat', 5600);
      if (A.renderSenyap) A.renderSenyap();
      throw err;
    });
    antrean = janji.catch(function () {}).then(function () {
      tertunda--;
      tandaSinkron();
      if (!tertunda) {
        simpanSesi();
        if (perluSync) { perluSync = false; syncLatar(); }
      }
    });
    return janji;
  }

  function pesanGagal(err) {
    var m = err && err.message ? err.message : 'Terjadi kesalahan.';
    return err && err.jaringan ? 'Gagal tersimpan (koneksi): ' + m + ' Perubahan dibatalkan.' : 'Gagal tersimpan: ' + m;
  }

  function catatVer(d) {
    if (!d || !d.ver) return;
    if (d.ver_lama && Store.ver && d.ver_lama !== Store.ver) perluSync = true;   // ada perubahan dari tempat lain
    Store.ver = d.ver;
  }

  /** Indikator kecil "Menyimpan…" di bilah atas selama masih ada yang dikirim. */
  function tandaSinkron() {
    var el = document.getElementById('tandaSinkron');
    if (el) el.classList.toggle('tampil', tertunda > 0);
  }

  // Simpan salinan sesi terakhir sebelum halaman ditutup/dimuat ulang
  window.addEventListener('pagehide', function () { clearTimeout(jamSesi); simpanSesi(); });

  window.addEventListener('beforeunload', function (e) {
    if (tertunda > 0) { e.preventDefault(); e.returnValue = 'Masih ada data yang sedang disimpan.'; return e.returnValue; }
  });

  /* ------------------------ Operasi data: transaksi ----------------------- */
  function cariMentah(arr, id) {
    for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return i;
    return -1;
  }
  /** Cari berdasarkan id; id sementara yang sudah punya id asli tetap ketemu. */
  function cariIndeks(arr, id) {
    var i = cariMentah(arr, id);
    return i >= 0 ? i : cariMentah(arr, idAsli(id));
  }

  /**
   * Simpan transaksi (baru / ubah). Langsung tampil, lalu dikirim di latar.
   * Melempar Error bila data tidak valid (cek yang sama dengan server).
   */
  function simpanTrx(p) {
    var rec = A.E.validasiTrx(p);           // lempar Error bila tidak valid
    var reqId = p.req_id || ('R' + Date.now() + Math.random().toString(36).substring(2, 8));
    var lama = null, i = -1;

    if (p.id) {
      i = cariIndeks(Store.trx, p.id);
      if (i < 0) throw new Error('Transaksi tidak ditemukan.');
      lama = Store.trx[i];
      rec.id = lama.id;
      rec.dibuat_oleh = lama.dibuat_oleh || '';
      Store.trx[i] = rec;
    } else {
      rec.id = idTmp('T');
      rec.dibuat_oleh = (A.S.me && A.S.me.id) || '';
      Store.trx.push(rec);
    }
    ubah();
    var tmp = rec.id;

    antre('trx.simpan', function () {
      return {
        id: lama ? idAsli(rec.id) : '', req_id: reqId, tipe: rec.tipe, tanggal: rec.tanggal,
        nominal: rec.nominal, biaya_admin: rec.biaya_admin, kategori_id: idAsli(rec.kategori_id),
        rekening_id: idAsli(rec.rekening_id), rekening_tujuan_id: idAsli(rec.rekening_tujuan_id), catatan: rec.catatan,
        pihak: rec.pihak
      };
    }, function () {
      var j = cariIndeks(Store.trx, tmp);
      if (lama) { if (j >= 0) Store.trx[j] = lama; }
      else if (j >= 0) Store.trx.splice(j, 1);
    }, function (d) {
      if (!d || !d.trx) return;
      var asli = dariRingkas(d.trx);
      if (!lama && tmp !== asli.id) petaTmp[tmp] = asli.id;
      var j = cariMentah(Store.trx, tmp);
      if (j >= 0) {
        // Ganti id sementara dengan id asli tanpa merender ulang (isi lain identik)
        Store.trx[j].id = asli.id;
        Store.rev++;
      }
    }).then(function (d) {
      // Unggah bukti (jika ada) satu per satu di latar, setelah transaksi tersimpan di server
      var berkas = p.bukti;
      if (!d || !d.trx || !berkas || !berkas.length) return;
      var trxAsli = dariRingkas(d.trx).id, sukses = 0;
      berkas.forEach(function (b, n) {
        antre('bukti.unggah', function () {
          return { trx_id: trxAsli, nama: b.nama, mime: b.mime, data: b.data };
        }, null, function () {
          sukses++;
          b.data = '';                                  // lepas memori
          if (n === berkas.length - 1 && A.toast) A.toast(sukses + ' bukti terlampir', 'sukses');
        }).catch(function () {});
      });
    }).catch(function () {});

    return { id: rec.id, trx: rec };
  }

  function hapusTrx(id) {
    var i = cariIndeks(Store.trx, id);
    if (i < 0) return;
    var lama = Store.trx[i];
    Store.trx.splice(i, 1);
    ubah();
    antre('trx.hapus', function () { return { id: idAsli(lama.id) }; }, function () {
      Store.trx.push(lama);
    }).catch(function () {});
  }

  /* ------------------------ Operasi data: rekening ------------------------ */
  function simpanRekening(p) {
    var rec = A.E.validasiRekening(p);
    var i = p.id ? cariIndeks(Store.rek, p.id) : -1;
    var lama = i >= 0 ? Store.rek[i] : null;
    if (lama) { rec.id = lama.id; rec.urutan = lama.urutan; Store.rek[i] = rec; }
    else { rec.id = idTmp('R'); rec.urutan = Store.rek.length + 1; Store.rek.push(rec); }
    ubah();
    var tmp = rec.id;
    antre('rekening.simpan', function () {
      var x = Object.assign({}, rec); x.id = lama ? idAsli(rec.id) : ''; return x;
    }, function () {
      var j = cariIndeks(Store.rek, tmp);
      if (lama) { if (j >= 0) Store.rek[j] = lama; } else if (j >= 0) Store.rek.splice(j, 1);
    }, function (d) {
      if (!d || !d.rekening) return;
      if (!lama) petaTmp[tmp] = d.rekening.id;
      var j = cariMentah(Store.rek, tmp);
      if (j >= 0) Store.rek[j] = d.rekening;
      gantiIdRelasi(tmp, d.rekening.id, ['rekening_id', 'rekening_tujuan_id']);
      ubah();
    }).catch(function () {});
    return rec;
  }

  function hapusRekening(id) {
    A.E.cekHapusRekening(id);
    var i = cariIndeks(Store.rek, id);
    if (i < 0) return;
    var lama = Store.rek[i];
    Store.rek.splice(i, 1);
    ubah();
    antre('rekening.hapus', function () { return { id: idAsli(lama.id) }; }, function () {
      Store.rek.splice(Math.min(i, Store.rek.length), 0, lama);
    }).catch(function () {});
  }

  /* ------------------------ Operasi data: kategori ------------------------ */
  function simpanKategori(p) {
    var rec = A.E.validasiKategori(p);
    var i = p.id ? cariIndeks(Store.kat, p.id) : -1;
    var lama = i >= 0 ? Store.kat[i] : null;
    if (lama) { rec.id = lama.id; rec.urutan = lama.urutan; Store.kat[i] = rec; }
    else { rec.id = idTmp('K'); rec.urutan = Store.kat.length + 1; Store.kat.push(rec); }
    ubah();
    var tmp = rec.id;
    antre('kategori.simpan', function () {
      var x = Object.assign({}, rec); x.id = lama ? idAsli(rec.id) : ''; x.induk_id = idAsli(rec.induk_id); return x;
    }, function () {
      var j = cariIndeks(Store.kat, tmp);
      if (lama) { if (j >= 0) Store.kat[j] = lama; } else if (j >= 0) Store.kat.splice(j, 1);
    }, function (d) {
      if (!d || !d.kategori) return;
      if (!lama) petaTmp[tmp] = d.kategori.id;
      var j = cariMentah(Store.kat, tmp);
      if (j >= 0) Store.kat[j] = d.kategori;
      gantiIdRelasi(tmp, d.kategori.id, ['kategori_id']);
      Store.kat.forEach(function (k) { if (k.induk_id === tmp) k.induk_id = d.kategori.id; });
      ubah();
    }).catch(function () {});
    return rec;
  }

  function hapusKategori(id) {
    A.E.cekHapusKategori(id);
    var i = cariIndeks(Store.kat, id);
    if (i < 0) return;
    var lama = Store.kat[i];
    Store.kat.splice(i, 1);
    ubah();
    antre('kategori.hapus', function () { return { id: idAsli(lama.id) }; }, function () {
      Store.kat.splice(Math.min(i, Store.kat.length), 0, lama);
    }).catch(function () {});
  }

  /** Transaksi yang dibuat saat rekening/kategori masih ber-id sementara ikut diganti id-nya. */
  function gantiIdRelasi(lamaId, baruId, kolom) {
    if (lamaId === baruId) return;
    Store.trx.forEach(function (t) {
      kolom.forEach(function (k) { if (t[k] === lamaId) t[k] = baruId; });
    });
  }

  /* ------------------------ Operasi data: pengaturan ---------------------- */
  function simpanSetting(p) {
    var lama = Object.assign({}, Store.setting);
    Object.assign(Store.setting, p);
    Store.setting.desimal = Number(Store.setting.desimal) === 2 ? 2 : 0;
    Store.setting.kunci_idle_menit = Number(Store.setting.kunci_idle_menit) || 0;
    selarasBoot();
    ubah();
    return antre('setting.simpan', function () { return p; }, function () {
      Store.setting = lama; selarasBoot();
    }, function (d) {
      if (d && d.setting) { Store.setting = d.setting; selarasBoot(); ubah(); }
    });
  }

  /* ------------------------------ Login & sesi ---------------------------- */
  var KUNCI_ME = 'uangku_me';
  /** Isi A.S.me (juga disalin ke sessionStorage agar muat ulang halaman tetap tahu perannya). Hasil: true bila berubah. */
  function terapkanMe(me) {
    if (!me || !me.id) return false;
    var baru = { id: String(me.id), username: String(me.username || ''), nama: String(me.nama || ''), peran: String(me.peran || '') };
    var lama = A.S.me;
    var beda = !lama || lama.id !== baru.id || lama.peran !== baru.peran || lama.nama !== baru.nama || lama.username !== baru.username;
    A.S.me = baru;
    if (beda) { try { sessionStorage.setItem(KUNCI_ME, JSON.stringify(baru)); } catch (e) {} }
    return beda;
  }
  function bacaMe() {
    try { var m = sessionStorage.getItem(KUNCI_ME); if (m) terapkanMe(JSON.parse(m)); } catch (e) {}
  }
  /** Jawaban login/admin.pasang: {token, boot, snap(string JSON), me}. Mengisi sesi + Store. */
  function terimaMasuk(d) {
    A.simpanToken(d.token);
    A.S.boot = Object.assign(A.S.boot, d.boot || {});
    if (d.snap) {
      var o = JSON.parse(d.snap);
      if (o.me) terapkanMe(o.me);
      terapkanSnap(o.snap || o);
    }
    if (d.me) terapkanMe(d.me);
    return d;
  }
  function login(username, password, perangkat) {
    return server('login', { username: username, password: password, perangkat: perangkat }).then(terimaMasuk);
  }
  function pasangAdmin(username, nama, password, perangkat) {
    return server('admin.pasang', { username: username, nama: nama, password: password, perangkat: perangkat }).then(terimaMasuk);
  }

  /* ------------------------------ Ekspor --------------------------------- */

  /** Isi bagan akun bawaan (ADMIN): kirim ke server lalu ganti Store.kat dengan hasilnya. */
  function isiBagan() {
    return server('coa.isi_bawaan', { konfirmasi: 'ISI' }).then(function (d) {
      if (d && d.kategori) { Store.kat = d.kategori; ubah(); }
      catatVer(d);
      return d;
    });
  }

  A.Data = {
    server: server,
    sync: sync,
    syncLatar: syncLatar,
    terapkanSnap: terapkanSnap,
    bacaSesi: bacaSesi,
    kosongkan: kosongkan,
    idAsli: idAsli,
    tertunda: function () { return tertunda; },
    simpanTrx: simpanTrx, hapusTrx: hapusTrx,
    simpanRekening: simpanRekening, hapusRekening: hapusRekening,
    simpanKategori: simpanKategori, hapusKategori: hapusKategori,
    simpanSetting: simpanSetting,
    isiBagan: isiBagan, login: login, pasangAdmin: pasangAdmin, terapkanMe: terapkanMe, bacaMe: bacaMe
  };
})(App);

/*==============================================================================
  Js_Hitung — mesin hitung di browser (App.E)

  Semua yang dulu dihitung server (saldo, dashboard, daftar transaksi, simpanan,
  laporan, ekspor CSV, bagan akun, utang-piutang) kini dihitung di sini dari Store.
  Hasil di-memo per "revisi" Store: selama data tidak berubah, hitungan dipakai ulang.
==============================================================================*/
(function (A) {
  'use strict';

  var Store = A.Store;
  var b2 = A.bulat2;
  var JENIS_REKENING = ['TUNAI', 'BANK', 'EWALLET', 'TABUNGAN', 'INVESTASI', 'DANA_ABADI'];
  var JENIS_SIMPANAN = { TABUNGAN: 1, INVESTASI: 1, DANA_ABADI: 1 };
  var KELOMPOK = {
    ASET: { nama: 'Aset' }, PIUTANG: { nama: 'Piutang' }, UTANG: { nama: 'Utang & Kewajiban' },
    ASET_NETO: { nama: 'Aset Neto' }, PENDAPATAN: { nama: 'Pendapatan' }, BEBAN: { nama: 'Beban' }
  };
  /** Kelompok akun yang boleh dipakai pada tiap jenis transaksi (selaras server). */
  var KEL_TRX = {
    MASUK:  ['PENDAPATAN', 'UTANG', 'PIUTANG', 'ASET', 'ASET_NETO'],
    KELUAR: ['BEBAN', 'PIUTANG', 'UTANG', 'ASET', 'ASET_NETO']
  };
  function perluPihak(kelompok) { return kelompok === 'PIUTANG' || kelompok === 'UTANG'; }
  function tipeDariKelompok(k) { return k === 'PENDAPATAN' ? 'PEMASUKAN' : (k === 'BEBAN' ? 'PENGELUARAN' : 'NERACA'); }
  /** Kategori lama (belum punya kelompok) dianggap Pendapatan/Beban menurut tipenya. */
  function kelompokKat(k) {
    return k.kelompok || (k.tipe === 'PEMASUKAN' ? 'PENDAPATAN' : 'BEBAN');
  }
  function bandingKode(a, b) {
    return String(a || '').localeCompare(String(b || ''), 'id', { numeric: true, sensitivity: 'base' });
  }

  /* ------------------------------- Memo ---------------------------------- */
  var M = { rev: -1, c: {} };
  function memo(kunci, fn) {
    if (M.rev !== Store.rev) { M.rev = Store.rev; M.c = {}; }
    if (!Object.prototype.hasOwnProperty.call(M.c, kunci)) M.c[kunci] = fn();
    return M.c[kunci];
  }

  /* ----------------------------- Pembantu -------------------------------- */
  function geserPeriode(p, n) { return A.geserPeriode(p, n); }
  function namaSingkat(p) { return A.BULAN_S[Number(p.substring(5, 7)) - 1] + ' ' + p.substring(2, 4); }
  function hariDalamBulan(p) { return new Date(Number(p.substring(0, 4)), Number(p.substring(5, 7)), 0).getDate(); }
  function selisihHari(a, b) {
    var da = new Date(+a.substring(0, 4), +a.substring(5, 7) - 1, +a.substring(8, 10));
    var db = new Date(+b.substring(0, 4), +b.substring(5, 7) - 1, +b.substring(8, 10));
    return Math.round((db - da) / 86400000);
  }
  function geserHari(t, n) {
    var d = new Date(+t.substring(0, 4), +t.substring(5, 7) - 1, +t.substring(8, 10));
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function validTanggal(s) { return /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(String(s)); }
  function validPeriode(s) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(s)); }
  function urutTerbaru(a, b) {
    if (a.tanggal !== b.tanggal) return a.tanggal < b.tanggal ? 1 : -1;
    return a.id < b.id ? 1 : (a.id > b.id ? -1 : 0);
  }

  /* ------------------------------ Master --------------------------------- */
  /**
   * Bagan akun berurutan pohon: induk lalu anak-anaknya, tiap tingkat urut kode.
   * Tiap objek diberi `level` (kedalaman, 0..n) dan `anak` (jumlah anak langsung).
   * Akun yang induknya tidak ditemukan diperlakukan sebagai akar.
   */
  function kategoriSemua() {
    return memo('kat', function () {
      var salin = Store.kat.map(function (k) {
        var kel = kelompokKat(k);
        return Object.assign({}, k, { kode: k.kode || '', kelompok: kel, tipe: tipeDariKelompok(kel), induk_id: k.induk_id || '', level: 0, anak: 0 });
      });
      var ada = {}, anak = {};
      salin.forEach(function (k) { ada[k.id] = k; });
      var akar = [];
      salin.forEach(function (k) {
        if (k.induk_id && ada[k.induk_id] && k.induk_id !== k.id) (anak[k.induk_id] = anak[k.induk_id] || []).push(k);
        else akar.push(k);
      });
      function urut(a, b) {
        return bandingKode(a.kode, b.kode) || (a.urutan - b.urutan) || a.nama.localeCompare(b.nama);
      }
      var hasil = [], lihat = {};
      function jalan(k, lv) {
        if (lihat[k.id]) return;           // pengaman bila data tersunting jadi siklus
        lihat[k.id] = 1;
        k.level = lv;
        var ch = (anak[k.id] || []).sort(urut);
        k.anak = ch.length;
        hasil.push(k);
        ch.forEach(function (c) { jalan(c, lv + 1); });
      }
      akar.sort(urut).forEach(function (k) { jalan(k, 0); });
      salin.forEach(function (k) { if (!lihat[k.id]) jalan(k, 0); });   // sisa (siklus)
      return hasil;
    });
  }
  function katMap() {
    return memo('katMap', function () { var m = {}; kategoriSemua().forEach(function (k) { m[k.id] = k; }); return m; });
  }

  /** Rekening + saldo berjalan (saldo awal ± seluruh mutasi). */
  function rekeningSaldo() {
    return memo('rekSaldo', function () {
      var mutasi = {};
      Store.trx.forEach(function (t) {
        var asal = t.rekening_id, tuj = t.rekening_tujuan_id;
        if (!mutasi[asal]) mutasi[asal] = 0;
        if (t.tipe === 'MASUK') mutasi[asal] += t.nominal;
        else if (t.tipe === 'KELUAR') mutasi[asal] -= (t.nominal + t.biaya_admin);
        else if (t.tipe === 'PINDAH') {
          mutasi[asal] -= (t.nominal + t.biaya_admin);
          if (!mutasi[tuj]) mutasi[tuj] = 0;
          mutasi[tuj] += t.nominal;
        }
      });
      return Store.rek.map(function (r) {
        var saldo = b2(r.saldo_awal + (mutasi[r.id] || 0));
        var target = r.target_nominal || 0;
        return Object.assign({}, r, {
          saldo: saldo,
          mutasi: b2(mutasi[r.id] || 0),
          progres: target > 0 ? Math.max(0, Math.min(100, b2(saldo / target * 100))) : 0,
          sisa_target: target > 0 ? b2(Math.max(0, target - saldo)) : 0
        });
      }).sort(function (a, b) { return (a.urutan - b.urutan) || a.nama.localeCompare(b.nama); });
    });
  }
  function rekMap() {
    return memo('rekMap', function () { var m = {}; rekeningSaldo().forEach(function (r) { m[r.id] = r; }); return m; });
  }

  function rekeningList() {
    return memo('rekList', function () {
      var rek = rekeningSaldo(), total = 0, likuid = 0, simpanan = 0;
      rek.forEach(function (r) {
        total += r.saldo;
        if (JENIS_SIMPANAN[r.jenis]) simpanan += r.saldo; else likuid += r.saldo;
      });
      return { rekening: rek, ringkas: { total: b2(total), likuid: b2(likuid), simpanan: b2(simpanan), jumlah: rek.length }, jenis: JENIS_REKENING };
    });
  }

  /**
   * Seluruh akun urut pohon. Berupa array; properti `.kategori` (array yang sama),
   * `.pemasukan` (Pendapatan) dan `.pengeluaran` (Beban) disediakan agar pemanggil lama tetap jalan.
   */
  function kategoriList() {
    return memo('katList', function () {
      var kat = kategoriSemua().slice();
      kat.kategori = kat;
      kat.pemasukan = kat.filter(function (k) { return k.kelompok === 'PENDAPATAN'; });
      kat.pengeluaran = kat.filter(function (k) { return k.kelompok === 'BEBAN'; });
      return kat;
    });
  }

  /** Akun aktif yang boleh dipilih pada transaksi MASUK / KELUAR, urut pohon. */
  function kategoriUntuk(tipeTrx) {
    var boleh = KEL_TRX[String(tipeTrx || '').toUpperCase()] || [];
    return kategoriSemua().filter(function (k) { return k.aktif !== false && boleh.indexOf(k.kelompok) >= 0; });
  }

  /* ---------------------------- Transaksi -------------------------------- */
  function bentukTrx(t, rm, km) {
    var rek = rm[t.rekening_id], tuj = rm[t.rekening_tujuan_id], kat = km[t.kategori_id];
    var pindah = t.tipe === 'PINDAH';
    return {
      id: t.id, tanggal: t.tanggal, periode: t.periode, tipe: t.tipe,
      nominal: t.nominal, biaya_admin: t.biaya_admin,
      total: b2(t.tipe === 'MASUK' ? t.nominal : t.nominal + t.biaya_admin),
      catatan: t.catatan,
      pihak: t.pihak || '', dibuat_oleh: t.dibuat_oleh || '',
      kategori_id: t.kategori_id,
      kategori_kode: kat ? kat.kode : '',
      kategori_kelompok: kat ? kat.kelompok : '',
      kategori_nama: kat ? kat.nama : (pindah ? 'Pindah Dana' : '(kategori terhapus)'),
      kategori_ikon: kat ? kat.ikon : (pindah ? 'swap' : 'dots'),
      kategori_warna: kat ? kat.warna : (pindah ? '#8e8e93' : '#98989d'),
      rekening_id: t.rekening_id,
      rekening_nama: rek ? rek.nama : '(rekening terhapus)',
      rekening_warna: rek ? rek.warna : '#8e8e93',
      rekening_tujuan_id: t.rekening_tujuan_id,
      rekening_tujuan_nama: tuj ? tuj.nama : ''
    };
  }

  /** Seluruh transaksi dalam bentuk rapi, terurut terbaru → lama. */
  function trxRapi() {
    return memo('trxRapi', function () {
      var rm = rekMap(), km = katMap();
      return Store.trx.map(function (t) { return bentukTrx(t, rm, km); }).sort(urutTerbaru);
    });
  }

  /** Indeks periode → daftar transaksi (sudah terurut). */
  function perPeriode() {
    return memo('perPeriode', function () {
      var m = {};
      trxRapi().forEach(function (t) { (m[t.periode] = m[t.periode] || []).push(t); });
      return m;
    });
  }

  function trxById(id) {
    var idA = A.Data.idAsli(id);
    var rm = rekMap(), km = katMap();
    for (var i = 0; i < Store.trx.length; i++) {
      var t = Store.trx[i];
      if (t.id === id || t.id === idA) return bentukTrx(t, rm, km);
    }
    return null;
  }

  function periodeTersedia() {
    return memo('periodeTersedia', function () {
      var set = {};
      Store.trx.forEach(function (t) { if (validPeriode(t.periode)) set[t.periode] = 1; });
      set[A.periodeKini()] = 1;
      return Object.keys(set).sort().reverse();
    });
  }

  function tahunTersedia() {
    return memo('tahunTersedia', function () {
      var set = {};
      Store.trx.forEach(function (t) { var th = t.tanggal.substring(0, 4); if (/^\d{4}$/.test(th)) set[th] = 1; });
      set[A.hariIni().substring(0, 4)] = 1;
      return Object.keys(set).sort().reverse();
    });
  }

  /** Daftar transaksi dengan filter (periode, tipe, rekening, kategori, cari). */
  function trxList(f) {
    f = f || {};
    var sumber = f.periode ? (perPeriode()[f.periode] || []) : trxRapi();
    var cari = String(f.cari || '').trim().toLowerCase();
    var baris = sumber.filter(function (o) {
      if (f.tipe && o.tipe !== f.tipe) return false;
      if (f.rekening_id && o.rekening_id !== f.rekening_id && o.rekening_tujuan_id !== f.rekening_id) return false;
      if (f.kategori_id && o.kategori_id !== f.kategori_id) return false;
      if (cari) {
        var hay = (o.catatan + ' ' + o.kategori_nama + ' ' + o.kategori_kode + ' ' + o.pihak + ' ' + o.rekening_nama + ' ' + o.rekening_tujuan_nama).toLowerCase();
        if (hay.indexOf(cari) < 0) return false;
      }
      return true;
    });
    var masuk = 0, keluar = 0, pindah = 0;
    baris.forEach(function (o) {
      if (o.tipe === 'MASUK') masuk += o.nominal;
      else if (o.tipe === 'KELUAR') keluar += o.total;
      else pindah += o.nominal;
    });
    return {
      baris: baris, jumlah: baris.length,
      ringkas: { masuk: b2(masuk), keluar: b2(keluar), pindah: b2(pindah), selisih: b2(masuk - keluar) }
    };
  }

  /* ------------------------------- Arus ---------------------------------- */
  /*
   * Surplus/defisit hanya menghitung akun PENDAPATAN (masuk) dan BEBAN (keluar).
   * Transaksi neraca (utang, piutang, aset, aset neto) tidak dihitung sebagai
   * pemasukan/pengeluaran; hanya biaya admin-nya yang tetap menjadi pengeluaran riil.
   * Transaksi dengan kategori terhapus/lama (kelompok kosong) dihitung seperti biasa.
   */
  function hitungArus(baris) {
    var rm = rekMap(), masuk = 0, keluar = 0, sisih = 0;
    baris.forEach(function (t) {
      var kel = t.kategori_kelompok;
      if (t.tipe === 'MASUK') {
        if (!kel || kel === 'PENDAPATAN') masuk += t.nominal;
      } else if (t.tipe === 'KELUAR') {
        if (!kel || kel === 'BEBAN') keluar += t.total; else keluar += t.biaya_admin;
      } else if (t.tipe === 'PINDAH') {
        var asal = rm[t.rekening_id], tuj = rm[t.rekening_tujuan_id];
        var kA = asal && JENIS_SIMPANAN[asal.jenis], kT = tuj && JENIS_SIMPANAN[tuj.jenis];
        if (kT && !kA) sisih += t.nominal;
        else if (kA && !kT) sisih -= t.nominal;
        keluar += t.biaya_admin;   // biaya admin transfer tetap pengeluaran riil
      }
    });
    masuk = b2(masuk); keluar = b2(keluar);
    return { pemasukan: masuk, pengeluaran: keluar, saving: b2(masuk - keluar), disisihkan: b2(sisih) };
  }

  function arusPeriode(p) { return memo('arus|' + p, function () { return hitungArus(perPeriode()[p] || []); }); }

  function agregatKategori(baris, tipe) {
    var peta = {};
    baris.forEach(function (t) {
      if (t.tipe !== tipe) return;
      var kel = t.kategori_kelompok;
      if (kel && kel !== (tipe === 'MASUK' ? 'PENDAPATAN' : 'BEBAN')) return;   // akun neraca bukan pemasukan/pengeluaran
      var id = t.kategori_id || '-';
      if (!peta[id]) peta[id] = { id: id, kode: t.kategori_kode, nama: t.kategori_nama, warna: t.kategori_warna, ikon: t.kategori_ikon, nilai: 0, jumlah: 0 };
      peta[id].nilai = b2(peta[id].nilai + (tipe === 'MASUK' ? t.nominal : t.total));
      peta[id].jumlah++;
    });
    var arr = Object.keys(peta).map(function (k) { return peta[k]; }).sort(function (a, b) { return b.nilai - a.nilai; });
    var total = arr.reduce(function (s, x) { return s + x.nilai; }, 0);
    arr.forEach(function (x) { x.persen = total > 0 ? b2(x.nilai / total * 100) : 0; });
    return arr;
  }

  function selisihPersen(kini, lalu) {
    if (!lalu) return kini > 0 ? 100 : 0;
    return b2((kini - lalu) / Math.abs(lalu) * 100);
  }

  /* ------------------------------ Dashboard ------------------------------ */
  function dashboard(periode) {
    if (!validPeriode(periode)) periode = A.periodeKini();
    return memo('dash|' + periode, function () {
      var rekening = rekeningSaldo(), km = katMap();
      var bulanIni = perPeriode()[periode] || [];
      var periodeLalu = geserPeriode(periode, -1);
      var ini = arusPeriode(periode), lalu = arusPeriode(periodeLalu);

      var totalHarta = 0, likuid = 0, simpanan = 0;
      rekening.forEach(function (r) {
        totalHarta += r.saldo;
        if (JENIS_SIMPANAN[r.jenis]) simpanan += r.saldo; else likuid += r.saldo;
      });

      var bar = agregatKategori(bulanIni, 'KELUAR');
      bar.forEach(function (k) {
        k.persen = ini.pengeluaran > 0 ? b2(k.nilai / ini.pengeluaran * 100) : 0;
        var kat = km[k.id];
        k.anggaran = kat ? kat.anggaran_bulanan : 0;
        k.pakai_anggaran = k.anggaran > 0 ? b2(k.nilai / k.anggaran * 100) : 0;
        k.lewat_anggaran = k.anggaran > 0 && k.nilai > k.anggaran;
      });

      var hari = hariDalamBulan(periode), harian = [];
      for (var d = 1; d <= hari; d++) harian.push({ hari: d, nilai: 0 });
      bulanIni.forEach(function (t) {
        if (t.tipe !== 'KELUAR') return;
        var dd = Number(t.tanggal.substring(8, 10));
        if (dd >= 1 && dd <= hari) harian[dd - 1].nilai = b2(harian[dd - 1].nilai + t.total);
      });

      var arus = [];
      for (var i = 11; i >= 0; i--) {
        var pr = geserPeriode(periode, -i), a = arusPeriode(pr);
        arus.push({ periode: pr, label: namaSingkat(pr), masuk: a.pemasukan, keluar: a.pengeluaran, saving: a.saving });
      }
      var up = utangPiutang();

      return {
        periode: periode,
        pemilik: String(Store.setting.pemilik || ''),
        kpi: {
          pemasukan: ini.pemasukan, pengeluaran: ini.pengeluaran, saving: ini.saving, surplus: ini.saving,
          disisihkan: ini.disisihkan, transaksi: bulanIni.length
        },
        banding: {
          periode_lalu: periodeLalu, periode_lalu_nama: A.namaPeriode(periodeLalu),
          pemasukan: lalu.pemasukan, pengeluaran: lalu.pengeluaran, saving: lalu.saving, surplus: lalu.saving,
          d_pemasukan: selisihPersen(ini.pemasukan, lalu.pemasukan),
          d_pengeluaran: selisihPersen(ini.pengeluaran, lalu.pengeluaran),
          d_saving: selisihPersen(ini.saving, lalu.saving)
        },
        kekayaan: {
          total: b2(totalHarta), likuid: b2(likuid), simpanan: b2(simpanan),
          rasio_simpanan: totalHarta > 0 ? b2(simpanan / totalHarta * 100) : 0
        },
        utang_piutang: {
          piutang: { total: up.piutang.total, jumlah: up.piutang.pihak.length },
          utang: { total: up.utang.total, jumlah: up.utang.pihak.length }
        },
        rekening: rekening,
        pie_pemasukan: agregatKategori(bulanIni, 'MASUK'),
        bar_pengeluaran: bar,
        harian: harian,
        arus_bulanan: arus,
        terbaru: bulanIni.slice(0, 8),
        simpanan_list: rekapSimpanan(),
        kosong: Store.trx.length === 0
      };
    });
  }

  /* ------------------------ Tabungan & investasi ------------------------- */
  function rekapSimpanan() {
    return memo('simpanan', function () {
      var hariIni = A.hariIni();
      var perRek = {};
      Store.trx.forEach(function (t) {
        (perRek[t.rekening_id] = perRek[t.rekening_id] || []).push(t);
        if (t.tipe === 'PINDAH' && t.rekening_tujuan_id !== t.rekening_id) (perRek[t.rekening_tujuan_id] = perRek[t.rekening_tujuan_id] || []).push(t);
      });
      return rekeningSaldo().filter(function (r) { return JENIS_SIMPANAN[r.jenis]; }).map(function (r) {
        var setoran = r.saldo_awal, imbal = 0, tarik = 0, mulai = '';
        (perRek[r.id] || []).forEach(function (t) {
          var total = t.tipe === 'MASUK' ? t.nominal : t.nominal + t.biaya_admin;
          if (t.rekening_tujuan_id === r.id && t.tipe === 'PINDAH') {
            setoran += t.nominal;
            if (!mulai || t.tanggal < mulai) mulai = t.tanggal;
          } else if (t.rekening_id === r.id) {
            if (t.tipe === 'MASUK') imbal += t.nominal;
            else if (t.tipe === 'KELUAR') { setoran -= total; tarik += total; }
            else if (t.tipe === 'PINDAH') { setoran -= (t.nominal + t.biaya_admin); tarik += t.nominal; }
            if (!mulai || t.tanggal < mulai) mulai = t.tanggal;
          }
        });
        setoran = b2(setoran); imbal = b2(imbal);
        var sisaHari = r.target_tanggal ? selisihHari(hariIni, r.target_tanggal) : 0;
        var sisaBulan = r.target_tanggal ? Math.max(0, Math.round(sisaHari / 30.4375)) : 0;
        var sisaTarget = r.target_nominal > 0 ? Math.max(0, b2(r.target_nominal - r.saldo)) : 0;
        var iBulan = r.imbal_hasil_pct > 0 ? (r.imbal_hasil_pct / 100) / 12 : 0;
        var perlu = (r.target_nominal > 0 && sisaBulan > 0) ? b2(angsuranPerlu(r.saldo, r.target_nominal, iBulan, sisaBulan)) : 0;
        var proyeksi = (r.target_nominal > 0 && r.saldo < r.target_nominal && r.setoran_rutin > 0)
          ? bulanMencapai(r.saldo, r.target_nominal, iBulan, r.setoran_rutin) : 0;
        return {
          id: r.id, nama: r.nama, jenis: r.jenis, warna: r.warna, ikon: r.ikon, saldo: r.saldo,
          setoran_rutin: r.setoran_rutin, perlu_per_bulan: perlu, proyeksi_bulan: proyeksi,
          setoran_pokok: setoran, imbal_hasil: imbal, imbal_pct: setoran > 0 ? b2(imbal / setoran * 100) : 0,
          penarikan: b2(tarik), target_nominal: r.target_nominal, target_tanggal: r.target_tanggal,
          sisa_target: sisaTarget, progres: r.progres, sisa_bulan: sisaBulan,
          lewat_tempo: !!(r.target_tanggal && sisaHari < 0 && r.saldo < r.target_nominal),
          imbal_hasil_pct: r.imbal_hasil_pct, mulai: mulai,
          tercapai: r.target_nominal > 0 && r.saldo >= r.target_nominal
        };
      });
    });
  }

  function tabungan() {
    return memo('tabungan', function () {
      var list = rekapSimpanan(), saldo = 0, target = 0, imbal = 0, pokok = 0;
      list.forEach(function (s) { saldo += s.saldo; target += s.target_nominal; imbal += s.imbal_hasil; pokok += s.setoran_pokok; });
      return {
        list: list,
        ringkas: {
          saldo: b2(saldo), target: b2(target), pokok: b2(pokok), imbal: b2(imbal),
          imbal_pct: pokok > 0 ? b2(imbal / pokok * 100) : 0,
          progres: target > 0 ? Math.min(100, b2(saldo / target * 100)) : 0,
          tercapai: list.filter(function (s) { return s.tercapai; }).length,
          jumlah: list.length
        }
      };
    });
  }

  /* ------------------------------- Laporan ------------------------------- */
  function laporan(p) {
    var mode = p.mode || 'bulan', dari, sampai, judul;
    if (mode === 'tahun') {
      var th = String(p.tahun || A.hariIni().substring(0, 4));
      dari = th + '-01-01'; sampai = th + '-12-31'; judul = 'Tahun ' + th;
    } else {
      var pr = validPeriode(p.periode) ? p.periode : A.periodeKini();
      dari = pr + '-01'; sampai = pr + '-' + String(hariDalamBulan(pr)).padStart(2, '0'); judul = A.namaPeriode(pr);
    }
    return memo('lap|' + dari + '|' + sampai, function () {
      var baris = trxRapi().filter(function (t) { return t.tanggal >= dari && t.tanggal <= sampai; });
      var arus = hitungArus(baris);
      var perBulan = {};
      baris.forEach(function (t) { (perBulan[t.periode] = perBulan[t.periode] || []).push(t); });
      var bulanan = Object.keys(perBulan).sort().map(function (k) {
        var a = hitungArus(perBulan[k]);
        return { periode: k, label: A.namaPeriode(k), masuk: a.pemasukan, keluar: a.pengeluaran, saving: a.saving };
      });
      return {
        judul: judul, dari: dari, sampai: sampai, mode: mode,
        ringkas: arus,
        pemasukan: agregatKategori(baris, 'MASUK'),
        pengeluaran: agregatKategori(baris, 'KELUAR'),
        bulanan: bulanan,
        jumlah_transaksi: baris.length,
        tahun_tersedia: tahunTersedia()
      };
    });
  }

  /* ------------------------------- Ekspor -------------------------------- */
  function eksporCsv(jenis) {
    var rows, header;
    if (jenis === 'rekening') {
      header = ['ID', 'Nama', 'Jenis', 'Saldo Awal', 'Mutasi', 'Saldo', 'Target', 'Target Tanggal', 'Imbal Hasil %'];
      rows = rekeningSaldo().map(function (r) {
        return [r.id, r.nama, r.jenis, r.saldo_awal, r.mutasi, r.saldo, r.target_nominal, r.target_tanggal, r.imbal_hasil_pct];
      });
    } else if (jenis === 'kategori') {
      header = ['ID', 'Kode Akun', 'Nama', 'Kelompok', 'Akun Induk', 'Anggaran Bulanan', 'Aktif'];
      var kmE = katMap();
      rows = kategoriSemua().map(function (k) {
        var ind = k.induk_id && kmE[k.induk_id] ? kmE[k.induk_id].kode : '';
        return [k.id, k.kode, k.nama, (KELOMPOK[k.kelompok] || {}).nama || k.kelompok, ind, k.anggaran_bulanan, k.aktif ? 'Ya' : 'Tidak'];
      });
    } else {
      jenis = 'transaksi';
      header = ['ID', 'Tanggal', 'Periode', 'Jenis', 'Kode Akun', 'Kategori', 'Pihak', 'Rekening', 'Rekening Tujuan', 'Nominal', 'Biaya Admin', 'Catatan'];
      rows = trxRapi().slice().reverse().map(function (t) {
        var label = t.tipe === 'MASUK' ? 'Pemasukan' : (t.tipe === 'KELUAR' ? 'Pengeluaran' : 'Pindah Dana');
        return [t.id, t.tanggal, t.periode, label, t.kategori_kode, t.kategori_nama, t.pihak, t.rekening_nama, t.rekening_tujuan_nama, t.nominal, t.biaya_admin, t.catatan];
      });
    }
    function sel(v) {
      var s = String(v === null || v === undefined ? '' : v);
      return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }
    return {
      nama_file: 'kantongmu-' + jenis + '-' + A.hariIni() + '.csv',
      csv: [header.map(sel).join(';')].concat(rows.map(function (r) { return r.map(sel).join(';'); })).join('\n')
    };
  }

  /* ------------------------------ Validasi ------------------------------- */
  /** Cek yang sama dengan server, supaya kesalahan ketahuan sebelum dikirim. */
  function validasiTrx(p) {
    var tipe = String(p.tipe || '').toUpperCase();
    if (['MASUK', 'KELUAR', 'PINDAH'].indexOf(tipe) < 0) throw new Error('Jenis transaksi harus MASUK, KELUAR, atau PINDAH.');
    var tanggal = String(p.tanggal || A.hariIni());
    if (!validTanggal(tanggal)) throw new Error('Tanggal tidak valid.');
    if (tanggal > geserHari(A.hariIni(), 1)) throw new Error('Tanggal tidak boleh lebih dari besok.');
    var nominal = Number(p.nominal) || 0;
    if (nominal <= 0) throw new Error('Nominal harus lebih besar dari nol.');
    if (nominal > 1e15) throw new Error('Nominal terlalu besar.');
    var admin = Math.max(0, Number(p.biaya_admin) || 0);
    var rm = rekMap(), km = katMap();
    var rek = String(p.rekening_id || '');
    if (!rek) throw new Error('Rekening wajib diisi.');
    if (!rm[rek]) throw new Error('Rekening tidak ditemukan.');
    var tuj = '', kat = '';
    var pihak = String(p.pihak || '').trim().substring(0, 60);
    if (tipe === 'PINDAH') {
      pihak = '';
      tuj = String(p.rekening_tujuan_id || '');
      if (!tuj) throw new Error('Rekening tujuan wajib diisi.');
      if (!rm[tuj]) throw new Error('Rekening tujuan tidak ditemukan.');
      if (tuj === rek) throw new Error('Rekening asal dan tujuan tidak boleh sama.');
    } else {
      kat = String(p.kategori_id || '');
      if (!kat) throw new Error('Kategori wajib diisi.');
      var k = km[kat];
      if (!k) throw new Error('Kategori tidak ditemukan.');
      if (KEL_TRX[tipe].indexOf(k.kelompok) < 0) {
        throw new Error('Akun "' + k.nama + '" (' + ((KELOMPOK[k.kelompok] || {}).nama || k.kelompok) + ') tidak dapat dipakai untuk ' +
          (tipe === 'MASUK' ? 'pemasukan' : 'pengeluaran') + '.');
      }
      if (perluPihak(k.kelompok) && !pihak) throw new Error('Pihak (nama anggota/pihak) wajib diisi untuk akun ' + k.nama + '.');
      if (tipe === 'MASUK') admin = 0;
    }
    return {
      id: '', tanggal: tanggal, periode: tanggal.substring(0, 7), tipe: tipe,
      kategori_id: kat, rekening_id: rek, rekening_tujuan_id: tuj,
      nominal: nominal, biaya_admin: admin, catatan: String(p.catatan || '').trim().substring(0, 200),
      pihak: pihak, dibuat_oleh: ''
    };
  }

  function validasiRekening(p) {
    var nama = String(p.nama || '').trim().substring(0, 40);
    if (!nama) throw new Error('Nama rekening belum diisi.');
    var jenis = String(p.jenis || 'BANK').toUpperCase();
    if (JENIS_REKENING.indexOf(jenis) < 0) throw new Error('Jenis rekening tidak dikenal.');
    var idA = A.Data.idAsli(p.id);
    var kembar = Store.rek.filter(function (r) { return r.nama.trim().toLowerCase() === nama.toLowerCase() && r.id !== p.id && r.id !== idA; })[0];
    if (kembar) throw new Error('Sudah ada rekening bernama "' + nama + '".');
    var tgl = String(p.target_tanggal || '');
    if (tgl && !validTanggal(tgl)) throw new Error('Tanggal target tidak valid.');
    return {
      id: '', nama: nama, jenis: jenis, saldo_awal: Number(p.saldo_awal) || 0,
      warna: String(p.warna || '#0a84ff'), ikon: String(p.ikon || 'wallet'),
      target_nominal: Number(p.target_nominal) || 0, target_tanggal: tgl,
      imbal_hasil_pct: Number(p.imbal_hasil_pct) || 0, setoran_rutin: Number(p.setoran_rutin) || 0,
      catatan: String(p.catatan || ''), aktif: p.aktif === undefined ? true : !!p.aktif, urutan: 0
    };
  }

  function validasiKategori(p) {
    var nama = String(p.nama || '').trim().substring(0, 60);
    if (!nama) throw new Error('Nama akun belum diisi.');
    var kode = String(p.kode || '').trim().substring(0, 20);
    if (!kode) throw new Error('Kode akun wajib diisi.');
    var kel = String(p.kelompok || (p.tipe ? (String(p.tipe).toUpperCase() === 'PEMASUKAN' ? 'PENDAPATAN' : 'BEBAN') : '')).toUpperCase();
    if (!KELOMPOK[kel]) throw new Error('Kelompok akun tidak dikenal.');
    var idA = A.Data.idAsli(p.id);
    var kembar = Store.kat.filter(function (k) {
      return String(k.kode || '').trim().toLowerCase() === kode.toLowerCase() && k.id !== p.id && k.id !== idA;
    })[0];
    if (kembar) throw new Error('Kode akun "' + kode + '" sudah dipakai.');
    var lama = p.id ? Store.kat.filter(function (k) { return k.id === p.id || k.id === idA; })[0] : null;
    if (lama && kelompokKat(lama) !== kel) {
      var n = Store.trx.filter(function (t) { return t.kategori_id === lama.id; }).length;
      if (n) throw new Error('Kelompok akun tidak bisa diubah karena sudah dipakai ' + n + ' transaksi.');
    }
    var induk = String(p.induk_id || '');
    if (induk) {
      var indA = A.Data.idAsli(induk), km = katMap();
      var ik = km[induk] || km[indA];
      if (!ik) throw new Error('Akun induk tidak ditemukan.');
      if (lama && (ik.id === lama.id)) throw new Error('Akun tidak boleh menjadi induk dirinya sendiri.');
      // tolak siklus: induk tidak boleh turunan akun ini
      if (lama) {
        for (var c = ik, guard = 0; c && guard < 100; guard++) {
          if (c.id === lama.id) throw new Error('Akun induk tidak boleh berupa turunan akun ini.');
          c = c.induk_id ? km[c.induk_id] : null;
        }
      }
      induk = ik.id;
    }
    return {
      id: '', kode: kode, nama: nama, kelompok: kel, tipe: tipeDariKelompok(kel), induk_id: induk,
      ikon: String(p.ikon || (kel === 'PENDAPATAN' ? 'plus' : 'dots')),
      warna: String(p.warna || '#8e8e93'), anggaran_bulanan: kel === 'BEBAN' ? (Number(p.anggaran_bulanan) || 0) : 0,
      aktif: p.aktif === undefined ? true : !!p.aktif, urutan: 0
    };
  }

  function cekHapusRekening(id) {
    var idA = A.Data.idAsli(id);
    var n = Store.trx.filter(function (t) {
      return t.rekening_id === id || t.rekening_tujuan_id === id || t.rekening_id === idA || t.rekening_tujuan_id === idA;
    }).length;
    if (n) throw new Error('Rekening ini dipakai oleh ' + n + ' transaksi. Hapus atau pindahkan transaksinya dulu, atau nonaktifkan rekening ini saja.');
  }

  function cekHapusKategori(id) {
    var idA = A.Data.idAsli(id);
    var n = Store.trx.filter(function (t) { return t.kategori_id === id || t.kategori_id === idA; }).length;
    if (n) throw new Error('Akun ini dipakai oleh ' + n + ' transaksi. Nonaktifkan saja agar riwayat lama tetap utuh.');
    var punyaAnak = Store.kat.filter(function (k) { return k.induk_id && (k.induk_id === id || k.induk_id === idA); }).length;
    if (punyaAnak) throw new Error('Akun ini memiliki ' + punyaAnak + ' akun turunan. Pindahkan atau hapus akun turunannya dulu.');
  }

  /* ----------------------------- Utang & piutang ------------------------- */
  /**
   * Saldo per pihak (anggota). UTANG: masuk - keluar; PIUTANG: keluar - masuk.
   * Pihak dibandingkan tanpa beda huruf besar/kecil dan tanpa spasi tepi.
   * Daftar utama hanya memuat pihak dengan |saldo| > 0.005; `baris` memuat semua transaksinya (tanggal naik).
   * `total` = jumlah saldo pihak yang tampil.
   */
  function utangPiutang() {
    return memo('utangPiutang', function () {
      var hasil = { piutang: { total: 0, pihak: [] }, utang: { total: 0, pihak: [] } };
      var peta = { PIUTANG: {}, UTANG: {} };
      var rapi = trxRapi();                        // terbaru -> lama
      for (var i = rapi.length - 1; i >= 0; i--) {  // lama -> terbaru, sehingga ejaan terakhir yang dipakai
        var t = rapi[i];
        var kel = t.kategori_kelompok;
        if (kel !== 'PIUTANG' && kel !== 'UTANG') continue;
        if (t.tipe !== 'MASUK' && t.tipe !== 'KELUAR') continue;
        var nama = String(t.pihak || '').trim() || '(Tanpa nama)';
        var kunci = nama.toLowerCase();
        var g = peta[kel][kunci];
        if (!g) g = peta[kel][kunci] = { nama: nama, saldo: 0, terakhir: '', baris: [] };
        g.nama = nama;
        var arah = kel === 'UTANG' ? (t.tipe === 'MASUK' ? 1 : -1) : (t.tipe === 'KELUAR' ? 1 : -1);
        g.saldo += arah * t.nominal;
        if (t.tanggal > g.terakhir) g.terakhir = t.tanggal;
        g.baris.push(t);
      }
      [['PIUTANG', 'piutang'], ['UTANG', 'utang']].forEach(function (par) {
        var tot = 0;
        var arr = Object.keys(peta[par[0]]).map(function (k) { return peta[par[0]][k]; });
        arr.forEach(function (g) {
          g.saldo = b2(g.saldo);
          g.baris.sort(function (a, b) { return a.tanggal !== b.tanggal ? (a.tanggal < b.tanggal ? -1 : 1) : (a.id < b.id ? -1 : (a.id > b.id ? 1 : 0)); });
        });
        arr = arr.filter(function (g) { return Math.abs(g.saldo) > 0.005; });
        arr.sort(function (a, b) { return (b.saldo - a.saldo) || a.nama.localeCompare(b.nama); });
        arr.forEach(function (g) { tot += g.saldo; });
        hasil[par[1]] = { total: b2(tot), pihak: arr };
      });
      return hasil;
    });
  }

  /* ================== Kalkulator bunga majemuk (4 mode) ================== */
  function angsuranPerlu(pv, fv, i, n, due) {
    due = due || 0;
    if (n <= 0) return 0;
    if (i === 0) return Math.max(0, (fv - pv) / n);
    var f = Math.pow(1 + i, n), sisa = fv - pv * f;
    if (sisa <= 0) return 0;
    return sisa * i / ((f - 1) * (1 + i * due));
  }
  function bulanMencapai(pv, fv, i, pmt, due) {
    due = due || 0;
    if (fv <= pv) return 0;
    if (i === 0) return pmt <= 0 ? 0 : Math.ceil((fv - pv) / pmt);
    var a = pmt * (1 + i * due), atas = fv * i + a, bawah = pv * i + a;
    if (bawah <= 0 || atas <= 0) return 0;
    var n = Math.log(atas / bawah) / Math.log(1 + i);
    return (!isFinite(n) || n <= 0) ? 0 : Math.ceil(n);
  }
  function nilaiAkhirRumus(pv, pmt, i, n, due) {
    if (i === 0) return pv + pmt * n;
    var f = Math.pow(1 + i, n);
    return pv * f + pmt * (f - 1) / i * (1 + i * due);
  }
  function labelDurasi(n, m) {
    if (!n) return '—';
    if (m === 1) return n + ' tahun';
    var th = Math.floor(n / 12), bl = n % 12;
    if (th && bl) return th + ' tahun ' + bl + ' bulan';
    return th ? th + ' tahun' : bl + ' bulan';
  }
  function rupiahTeks(n) {
    var v = Math.round(Number(n) || 0);
    return (v < 0 ? '-' : '') + A.simbol() + ' ' + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }
  function num(v) { return Number(v) || 0; }
  function bacaDasar(p) {
    var m = String(p.frekuensi) === 'tahunan' ? 1 : 12;
    var bunga = num(p.bunga_pct);
    if (bunga < -50 || bunga > 200) throw new Error('Bunga per tahun harus antara -50% dan 200%.');
    return {
      awal: Math.max(0, num(p.modal_awal)), setor: Math.max(0, num(p.setoran)), m: m, i: (bunga / 100) / m,
      bunga_pct: bunga, tahun: Math.max(0, Math.min(60, num(p.tahun))), due: p.awal_periode ? 1 : 0,
      naik_pct: Math.max(0, Math.min(100, num(p.naik_setoran_pct))),
      inflasi_pct: Math.max(0, Math.min(50, num(p.inflasi_pct))), frekuensi: m === 1 ? 'tahunan' : 'bulanan'
    };
  }
  function kalkNilaiAkhir(p) {
    var d = bacaDasar(p);
    if (d.tahun <= 0) throw new Error('Lama menabung harus lebih dari 0 tahun.');
    var n = Math.round(d.tahun * d.m), saldo = d.awal, totalSetor = 0, totalBunga = 0, setorKini = d.setor;
    var tabel = [], seri = [{ tahun: 0, saldo: b2(saldo), pokok: b2(d.awal), bunga: 0 }];
    var awalTahun = saldo, setorTahun = 0, bungaTahun = 0;
    for (var t = 1; t <= n; t++) {
      if (d.due) { saldo += setorKini; totalSetor += setorKini; setorTahun += setorKini; }
      var bunga = saldo * d.i;
      saldo += bunga; totalBunga += bunga; bungaTahun += bunga;
      if (!d.due) { saldo += setorKini; totalSetor += setorKini; setorTahun += setorKini; }
      if (t % d.m === 0) {
        var thKe = t / d.m;
        tabel.push({ tahun: thKe, saldo_awal: b2(awalTahun), setoran: b2(setorTahun), bunga: b2(bungaTahun), saldo_akhir: b2(saldo) });
        seri.push({ tahun: thKe, saldo: b2(saldo), pokok: b2(d.awal + totalSetor), bunga: b2(totalBunga) });
        awalTahun = saldo; setorTahun = 0; bungaTahun = 0;
        if (d.naik_pct > 0) setorKini = setorKini * (1 + d.naik_pct / 100);
      }
    }
    var pokok = b2(d.awal + totalSetor), akhir = b2(saldo);
    var riil = d.inflasi_pct > 0 ? b2(akhir / Math.pow(1 + d.inflasi_pct / 100, d.tahun)) : akhir;
    return {
      mode: 'nilai_akhir', input: d, periode: n, nilai_akhir: akhir, total_setoran: b2(totalSetor), modal_awal: b2(d.awal),
      total_pokok: pokok, total_bunga: b2(totalBunga), porsi_bunga: akhir > 0 ? b2(totalBunga / akhir * 100) : 0,
      lipat: pokok > 0 ? b2(akhir / pokok) : 0, nilai_riil: riil, tergerus_inflasi: b2(akhir - riil), tabel: tabel, seri: seri,
      ringkas: 'Dalam ' + labelDurasi(n, d.m) + ', uang Anda tumbuh menjadi ' + rupiahTeks(akhir) + ' — ' +
        rupiahTeks(totalBunga) + ' di antaranya hasil bunga berbunga.'
    };
  }
  function kalkSetoran(p) {
    var d = bacaDasar(p), target = num(p.target);
    if (target <= 0) throw new Error('Target dana harus diisi.');
    if (d.tahun <= 0) throw new Error('Lama menabung harus lebih dari 0 tahun.');
    var n = Math.round(d.tahun * d.m), pmt = angsuranPerlu(d.awal, target, d.i, n, d.due);
    var tanpaBunga = Math.max(0, (target - d.awal) / n), totalSetor = pmt * n;
    var seri = [{ tahun: 0, saldo: b2(d.awal), pokok: b2(d.awal), bunga: 0 }];
    var saldo = d.awal, pokok = d.awal, kum = 0;
    for (var t = 1; t <= n; t++) {
      if (d.due) { saldo += pmt; pokok += pmt; }
      var b = saldo * d.i; saldo += b; kum += b;
      if (!d.due) { saldo += pmt; pokok += pmt; }
      if (t % d.m === 0) seri.push({ tahun: t / d.m, saldo: b2(saldo), pokok: b2(pokok), bunga: b2(kum) });
    }
    return {
      mode: 'setoran', input: d, target: b2(target), periode: n, setoran_perlu: b2(pmt),
      setoran_tanpa_bunga: b2(tanpaBunga), hemat_karena_bunga: b2(Math.max(0, tanpaBunga - pmt)),
      total_setoran: b2(totalSetor), total_bunga: b2(Math.max(0, target - d.awal - totalSetor)),
      proyeksi_akhir: b2(nilaiAkhirRumus(d.awal, pmt, d.i, n, d.due)), sudah_tercapai: pmt <= 0, seri: seri, tabel: [],
      ringkas: pmt <= 0
        ? 'Modal awal Anda saja sudah cukup mencapai target dalam ' + labelDurasi(n, d.m) + '.'
        : 'Sisihkan ' + rupiahTeks(pmt) + ' per ' + (d.m === 1 ? 'tahun' : 'bulan') + ' selama ' + labelDurasi(n, d.m) +
          ' untuk mencapai ' + rupiahTeks(target) + '.'
    };
  }
  function kalkWaktu(p) {
    var d = bacaDasar(p), target = num(p.target);
    if (target <= 0) throw new Error('Target dana harus diisi.');
    if (target <= d.awal) {
      return { mode: 'waktu', input: d, target: b2(target), periode: 0, label: 'Sudah tercapai', tahun: 0, tercapai: true,
        seri: [], tabel: [], saldo_akhir: d.awal, total_setoran: 0, total_bunga: 0, ringkas: 'Modal awal Anda sudah melampaui target.' };
    }
    if (d.setor <= 0 && d.i <= 0) throw new Error('Dengan setoran nol dan bunga nol, target tidak akan pernah tercapai.');
    var n = bulanMencapai(d.awal, target, d.i, d.setor, d.due);
    if (!n || n > 1200) throw new Error('Target terlalu jauh — dengan angka ini butuh lebih dari 100 tahun. Naikkan setoran atau turunkan target.');
    var seri = [{ tahun: 0, saldo: b2(d.awal), pokok: b2(d.awal), bunga: 0 }], tabel = [];
    var saldo = d.awal, pokok = d.awal, kum = 0, awalTahun = saldo, setorTahun = 0, bungaTahun = 0;
    for (var t = 1; t <= n; t++) {
      if (d.due) { saldo += d.setor; pokok += d.setor; setorTahun += d.setor; }
      var b = saldo * d.i; saldo += b; kum += b; bungaTahun += b;
      if (!d.due) { saldo += d.setor; pokok += d.setor; setorTahun += d.setor; }
      if (t % d.m === 0 || t === n) {
        var thKe = b2(t / d.m);
        tabel.push({ tahun: thKe, saldo_awal: b2(awalTahun), setoran: b2(setorTahun), bunga: b2(bungaTahun), saldo_akhir: b2(saldo) });
        seri.push({ tahun: thKe, saldo: b2(saldo), pokok: b2(pokok), bunga: b2(kum) });
        awalTahun = saldo; setorTahun = 0; bungaTahun = 0;
      }
    }
    var tanpa = d.setor > 0 ? Math.ceil((target - d.awal) / d.setor) : 0;
    return {
      mode: 'waktu', input: d, target: b2(target), periode: n, tahun: b2(n / d.m), label: labelDurasi(n, d.m),
      saldo_akhir: b2(saldo), total_setoran: b2(pokok - d.awal), total_bunga: b2(kum),
      periode_tanpa_bunga: tanpa, label_tanpa_bunga: labelDurasi(tanpa, d.m),
      lebih_cepat: tanpa > n ? labelDurasi(tanpa - n, d.m) : '', tercapai: false, seri: seri, tabel: tabel,
      ringkas: 'Target ' + rupiahTeks(target) + ' tercapai dalam ' + labelDurasi(n, d.m) +
        (tanpa > n ? ' — ' + labelDurasi(tanpa - n, d.m) + ' lebih cepat berkat bunga majemuk.' : '.')
    };
  }
  function kalkPensiun(p) {
    var d = bacaDasar(p);
    var dana = Math.max(0, num(p.dana_pensiun || p.modal_awal));
    var tarik = Math.max(0, num(p.penarikan));
    var ingin = Math.max(0, Math.min(60, num(p.tahun_bertahan || p.tahun)));
    if (dana <= 0) throw new Error('Dana pensiun harus diisi.');
    var i = d.i, m = d.m, bungaPer = dana * i;
    var abadi = tarik > 0 && i > 0 && tarik <= bungaPer, n = 0;
    if (tarik > 0 && !abadi) {
      if (i === 0) n = Math.floor(dana / tarik);
      else { var x = 1 - (dana * i) / tarik; n = x > 0 ? Math.floor(-Math.log(x) / Math.log(1 + i)) : 0; }
      if (!isFinite(n) || n < 0) n = 0;
    }
    var nT = Math.round(ingin * m), aman = 0;
    if (nT > 0) aman = i === 0 ? dana / nT : dana * i / (1 - Math.pow(1 + i, -nT));
    var seri = [{ tahun: 0, saldo: b2(dana) }], tabel = [];
    if (tarik > 0) {
      var saldo = dana, batas = Math.min(abadi ? 40 * m : Math.max(n + m, m), 60 * m);
      var awalTahun = saldo, bungaTahun = 0, tarikTahun = 0;
      for (var t = 1; t <= batas; t++) {
        var b = saldo * i; saldo += b; bungaTahun += b;
        var ambil = Math.min(saldo, tarik); saldo -= ambil; tarikTahun += ambil;
        if (t % m === 0) {
          tabel.push({ tahun: t / m, saldo_awal: b2(awalTahun), bunga: b2(bungaTahun), penarikan: b2(tarikTahun), saldo_akhir: b2(Math.max(0, saldo)) });
          seri.push({ tahun: t / m, saldo: b2(Math.max(0, saldo)) });
          awalTahun = saldo; bungaTahun = 0; tarikTahun = 0;
        }
        if (saldo <= 0.005) break;
      }
    }
    var per = m === 1 ? 'tahun' : 'bulan', ringkas;
    if (tarik <= 0) ringkas = 'Isi rencana penarikan per ' + per + ' untuk melihat ketahanan dana.';
    else if (abadi) ringkas = 'Penarikan ' + rupiahTeks(tarik) + ' masih di bawah imbal hasil ' + rupiahTeks(bungaPer) + ' per ' + per + ' — dana pokok tidak akan habis.';
    else ringkas = 'Dana bertahan sekitar ' + labelDurasi(n, m) + ' dengan penarikan ' + rupiahTeks(tarik) + ' per ' + per + '.';
    return {
      mode: 'pensiun', input: d, dana: b2(dana), penarikan: b2(tarik), imbal_per_periode: b2(bungaPer), abadi: abadi,
      periode_bertahan: n, label_bertahan: abadi ? 'Tidak habis' : labelDurasi(n, m), tahun_target: ingin,
      penarikan_aman: b2(aman), penarikan_abadi: b2(bungaPer), total_ditarik: b2(tarik * (abadi ? 0 : n)),
      seri: seri, tabel: tabel, ringkas: ringkas
    };
  }
  function kalk(p) {
    switch (p.mode) {
      case 'setoran': return kalkSetoran(p);
      case 'waktu':   return kalkWaktu(p);
      case 'pensiun': return kalkPensiun(p);
      default:        return kalkNilaiAkhir(p);
    }
  }
  A.E = {
    kalk: kalk,
    kategoriSemua: kategoriSemua, kategoriList: kategoriList, kategoriUntuk: kategoriUntuk, katMap: katMap,
    KELOMPOK: KELOMPOK, perluPihak: perluPihak, utangPiutang: utangPiutang, JENIS_REKENING: JENIS_REKENING,
    rekeningSaldo: rekeningSaldo, rekeningList: rekeningList, rekMap: rekMap,
    trxRapi: trxRapi, trxById: trxById, trxList: trxList,
    periodeTersedia: periodeTersedia, tahunTersedia: tahunTersedia,
    dashboard: dashboard, tabungan: tabungan, laporan: laporan, eksporCsv: eksporCsv,
    validasiTrx: validasiTrx, validasiRekening: validasiRekening, validasiKategori: validasiKategori,
    cekHapusRekening: cekHapusRekening, cekHapusKategori: cekHapusKategori
  };
})(App);

/*==============================================================================
  Js_Ui — komponen tampilan bersama: toast, sheet modal, konfirmasi,
  animasi angka, tema, dan penulis isi halaman.
==============================================================================*/
(function (A) {
  'use strict';

  /* ------------------------------- Toast --------------------------------- */
  function toast(pesan, jenis, lama) {
    jenis = jenis || 'info';
    var wrap = document.getElementById('toast-wrap');
    var el = document.createElement('div');
    el.className = 'toast ' + jenis;
    var ikon = jenis === 'sukses' ? 'cek' : jenis === 'galat' ? 'awas' : 'info';
    el.innerHTML = A.ic(ikon) + '<span>' + A.esc(pesan) + '</span>';
    wrap.appendChild(el);
    setTimeout(function () {
      el.classList.add('pergi');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
    }, lama || (jenis === 'galat' ? 4600 : 2600));
  }

  /* ---------------------------- Sheet modal ------------------------------ */
  var sheetAktif = null;

  function sheet(opsi) {
    tutupSheet();
    var tirai = document.createElement('div');
    tirai.className = 'tirai';
    tirai.innerHTML =
      '<div class="sheet" role="dialog" aria-modal="true">' +
        '<div class="grabber"></div>' +
        '<div class="sheet-kepala">' +
          '<button class="btn polos kecil" data-tutup>' + (opsi.kaki === false ? 'Tutup' : 'Batal') + '</button>' +
          '<h3>' + A.esc(opsi.judul || '') + '</h3>' +
          '<span style="min-width:56px"></span>' +
        '</div>' +
        '<div class="sheet-isi">' + (opsi.isi || '') + '</div>' +
        (opsi.kaki === false ? '' : '<div class="sheet-kaki">' +
          '<button class="btn utama besar blok" data-simpan>' + A.esc(opsi.tombol || 'Simpan') + '</button>' +
        '</div>') +
      '</div>';
    document.body.appendChild(tirai);
    document.body.style.overflow = 'hidden';
    sheetAktif = tirai;
    if (A.riwayatAktif && A.riwayatAktif()) tirai._nh = NavHistory.overlay(function () { tutupSheet(true); });

    requestAnimationFrame(function () { tirai.classList.add('buka'); });

    tirai.addEventListener('click', function (e) {
      if (e.target === tirai) tutupSheet();
    });
    tirai.querySelectorAll('[data-tutup]').forEach(function (b) {
      b.addEventListener('click', tutupSheet);
    });
    tirai.querySelectorAll('[data-simpan]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (opsi.onSimpan) opsi.onSimpan(tirai, b);
      });
    });

    A.pasangSemuaNominal(tirai);
    if (opsi.onBuka) opsi.onBuka(tirai);
    return tirai;
  }

  function tutupSheet(dariKembali) {
    if (!sheetAktif) return;
    var el = sheetAktif;
    sheetAktif = null;
    if (el._nh) { var h = el._nh; el._nh = null; if (dariKembali !== true) NavHistory.release(h); }
    el.classList.remove('buka');
    document.body.style.overflow = '';
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 400);
  }

  function konfirmasi(judul, pesan, opsi) {
    opsi = opsi || {};
    return new Promise(function (resolve) {
      var t = sheet({
        judul: judul,
        tombol: opsi.tombol || 'Ya, Lanjutkan',
        isi: '<div class="info-box ' + (opsi.bahaya ? 'bahaya' : 'awas') + '">' + A.ic('awas') +
             '<div>' + pesan + '</div></div>' +
             (opsi.ekstra || ''),
        onSimpan: function (tirai) {
          var nilai = {};
          tirai.querySelectorAll('[data-f]').forEach(function (i) { nilai[i.getAttribute('data-f')] = i.value; });
          tutupSheet(); resolve(nilai || true);
        }
      });
      t.querySelectorAll('[data-tutup]').forEach(function (b) {
        b.addEventListener('click', function () { resolve(null); });
      });
      var btn = t.querySelector('.sheet-kaki .btn.utama');
      if (btn && opsi.bahaya) btn.classList.add('merah');
    });
  }

  /* ---------------------------- Animasi angka ---------------------------- */
  var kurangiGerak = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /*
   * v3: angka "menghitung naik" hanya sekali setelah membuka PIN (A.S.animSekali).
   * Saat pindah menu angka langsung tampil — terasa jauh lebih cepat.
   */
  function animasiAngka(el, ke, format, lama) {
    if (!el) return;
    ke = Number(ke) || 0;
    if (!A.S.animSekali || kurangiGerak) { el.textContent = format(ke); return; }
    lama = lama || 420;
    var t0 = performance.now();
    function langkah(t) {
      var p = Math.min(1, (t - t0) / lama);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = format(ke * e);
      if (p < 1) requestAnimationFrame(langkah);
    }
    requestAnimationFrame(langkah);
  }

  function formatDari(mode) {
    return mode === 'pendek' ? A.rpPendek : mode === 'pct' ? function (x) { return A.pct(x); }
      : mode === 'polos' ? function (x) { return A.pisahRibuan(Math.round(x), 0); } : A.rp;
  }

  function hidupkanTampilan(akar) {
    akar = akar || document;
    var anim = A.S.animSekali && !kurangiGerak;
    akar.querySelectorAll('[data-angka]').forEach(function (el) {
      animasiAngka(el, el.getAttribute('data-angka'), formatDari(el.getAttribute('data-format') || 'rp'));
    });
    var prog = akar.querySelectorAll('[data-prog]');
    if (prog.length) {
      var pasang = function () {
        prog.forEach(function (el) {
          el.style.width = Math.max(0, Math.min(100, Number(el.getAttribute('data-prog')) || 0)) + '%';
        });
      };
      if (anim) requestAnimationFrame(function () { requestAnimationFrame(pasang); }); else pasang();
    }
    akar.querySelectorAll('[data-ring]').forEach(function (c) {
      if (anim) requestAnimationFrame(function () { requestAnimationFrame(function () { c.setAttribute('stroke-dashoffset', c.getAttribute('data-ring')); }); });
      else c.setAttribute('stroke-dashoffset', c.getAttribute('data-ring'));
    });
    A.pasangSemuaNominal(akar);
  }

  /* -------------------------------- Tema --------------------------------- */
  function pasangTema(tema, aksen) {
    var gelap = tema === 'gelap' ||
      (tema === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-tema', gelap ? 'gelap' : 'terang');
    document.documentElement.setAttribute('data-aksen', aksen || 'biru');
    var m = document.getElementById('metaTema');
    if (m) m.setAttribute('content', gelap ? '#000000' : '#f2f2f7');
  }

  if (window.matchMedia) {
    try {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
        if ((A.S.boot.tema || 'auto') === 'auto') pasangTema('auto', A.S.boot.aksen);
      });
    } catch (e) {}
  }

  /* ------------------------------ Isi halaman ---------------------------- */
  /**
   * Tulis isi halaman. opsi.transisi → efek masuk singkat (hanya saat pindah menu).
   * Tanpa transisi (render ulang diam-diam), semua animasi CSS dimatikan sesaat.
   */
  function set(html, opsi) {
    opsi = opsi || {};
    var isi = document.getElementById('isi');
    isi.classList.remove('isi-masuk');
    if (!opsi.transisi) isi.classList.add('diam');
    isi.innerHTML = html;
    hidupkanTampilan(isi);
    if (opsi.transisi && !kurangiGerak) {
      void isi.offsetWidth;            // mulai ulang animasi
      isi.classList.add('isi-masuk');
    }
    if (!opsi.transisi) requestAnimationFrame(function () { requestAnimationFrame(function () { isi.classList.remove('diam'); }); });
  }

  function memuat(teks) {
    document.getElementById('isi').innerHTML =
      '<div class="memuat"><div class="spin"></div><span>' + A.esc(teks || 'Memuat…') + '</span></div>';
  }

  function judul(teks, sub) {
    document.getElementById('topJudul').textContent = teks;
    document.getElementById('jbTeks').textContent = teks;
    var p = document.getElementById('jbSub');
    p.textContent = sub || '';
    p.style.display = sub ? '' : 'none';
  }
  function aksiKanan(html) { document.getElementById('topKanan').innerHTML = html || ''; }
  function aksiKiri(html) { document.getElementById('topKiri').innerHTML = html || ''; }

  /** Tombol simpan: kunci sebentar agar tidak terklik dua kali. */
  function tombolSibuk(tirai, sibuk) {
    tirai.querySelectorAll('[data-simpan]').forEach(function (b) { b.disabled = !!sibuk; });
  }

  Object.assign(A, {
    toast: toast, sheet: sheet, tutupSheet: tutupSheet, konfirmasi: konfirmasi,
    sheetTerbuka: function () { return !!sheetAktif; },
    animasiAngka: animasiAngka, hidupkanTampilan: hidupkanTampilan, pasangTema: pasangTema,
    set: set, memuat: memuat, judul: judul, aksiKanan: aksiKanan, aksiKiri: aksiKiri, tombolSibuk: tombolSibuk
  });
})(App);

/*==============================================================================
  Js_Kunci — layar masuk: formulir username + kata sandi, suasana pembuka, animasi sukses.
==============================================================================*/
(function (A) {
  'use strict';

  var S = A.S;
  var getar = A.getar;
  S.kunciTahap = 'buka';   // 'buka' = masuk, 'pasang' = buat akun admin pertama

  /* ------------------------------ Token sesi ----------------------------- */
  function simpanToken(t) {
    S.token = t || '';
    try { if (t) sessionStorage.setItem('uangku_token', t); else sessionStorage.removeItem('uangku_token'); }
    catch (e) {}
  }
  function bacaToken() {
    try { return sessionStorage.getItem('uangku_token') || ''; } catch (e) { return ''; }
  }

  /* ---------------------------- Layar masuk ------------------------------ */
  var formSiap = false;
  function el(id) { return document.getElementById(id); }

  /** Pasang pendengar formulir satu kali saja. */
  function gambarForm() {
    if (formSiap) return;
    var f = el('loginForm');
    if (!f) return;
    formSiap = true;
    el('lgLihat').innerHTML = A.ic('mata');
    el('lgLihat').addEventListener('click', function () {
      var s = el('lgSandi'), tampil = s.type === 'password';
      s.type = tampil ? 'text' : 'password';
      this.classList.toggle('aktif', tampil);
    });
    f.addEventListener('submit', function (e) { e.preventDefault(); kirimForm(); });
    ['lgNama', 'lgUser', 'lgSandi'].forEach(function (id) {
      el(id).addEventListener('input', function () { progresForm(); if (el('kunciPesan').className.indexOf('info') < 0) pesanKunci(''); });
    });
    el('lgUser').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !el('lgSandi').value) { e.preventDefault(); el('lgSandi').focus(); }
    });
    el('lgNama').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); el('lgUser').focus(); }
    });
  }

  /** Cincin di logo terisi sesuai isian yang sudah diketik. */
  function progresForm() {
    var kolom = S.kunciTahap === 'pasang' ? ['lgNama', 'lgUser', 'lgSandi'] : ['lgUser', 'lgSandi'], isi = 0;
    kolom.forEach(function (id) { if (el(id).value) isi++; });
    cincin(isi / kolom.length);
  }

  function salahForm() {
    var f = el('loginForm'), c = el('cincin');
    f.classList.remove('salah'); void f.offsetWidth; f.classList.add('salah');
    if (c) { c.classList.remove('muat'); c.classList.add('salah'); }
    setTimeout(function () { f.classList.remove('salah'); if (c) c.classList.remove('salah'); }, 520);
    getar([12, 60, 12]);
  }

  function sibukForm(on) {
    el('lgMasuk').disabled = !!on;
    ['lgNama', 'lgUser', 'lgSandi'].forEach(function (id) { el(id).disabled = !!on; });
    cincinMuat(on);
  }

  /* ------------------ Suasana layar pembuka (v2.2) ------------------ */
  var KUTIPAN = [
    'Uang yang tercatat adalah uang yang terkendali.',
    'Keuangan yang sehat berawal dari kedisiplinan kolektif mencatat setiap transaksi.',
    'Setiap transaksi yang tercatat adalah bukti nyata integritas dan tanggung jawab kita.',
    'Akuntabilitas hari ini menentukan keberlanjutan dan kesehatan organisasi esok hari.',
    'Konsisten lebih baik daripada sempurna.',
    'Profesionalisme lembaga dimulai dari catatan keuangan yang rapi dan akurat.',
    'Transparansi keuangan adalah fondasi utama dari kepercayaan dalam bekerjasama.'
  ];
  var suasana = { jalan: false, jam: null, i: 0 };

  function cincin(p) {
    var el = document.getElementById('cincinIsi');
    if (el) el.style.strokeDashoffset = String(289 * (1 - Math.max(0, Math.min(1, p))));
  }
  function cincinMuat(on) { var c = document.getElementById('cincin'); if (c) c.classList.toggle('muat', !!on); }

  function ikonWaktu(jam) {
    if (jam >= 4 && jam < 15) return '<svg viewBox="0 0 24 24" fill="none" stroke="#ff9f0a" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2" fill="#ffcc4d" stroke="none"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
    if (jam >= 15 && jam < 18) return '<svg viewBox="0 0 24 24" fill="none" stroke="#ff9f0a" stroke-width="2" stroke-linecap="round"><path d="M5 17a7 7 0 0 1 14 0" fill="#ffcc4d" stroke="none"/><path d="M2.5 17h19M12 5v2.5M5.3 8.3l1.6 1.6M18.7 8.3l-1.6 1.6M8 21h8"/></svg>';
    return '<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="#8e8cf8"/></svg>';
  }

  function isiSapa() {
    var d = new Date(), jam = d.getHours();
    var sapa = jam >= 4 && jam < 10 ? 'Selamat pagi' : jam < 15 && jam >= 10 ? 'Selamat siang' : jam >= 15 && jam < 18 ? 'Selamat sore' : 'Selamat malam';
    var nama = String((S.boot && S.boot.pemilik) || '').trim();
    if (/^(saya|organisasi)$/i.test(nama)) nama = '';
    var el = document.getElementById('kunciSapa');
    if (el) el.innerHTML = ikonWaktu(jam) + '<span>' + sapa + (nama ? ', <b>' + A.esc(nama) + '</b>' : '') + '</span>';
    var hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][d.getDay()];
    var bln = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][d.getMonth()];
    var tg = document.getElementById('kunciTgl'); if (tg) tg.textContent = hari + ', ' + d.getDate() + ' ' + bln + ' ' + d.getFullYear();
  }

  function buatPartikel() {
    var box = document.getElementById('partikel');
    if (!box || box.children.length) return;
    var warna = ['var(--ak)', 'var(--ak-2)', '#ffcc4d', '#34c759'], h = '';
    for (var i = 0; i < 12; i++) {
      var uk = 4 + Math.round(Math.random() * 7);
      h += '<i style="left:' + Math.round(Math.random() * 100) + '%;width:' + uk + 'px;height:' + uk + 'px;' +
        '--warna:' + warna[i % warna.length] + ';--lama:' + (10 + Math.random() * 9).toFixed(1) + 's;' +
        '--jeda:-' + (Math.random() * 16).toFixed(1) + 's;--geser:' + Math.round(Math.random() * 80 - 40) + 'px"></i>';
    }
    box.innerHTML = h;
  }

  function gantiKutipan(awal) {
    var el = document.getElementById('kunciKutip');
    if (!el) return;
    if (awal) { suasana.i = Math.floor(Math.random() * KUTIPAN.length); el.textContent = KUTIPAN[suasana.i]; return; }
    el.classList.add('ganti');
    setTimeout(function () { suasana.i = (suasana.i + 1) % KUTIPAN.length; el.textContent = KUTIPAN[suasana.i]; el.classList.remove('ganti'); }, 460);
  }

  function mulaiSuasana() {
    isiSapa(); buatPartikel(); cincin(0);
    if (suasana.jalan) return;
    suasana.jalan = true; gantiKutipan(true);
    suasana.jam = setInterval(function () { if (document.visibilityState === 'visible') gantiKutipan(false); }, 5200);
  }
  function hentikanSuasana() { suasana.jalan = false; clearInterval(suasana.jam); }

  /** Animasi masuk berhasil: formulir hijau, cincin penuh, logo jadi centang, percikan, lalu lanjut. */
  function animasiSukses(lanjut) {
    cincinMuat(false); cincin(1);
    var fm = el('loginForm'); if (fm) fm.classList.add('sukses');
    var nama = String((A.S.me && A.S.me.nama) || '').trim();
    var ps = document.getElementById('kunciPesan');
    ps.textContent = 'Selamat datang' + (nama ? ', ' + nama : '') + '!';
    ps.className = 'kunci-pesan sukses';
    document.getElementById('kunciLogo').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path class="ok-cek" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var ld = document.getElementById('ledak'), warna = ['var(--ak)', 'var(--ak-2)', '#ffcc4d', '#34c759'], h = '';
    for (var i = 0; i < 12; i++) {
      var sudut = (i / 12) * Math.PI * 2, jarak = 62 + (i % 3) * 12;
      h += '<i style="--x:' + Math.round(Math.cos(sudut) * jarak) + 'px;--y:' + Math.round(Math.sin(sudut) * jarak) + 'px;--w:' + warna[i % 4] + ';animation-delay:' + (i % 3) * 0.03 + 's"></i>';
    }
    ld.innerHTML = h;
    getar([10, 40, 16]);
    var jeda = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ? 120 : 420;
    setTimeout(lanjut, jeda);
  }

  function resetKunciVisual() {
    var k = document.getElementById('kunci');
    k.classList.remove('keluar');
    var fm = el('loginForm'); if (fm) fm.classList.remove('sukses');
    document.getElementById('ledak').innerHTML = '';
    document.getElementById('kunciLogo').innerHTML = A.ic('bank');
    cincinMuat(false);
  }

  function pesanKunci(teks, info) {
    var el = document.getElementById('kunciPesan');
    el.textContent = teks || '';
    el.className = 'kunci-pesan' + (info ? ' info' : '');
  }

  function tahapMasuk(tahap) {
    S.kunciTahap = tahap === 'pasang' ? 'pasang' : 'buka';
    gambarForm();
    mulaiSuasana();
    var pasang = S.kunciTahap === 'pasang';
    el('lgNamaWrap').hidden = !pasang;
    el('lgMasuk').textContent = pasang ? 'Buat Akun Admin' : 'Masuk';
    el('lgSandi').setAttribute('autocomplete', pasang ? 'new-password' : 'current-password');
    el('lgSandi').value = '';
    sibukForm(false);
    cincin(0);
    var sub = el('kunciSub');
    if (pasang) { sub.textContent = 'Buat akun admin pertama'; pesanKunci('Akun ini memegang akses penuh. Admin bisa menambah staf dan peninjau nanti.', true); }
    else { sub.textContent = 'Masuk ke akun Anda'; pesanKunci(''); }
  }

  function kirimForm() {
    var pasang = S.kunciTahap === 'pasang';
    var nama = el('lgNama').value.trim();
    var user = el('lgUser').value.trim().toLowerCase();
    var sandi = el('lgSandi').value;       // sandi tidak dipangkas dan tanpa aturan khusus
    var perangkat = (navigator.userAgent || '').substring(0, 110);

    var galat = '';
    if (pasang && !nama) galat = 'Nama lengkap wajib diisi.';
    else if (!user) galat = 'Nama pengguna wajib diisi.';
    else if (/\s/.test(user)) galat = 'Nama pengguna tidak boleh memakai spasi.';
    else if (!sandi) galat = 'Kata sandi wajib diisi.';
    if (galat) { pesanKunci(galat); salahForm(); return; }

    pesanKunci(pasang ? 'Membuat akun…' : 'Membuka…', true);
    sibukForm(true);
    var panggil = pasang ? A.Data.pasangAdmin(user, nama, sandi, perangkat) : A.Data.login(user, sandi, perangkat);
    panggil.then(function () {
      animasiSukses(function () { A.bukaApp(); });
    }).catch(function (e) {
      sibukForm(false);
      salahForm();
      el('lgSandi').value = '';
      el('lgSandi').focus();
      cincin(0);
      pesanKunci(e && e.message ? e.message : 'Gagal masuk. Coba lagi.');
    });
  }

  Object.assign(A, {
    simpanToken: simpanToken, bacaToken: bacaToken,
    gambarForm: gambarForm, tahapMasuk: tahapMasuk, pesanKunci: pesanKunci,
    mulaiSuasana: mulaiSuasana, hentikanSuasana: hentikanSuasana, resetKunciVisual: resetKunciVisual
  });
})(App);

/*==============================================================================
  Js_App — kerangka aplikasi: navigasi, router, kunci otomatis, sinkron latar, mulai.
==============================================================================*/
(function (A) {
  'use strict';

  var S = A.S;

  /* ------------------------------ Navigasi ------------------------------- */
  var navTerpasang = false;

  function gambarNav() {
    if (navTerpasang) return;
    navTerpasang = true;

    var grup = null, h = '';
    A.MENU.forEach(function (m) {
      if (m.grup && m.grup !== grup) { grup = m.grup; h += '<div class="nav-grup">' + m.grup + '</div>'; }
      if (m.id === 'lainnya') return;
      h += '<button class="nav-b" data-modul="' + m.id + '">' + A.ic(m.ikon) + '<span>' + m.nama + '</span></button>';
    });
    var nav = document.getElementById('sisiNav');
    nav.innerHTML = h;
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('[data-modul]');
      if (b) pergi(b.getAttribute('data-modul'));
    });

    var th = '';
    A.MENU.filter(function (m) { return m.tab; }).forEach(function (m, i) {
      th += '<button class="tab-b" data-modul="' + m.id + '">' + A.ic(m.ikon) + '<span>' + m.nama + '</span></button>';
      if (i === 1) th += '<div><button class="tab-tambah" data-tambah aria-label="Catat transaksi">' + A.ic('plus') + '</button></div>';
    });
    var tb = document.getElementById('tabbar');
    tb.innerHTML = th;
    tb.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-tambah')) { A.getar(8); Views.formTransaksi(); return; }
      if (b.hasAttribute('data-modul')) pergi(b.getAttribute('data-modul'));
    });

    // Bayangan bilah atas saat menggulir — dibatasi sekali per frame
    var tbar = document.getElementById('topbar'), jadwal = false, melayang = false;
    window.addEventListener('scroll', function () {
      if (jadwal) return;
      jadwal = true;
      requestAnimationFrame(function () {
        jadwal = false;
        var m = window.scrollY > 6;
        if (m !== melayang) { melayang = m; tbar.classList.toggle('melayang', m); }
      });
    }, { passive: true });
  }

  var PETA_TAB = { rekening: 'lainnya', kalkulator: 'tumbuh', utang: 'lainnya', laporan: 'lainnya', kategori: 'lainnya', pengaturan: 'lainnya' };

  function tandaiNav(modul) {
    document.querySelectorAll('.nav-b').forEach(function (b) {
      b.classList.toggle('aktif', b.getAttribute('data-modul') === modul);
    });
    var aktifTab = PETA_TAB[modul] || modul;
    document.querySelectorAll('.tab-b').forEach(function (b) {
      b.classList.toggle('aktif', b.getAttribute('data-modul') === aktifTab);
    });
    var tt = document.querySelector('.tab-tambah');
    if (tt && tt.parentNode) tt.parentNode.style.visibility = A.bisaTulis() ? '' : 'hidden';
  }

  /** Pindah menu: semua data sudah ada di browser, jadi langsung dirender. */
  var navAktif = false;
  function modulValid(m) { return A.MENU.some(function (x) { return x.id === m; }); }

  /** Pindah menu = satu entri riwayat (tombol Kembali kembali ke menu sebelumnya). */
  function pergi(modul) {
    if (!S.token) return;
    if (navAktif && window.NavHistory && modul !== S.modul) NavHistory.push({ name: modul });
    tampilModul(modul);
  }

  /** Mulai riwayat sekali per sesi login; mengembalikan menu awal (dari alamat #/menu atau beranda). */
  function mulaiRiwayat() {
    if (navAktif || !window.NavHistory) return { name: S.modul || 'beranda' };
    navAktif = true;
    return NavHistory.init({
      home: { name: 'beranda' },
      toHash: function (r) { return r.name === 'beranda' ? '#/' : '#/' + encodeURIComponent(r.name); },
      fromHash: function (h) {
        var m = decodeURIComponent(String(h || '').replace(/^#\/?/, ''));
        return { name: modulValid(m) ? m : 'beranda' };
      },
      onRoute: function (r) { if (S.token) tampilModul(modulValid(r.name) ? r.name : 'beranda'); }
    });
  }

  function tampilModul(modul) {
    var sama = S.modul === modul;
    S.modul = modul;
    tandaiNav(modul);
    if (!sama) window.scrollTo(0, 0);
    A.aksiKiri(''); A.aksiKanan('');
    A.judul(A.JUDUL[modul] || modul);
    Views.render(modul, { transisi: !sama });
  }

  /** Render ulang menu aktif tanpa animasi dan tanpa mengubah posisi gulir. */
  var jadwalSenyap = null;
  function renderSenyap() {
    if (!S.token || !A.Store.siap) return;
    cancelAnimationFrame(jadwalSenyap);
    jadwalSenyap = requestAnimationFrame(function () {
      var y = window.scrollY;
      Views.render(S.modul, { transisi: false });
      window.scrollTo(0, y);
    });
  }

  /* ----------------------------- Buka & kunci ---------------------------- */
  function bukaApp() {
    var k = document.getElementById('kunci');
    A.hentikanSuasana();
    if (k.style.display !== 'none') {
      k.classList.add('keluar');
      setTimeout(function () { k.style.display = 'none'; A.resetKunciVisual(); }, 420);
    }
    var app = document.getElementById('app');
    app.classList.add('tampil', 'masuk');
    setTimeout(function () { app.classList.remove('masuk'); }, 500);
    A.pasangTema(S.boot.tema, S.boot.aksen);
    isiIdentitas();
    gambarNav();
    mulaiIdle();
    S.animSekali = true;
    Views.st.periode = '';
    var awal = mulaiRiwayat();
    tampilModul(awal.name);
    setTimeout(function () { S.animSekali = false; }, 50);
  }

  function kunciSekarang(diam, pesan) {
    var t = S.token;
    A.simpanToken('');
    A.Data.kosongkan();
    if (t && !diam) A.Data.server('keluar', { token: t }).catch(function () {});
    document.getElementById('app').classList.remove('tampil');
    document.getElementById('isi').innerHTML = '';
    var k = document.getElementById('kunci');
    A.resetKunciVisual();
    k.style.display = '';
    A.tutupSheet(true);
    if (window.NavHistory) NavHistory.reset();
    navAktif = false;
    A.tahapMasuk('buka');
    if (pesan) A.pesanKunci(pesan, true);
    hentikanIdle();
  }

  function isiIdentitas() {
    document.getElementById('merekNama').textContent = S.boot.app_nama || 'Kantongmu';
    document.getElementById('merekSub').textContent = S.boot.app_subjudul || 'Keuangan Organisasi';
    document.getElementById('merekIkon').innerHTML = A.ic('bank');
    document.getElementById('kunciLogo').innerHTML = A.ic('bank');
    document.getElementById('kunciJudul').textContent = S.boot.app_nama || 'Kantongmu';
    document.getElementById('sbVersi').textContent = 'v' + (S.boot.versi || '—');
    document.title = S.boot.app_nama || 'Kantongmu';
  }

  /* ---------------------- Kunci otomatis & sinkron latar ------------------ */
  /*
   * v3: aktivitas hanya dicatat sebagai angka waktu (sangat ringan), lalu diperiksa
   * tiap 15 detik — dulu setiap sentuhan/gulir membuat timer baru.
   */
  var aktivitasTerakhir = Date.now(), jamIdle = null, jamSync = null;
  function catatAktivitas() { aktivitasTerakhir = Date.now(); }
  ['pointerdown', 'keydown', 'scroll', 'input'].forEach(function (ev) {
    document.addEventListener(ev, catatAktivitas, { passive: true, capture: true });
  });

  function cekIdle() {
    if (!S.token) return;
    var menit = Number(S.boot.kunci_idle_menit || 0);
    if (menit && Date.now() - aktivitasTerakhir > menit * 60000) {
      kunciSekarang(true, 'Terkunci otomatis karena tidak ada aktivitas.');
    }
  }

  function mulaiIdle() {
    hentikanIdle();
    catatAktivitas();
    jamIdle = setInterval(cekIdle, 15000);
    // cek perubahan data di server tiap 3 menit (jawaban sangat kecil bila tidak berubah)
    jamSync = setInterval(function () { if (document.visibilityState === 'visible') A.Data.syncLatar(); }, 180000);
  }
  function hentikanIdle() { clearInterval(jamIdle); clearInterval(jamSync); }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible' || !S.token) return;
    cekIdle();
    if (S.token && Date.now() - A.Store.terakhirSync > 45000) A.Data.syncLatar();
  });

  /* -------------------------------- Mulai -------------------------------- */
  var mulaiDipanggil = false;
  function mulai() {
    if (mulaiDipanggil) return;
    mulaiDipanggil = true;

    S.boot = window.BOOT || {};
    A.pasangTema(S.boot.tema, S.boot.aksen);
    isiIdentitas();
    A.gambarForm();
    A.mulaiSuasana();

    function simpanBoot(b) {
      try {
        if (b && b.siap && b.ada_pengguna) localStorage.setItem('kk_boot', JSON.stringify(b));
        else localStorage.removeItem('kk_boot');
      } catch (e) {}
    }

    // Ada salinan boot: langsung jalan, lalu segarkan diam-diam di latar.
    if (S.boot && S.boot.siap) {
      A.Data.server('boot').then(function (b) {
        if (!b) return;
        simpanBoot(b);
        var beda = JSON.stringify(b) !== JSON.stringify(S.boot);
        Object.assign(S.boot, b);
        if (beda) { A.pasangTema(S.boot.tema, S.boot.aksen); isiIdentitas(); }
      }).catch(function () {});
      lanjutMulai();
      return;
    }

    // Belum ada salinan (pertama kali dibuka): tunggu jawaban server.
    function ambilBoot() {
      document.getElementById('loginForm').style.display = 'none';
      A.pesanKunci('Menghubungkan ke server…', true);
      A.Data.server('boot').then(function (b) {
        S.boot = window.BOOT = b || {};
        simpanBoot(S.boot);
        document.getElementById('loginForm').style.display = '';
        A.pasangTema(S.boot.tema, S.boot.aksen);
        isiIdentitas();
        lanjutMulai();
      }).catch(function (e) {
        A.pesanKunci('Tidak dapat terhubung ke server. ' + (e && e.message ? e.message : '') + ' Mencoba lagi…', false);
        setTimeout(ambilBoot, 4000);
      });
    }
    ambilBoot();
  }

  function lanjutMulai() {
    if (!S.boot.siap) {
      document.getElementById('kunciSub').textContent = 'Belum terpasang';
      A.pesanKunci('Buka spreadsheet → menu ⚙︎ Menu → Pasang / Perbaiki Struktur.', true);
      document.getElementById('loginForm').style.display = 'none';
      return;
    }

    var t = A.bacaToken();
    if (t) {
      S.token = t;
      A.Data.bacaMe();
      var simpanan = A.Data.bacaSesi();
      if (simpanan) {
        // Muat ulang halaman: tampilkan data tersimpan seketika, lalu cek server di latar.
        A.Data.terapkanSnap(simpanan);
        bukaApp();
        A.Data.sync(false).then(function (berubah) { if (berubah) renderSenyap(); }).catch(function () {});
        return;
      }
      A.pesanKunci('Memuat data…', true);
      A.Data.sync(true).then(function () { bukaApp(); }).catch(function () {
        A.simpanToken('');
        A.tahapMasuk(S.boot.ada_pengguna ? 'buka' : 'pasang');
      });
      return;
    }

    A.tahapMasuk(S.boot.ada_pengguna ? 'buka' : 'pasang');
  }

  Object.assign(A, {
    pergi: pergi, renderSenyap: renderSenyap, bukaApp: bukaApp,
    kunciSekarang: kunciSekarang, isiIdentitas: isiIdentitas, riwayatAktif: function () { return navAktif; }, mulaiIdle: mulaiIdle, mulai: mulai
  });
})(App);

/*==============================================================================
  Js_Charts — grafik SVG buatan sendiri (tanpa pustaka luar)
  Semua fungsi aman dipanggil dengan elemen null.
==============================================================================*/
var Charts = (function () {
  'use strict';

  var A = App;

  var PALET = ['#0a84ff', '#ff9f0a', '#30d158', '#bf5af2', '#ff375f',
               '#64d2ff', '#ffd60a', '#5e5ce6', '#ff6482', '#8e8e93'];

  /* ------------------------------ Tooltip -------------------------------- */
  var tipEl = null;
  function tip() { if (!tipEl) tipEl = document.getElementById('tip'); return tipEl; }

  function tampilTip(e, html) {
    var t = tip(); if (!t) return;
    t.innerHTML = html;
    t.classList.add('tampil');
    gerakTip(e);
  }
  function gerakTip(e) {
    var t = tip(); if (!t) return;
    var x = (e.touches ? e.touches[0].clientX : e.clientX);
    var y = (e.touches ? e.touches[0].clientY : e.clientY);
    var w = t.offsetWidth, h = t.offsetHeight;
    t.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2)) + 'px';
    t.style.top = Math.max(8, y - h - 14) + 'px';
  }
  function sembunyiTip() {
    var t = tip(); if (t) t.classList.remove('tampil');
  }

  function pasangTip(node, html) {
    node.addEventListener('mouseenter', function (e) { tampilTip(e, html); });
    node.addEventListener('mousemove', gerakTip);
    node.addEventListener('mouseleave', sembunyiTip);
    node.addEventListener('touchstart', function (e) { tampilTip(e, html); }, { passive: true });
    node.addEventListener('touchend', sembunyiTip);
  }

  /* ------------------------------- Bantu --------------------------------- */
  function kosong(el, pesan, ikon) {
    if (!el) return;
    el.innerHTML = '<div class="kosong" style="padding:28px 12px">' +
      '<div class="ik">' + A.ic(ikon || 'pie') + '</div>' +
      '<b>Belum ada data</b><p>' + A.esc(pesan || 'Catat transaksi dulu untuk melihat grafiknya.') + '</p></div>';
  }

  function tickBagus(maks, n) {
    if (maks <= 0) return [0, 1];
    var kasar = maks / (n || 4);
    var pow = Math.pow(10, Math.floor(Math.log10(kasar)));
    var sisa = kasar / pow;
    var k = sisa > 5 ? 10 : sisa > 2 ? 5 : sisa > 1 ? 2 : 1;
    var step = k * pow;
    var out = [];
    for (var v = 0; v <= maks + step * .001; v += step) out.push(v);
    if (out.length < 2) out.push(step);
    return out;
  }

  function gabungSisa(data, maks, namaLain) {
    if (!data || data.length <= maks) return (data || []).slice();
    var utama = data.slice(0, maks - 1);
    var sisa = data.slice(maks - 1);
    var jml = sisa.reduce(function (s, x) { return s + (Number(x.nilai) || 0); }, 0);
    utama.push({
      id: '__lain__',
      nama: (namaLain || 'Lainnya') + ' (' + sisa.length + ')',
      nilai: jml, warna: '#8e8e93', lain: true, rincian: sisa
    });
    return utama;
  }

  /* -------------------------------- Donat -------------------------------- */
  function donat(el, data, opsi) {
    if (!el) return;
    opsi = opsi || {};
    data = (data || []).filter(function (d) { return Number(d.nilai) > 0; });
    if (!data.length) { kosong(el, opsi.pesanKosong, 'pie'); return; }

    var maksIrisan = opsi.maks || 6;
    var pakai = gabungSisa(data, maksIrisan, opsi.namaLain);
    var total = pakai.reduce(function (s, d) { return s + Number(d.nilai); }, 0);

    var U = opsi.ukuran || 200;
    var tebal = opsi.tebal || 26;
    var R = (U - tebal) / 2 - 2;
    var C = 2 * Math.PI * R;
    var gap = pakai.length > 1 ? Math.min(C * 0.006, 4) : 0;

    var mulai = 0;
    var irisan = '';
    pakai.forEach(function (d, i) {
      var f = Number(d.nilai) / total;
      var panjang = Math.max(0, f * C - gap);
      var warna = d.warna || PALET[i % PALET.length];
      // Ujung membulat menambah ±tebal/2 di tiap sisi — untuk irisan tipis itu
      // membuat porsinya terlihat jauh lebih besar dari kenyataan.
      var ujung = panjang > tebal * 1.6 ? 'round' : 'butt';
      irisan += '<circle class="irisan" data-i="' + i + '" cx="' + (U / 2) + '" cy="' + (U / 2) + '" r="' + R + '"' +
        ' fill="none" stroke="' + warna + '" stroke-width="' + tebal + '" stroke-linecap="' + ujung + '"' +
        ' stroke-dasharray="' + panjang.toFixed(2) + ' ' + (C - panjang).toFixed(2) + '"' +
        ' stroke-dashoffset="' + (-mulai * C).toFixed(2) + '"></circle>';
      mulai += f;
    });

    var tengahNilai = opsi.tengahNilai !== undefined ? opsi.tengahNilai : A.rpPendek(total);
    var tengahLabel = opsi.tengahLabel || 'Total';

    var legenda = '';
    if (opsi.legenda !== false) {
      legenda = '<div class="legenda">' + pakai.map(function (d, i) {
        var warna = d.warna || PALET[i % PALET.length];
        var p = total > 0 ? (Number(d.nilai) / total * 100) : 0;
        return '<div class="leg-baris" data-i="' + i + '">' +
          '<span class="leg-titik" style="background:' + warna + '"></span>' +
          '<span class="leg-nama">' + A.esc(d.nama) + '</span>' +
          '<span class="leg-nilai">' + A.rpPendek(d.nilai) + '</span>' +
          '<span class="leg-pct">' + p.toFixed(1).replace('.', ',') + '%</span>' +
        '</div>';
      }).join('') + '</div>';
    }

    el.innerHTML =
      '<div class="donat-wrap">' +
        '<div class="donat-fig">' +
          '<div class="chart"><svg viewBox="0 0 ' + U + ' ' + U + '" role="img">' +
            '<circle cx="' + (U/2) + '" cy="' + (U/2) + '" r="' + R + '" fill="none" stroke="var(--fill)" stroke-width="' + tebal + '"></circle>' +
            '<g transform="rotate(-90 ' + (U / 2) + ' ' + (U / 2) + ')">' + irisan + '</g>' +
          '</svg></div>' +
          '<div class="donat-tengah"><b>' + A.esc(tengahNilai) + '</b><span>' + A.esc(tengahLabel) + '</span></div>' +
        '</div>' +
        legenda +
      '</div>';

    // animasi tumbuh
    el.querySelectorAll('.irisan').forEach(function (c, i) {
      var da = c.getAttribute('stroke-dasharray');
      c.setAttribute('stroke-dasharray', '0 ' + C.toFixed(2));
      setTimeout(function () {
        c.style.transition = 'stroke-dasharray .9s cubic-bezier(.32,.72,0,1)';
        c.setAttribute('stroke-dasharray', da);
      }, 30 + i * 70);
    });

    // interaksi
    pakai.forEach(function (d, i) {
      var p = total > 0 ? (Number(d.nilai) / total * 100) : 0;
      var isiTip = '<b>' + A.esc(d.nama) + '</b><br>' + A.rp(d.nilai) + ' · ' + p.toFixed(1).replace('.', ',') + '%' +
        (d.lain ? '<br><span style="opacity:.7">' + d.rincian.length + ' item digabung</span>' : '');
      var lingkar = el.querySelector('.irisan[data-i="' + i + '"]');
      var baris = el.querySelector('.leg-baris[data-i="' + i + '"]');
      if (lingkar) pasangTip(lingkar, isiTip);
      if (baris) {
        pasangTip(baris, isiTip);
        baris.style.cursor = 'default';
        if (opsi.onKlik) {
          baris.style.cursor = 'pointer';
          baris.addEventListener('click', function () { opsi.onKlik(d); });
          if (lingkar) lingkar.addEventListener('click', function () { opsi.onKlik(d); });
        }
      }
    });
  }

  /* ------------------------- Batang arus bulanan -------------------------- */
  function arus(el, data, opsi) {
    if (!el) return;
    opsi = opsi || {};
    data = data || [];
    if (!data.length || !data.some(function (d) { return d.masuk || d.keluar; })) {
      kosong(el, 'Belum ada arus kas untuk ditampilkan.', 'chart'); return;
    }

    var n = data.length;
    var lebarKel = Math.max(44, Math.min(78, 620 / n));
    var W = Math.max(n * lebarKel + 56, 320);
    var H = opsi.tinggi || 210;
    var padKiri = 46, padBawah = 26, padAtas = 14;
    var plotH = H - padBawah - padAtas;
    var plotW = W - padKiri - 10;

    var maks = 0;
    data.forEach(function (d) { maks = Math.max(maks, d.masuk || 0, d.keluar || 0); });
    var ticks = tickBagus(maks, 4);
    var atas = ticks[ticks.length - 1] || 1;
    function y(v) { return padAtas + plotH - (v / atas) * plotH; }

    var grid = ticks.map(function (t) {
      return '<line class="grid" x1="' + padKiri + '" x2="' + (W - 10) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>' +
        '<text class="sumbu" x="' + (padKiri - 8) + '" y="' + (y(t) + 3.5) + '" text-anchor="end">' + ringkasSumbu(t) + '</text>';
    }).join('');

    var lebarSel = plotW / n;
    var wBar = Math.min(15, lebarSel * 0.3);
    var batang = '', label = '', garisSaving = [];

    data.forEach(function (d, i) {
      var cx = padKiri + lebarSel * (i + 0.5);
      var x1 = cx - wBar - 2, x2 = cx + 2;
      var hM = Math.max(0, plotH - (y(d.masuk || 0) - padAtas));
      var hK = Math.max(0, plotH - (y(d.keluar || 0) - padAtas));

      batang += '<rect class="batang-r" x="' + x1 + '" y="' + y(d.masuk || 0) + '" width="' + wBar + '" height="' + hM +
        '" rx="3" fill="var(--sys-green)" data-i="' + i + '" data-t="m"><title></title></rect>';
      batang += '<rect class="batang-r" x="' + x2 + '" y="' + y(d.keluar || 0) + '" width="' + wBar + '" height="' + hK +
        '" rx="3" fill="var(--sys-red)" data-i="' + i + '" data-t="k"></rect>';

      label += '<text class="sumbu" x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle">' + A.esc(d.label) + '</text>';
      garisSaving.push([cx, y(Math.max(0, d.saving || 0))]);
    });

    var jalur = garisSaving.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var titikSaving = garisSaving.map(function (p, i) {
      return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" fill="var(--ak)" stroke="var(--card)" stroke-width="1.5" data-i="' + i + '" data-t="s" class="batang-r"/>';
    }).join('');

    // Sampai 7 kolom muat tanpa digulir; lebih dari itu baru digulir mendatar.
    var minW = n > 7 ? 'min-width:' + Math.min(W, 640) + 'px;' : '';

    el.innerHTML =
      '<div style="overflow-x:auto;-webkit-overflow-scrolling:touch" class="chart">' +
        '<svg viewBox="0 0 ' + W + ' ' + H + '" style="' + minW + 'width:100%;height:' + H + 'px">' +
          grid + batang +
          '<path d="' + jalur + '" fill="none" stroke="var(--ak)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>' +
          titikSaving + label +
        '</svg>' +
      '</div>' +
      '<div style="display:flex;gap:16px;justify-content:center;margin-top:8px;font-size:11.5px;color:var(--tx-2);flex-wrap:wrap">' +
        legTitik('var(--sys-green)', 'Pemasukan') + legTitik('var(--sys-red)', 'Pengeluaran') + legTitik('var(--ak)', 'Surplus/Defisit') +
      '</div>';

    // Mulai dari bulan terbaru (paling kanan) agar yang relevan langsung terlihat
    var kotak = el.firstElementChild;
    if (kotak) requestAnimationFrame(function () { kotak.scrollLeft = kotak.scrollWidth; });

    el.querySelectorAll('[data-t]').forEach(function (node) {
      var d = data[Number(node.getAttribute('data-i'))];
      if (!d) return;
      pasangTip(node,
        '<b>' + A.esc(d.label) + '</b><br>' +
        'Masuk ' + A.rpPendek(d.masuk) + '<br>' +
        'Keluar ' + A.rpPendek(d.keluar) + '<br>' +
        'Surplus/Defisit ' + A.rpPendek(d.saving));
    });
  }

  function legTitik(warna, teks) {
    return '<span style="display:inline-flex;align-items:center;gap:5px">' +
      '<i style="width:9px;height:9px;border-radius:3px;background:' + warna + ';display:inline-block"></i>' + A.esc(teks) + '</span>';
  }

  function ringkasSumbu(v) {
    v = Number(v) || 0;
    if (v >= 1e12) return (v / 1e12).toFixed(0) + 'T';
    if (v >= 1e9) return (v / 1e9).toFixed(v >= 1e10 ? 0 : 1).replace('.0', '') + 'M';
    if (v >= 1e6) return (v / 1e6).toFixed(v >= 1e7 ? 0 : 1).replace('.0', '') + 'jt';
    if (v >= 1e3) return (v / 1e3).toFixed(0) + 'rb';
    return String(Math.round(v));
  }

  /* ----------------------- Area pertumbuhan ------------------ */
  function area(el, seri, opsi) {
    if (!el) return;
    opsi = opsi || {};
    seri = seri || [];
    if (seri.length < 2) { kosong(el, 'Belum ada data untuk grafik pertumbuhan.', 'chart'); return; }

    var W = 640, H = opsi.tinggi || 220;
    var padKiri = 52, padBawah = 26, padAtas = 14;
    var plotH = H - padBawah - padAtas, plotW = W - padKiri - 14;

    var maks = 0;
    seri.forEach(function (p) { maks = Math.max(maks, p.saldo || 0); });
    var ticks = tickBagus(maks, 4);
    var atas = ticks[ticks.length - 1] || 1;
    var nMaks = seri[seri.length - 1].tahun || 1;

    function x(t) { return padKiri + (t / nMaks) * plotW; }
    function y(v) { return padAtas + plotH - (v / atas) * plotH; }

    var grid = ticks.map(function (t) {
      return '<line class="grid" x1="' + padKiri + '" x2="' + (W - 14) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>' +
        '<text class="sumbu" x="' + (padKiri - 8) + '" y="' + (y(t) + 3.5) + '" text-anchor="end">' + ringkasSumbu(t) + '</text>';
    }).join('');

    function jalur(ambil) {
      return seri.map(function (p, i) {
        return (i ? 'L' : 'M') + x(p.tahun).toFixed(1) + ' ' + y(ambil(p)).toFixed(1);
      }).join(' ');
    }
    var jSaldo = jalur(function (p) { return p.saldo || 0; });
    var jPokok = jalur(function (p) { return p.pokok || 0; });

    var areaSaldo = jSaldo + ' L' + x(nMaks).toFixed(1) + ' ' + y(0) + ' L' + x(0).toFixed(1) + ' ' + y(0) + ' Z';
    var areaPokok = jPokok + ' L' + x(nMaks).toFixed(1) + ' ' + y(0) + ' L' + x(0).toFixed(1) + ' ' + y(0) + ' Z';

    var langkahLbl = Math.max(1, Math.ceil(nMaks / 8));
    var lblX = '';
    for (var t2 = 0; t2 <= nMaks; t2 += langkahLbl) {
      lblX += '<text class="sumbu" x="' + x(t2) + '" y="' + (H - 8) + '" text-anchor="middle">' + (t2 === 0 ? 'Awal' : 'Th ' + t2) + '</text>';
    }

    var titik = seri.map(function (p, i) {
      return '<circle class="batang-r" data-i="' + i + '" cx="' + x(p.tahun).toFixed(1) + '" cy="' + y(p.saldo).toFixed(1) +
        '" r="8" fill="transparent"/>';
    }).join('');

    el.innerHTML =
      '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" style="height:' + H + 'px">' +
        '<defs>' +
          '<linearGradient id="gradSaldo" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="var(--ak)" stop-opacity=".38"/>' +
            '<stop offset="100%" stop-color="var(--ak)" stop-opacity=".02"/>' +
          '</linearGradient>' +
        '</defs>' +
        grid +
        '<path d="' + areaSaldo + '" fill="url(#gradSaldo)"/>' +
        '<path d="' + areaPokok + '" fill="var(--fill)" opacity=".85"/>' +
        '<path d="' + jPokok + '" fill="none" stroke="var(--tx-3)" stroke-width="1.6" stroke-dasharray="4 4"/>' +
        '<path d="' + jSaldo + '" fill="none" stroke="var(--ak)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        titik + lblX +
      '</svg></div>' +
      '<div style="display:flex;gap:16px;justify-content:center;margin-top:8px;font-size:11.5px;color:var(--tx-2);flex-wrap:wrap">' +
        legTitik('var(--ak)', 'Total saldo') + legTitik('var(--tx-3)', 'Setoran pokok') +
      '</div>';

    el.querySelectorAll('[data-i]').forEach(function (node) {
      var p = seri[Number(node.getAttribute('data-i'))];
      if (!p) return;
      pasangTip(node, '<b>' + (p.tahun === 0 ? 'Awal' : 'Tahun ' + p.tahun) + '</b><br>' +
        'Saldo ' + A.rpPendek(p.saldo) + '<br>Pokok ' + A.rpPendek(p.pokok || 0) +
        (p.bunga !== undefined ? '<br>Bunga ' + A.rpPendek(p.bunga) : ''));
    });
  }

  /* ----------------------- Garis sederhana (pensiun) ---------------------- */
  function garis(el, seri, opsi) {
    if (!el) return;
    opsi = opsi || {};
    seri = seri || [];
    if (seri.length < 2) { kosong(el, 'Isi rencana penarikan untuk melihat simulasi.', 'chart'); return; }

    var W = 640, H = opsi.tinggi || 200;
    var padKiri = 52, padBawah = 26, padAtas = 14;
    var plotH = H - padBawah - padAtas, plotW = W - padKiri - 14;
    var maks = 0; seri.forEach(function (p) { maks = Math.max(maks, p.saldo || 0); });
    var ticks = tickBagus(maks, 4);
    var atas = ticks[ticks.length - 1] || 1;
    var nMaks = seri[seri.length - 1].tahun || 1;
    function x(t) { return padKiri + (t / nMaks) * plotW; }
    function y(v) { return padAtas + plotH - (v / atas) * plotH; }

    var grid = ticks.map(function (t) {
      return '<line class="grid" x1="' + padKiri + '" x2="' + (W - 14) + '" y1="' + y(t) + '" y2="' + y(t) + '"/>' +
        '<text class="sumbu" x="' + (padKiri - 8) + '" y="' + (y(t) + 3.5) + '" text-anchor="end">' + ringkasSumbu(t) + '</text>';
    }).join('');

    var j = seri.map(function (p, i) { return (i ? 'L' : 'M') + x(p.tahun).toFixed(1) + ' ' + y(p.saldo).toFixed(1); }).join(' ');
    var ar = j + ' L' + x(nMaks).toFixed(1) + ' ' + y(0) + ' L' + x(0).toFixed(1) + ' ' + y(0) + ' Z';
    var langkah = Math.max(1, Math.ceil(nMaks / 8));
    var lbl = '';
    for (var t2 = 0; t2 <= nMaks; t2 += langkah) {
      lbl += '<text class="sumbu" x="' + x(t2) + '" y="' + (H - 8) + '" text-anchor="middle">' + (t2 === 0 ? 'Awal' : 'Th ' + t2) + '</text>';
    }
    var titik = seri.map(function (p, i) {
      return '<circle class="batang-r" data-i="' + i + '" cx="' + x(p.tahun).toFixed(1) + '" cy="' + y(p.saldo).toFixed(1) + '" r="8" fill="transparent"/>';
    }).join('');

    el.innerHTML = '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" style="height:' + H + 'px">' +
      '<defs><linearGradient id="gradTurun" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="var(--sys-orange)" stop-opacity=".34"/>' +
        '<stop offset="100%" stop-color="var(--sys-orange)" stop-opacity=".02"/></linearGradient></defs>' +
      grid + '<path d="' + ar + '" fill="url(#gradTurun)"/>' +
      '<path d="' + j + '" fill="none" stroke="var(--sys-orange)" stroke-width="2.6" stroke-linecap="round"/>' +
      titik + lbl + '</svg></div>';

    el.querySelectorAll('[data-i]').forEach(function (node) {
      var p = seri[Number(node.getAttribute('data-i'))];
      if (!p) return;
      pasangTip(node, '<b>' + (p.tahun === 0 ? 'Awal' : 'Tahun ' + p.tahun) + '</b><br>Sisa dana ' + A.rpPendek(p.saldo));
    });
  }

  /* ------------------------------ Sparkline ------------------------------- */
  function sparkline(el, data, opsi) {
    if (!el) return;
    opsi = opsi || {};
    data = data || [];
    var ada = data.some(function (d) { return (d.nilai || 0) > 0; });
    if (!ada) { el.innerHTML = '<div style="font-size:12.5px;color:var(--tx-3);padding:10px 0">Belum ada pengeluaran bulan ini.</div>'; return; }

    var W = 320, H = opsi.tinggi || 54;
    var maks = Math.max.apply(null, data.map(function (d) { return d.nilai || 0; })) || 1;
    var n = data.length;
    var w = W / n;
    var batang = data.map(function (d, i) {
      var h = Math.max(1.5, (d.nilai / maks) * (H - 6));
      var warna = d.nilai > 0 ? 'var(--ak)' : 'var(--fill)';
      return '<rect class="batang-r" data-i="' + i + '" x="' + (i * w + w * .18).toFixed(2) + '" y="' + (H - h).toFixed(2) +
        '" width="' + (w * .64).toFixed(2) + '" height="' + h.toFixed(2) + '" rx="1.6" fill="' + warna + '" opacity="' + (d.nilai > 0 ? .9 : .35) + '"/>';
    }).join('');

    el.innerHTML = '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" style="height:' + H + 'px">' + batang + '</svg></div>';
    el.querySelectorAll('[data-i]').forEach(function (node) {
      var d = data[Number(node.getAttribute('data-i'))];
      if (!d) return;
      pasangTip(node, '<b>Tanggal ' + d.hari + '</b><br>' + A.rp(d.nilai));
    });
  }

  return {
    donat: donat, arus: arus, area: area, garis: garis, sparkline: sparkline,
    kosong: kosong, PALET: PALET, ringkasSumbu: ringkasSumbu
  };
})();

/*==============================================================================
  V_Bersama — komponen tampilan yang dipakai banyak layar + router layar.
  Setiap layar ada di file sendiri (V_Beranda, V_Transaksi, ...) dan mendaftar
  lewat Views.daftar('nama', fungsi).
==============================================================================*/
var Views = (function () {
  'use strict';

  var A = App;
  var st = {
    periode: '',
    trxFilter: { tipe: '', rekening_id: '', kategori_id: '', cari: '' },
    laporanMode: 'bulan',
    laporanTahun: '',
    kalkMode: 'nilai_akhir',
    kalkInput: {}
  };

  var V = { st: st, _peta: {} };

  /* ============================ Utilitas UI ============================== */
  V.ubin = function (cap, nilai, ket, warnaKelas, ikon, format, id) {
    return '<div class="ubin"' + (id ? ' id="' + id + '"' : '') + '>' +
      '<span class="cap">' + (ikon ? A.ic(ikon) : '') + cap + '</span>' +
      '<span class="val ' + (warnaKelas || '') + '" data-angka="' + (Number(nilai) || 0) + '" data-format="' + (format || 'pendek') + '">—</span>' +
      (ket ? '<span class="ket">' + ket + '</span>' : '') +
      '</div>';
  };

  V.deltaHtml = function (n, terbalikBaik) {
    var v = Number(n) || 0;
    if (!v) return '<span class="delta netral">—</span>';
    var naik = v > 0, baik = terbalikBaik ? !naik : naik;
    return '<span class="delta ' + (baik ? 'naik' : 'turun') + '">' + A.ic(naik ? 'naik' : 'turun') + Math.abs(v).toFixed(0) + '%</span>';
  };

  V.barisPeriode = function (periode) {
    return '<div class="bar-pilih-periode">' +
      '<button class="ikon-b" onclick="Views.geserPeriode(-1)" aria-label="Bulan sebelumnya">' + A.ic('kiri') + '</button>' +
      '<button class="btn kecil" onclick="Views.pilihPeriode()">' + A.ic('kalender') + A.esc(A.namaPeriode(periode)) + '</button>' +
      '<button class="ikon-b" onclick="Views.geserPeriode(1)" aria-label="Bulan berikutnya">' + A.ic('kanan') + '</button>' +
    '</div>';
  };

  V.kosongKartu = function (ikon, judul, pesan, tombol) {
    return '<div class="kosong"><div class="ik">' + A.ic(ikon) + '</div>' +
      '<b>' + A.esc(judul) + '</b><p>' + A.esc(pesan) + '</p>' + (tombol || '') + '</div>';
  };

  V.gagal = function (modul, e) {
    console.error('[Uangku]', modul, e);
    A.set('<div class="kartu">' + V.kosongKartu('awas', 'Gagal menampilkan',
      (e && e.message ? e.message : 'Terjadi kesalahan.'),
      '<button class="btn utama" onclick="App.pergi(\'' + modul + '\')">' + A.ic('segar') + 'Coba Lagi</button>') +
      '<div class="bantu" style="text-align:center;margin-top:10px">Modul: ' + A.esc(modul) + ' · v' + A.esc(A.S.boot.versi || '-') + '</div></div>');
  };

  V.campur = function (hex) {
    try {
      var h = String(hex).replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      var r = parseInt(h.substring(0, 2), 16), g = parseInt(h.substring(2, 4), 16), b = parseInt(h.substring(4, 6), 16);
      r = Math.round(r * .62); g = Math.round(g * .62); b = Math.round(b * .74);
      return '#' + [r, g, b].map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    } catch (e) { return hex; }
  };

  V.labelJenis = function (j) {
    return { TUNAI: 'Tunai', BANK: 'Bank', EWALLET: 'E-Wallet', TABUNGAN: 'Tabungan', INVESTASI: 'Investasi', DANA_ABADI: 'Dana Abadi' }[j] || j;
  };

  V.kartuRekening = function (r) {
    return '<div class="kartu-rek" style="background:linear-gradient(140deg,' + r.warna + ',' + V.campur(r.warna) + ')" onclick="' + (A.bisaMaster() ? 'Views.formRekening(\'' + A.jsq(r.id) + '\')' : 'void 0') + '">' +
      '<div class="atas">' + A.ic(r.ikon) + '<div><b>' + A.esc(r.nama) + '</b><div class="jenis">' + A.esc(V.labelJenis(r.jenis)) + '</div></div></div>' +
      '<div class="saldo">' + A.rp(r.saldo) + '</div>' +
      '<div class="kaki">Saldo awal ' + A.rpPendek(r.saldo_awal) + '</div>' +
    '</div>';
  };

  /** Kartu dana abadi / investasi: saldo, pokok, imbal hasil (tanpa target/proyeksi). */
  V.kartuTarget = function (s) {
    return '<div class="target-kartu" onclick="Views.detailTarget(\'' + A.jsq(s.id) + '\')">' +
      '<div class="target-kepala">' +
        '<div class="bulat kotak" style="background:' + s.warna + '">' + A.ic(s.ikon) + '</div>' +
        '<div class="tx"><b>' + A.esc(s.nama) + '</b><span>' + V.labelJenis(s.jenis) + '</span></div>' +
      '</div>' +
      '<div class="target-angka">' +
        '<div class="kir"><b>' + A.rp(s.saldo) + '</b><span>saldo saat ini</span></div>' +
        '<div class="kan"><b style="font-size:15px;color:' + (s.imbal_hasil >= 0 ? 'var(--sys-green)' : 'var(--sys-red)') + '">' + A.pct(s.imbal_pct, 1) + '</b></div>' +
      '</div>' +
      (s.target_nominal > 0
        ? '<div class="prog tipis" style="margin:10px 0 6px"><i data-prog="' + s.progres + '" style="width:0;background:' + s.warna + '"></i></div>' +
          '<div class="target-kaki"><span>' + (s.tercapai ? 'Target tercapai 🎯' : A.pct(s.progres, 0) + ' dari ' + A.rpPendek(s.target_nominal)) + '</span>' +
            '<span>' + (s.tercapai ? '' : (s.lewat_tempo ? 'Lewat tenggat' : (s.sisa_bulan ? s.sisa_bulan + ' bln lagi' : ''))) + '</span></div>'
        : '<div class="target-kaki"><span>Pokok ' + A.rpPendek(s.setoran_pokok) + '</span>' +
            '<span>Imbal hasil ' + A.rpPendek(s.imbal_hasil) + '</span></div>') +
    '</div>';
  };

  /** Kode akun suatu kategori ('' bila tidak ada). */
  V.kodeKat = function (id) {
    var k = A.E.katMap()[id];
    return k && k.kode ? String(k.kode) : '';
  };

  /** Keterangan kecil untuk kategori PIUTANG/UTANG menurut kombinasi tipe + kelompok. */
  V.ketKelompok = function (tipe, kelompok) {
    if (kelompok === 'PIUTANG') return tipe === 'KELUAR' ? 'Pinjaman anggota' : tipe === 'MASUK' ? 'Pelunasan piutang' : '';
    if (kelompok === 'UTANG') return tipe === 'MASUK' ? 'Uang muka diterima' : tipe === 'KELUAR' ? 'Pelunasan utang' : '';
    return '';
  };

  V.barisTrx = function (t, tanpaTanggal) {
    var masuk = t.tipe === 'MASUK', pindah = t.tipe === 'PINDAH';
    var warna = pindah ? 'var(--sys-gray)' : t.kategori_warna;
    var nominal = pindah ? A.rp(t.nominal) : (masuk ? '+' : '−') + ' ' + A.rp(t.total, true);
    var kelas = pindah ? '' : (masuk ? 'naik' : 'turun');
    var kode = pindah ? '' : V.kodeKat(t.kategori_id);
    var ket = pindah
      ? A.esc(t.rekening_nama) + ' → ' + A.esc(t.rekening_tujuan_nama)
      : A.esc(t.rekening_nama) + (t.pihak ? ' · ' + A.esc(t.pihak) : '') + (t.catatan ? ' · ' + A.esc(t.catatan) : '');
    return '<button class="baris' + (String(t.id).indexOf('tmp_') === 0 ? ' baru' : '') + '" data-trx="' + A.esc(t.id) + '">' +
      '<span class="bulat kotak" style="background:' + warna + '">' + A.ic(pindah ? 'swap' : t.kategori_ikon) + '</span>' +
      '<span class="baris-tx"><b>' + (kode ? '<span class="kode-akun kecil">' + A.esc(kode) + '</span>' : '') +
        (pindah ? 'Pindah Dana' : A.esc(t.kategori_nama)) + '</b><span>' + ket + '</span></span>' +
      '<span class="baris-nom"><b class="' + kelas + '">' + nominal + '</b>' +
        (tanpaTanggal ? '' : '<span>' + A.tglRelatif(t.tanggal) + '</span>') + '</span>' +
    '</button>';
  };

  V.rowInfo = function (label, nilai) {
    return '<div class="baris-form"><div class="kir"><span>' + A.esc(label) + '</span><b style="font-weight:500">' + A.esc(nilai) + '</b></div></div>';
  };

  V.chip = function (nilai, label, aktif, attr) {
    return '<button class="chip' + (aktif ? ' aktif' : '') + '" ' + (attr || 'data-chip') + '="' + A.esc(nilai) + '">' + A.esc(label) + '</button>';
  };

  V.pilihGrid = function (akar, sel, attr) {
    var box = akar.querySelector(sel);
    if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[' + attr + ']');
      if (!b) return;
      box.querySelectorAll('button').forEach(function (x) { x.classList.remove('aktif'); });
      b.classList.add('aktif');
    });
  };

  V.barisMenu = function (ikon, judul, sub, aksi, bahaya) {
    return '<button class="baris" onclick="' + aksi + '">' +
      '<span class="bulat kotak" style="background:' + (bahaya ? 'var(--sys-red)' : 'var(--fill)') + ';color:' + (bahaya ? '#fff' : 'var(--tx-2)') + '">' + A.ic(ikon) + '</span>' +
      '<span class="baris-tx"><b' + (bahaya ? ' style="color:var(--sys-red)"' : '') + '>' + A.esc(judul) + '</b>' +
      (sub ? '<span>' + A.esc(sub) + '</span>' : '') + '</span>' +
      '<span class="chev">' + A.ic('kanan') + '</span></button>';
  };

  V.WARNA_PILIH = ['#0a84ff', '#5e5ce6', '#bf5af2', '#ff375f', '#ff9f0a', '#ffd60a', '#30d158', '#64d2ff', '#8e8e93', '#ff6482'];
  V.IKON_REK = ['wallet', 'bank', 'cash', 'card', 'shield', 'chart', 'target', 'kilau', 'store', 'gift'];
  V.IKON_KAT = ['food', 'car', 'cart', 'bolt', 'heart', 'book', 'play', 'doc', 'hand', 'briefcase', 'gift', 'store', 'chart', 'tag', 'kilau', 'dots', 'plus', 'bendera', 'jam', 'orang'];

  V.pilihanWarna = function (id, terpilih) {
    return '<div class="pilih-warna" id="' + id + '">' + V.WARNA_PILIH.map(function (w) {
      return '<button type="button" data-w="' + w + '" class="' + (w === terpilih ? 'aktif' : '') + '" style="background:' + w + '"></button>';
    }).join('') + '</div>';
  };
  V.pilihanIkon = function (id, daftar, terpilih) {
    return '<div class="pilih-ikon" id="' + id + '">' + daftar.map(function (i) {
      return '<button type="button" data-i="' + i + '" class="' + (i === terpilih ? 'aktif' : '') + '">' + A.ic(i) + '</button>';
    }).join('') + '</div>';
  };

  /** Jalankan fn; bila melempar Error tampilkan sebagai toast. Hasil: true bila berhasil. */
  V.coba = function (fn) {
    try { fn(); return true; } catch (e) { A.toast(e.message, 'galat', 5200); return false; }
  };

  V.ekspor = function (jenis) {
    var d = A.E.eksporCsv(jenis);
    A.unduhCsv(d.nama_file, d.csv);
  };

  /* ============================== Periode ================================ */
  V.geserPeriode = function (n) {
    st.periode = A.geserPeriode(st.periode || A.periodeKini(), n);
    A.pergi(A.S.modul);
  };

  V.pilihPeriode = function () {
    var kini = st.periode || A.periodeKini();
    var th = Number(kini.substring(0, 4));
    var isi = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">' +
      '<button class="ikon-b" id="thKir">' + A.ic('kiri') + '</button>' +
      '<b id="thTx" style="font-size:19px">' + th + '</b>' +
      '<button class="ikon-b" id="thKan">' + A.ic('kanan') + '</button></div>' +
      '<div class="pilih-ikon" id="grBulan" style="grid-template-columns:repeat(3,1fr)"></div>';

    A.sheet({
      judul: 'Pilih Periode', isi: isi, kaki: false,
      onBuka: function (tirai) {
        var tahun = th;
        function gambar() {
          tirai.querySelector('#thTx').textContent = tahun;
          tirai.querySelector('#grBulan').innerHTML = A.BULAN_S.map(function (b, i) {
            var p = tahun + '-' + String(i + 1).padStart(2, '0');
            return '<button type="button" data-p="' + p + '" class="' + (p === kini ? 'aktif' : '') + '" style="height:52px;font-size:14px;font-weight:600">' + b + '</button>';
          }).join('');
        }
        gambar();
        tirai.querySelector('#thKir').addEventListener('click', function () { tahun--; gambar(); });
        tirai.querySelector('#thKan').addEventListener('click', function () { tahun++; gambar(); });
        tirai.querySelector('#grBulan').addEventListener('click', function (e) {
          var b = e.target.closest('button[data-p]'); if (!b) return;
          st.periode = b.getAttribute('data-p');
          A.tutupSheet();
          A.pergi(A.S.modul);
        });
      }
    });
  };

  /* =============================== Router ================================ */
  V.daftar = function (nama, fn) { V._peta[nama] = fn; };

  V.render = function (modul, opsi) {
    var fn = V._peta[modul] || V._peta.beranda;
    if (!A.Store.siap) { A.memuat('Memuat data…'); return; }
    try { fn(opsi || {}); }
    catch (e) { V.gagal(modul, e); }
  };

  /* Klik baris transaksi di mana pun → detail (satu pendengar untuk seluruh halaman). */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-trx]');
    if (b) V.detailTrx(b.getAttribute('data-trx'));
  });

  return V;
})();

/*==============================================================================
  V_Beranda — dashboard: kekayaan, surplus, utang-piutang, grafik, rekening, terbaru.
==============================================================================*/
(function (V, A) {
  'use strict';
  var st = V.st;

  function beranda(opsi) {
    var d = A.E.dashboard(st.periode || A.periodeKini());
    st.periode = d.periode;

    A.judul('Beranda', salam(d.pemilik));
    A.aksiKanan('<button class="ikon-b" onclick="App.pergi(\'pengaturan\')" aria-label="Pengaturan">' + A.ic('gear') + '</button>');

    if (d.kosong) { A.set(berandaKosong(), opsi); return; }

    var h = V.barisPeriode(d.periode);

    /* --- Kekayaan bersih --- */
    h += '<div class="kartu kartu-aksen">' +
      '<div class="kpi-utama">' +
        '<div class="label">Total Dana Organisasi</div>' +
        '<div class="nilai" data-angka="' + d.kekayaan.total + '" data-format="rp">' + A.rp(d.kekayaan.total) + '</div>' +
        '<div class="sub">Likuid ' + A.rpPendek(d.kekayaan.likuid) + ' · Dana Abadi & Investasi ' + A.rpPendek(d.kekayaan.simpanan) + '</div>' +
      '</div>' +
      '<div class="prog"><i data-prog="' + d.kekayaan.rasio_simpanan + '" style="width:0"></i></div>' +
      '<div class="kaki-aksen"><span>Porsi dana abadi & investasi ' + A.pct(d.kekayaan.rasio_simpanan, 0) + '</span>' +
        '<span>' + d.rekening.length + ' rekening</span></div>' +
    '</div>';

    /* --- Cashflow 3 ubin --- */
    h += '<div class="g3" style="margin-bottom:14px">' +
      V.ubin('Penerimaan', d.kpi.pemasukan, V.deltaHtml(d.banding.d_pemasukan), 'naik', 'masuk') +
      V.ubin('Pengeluaran', d.kpi.pengeluaran, V.deltaHtml(d.banding.d_pengeluaran, true), 'turun', 'keluar') +
      V.ubin(d.kpi.surplus >= 0 ? 'Surplus' : 'Defisit', d.kpi.surplus, V.deltaHtml(d.banding.d_saving), d.kpi.surplus >= 0 ? '' : 'turun', 'kilau') +
    '</div>';

    h += kartuUtangPiutang(d);

    /* --- Pie pemasukan + pengeluaran terurut --- */
    h += '<div class="g21">' +
      '<div class="kartu">' +
        '<div class="kartu-kepala"><div><h3>Sumber Penerimaan</h3><p>' + A.namaPeriode(d.periode) + '</p></div>' +
          '<span class="lencana abu">' + A.rpPendek(d.kpi.pemasukan) + '</span></div>' +
        '<div id="chPemasukan"></div>' + kakiPemasukan(d) +
      '</div>' +
      '<div class="kartu">' +
        '<div class="kartu-kepala"><div><h3>Pengeluaran Terbesar</h3><p>Urut dari tertinggi</p></div>' +
          '<span class="lencana abu">' + A.rpPendek(d.kpi.pengeluaran) + '</span></div>' +
        barKeluar(d.bar_pengeluaran) +
      '</div>' +
    '</div>';

    /* --- Sparkline harian --- */
    h += '<div class="kartu">' +
      '<div class="kartu-kepala"><div><h3>Ritme Pengeluaran Harian</h3><p>' + A.namaPeriode(d.periode) + '</p></div></div>' +
      '<div id="spark"></div>' + kakiHarian(d) +
    '</div>';

    /* --- Arus bulanan --- */
    var nBulan = window.innerWidth < 700 ? 6 : 12;
    h += '<div class="kartu">' +
      '<div class="kartu-kepala"><div><h3>Arus Kas ' + nBulan + ' Bulan</h3><p>Penerimaan, pengeluaran, dan surplusnya</p></div></div>' +
      '<div id="chArus"></div>' +
    '</div>';

    /* --- Rekening --- */
    h += '<div class="seksi-judul">Rekening</div>';
    h += '<div class="rek-gulir">' + d.rekening.map(V.kartuRekening).join('') +
      '<div style="flex:0 0 92px;display:flex;align-items:center;justify-content:center">' +
        (A.bisaMaster() ? '<button class="ikon-b" style="width:52px;height:52px" onclick="Views.formRekening()" aria-label="Tambah rekening">' + A.ic('plus') + '</button>' : '') +
      '</div></div>';

    /* --- Target tabungan --- */
    if (d.simpanan_list.length) {
      h += '<div class="seksi-judul baris-antara"><span>Dana Abadi & Investasi</span>' +
        '<button class="btn polos kecil" onclick="App.pergi(\'tumbuh\')">Semua</button></div>';
      h += d.simpanan_list.slice(0, 3).map(V.kartuTarget).join('');
    }

    /* --- Terbaru --- */
    h += '<div class="seksi-judul baris-antara"><span>Transaksi Terbaru</span>' +
      '<button class="btn polos kecil" onclick="App.pergi(\'transaksi\')">Lihat Semua</button></div>';
    h += '<div class="daftar">' + (d.terbaru.length
      ? d.terbaru.map(function (t) { return V.barisTrx(t, false); }).join('')
      : '<div class="kosong-kecil">Belum ada transaksi di bulan ini.</div>') + '</div>';

    A.set(h, opsi);

    Charts.donat(document.getElementById('chPemasukan'), d.pie_pemasukan, {
      tengahLabel: 'Pemasukan', tengahNilai: A.rpPendek(d.kpi.pemasukan),
      pesanKosong: 'Belum ada penerimaan tercatat di bulan ini.',
      onKlik: function (k) { if (!k.lain) V.bukaTransaksiKategori(k.id); }
    });
    Charts.sparkline(document.getElementById('spark'), d.harian);
    Charts.arus(document.getElementById('chArus'), d.arus_bulanan.slice(-nBulan));
  }

  function salam(pemilik) {
    var j = new Date().getHours();
    var s = j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 19 ? 'Selamat sore' : 'Selamat malam';
    return s + (pemilik && !/^saya$/i.test(pemilik) ? ', ' + pemilik : '');
  }

  function berandaKosong() {
    return '<div class="kartu">' + V.kosongKartu('kilau', 'Mari mulai',
      'Atur rekening dan bagan akun, lalu masukkan transaksi pertama. Butuh kurang dari satu menit.',
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
        (A.bisaTulis() ? '<button class="btn utama" onclick="Views.formTransaksi()">' + A.ic('plus') + 'Catat Transaksi</button>' : '') +
        '<button class="btn garis" onclick="App.pergi(\'rekening\')">' + A.ic('wallet') + 'Lihat Rekening</button>' +
      '</div>') + '</div>';
  }

  function kartuUtangPiutang(d) {
    var u = d.utang_piutang;
    if (!u || (!u.piutang.total && !u.utang.total && !u.piutang.jumlah && !u.utang.jumlah)) return '';
    function sisi(judul, o, ikon, warna) {
      return '<div style="flex:1;min-width:0"><div style="font-size:12px;color:var(--tx-2);display:flex;gap:6px;align-items:center"><span style="width:16px;height:16px;display:inline-flex;flex:none">' +
        A.ic(ikon) + '</span>' + judul + '</div>' +
        '<div style="font-size:19px;font-weight:700;letter-spacing:-.5px;margin-top:4px;color:' + warna + '">' + A.rp(o.total) + '</div>' +
        '<div style="font-size:12px;color:var(--tx-3)">' + o.jumlah + ' pihak</div></div>';
    }
    return '<div class="kartu" onclick="App.pergi(\'utang\')" style="cursor:pointer">' +
      '<div class="kartu-kepala"><div><h3>Utang & Piutang</h3><p>Pinjaman anggota & uang muka</p></div>' +
        '<span class="chev">' + A.ic('kanan') + '</span></div>' +
      '<div style="display:flex;gap:16px">' +
        sisi('Piutang anggota', u.piutang, 'hand', 'var(--sys-blue)') +
        sisi('Utang / DP', u.utang, 'doc', 'var(--sys-orange)') +
      '</div></div>';
  }

  function kakiPemasukan(d) {
    var p = d.pie_pemasukan;
    if (!p.length) return '';
    var jml = p.reduce(function (s, x) { return s + x.jumlah; }, 0);
    return '<div class="mini-stat">' +
      '<div><b>' + p.length + '</b><span>Sumber</span></div>' +
      '<div><b>' + A.pct(p[0].persen, 0) + '</b><span>Porsi ' + A.esc(p[0].nama.split(' ')[0]) + '</span></div>' +
      '<div><b>' + A.rpPendek(jml ? d.kpi.pemasukan / jml : 0) + '</b><span>Rata per transaksi</span></div>' +
    '</div>';
  }

  function kakiHarian(d) {
    var isi = d.harian.filter(function (h) { return h.nilai > 0; });
    if (!isi.length) return '';
    var maks = isi.reduce(function (m, h) { return h.nilai > m.nilai ? h : m; }, isi[0]);
    var total = isi.reduce(function (s, h) { return s + h.nilai; }, 0);
    return '<div class="mini-stat">' +
      '<div><b>' + isi.length + '</b><span>Hari ada belanja</span></div>' +
      '<div><b>' + A.rpPendek(total / isi.length) + '</b><span>Rata per hari aktif</span></div>' +
      '<div><b>' + A.rpPendek(maks.nilai) + '</b><span>Tertinggi · tgl ' + maks.hari + '</span></div>' +
    '</div>';
  }

  function barKeluar(data) {
    if (!data || !data.length) return '<div class="kosong-kecil">Belum ada pengeluaran bulan ini.</div>';
    var maks = data[0].nilai || 1;
    return data.slice(0, 8).map(function (k) {
      var lebar = Math.max(3, (k.nilai / maks) * 100), lewat = k.lewat_anggaran;
      return '<div class="bar-baris" onclick="Views.bukaTransaksiKategori(\'' + A.jsq(k.id) + '\')">' +
        '<div class="bulat kotak" style="background:' + k.warna + '">' + A.ic(k.ikon) + '</div>' +
        '<div class="bar-tx">' +
          '<div class="atas"><b>' + A.esc(k.nama) + '</b><span>' + A.rp(k.nilai) + '</span></div>' +
          '<div class="prog tipis"><i data-prog="' + lebar + '" style="width:0;background:' + k.warna + '"></i></div>' +
          '<div class="bawah"><span>' + A.pct(k.persen, 1) + ' dari total · ' + k.jumlah + '×</span>' +
            (k.anggaran > 0 ? '<span style="color:' + (lewat ? 'var(--sys-red)' : 'var(--tx-3)') + '">' +
              (lewat ? 'Lewat anggaran ' : 'Anggaran ') + A.rpPendek(k.anggaran) + '</span>' : '<span></span>') +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('') + (data.length > 8
      ? '<div style="text-align:center;padding-top:10px"><button class="btn polos kecil" onclick="App.pergi(\'laporan\')">Lihat ' + (data.length - 8) + ' kategori lainnya</button></div>'
      : '');
  }

  V.daftar('beranda', beranda);
})(Views, App);

/*==============================================================================
  V_Transaksi — daftar transaksi (cari & filter instan), detail, form, hapus.
==============================================================================*/
(function (V, A) {
  'use strict';
  var st = V.st;
  var PER_HALAMAN = 60;
  var hasil = null, tampil = 0, pengamat = null;

  /* ------------------------------ Halaman -------------------------------- */
  function transaksi(opsi) {
    A.judul('Transaksi');
    A.aksiKanan(A.bisaTulis() ? '<button class="ikon-b" onclick="Views.formTransaksi()" aria-label="Tambah transaksi">' + A.ic('plus') + '</button>' : '');
    st.periode = st.periode || A.periodeKini();
    var f = st.trxFilter;

    var h = V.barisPeriode(st.periode);
    h += '<div class="cari-wrap">' + A.ic('cari') +
      '<input type="text" enterkeyhint="search" id="cariTrx" placeholder="Cari catatan, akun, kode, pihak, rekening…" autocomplete="off" value="' + A.esc(f.cari) + '">' +
    '</div>';
    h += '<div class="chip-baris" id="chipTrx">' +
      V.chip('', 'Semua', f.tipe === '') +
      V.chip('MASUK', 'Pemasukan', f.tipe === 'MASUK') +
      V.chip('KELUAR', 'Pengeluaran', f.tipe === 'KELUAR') +
      V.chip('PINDAH', 'Pindah Dana', f.tipe === 'PINDAH') +
    '</div>';
    h += '<div id="chipFilterLain"></div>';
    h += '<div class="g3" style="margin-bottom:14px" id="trxRingkas"></div>';
    h += '<div id="trxDaftar"></div>';

    A.set(h, opsi);
    isiDaftar();

    // Cari: hanya daftar yang diperbarui, kotak cari tidak digambar ulang (keyboard HP tidak tertutup)
    var inp = document.getElementById('cariTrx'), jam;
    inp.addEventListener('input', function () {
      clearTimeout(jam);
      jam = setTimeout(function () { st.trxFilter.cari = inp.value; isiDaftar(); }, 120);
    });
    document.getElementById('chipTrx').addEventListener('click', function (e) {
      var b = e.target.closest('[data-chip]'); if (!b) return;
      st.trxFilter.tipe = b.getAttribute('data-chip');
      this.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('aktif', c === b); });
      isiDaftar();
    });
  }

  /** Hitung & gambar ringkasan + daftar sesuai filter (tanpa menggambar ulang seluruh halaman). */
  function isiDaftar() {
    var f = st.trxFilter;
    hasil = A.E.trxList({ periode: st.periode, tipe: f.tipe, rekening_id: f.rekening_id, kategori_id: f.kategori_id, cari: f.cari });

    // chip filter tambahan (kategori / rekening dari halaman lain) yang bisa dilepas
    var lain = '';
    if (f.kategori_id) {
      var k = A.E.katMap()[f.kategori_id];
      lain += '<button class="chip aktif" data-lepas="kategori_id">' + A.esc(k ? (k.kode ? k.kode + ' ' : '') + k.nama : 'Akun') + ' ' + A.ic('x') + '</button>';
    }
    if (f.rekening_id) {
      var r = A.E.rekMap()[f.rekening_id];
      lain += '<button class="chip aktif" data-lepas="rekening_id">' + A.esc(r ? r.nama : 'Rekening') + ' ' + A.ic('x') + '</button>';
    }
    var boxLain = document.getElementById('chipFilterLain');
    boxLain.className = lain ? 'chip-baris' : '';
    boxLain.innerHTML = lain;
    boxLain.onclick = function (e) {
      var b = e.target.closest('[data-lepas]'); if (!b) return;
      st.trxFilter[b.getAttribute('data-lepas')] = '';
      isiDaftar();
    };

    var box = document.getElementById('trxRingkas');
    box.innerHTML =
      V.ubin('Masuk', hasil.ringkas.masuk, '', 'naik', 'masuk') +
      V.ubin('Keluar', hasil.ringkas.keluar, '', 'turun', 'keluar') +
      V.ubin('Selisih', hasil.ringkas.selisih, hasil.jumlah + ' transaksi', hasil.ringkas.selisih >= 0 ? '' : 'turun', 'kilau');
    A.hidupkanTampilan(box);

    var daftar = document.getElementById('trxDaftar');
    if (pengamat) { pengamat.disconnect(); pengamat = null; }
    if (!hasil.baris.length) {
      daftar.innerHTML = '<div class="kartu">' + V.kosongKartu('list', 'Belum ada transaksi',
        A.bisaTulis() ? 'Tidak ada data untuk filter ini. Coba ubah bulan atau tambahkan transaksi baru.' : 'Tidak ada data untuk filter ini. Coba ubah bulan atau filter lainnya.',
        A.bisaTulis() ? '<button class="btn utama" onclick="Views.formTransaksi()">' + A.ic('plus') + 'Tambah Transaksi</button>' : '') + '</div>';
      return;
    }
    daftar.innerHTML = '';
    tampil = 0;
    tambahHalaman();
  }

  /** Gambar daftar bertahap (60 baris per langkah) — layar pertama muncul seketika. */
  function tambahHalaman() {
    var daftar = document.getElementById('trxDaftar');
    if (!daftar || !hasil) return;
    var potong = hasil.baris.slice(tampil, tampil + PER_HALAMAN);
    var grup = {}, urut = [];
    potong.forEach(function (t) {
      if (!grup[t.tanggal]) { grup[t.tanggal] = []; urut.push(t.tanggal); }
      grup[t.tanggal].push(t);
    });
    var h = '';
    urut.forEach(function (tgl) {
      // lanjutan dari tanggal yang sama di potongan sebelumnya → tanpa judul baru
      var lanjutan = daftar.lastElementChild && daftar.lastElementChild.getAttribute('data-tgl') === tgl;
      if (!lanjutan) h += '<div class="grup-tgl">' + kepalaTanggal(tgl) + '</div>';
      h += '<div class="daftar" data-tgl="' + tgl + '">' + grup[tgl].map(function (t) { return V.barisTrx(t, true); }).join('') + '</div>';
    });
    var sentinel = daftar.querySelector('.muat-lagi');
    if (sentinel) sentinel.remove();
    daftar.insertAdjacentHTML('beforeend', h);
    tampil += potong.length;

    if (tampil < hasil.baris.length) {
      daftar.insertAdjacentHTML('beforeend', '<div class="muat-lagi"><button class="btn polos kecil">Tampilkan lagi (' +
        (hasil.baris.length - tampil) + ')</button></div>');
      var s = daftar.querySelector('.muat-lagi');
      s.querySelector('button').onclick = tambahHalaman;
      if ('IntersectionObserver' in window) {
        pengamat = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { pengamat.disconnect(); pengamat = null; tambahHalaman(); }
        }, { rootMargin: '600px' });
        pengamat.observe(s);
      }
    }
  }

  function kepalaTanggal(tgl) {
    var neto = 0;
    hasil.baris.forEach(function (t) {
      if (t.tanggal === tgl) neto += t.tipe === 'MASUK' ? t.nominal : t.tipe === 'KELUAR' ? -t.total : 0;
    });
    return '<span>' + A.esc(A.tglRelatif(tgl)) + '</span><span class="' + (neto >= 0 ? 'naik' : 'turun') + '">' + A.rpTanda(neto) + '</span>';
  }

  V.bukaTransaksiKategori = function (katId) {
    st.trxFilter = { tipe: '', rekening_id: '', kategori_id: katId === '-' ? '' : katId, cari: '' };
    A.pergi('transaksi');
  };

  /* ------------------------------- Detail -------------------------------- */
  V.detailTrx = function (id) {
    var t = A.E.trxById(id);
    if (!t) { A.toast('Transaksi tidak ditemukan', 'galat'); return; }
    var pindah = t.tipe === 'PINDAH';
    var kat = A.E.katMap()[t.kategori_id];
    var kel = t.kategori_kelompok || (kat ? kat.kelompok : '');
    var kode = pindah ? '' : V.kodeKat(t.kategori_id);
    var ketKel = pindah ? '' : V.ketKelompok(t.tipe, kel);
    var tmp = String(t.id).indexOf('tmp_') === 0;
    var boleh = A.bisaUbahTrx(t) && !tmp;
    var isi =
      '<div class="detail-kepala">' +
        '<div class="bulat kotak besar" style="background:' + (pindah ? 'var(--sys-gray)' : t.kategori_warna) + '">' +
          A.ic(pindah ? 'swap' : t.kategori_ikon) + '</div>' +
        '<div class="detail-nilai ' + (pindah ? '' : t.tipe === 'MASUK' ? 'naik' : 'turun') + '">' +
          (pindah ? '' : t.tipe === 'MASUK' ? '+ ' : '− ') + A.rp(t.total) + '</div>' +
        '<div class="detail-sub">' + A.esc(pindah ? 'Pindah Dana' : (kode ? kode + ' — ' : '') + t.kategori_nama) + '</div>' +
      '</div>' +
      V.rowInfo('Tanggal', A.tglId(t.tanggal, true)) +
      (ketKel ? V.rowInfo('Jenis', ketKel) : '') +
      (t.pihak ? V.rowInfo('Pihak', t.pihak) : '') +
      V.rowInfo(pindah ? 'Dari rekening' : 'Rekening', t.rekening_nama) +
      (pindah ? V.rowInfo('Ke rekening', t.rekening_tujuan_nama) : '') +
      (t.biaya_admin > 0 ? V.rowInfo('Biaya admin', A.rp(t.biaya_admin)) : '') +
      (t.catatan ? V.rowInfo('Catatan', t.catatan) : '') +
      (tmp ? V.rowInfo('Status', 'Sedang disimpan…') : V.rowInfo('ID', t.id)) +
      (tmp ? '' : '<div class="seksi-judul">Bukti Transaksi</div><div id="boxBukti" class="bukti-box"><div class="kosong-kecil">Memuat bukti…</div></div>') +
      (boleh ? '<div class="tombol-dua">' +
        '<button class="btn garis" onclick="Views.formTransaksi(\'' + A.jsq(t.id) + '\')">' + A.ic('pensil') + 'Ubah</button>' +
        '<button class="btn merah" onclick="Views.hapusTrx(\'' + A.jsq(t.id) + '\')">' + A.ic('trash') + 'Hapus</button>' +
      '</div>' : '');
    A.sheet({ judul: 'Detail Transaksi', isi: isi, kaki: false });
    if (!tmp) V.muatBukti(t.id, boleh);
  };

  /* -------------------------- Bukti transaksi ---------------------------- */
  var MAKS_SISI = 1400, KUALITAS = 0.75, MAKS_PDF = 3 * 1024 * 1024, MAKS_BUKTI_FORM = 5;

  function ukuranTeks(b) {
    return b >= 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  }

  V.muatBukti = function (trxId, boleh) {
    var box = document.getElementById('boxBukti');
    if (!box) return;
    A.Data.server('bukti.daftar', { trx_id: trxId }).then(function (d) {
      var box2 = document.getElementById('boxBukti');
      if (!box2) return;
      var list = (d && d.bukti) || [];
      var admin = A.bisaMaster();
      var h = list.length ? '<div class="daftar">' + list.map(function (b) {
        var gambar = /^image\//.test(b.mime);
        return '<div class="baris" style="cursor:default">' +
          '<span class="bulat kotak" style="background:' + (gambar ? 'var(--sys-blue)' : 'var(--sys-red)') + '">' + A.ic('doc') + '</span>' +
          '<span class="baris-tx"><b style="word-break:break-all">' + A.esc(b.nama_file) + '</b>' +
            '<span>' + ukuranTeks(b.ukuran) + ' · ' + A.esc(b.diunggah_oleh || '') + '</span></span>' +
          '<button class="btn kecil garis" onclick="Views.lihatBukti(\'' + A.jsq(b.id) + '\')">Lihat</button>' +
          (admin ? '<button class="ikon-b" aria-label="Hapus bukti" onclick="Views.hapusBukti(\'' + A.jsq(b.id) + '\',\'' + A.jsq(trxId) + '\')">' + A.ic('trash') + '</button>' : '') +
        '</div>';
      }).join('') + '</div>' : '<div class="kosong-kecil">Belum ada bukti terlampir.</div>';
      if (boleh) {
        h += '<div style="margin-top:10px"><button class="btn garis blok" id="btnBukti">' + A.ic('plus') + 'Lampirkan Bukti</button>' +
          '<input type="file" id="fileBukti" accept="image/*,application/pdf" style="display:none"></div>' +
          '<div class="bantu" style="margin-top:6px">Foto otomatis dikecilkan. Berkas disimpan di folder Drive organisasi dengan nama berawalan tanggal kirim.</div>';
      }
      box2.innerHTML = h;
      var btn = document.getElementById('btnBukti'), fi = document.getElementById('fileBukti');
      if (btn && fi) {
        btn.onclick = function () { fi.click(); };
        fi.onchange = function () { if (fi.files && fi.files[0]) V.unggahBukti(trxId, fi.files[0], boleh); };
      }
    }).catch(function (e) {
      var box2 = document.getElementById('boxBukti');
      if (box2) box2.innerHTML = '<div class="kosong-kecil">' + A.esc(e.message || 'Gagal memuat bukti.') + '</div>';
    });
  };

  function bacaDataUrl(file) {
    return new Promise(function (ok, gagal) {
      var fr = new FileReader();
      fr.onload = function () { ok(fr.result); };
      fr.onerror = function () { gagal(new Error('Berkas tidak dapat dibaca.')); };
      fr.readAsDataURL(file);
    });
  }
  /** Kecilkan foto (sisi terpanjang 1600 px, JPEG). Jenis lain dikembalikan apa adanya. */
  function siapkanBerkas(file) {
    if (file.type === 'application/pdf') {
      if (file.size > MAKS_PDF) return Promise.reject(new Error('PDF terlalu besar (maksimal 4,5 MB).'));
      return bacaDataUrl(file).then(function (u) { return { mime: 'application/pdf', data: u.split(',')[1], nama: file.name }; });
    }
    if (!/^image\//.test(file.type)) return Promise.reject(new Error('Gunakan foto atau PDF.'));
    return bacaDataUrl(file).then(function (u) {
      return new Promise(function (ok, gagal) {
        var img = new Image();
        img.onload = function () {
          var w = img.naturalWidth, h = img.naturalHeight, sk = Math.min(1, MAKS_SISI / Math.max(w, h));
          var cv = document.createElement('canvas');
          cv.width = Math.round(w * sk); cv.height = Math.round(h * sk);
          var cx = cv.getContext('2d');
          cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
          cx.drawImage(img, 0, 0, cv.width, cv.height);
          var out = cv.toDataURL('image/jpeg', KUALITAS);
          ok({ mime: 'image/jpeg', data: out.split(',')[1], nama: file.name });
        };
        img.onerror = function () { gagal(new Error('Foto tidak dapat dibuka.')); };
        img.src = u;
      });
    });
  }

  V.unggahBukti = function (trxId, file, boleh) {
    var btn = document.getElementById('btnBukti');
    if (btn) { btn.disabled = true; btn.textContent = 'Mengunggah…'; }
    siapkanBerkas(file).then(function (b) {
      return A.Data.server('bukti.unggah', { trx_id: trxId, nama: b.nama, mime: b.mime, data: b.data });
    }).then(function () {
      A.toast('Bukti terlampir', 'sukses');
      V.muatBukti(trxId, boleh);
    }).catch(function (e) {
      A.toast(e.message || 'Gagal mengunggah bukti', 'galat', 5200);
      V.muatBukti(trxId, boleh);
    });
  };

  V.lihatBukti = function (id) {
    A.toast('Membuka bukti…');
    A.Data.server('bukti.baca', { id: id }).then(function (d) {
      var url = 'data:' + d.mime + ';base64,' + d.data;
      var gambar = /^image\//.test(d.mime);
      var isi = (gambar ? '<img src="' + url + '" alt="Bukti" style="width:100%;border-radius:12px;display:block">'
        : '<div class="kosong-kecil">Pratinjau PDF tidak tersedia. Unduh untuk membukanya.</div>') +
        '<a class="btn utama blok" style="margin-top:14px;text-decoration:none" download="' + A.esc(d.nama_file) + '" href="' + url + '">' + A.ic('unduh') + 'Unduh</a>';
      A.sheet({ judul: 'Bukti', isi: isi, kaki: false });
    }).catch(function (e) { A.toast(e.message, 'galat', 5200); });
  };

  V.hapusBukti = function (id, trxId) {
    if (!A.bisaMaster()) return;
    A.konfirmasi('Hapus Bukti', 'Berkas bukti akan dihapus dari Drive. Tindakan ini tidak bisa dibatalkan.', { tombol: 'Hapus', bahaya: true }).then(function (ya) {
      if (!ya) return;
      A.Data.server('bukti.hapus', { id: id }).then(function () {
        A.toast('Bukti dihapus', 'sukses');
        if (document.getElementById('boxBukti')) V.muatBukti(trxId, A.bisaUbahTrx(A.E.trxById(trxId)));
      }).catch(function (e) { A.toast(e.message, 'galat', 5200); });
    });
  };

  V.hapusTrx = function (id) {
    var tt = A.E.trxById(id);
    if (!tt || !A.bisaUbahTrx(tt)) { A.toast('Anda tidak memiliki izin', 'galat'); return; }
    A.tutupSheet();
    setTimeout(function () {
      A.konfirmasi('Hapus Transaksi', 'Transaksi ini akan dihapus permanen dan saldo rekening akan menyesuaikan.',
        { tombol: 'Hapus', bahaya: true }).then(function (ya) {
        if (!ya) return;
        A.Data.hapusTrx(id);
        A.toast('Transaksi dihapus', 'sukses');
        A.renderSenyap();
      });
    }, 220);
  };

  /* -------------------------------- Form --------------------------------- */
  /** prefill opsional: { kategori_id, pihak, rekening_id, nominal, catatan } (hanya untuk transaksi baru). */
  V.formTransaksi = function (id, tipeAwal, prefill) {
    if (!A.bisaTulis()) { A.toast('Anda tidak memiliki izin', 'galat'); return; }
    var rek = A.E.rekeningSaldo();
    if (!rek.length) {
      if (A.bisaMaster()) { A.toast('Tambahkan rekening terlebih dahulu', 'galat'); A.pergi('rekening'); }
      else A.toast('Belum ada rekening. Minta admin menambahkannya.', 'galat');
      return;
    }
    var t = id ? A.E.trxById(id) : null;
    if (id && !t) { A.toast('Transaksi tidak ditemukan', 'galat'); return; }
    if (t && !A.bisaUbahTrx(t)) { A.toast('Anda tidak memiliki izin', 'galat'); return; }
    bukaForm(t, rek, t ? t.tipe : (tipeAwal || 'KELUAR'), t ? null : prefill);
  };

  function daftarPihak() {
    try {
      var up = A.E.utangPiutang(), set = {};
      ['piutang', 'utang'].forEach(function (j) { (up[j].pihak || []).forEach(function (p) { set[p.nama] = 1; }); });
      return Object.keys(set).sort();
    } catch (e) { return []; }
  }

  function perluPihak(kel) {
    return A.E.perluPihak ? A.E.perluPihak(kel) : (kel === 'PIUTANG' || kel === 'UTANG');
  }

  function opsiRekening(rek, terpilih, hanyaAktif) {
    return rek.filter(function (r) { return !hanyaAktif || r.aktif || r.id === terpilih; }).map(function (r) {
      return '<option value="' + A.esc(r.id) + '"' + (r.id === terpilih ? ' selected' : '') + '>' +
        A.esc(r.nama) + ' — ' + A.rp(r.saldo) + '</option>';
    }).join('');
  }

  function bukaForm(t, rek, tipe, prefill) {
    prefill = prefill || {};
    var hariIni = A.hariIni();
    var aktif = rek.filter(function (r) { return r.aktif; });
    var nilai = {
      id: t ? t.id : '', tipe: tipe,
      tanggal: t ? t.tanggal : hariIni,
      nominal: t ? t.nominal : (Number(prefill.nominal) || 0),
      biaya_admin: t ? t.biaya_admin : 0,
      kategori_id: t ? t.kategori_id : (prefill.kategori_id || ''),
      rekening_id: t ? t.rekening_id : (prefill.rekening_id || (aktif[0] || rek[0]).id),
      rekening_tujuan_id: t ? t.rekening_tujuan_id : '',
      catatan: t ? t.catatan : (prefill.catatan || ''),
      pihak: t ? (t.pihak || '') : (prefill.pihak || '')
    };

    var isi =
      '<div class="segmen" id="segTipe" style="margin-bottom:18px">' +
        '<button data-tipe="KELUAR">Pengeluaran</button>' +
        '<button data-tipe="MASUK">Pemasukan</button>' +
        '<button data-tipe="PINDAH">Pindah</button>' +
      '</div>' +
      '<div class="form-grup">' +
        '<label class="lbl">Nominal <span class="tanda isi">diisi</span></label>' +
        '<div class="input-uang"><span class="simbol">' + A.esc(A.simbol()) + '</span>' +
          '<input type="text" data-nominal id="fNominal" placeholder="0" value="' + (nilai.nominal ? A.pisahRibuan(nilai.nominal, 0) : '') + '"></div>' +
      '</div>' +
      '<div class="form-grup" id="grupKategori">' +
        '<label class="lbl">Akun <span class="tanda isi">diisi</span></label>' +
        '<select id="fKategori"></select>' +
        '<div class="bantu" id="bantuKategori" style="display:none"></div>' +
      '</div>' +
      '<div class="form-grup" id="grupPihak">' +
        '<label class="lbl" id="lblPihak">Pihak (anggota) <span class="tanda oto">opsional</span></label>' +
        '<input type="text" id="fPihak" maxlength="60" list="dlPihak" autocomplete="off" placeholder="mis. nama anggota atau pihak lain" value="' + A.esc(nilai.pihak) + '">' +
        '<datalist id="dlPihak">' + daftarPihak().map(function (n) { return '<option value="' + A.esc(n) + '">'; }).join('') + '</datalist>' +
      '</div>' +
      '<div class="form-grup">' +
        '<label class="lbl" id="lblRek">Rekening <span class="tanda isi">diisi</span></label>' +
        '<select id="fRekening">' + opsiRekening(rek, nilai.rekening_id, true) + '</select>' +
      '</div>' +
      '<div class="form-grup" id="grupTujuan" style="display:none">' +
        '<label class="lbl">Rekening tujuan <span class="tanda isi">diisi</span></label>' +
        '<select id="fTujuan">' + opsiRekening(rek, nilai.rekening_tujuan_id, true) + '</select>' +
      '</div>' +
      '<div class="form-grup">' +
        '<label class="lbl">Tanggal <span class="tanda isi">diisi</span></label>' +
        '<input type="date" id="fTanggal" value="' + A.esc(nilai.tanggal) + '" max="' + A.esc(hariIni) + '">' +
      '</div>' +
      '<div class="form-grup" id="grupAdmin" style="display:none">' +
        '<label class="lbl">Biaya admin <span class="tanda oto">opsional</span></label>' +
        '<div class="input-uang"><span class="simbol">' + A.esc(A.simbol()) + '</span>' +
          '<input type="text" data-nominal id="fAdmin" placeholder="0" value="' + (nilai.biaya_admin ? A.pisahRibuan(nilai.biaya_admin, 0) : '') + '"></div>' +
        '<div class="bantu">Dipotong dari rekening asal, di luar nominal yang dipindah.</div>' +
      '</div>' +
      '<div class="form-grup">' +
        '<label class="lbl">Catatan <span class="tanda oto">opsional</span></label>' +
        '<input type="text" id="fCatatan" maxlength="200" placeholder="mis. konsumsi rapat bulanan" value="' + A.esc(nilai.catatan) + '">' +
      '</div>' +
      '<div class="form-grup" id="grupBukti">' +
        '<label class="lbl">Bukti <span class="tanda oto">opsional</span></label>' +
        '<div id="listBukti"></div>' +
        '<button type="button" class="btn garis blok" id="btnBukti2">' + A.ic('plus') + 'Lampirkan foto / PDF</button>' +
        '<input type="file" id="fileBukti2" accept="image/*,application/pdf" multiple style="display:none">' +
        '<div class="bantu">Foto otomatis dikecilkan agar ringan. Diunggah di latar setelah transaksi tersimpan.</div>' +
      '</div>' +
      '<div class="info-box" id="infoTrx" style="display:none">' + A.ic('info') + '<div id="infoTrxTx"></div></div>';

    var reqId = 'R' + Date.now() + Math.random().toString(36).substring(2, 8);
    nilai.bukti = []; nilai.diproses = 0;

    A.sheet({
      judul: nilai.id ? 'Ubah Transaksi' : 'Transaksi Baru',
      tombol: 'Simpan',
      isi: isi,
      onBuka: function (tirai) {
        var segBtn = tirai.querySelectorAll('#segTipe button');
        function pilihTipe(tp) {
          nilai.tipe = tp;
          segBtn.forEach(function (b) { b.classList.toggle('aktif', b.getAttribute('data-tipe') === tp); });
          tirai.querySelector('#grupKategori').style.display = tp === 'PINDAH' ? 'none' : '';
          tirai.querySelector('#grupPihak').style.display = tp === 'PINDAH' ? 'none' : '';
          tirai.querySelector('#grupTujuan').style.display = tp === 'PINDAH' ? '' : 'none';
          tirai.querySelector('#grupAdmin').style.display = tp === 'PINDAH' ? '' : 'none';
          tirai.querySelector('#lblRek').innerHTML = (tp === 'PINDAH' ? 'Rekening asal' : 'Rekening') + ' <span class="tanda isi">diisi</span>';
          isiKategori(tirai, tp, nilai.kategori_id, t ? t.tipe : '');
          infoPindah(tirai);
          infoPihak(tirai);
        }
        segBtn.forEach(function (b) { b.addEventListener('click', function () { pilihTipe(b.getAttribute('data-tipe')); }); });
        tirai.querySelector('#fRekening').addEventListener('change', function () { infoPindah(tirai); });
        tirai.querySelector('#fTujuan').addEventListener('change', function () { infoPindah(tirai); });
        tirai.querySelector('#fKategori').addEventListener('change', function () { nilai.kategori_id = this.value; infoPihak(tirai); });
        pilihTipe(nilai.tipe);
        pasangBuktiForm(tirai, nilai);
        setTimeout(function () { try { tirai.querySelector('#fNominal').focus(); } catch (e) {} }, 360);
      },
      onSimpan: function (tirai) {
        var p = {
          id: nilai.id || '', req_id: reqId, tipe: nilai.tipe,
          tanggal: tirai.querySelector('#fTanggal').value,
          nominal: A.angkaBersih(tirai.querySelector('#fNominal').value),
          biaya_admin: nilai.tipe === 'PINDAH' ? A.angkaBersih(tirai.querySelector('#fAdmin').value) : 0,
          kategori_id: nilai.tipe === 'PINDAH' ? '' : tirai.querySelector('#fKategori').value,
          rekening_id: tirai.querySelector('#fRekening').value,
          rekening_tujuan_id: nilai.tipe === 'PINDAH' ? tirai.querySelector('#fTujuan').value : '',
          catatan: tirai.querySelector('#fCatatan').value,
          pihak: nilai.tipe === 'PINDAH' ? '' : tirai.querySelector('#fPihak').value.trim()
        };
        if (nilai.diproses > 0) { A.toast('Tunggu sebentar, bukti masih diproses…', 'galat'); return; }
        if (!p.nominal) { A.toast('Nominal belum diisi', 'galat'); return; }
        if (nilai.bukti.length) p.bukti = nilai.bukti.slice();
        if (p.tipe !== 'PINDAH') {
          var opt = tirai.querySelector('#fKategori').selectedOptions[0];
          if (opt && perluPihak(opt.getAttribute('data-kel')) && !p.pihak) { A.toast('Pihak (anggota) wajib diisi untuk akun piutang/utang', 'galat'); return; }
        }

        var ok = V.coba(function () { A.Data.simpanTrx(p); });
        if (!ok) return;

        // Langsung tutup — penyimpanan ke server berjalan di latar
        A.tutupSheet();
        A.getar(12);
        A.toast((p.id ? 'Transaksi diperbarui' : 'Transaksi tersimpan') + (p.bukti ? ' · bukti diunggah di latar' : ''), 'sukses');
        var r = A.E.rekMap()[p.rekening_id];
        if (r && r.saldo < 0) {
          setTimeout(function () { A.toast('Saldo ' + r.nama + ' jadi minus ' + A.rp(Math.abs(r.saldo)) + '. Cek lagi ya.', 'galat', 5200); }, 600);
        }
        A.renderSenyap();
      }
    });
  }

  /** Lampiran bukti pada formulir: diproses (dikompres) satu per satu agar layar tetap lancar. */
  function pasangBuktiForm(tirai, nilai) {
    var box = tirai.querySelector('#listBukti'), btn = tirai.querySelector('#btnBukti2'), fi = tirai.querySelector('#fileBukti2');
    if (!btn || !fi) return;
    var antri = Promise.resolve();
    function gambar() {
      var h = nilai.bukti.map(function (b, i) {
        return '<div class="baris" style="cursor:default;padding:8px 0">' +
          '<span class="bulat kotak" style="width:34px;height:34px;background:' + (b.mime === 'application/pdf' ? 'var(--sys-red)' : 'var(--sys-blue)') + '">' + A.ic('doc') + '</span>' +
          '<span class="baris-tx"><b style="word-break:break-all;font-size:13px">' + A.esc(b.nama) + '</b><span>' + ukuranTeks(Math.round(b.data.length * 0.75)) + '</span></span>' +
          '<button type="button" class="ikon-b" data-hapus="' + i + '" aria-label="Buang">' + A.ic('x') + '</button></div>';
      }).join('');
      if (nilai.diproses > 0) h += '<div class="kosong-kecil" style="padding:8px 0">Memproses ' + nilai.diproses + ' berkas…</div>';
      box.innerHTML = h;
      btn.style.display = nilai.bukti.length + nilai.diproses >= MAKS_BUKTI_FORM ? 'none' : '';
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-hapus]'); if (!b) return;
      nilai.bukti.splice(Number(b.getAttribute('data-hapus')), 1); gambar();
    });
    btn.addEventListener('click', function () { fi.click(); });
    fi.addEventListener('change', function () {
      var files = Array.prototype.slice.call(fi.files || [], 0, Math.max(0, MAKS_BUKTI_FORM - nilai.bukti.length - nilai.diproses));
      fi.value = '';
      files.forEach(function (f) {
        nilai.diproses++;
        antri = antri.then(function () {
          return siapkanBerkas(f).then(function (b) { nilai.bukti.push(b); }, function (e) { A.toast(e.message || 'Berkas dilewati', 'galat', 4200); });
        }).then(function () { nilai.diproses--; gambar(); });
      });
      gambar();
    });
    gambar();
  }

  function isiKategori(tirai, tipe, terpilih, tipeAsli) {
    if (tipe === 'PINDAH') return;
    var sumber = A.E.kategoriUntuk(tipe);
    var daftar = Array.isArray(sumber) ? sumber.slice() : [];
    // transaksi lama yang akunnya sudah nonaktif tetap bisa dibuka apa adanya
    if (terpilih && tipe === tipeAsli && !daftar.some(function (k) { return k.id === terpilih; })) {
      var lama = A.E.katMap()[terpilih];
      if (lama) daftar.push(lama);
    }
    var sel = tirai.querySelector('#fKategori');
    if (!daftar.length) { sel.innerHTML = '<option value="">(belum ada akun untuk ' + (tipe === 'MASUK' ? 'pemasukan' : 'pengeluaran') + ')</option>'; return; }
    sel.innerHTML = daftar.map(function (k) {
      var indent = new Array((Number(k.level) || 0) + 1).join('\u2002');
      return '<option value="' + A.esc(k.id) + '" data-kel="' + A.esc(k.kelompok || '') + '"' + (k.id === terpilih ? ' selected' : '') + '>' +
        indent + A.esc((k.kode ? k.kode + ' — ' : '') + k.nama) + '</option>';
    }).join('');
  }

  /** Label bidang Pihak (wajib/opsional) + keterangan kecil sesuai kelompok akun terpilih. */
  function infoPihak(tirai) {
    var b = tirai.querySelector('#segTipe button.aktif');
    var tp = b ? b.getAttribute('data-tipe') : '';
    if (tp === 'PINDAH') return;
    var opt = tirai.querySelector('#fKategori').selectedOptions[0];
    var kel = opt ? opt.getAttribute('data-kel') : '';
    var wajib = perluPihak(kel);
    tirai.querySelector('#lblPihak').innerHTML = (wajib ? 'Pihak (anggota)' : 'Pihak') +
      (wajib ? ' <span class="tanda isi">diisi</span>' : ' <span class="tanda oto">opsional</span>');
    var ket = V.ketKelompok(tp, kel), bx = tirai.querySelector('#bantuKategori');
    bx.style.display = ket ? '' : 'none';
    bx.textContent = ket;
  }

  function infoPindah(tirai) {
    var box = tirai.querySelector('#infoTrx'), tx = tirai.querySelector('#infoTrxTx');
    var asal = tirai.querySelector('#fRekening').value, tuj = tirai.querySelector('#fTujuan').value;
    var b = tirai.querySelector('#segTipe button.aktif');
    if (!b || b.getAttribute('data-tipe') !== 'PINDAH') { box.style.display = 'none'; return; }
    if (asal && asal === tuj) {
      box.className = 'info-box bahaya'; box.style.display = '';
      tx.textContent = 'Rekening asal dan tujuan tidak boleh sama.';
      return;
    }
    var rt = A.E.rekMap()[tuj];
    box.className = 'info-box'; box.style.display = '';
    tx.innerHTML = rt && (rt.jenis === 'TABUNGAN' || rt.jenis === 'INVESTASI' || rt.jenis === 'DANA_ABADI')
      ? 'Dana yang dipindah ke <b>' + A.esc(rt.nama) + '</b> dihitung sebagai <b>uang yang disisihkan</b>, bukan pengeluaran.'
      : 'Pindah dana tidak mengubah total kekayaan — hanya memindahkan saldo antar rekening.';
  }

  V.daftar('transaksi', transaksi);
})(Views, App);

/*==============================================================================
  V_Rekening — daftar rekening, form tambah/ubah, hapus.
==============================================================================*/
(function (V, A) {
  'use strict';

  function rekening(opsi) {
    A.judul('Rekening', 'Saldo awal & saldo berjalan');
    A.aksiKanan(A.bisaMaster() ? '<button class="ikon-b" onclick="Views.formRekening()" aria-label="Tambah rekening">' + A.ic('plus') + '</button>' : '');
    var d = A.E.rekeningList();

    var h = '<div class="g3" style="margin-bottom:14px">' +
      V.ubin('Total', d.ringkas.total, d.ringkas.jumlah + ' rekening', '', 'wallet') +
      V.ubin('Likuid', d.ringkas.likuid, 'siap dipakai', '', 'cash') +
      V.ubin('Dana Abadi', d.ringkas.simpanan, 'abadi & investasi', '', 'shield') +
    '</div>';

    if (!d.rekening.length) {
      h += '<div class="kartu">' + V.kosongKartu('wallet', 'Belum ada rekening',
        'Rekening kas, bank, dan dana abadi organisasi beserta saldo awalnya muncul di sini.',
        (A.bisaMaster() ? '<button class="btn utama" onclick="Views.formRekening()">' + A.ic('plus') + 'Tambah Rekening</button>' : '')) + '</div>';
    } else {
      d.jenis.forEach(function (j) {
        var isi = d.rekening.filter(function (r) { return r.jenis === j; });
        if (!isi.length) return;
        h += '<div class="seksi-judul">' + V.labelJenis(j) + '</div><div class="daftar">';
        isi.forEach(function (r) {
          h += '<button class="baris" onclick="' + (A.bisaMaster() ? 'Views.formRekening(\'' + A.jsq(r.id) + '\')' : 'void 0') + '">' +
            '<span class="bulat kotak" style="background:' + r.warna + '">' + A.ic(r.ikon) + '</span>' +
            '<span class="baris-tx"><b>' + A.esc(r.nama) + (r.aktif ? '' : ' <span class="redup">(nonaktif)</span>') + '</b>' +
              '<span>Saldo awal ' + A.rpPendek(r.saldo_awal) + ' · mutasi ' + A.rpTanda(r.mutasi) + '</span></span>' +
            '<span class="baris-nom"><b>' + A.rp(r.saldo) + '</b>' +
              (r.target_nominal > 0 ? '<span>' + A.pct(r.progres, 0) + ' dari target</span>' : '') + '</span>' +
            '<span class="chev">' + A.ic('kanan') + '</span>' +
          '</button>';
        });
        h += '</div>';
      });
    }

    h += '<div class="info-box" style="margin-top:16px">' + A.ic('info') +
      '<div><b>Cara kerja saldo.</b> Saldo berjalan = saldo awal + seluruh mutasi transaksi. ' +
      'Ubah saldo awal hanya bila Anda salah mencatat modal awal, bukan untuk menyesuaikan selisih harian.</div></div>';
    A.set(h, opsi);
  }

  V.formRekening = function (id) {
    if (!A.bisaMaster()) { A.toast('Hanya Admin yang dapat mengubah rekening.', 'galat'); return; }
    var r = id ? A.E.rekMap()[A.Data.idAsli(id)] || A.E.rekMap()[id] : null;
    var v = r || { nama: '', jenis: 'BANK', saldo_awal: 0, warna: '#0a84ff', ikon: 'wallet',
      target_nominal: 0, target_tanggal: '', imbal_hasil_pct: 0, setoran_rutin: 0, catatan: '', aktif: true, saldo: 0 };

    var isi =
      '<div class="form-grup">' +
        '<label class="lbl">Nama rekening <span class="tanda isi">diisi</span></label>' +
        '<input type="text" id="rNama" maxlength="40" placeholder="mis. BCA Utama" value="' + A.esc(v.nama) + '">' +
      '</div>' +
      '<div class="form-grup">' +
        '<label class="lbl">Jenis <span class="tanda isi">diisi</span></label>' +
        '<select id="rJenis">' + ['TUNAI', 'BANK', 'EWALLET', 'TABUNGAN', 'INVESTASI', 'DANA_ABADI'].map(function (j) {
          return '<option value="' + j + '"' + (j === v.jenis ? ' selected' : '') + '>' + V.labelJenis(j) + '</option>';
        }).join('') + '</select>' +
        '<div class="bantu">Dana Abadi, Tabungan & Investasi dipantau di menu Tumbuh.</div>' +
      '</div>' +
      '<div class="form-grup">' +
        '<label class="lbl">Saldo awal <span class="tanda isi">diisi</span></label>' +
        '<div class="input-uang"><span class="simbol">' + A.esc(A.simbol()) + '</span>' +
          '<input type="text" data-nominal id="rSaldo" placeholder="0" value="' + (v.saldo_awal ? A.pisahRibuan(v.saldo_awal, 0) : '') + '"></div>' +
        (r ? '<div class="bantu">Saldo berjalan sekarang: <b>' + A.rp(v.saldo) + '</b> (saldo awal + mutasi).</div>'
           : '<div class="bantu">Isi saldo yang ada saat ini. Transaksi berikutnya akan menambah atau mengurangi angka ini.</div>') +
      '</div>' +
      '<div id="grupTarget">' +
        '<div class="seksi-judul" style="margin-top:6px">Target (opsional)</div>' +
        '<div class="form-grup">' +
          '<label class="lbl">Target nominal <span class="tanda oto">opsional</span></label>' +
          '<div class="input-uang"><span class="simbol">' + A.esc(A.simbol()) + '</span>' +
            '<input type="text" data-nominal id="rTarget" placeholder="0" value="' + (v.target_nominal ? A.pisahRibuan(v.target_nominal, 0) : '') + '"></div>' +
        '</div>' +
        '<div class="g2">' +
          '<div class="form-grup"><label class="lbl">Tenggat</label>' +
            '<input type="date" id="rTgl" value="' + A.esc(v.target_tanggal) + '"></div>' +
          '<div class="form-grup"><label class="lbl">Imbal hasil / tahun (%)</label>' +
            '<input type="text" inputmode="decimal" id="rImbal" placeholder="0" value="' + (v.imbal_hasil_pct ? String(v.imbal_hasil_pct).replace('.', ',') : '') + '"></div>' +
        '</div>' +
        '<div class="form-grup">' +
          '<label class="lbl">Rencana tambahan dana rutin / bulan <span class="tanda oto">opsional</span></label>' +
          '<div class="input-uang"><span class="simbol">' + A.esc(A.simbol()) + '</span>' +
            '<input type="text" data-nominal id="rRutin" placeholder="0" value="' + (v.setoran_rutin ? A.pisahRibuan(v.setoran_rutin, 0) : '') + '"></div>' +
          '<div class="bantu">Dipakai untuk memperkirakan kapan target tercapai.</div>' +
        '</div>' +
      '</div>' +
      '<div class="seksi-judul">Tampilan</div>' +
      '<div class="form-grup"><label class="lbl">Warna</label>' + V.pilihanWarna('rWarna', v.warna) + '</div>' +
      '<div class="form-grup"><label class="lbl">Ikon</label>' + V.pilihanIkon('rIkon', V.IKON_REK, v.ikon) + '</div>' +
      '<div class="baris-form" style="margin-top:8px">' +
        '<div class="kir"><b>Rekening aktif</b><span>Nonaktifkan bila sudah tidak dipakai</span></div>' +
        '<label class="sakelar"><input type="checkbox" id="rAktif"' + (v.aktif ? ' checked' : '') + '><i></i></label>' +
      '</div>' +
      (r ? '<button class="btn merah blok" style="margin-top:18px" onclick="Views.hapusRekening(\'' + A.jsq(r.id) + '\')">' +
        A.ic('trash') + 'Hapus Rekening</button>' : '');

    A.sheet({
      judul: r ? 'Ubah Rekening' : 'Rekening Baru',
      isi: isi,
      onBuka: function (tirai) {
        V.pilihGrid(tirai, '#rWarna', 'data-w');
        V.pilihGrid(tirai, '#rIkon', 'data-i');
        var jenis = tirai.querySelector('#rJenis');
        function toggleTarget() {
          tirai.querySelector('#grupTarget').style.display = ['TABUNGAN', 'INVESTASI', 'DANA_ABADI'].indexOf(jenis.value) >= 0 ? '' : 'none';
        }
        jenis.addEventListener('change', toggleTarget);
        toggleTarget();
      },
      onSimpan: function (tirai) {
        var w = tirai.querySelector('#rWarna .aktif'), ik = tirai.querySelector('#rIkon .aktif');
        var simp = ['TABUNGAN', 'INVESTASI', 'DANA_ABADI'].indexOf(tirai.querySelector('#rJenis').value) >= 0;
        var p = {
          id: r ? r.id : '',
          nama: tirai.querySelector('#rNama').value,
          jenis: tirai.querySelector('#rJenis').value,
          saldo_awal: A.angkaBersih(tirai.querySelector('#rSaldo').value),
          target_nominal: simp ? A.angkaBersih(tirai.querySelector('#rTarget').value) : 0,
          target_tanggal: simp ? tirai.querySelector('#rTgl').value : '',
          imbal_hasil_pct: simp ? (Number(String(tirai.querySelector('#rImbal').value).replace(',', '.')) || 0) : 0,
          setoran_rutin: simp ? A.angkaBersih(tirai.querySelector('#rRutin').value) : 0,
          catatan: v.catatan || '',
          warna: w ? w.getAttribute('data-w') : '#0a84ff',
          ikon: ik ? ik.getAttribute('data-i') : 'wallet',
          aktif: tirai.querySelector('#rAktif').checked
        };
        if (!V.coba(function () { A.Data.simpanRekening(p); })) return;
        A.tutupSheet();
        A.toast('Rekening tersimpan', 'sukses');
        A.renderSenyap();
      }
    });
  };

  V.hapusRekening = function (id) {
    if (!A.bisaMaster()) return;
    if (!V.coba(function () { A.E.cekHapusRekening(id); })) return;
    A.konfirmasi('Hapus Rekening', 'Rekening ini akan dihapus permanen. Lanjutkan?',
      { tombol: 'Hapus', bahaya: true }).then(function (ya) {
      if (!ya) return;
      if (!V.coba(function () { A.Data.hapusRekening(id); })) return;
      A.toast('Rekening dihapus', 'sukses');
      A.renderSenyap();
    });
  };

  V.daftar('rekening', rekening);
})(Views, App);

/*==============================================================================
  V_Tumbuh — dana abadi & investasi: pokok vs imbal hasil (tanpa kalkulator/proyeksi).
==============================================================================*/
(function (V, A) {
  'use strict';

  function tumbuh(opsi) {
    A.judul('Tumbuh', 'Dana abadi & investasi');
    A.aksiKanan('<button class="ikon-b" onclick="App.pergi(\'kalkulator\')" aria-label="Kalkulator">' + A.ic('kalk') + '</button>');
    var d = A.E.tabungan();

    var h = '<div class="kartu kartu-aksen">' +
      '<div class="kpi-utama">' +
        '<div class="label">Total Dana Abadi & Investasi</div>' +
        '<div class="nilai" data-angka="' + d.ringkas.saldo + '" data-format="rp">' + A.rp(d.ringkas.saldo) + '</div>' +
        '<div class="sub">Pokok ' + A.rpPendek(d.ringkas.pokok) + ' · Imbal hasil ' + A.rpPendek(d.ringkas.imbal) +
          ' (' + A.pct(d.ringkas.imbal_pct, 1) + ')</div>' +
      '</div>' +
    '</div>';

    if (d.ringkas.target > 0) {
      var pr = Math.min(100, d.ringkas.saldo / d.ringkas.target * 100);
      h += '<div class="kartu"><div class="kartu-kepala"><div><h3>Progres Target</h3><p>Dari ' + A.rp(d.ringkas.target) + ' total target</p></div>' +
        '<b>' + A.pct(pr, 0) + '</b></div><div class="prog"><i data-prog="' + pr + '" style="width:0;background:var(--ak)"></i></div></div>';
    }

    if (!d.list.length) {
      h += '<div class="kartu">' + V.kosongKartu('shield', 'Belum ada dana abadi atau investasi',
        'Buat rekening berjenis Dana Abadi atau Investasi, lalu pindahkan dana ke sana.',
        (A.bisaMaster() ? '<button class="btn utama" onclick="Views.formRekening()">' + A.ic('plus') + 'Buat Rekening Dana Abadi</button>' : '')) + '</div>';
    } else {
      h += '<div class="seksi-judul">Dana Abadi & Investasi</div>' + d.list.map(V.kartuTarget).join('');
    }

    h += '<div class="kartu" style="margin-top:6px">' +
      '<div class="kartu-kepala"><div><h3>Kalkulator Dana</h3>' +
        '<p>Atur target, lama tercapai, dan berapa lama dana bertahan</p></div></div>' +
      '<button class="btn utama blok" onclick="App.pergi(\'kalkulator\')">' + A.ic('kalk') + 'Buka Kalkulator</button>' +
    '</div>';

    h += '<div class="info-box">' + A.ic('info') +
      '<div><b>Cara mencatat.</b> Menambah modal ke dana abadi atau investasi → gunakan <b>Pindah Dana</b>. ' +
      'Mencatat bunga, dividen, atau kenaikan nilai → catat sebagai <b>Penerimaan</b> ke rekening tersebut. ' +
      'Dengan begitu pokok dan imbal hasil terpisah otomatis.</div></div>';

    A.set(h, opsi);
  }

  V.detailTarget = function (id) {
    var idA = A.Data.idAsli(id);
    var s = A.E.tabungan().list.filter(function (x) { return x.id === id || x.id === idA; })[0];
    if (!s) return;
    var isi =
      '<div class="detail-kepala">' +
        '<div class="bulat kotak besar" style="background:' + s.warna + '">' + A.ic(s.ikon) + '</div>' +
        '<div class="detail-nilai">' + A.rp(s.saldo) + '</div>' +
        '<div class="detail-sub">' + A.esc(s.nama) + ' · ' + V.labelJenis(s.jenis) + '</div>' +
      '</div>' +
      (s.target_nominal > 0 ?
        '<div class="prog" style="margin-bottom:6px"><i data-prog="' + s.progres + '" style="width:0;background:' + s.warna + '"></i></div>' +
        '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--tx-2);margin-bottom:16px">' +
          '<span>' + A.pct(s.progres, 1) + '</span><span>Target ' + A.rp(s.target_nominal) + '</span></div>' : '') +
      '<div class="mini-stat" style="border-top:none;padding-top:0">' +
        '<div><b>' + A.rpPendek(s.setoran_pokok) + '</b><span>Setoran pokok</span></div>' +
        '<div><b class="naik">' + A.rpPendek(s.imbal_hasil) + '</b><span>Imbal hasil</span></div>' +
        '<div><b>' + A.pct(s.imbal_pct, 1) + '</b><span>Return</span></div>' +
      '</div>' +
      V.rowInfo('Sisa menuju target', s.sisa_target > 0 ? A.rp(s.sisa_target) : 'Sudah tercapai') +
      (s.target_tanggal ? V.rowInfo('Tenggat', A.tglId(s.target_tanggal, true) + (s.sisa_bulan ? ' (' + s.sisa_bulan + ' bulan lagi)' : '')) : '') +
      (s.perlu_per_bulan > 0 ? V.rowInfo('Perlu ditambah / bulan', A.rp(s.perlu_per_bulan)) : '') +
      (s.setoran_rutin > 0 ? V.rowInfo('Rencana tambahan / bulan', A.rp(s.setoran_rutin)) : '') +
      (s.proyeksi_bulan > 0 ? V.rowInfo('Perkiraan tercapai dalam', s.proyeksi_bulan + ' bulan') : '') +
      (s.imbal_hasil_pct > 0 ? V.rowInfo('Asumsi imbal hasil', A.pct(s.imbal_hasil_pct, 1) + ' per tahun') : '') +
      (s.target_nominal <= 0 ? '<div class="bantu" style="margin:10px 0">Belum ada target. ' + (A.bisaMaster() ? 'Tekan Ubah untuk mengisi target, tenggat, dan imbal hasil (opsional).' : 'Admin dapat mengisinya lewat menu Rekening.') + '</div>' : '') +
      (s.penarikan > 0 ? V.rowInfo('Total penarikan', A.rp(s.penarikan)) : '') +
      (A.bisaTulis() || A.bisaMaster() ? '<div class="tombol-dua">' +
        (A.bisaTulis() ? '<button class="btn utama" onclick="App.tutupSheet();Views.formTransaksi(null,\'PINDAH\')">' + A.ic('swap') + 'Setor</button>' : '') +
        (A.bisaMaster() ? '<button class="btn garis" onclick="App.tutupSheet();Views.formRekening(\'' + A.jsq(s.id) + '\')">' + A.ic('pensil') + 'Ubah</button>' : '') +
      '</div>' : '');

    var t = A.sheet({ judul: 'Detail Dana', isi: isi, kaki: false });
    A.hidupkanTampilan(t.querySelector('.sheet-isi'));
  };

  V.daftar('tumbuh', tumbuh);
})(Views, App);

/*==============================================================================
  V_Utang — piutang anggota & utang/DP: saldo per pihak, rincian, catat cepat.
  Piutang: KELUAR menambah (pinjaman diberikan), MASUK mengurangi (angsuran).
  Utang  : MASUK menambah (DP/pinjaman diterima), KELUAR mengurangi (pelunasan).
==============================================================================*/
(function (V, A) {
  'use strict';
  var mode = 'piutang';

  var TEKS = {
    piutang: {
      judul: 'Piutang Anggota', kelompok: 'PIUTANG', ikon: 'hand',
      baru: 'Pinjaman Baru', baruTipe: 'KELUAR', bayar: 'Catat Angsuran', bayarTipe: 'MASUK',
      kosong: 'Belum ada piutang. Catat pinjaman ke anggota sebagai Pengeluaran pada akun Piutang.',
      sisa: 'Sisa piutang'
    },
    utang: {
      judul: 'Utang & DP', kelompok: 'UTANG', ikon: 'doc',
      baru: 'Terima DP / Pinjaman', baruTipe: 'MASUK', bayar: 'Catat Pelunasan', bayarTipe: 'KELUAR',
      kosong: 'Belum ada utang atau DP. Catat uang muka yang diterima sebagai Pemasukan pada akun Utang.',
      sisa: 'Sisa utang'
    }
  };

  function akunKelompok(kel) {
    var d = A.E.kategoriList();
    d = Array.isArray(d) ? d : ((d && d.kategori) || []);
    return d.filter(function (k) { return k.kelompok === kel && k.aktif; });
  }

  function utang(opsi) {
    A.judul('Utang & Piutang', 'Pinjaman anggota & uang muka');
    A.aksiKanan('');
    var up = A.E.utangPiutang();
    var T = TEKS[mode], d = up[mode];
    var tulis = A.bisaTulis();

    var h = '<div class="segmen" id="segUtang" style="margin-bottom:14px">' +
      '<button data-m="piutang" class="' + (mode === 'piutang' ? 'aktif' : '') + '">Piutang (' + up.piutang.pihak.length + ')</button>' +
      '<button data-m="utang" class="' + (mode === 'utang' ? 'aktif' : '') + '">Utang / DP (' + up.utang.pihak.length + ')</button>' +
    '</div>';

    h += '<div class="total-bagian ' + mode + '"><span>' + T.sisa + '</span><b>' + A.rp(d.total) + '</b></div>';

    if (tulis) {
      h += '<div style="margin-bottom:14px"><button class="btn utama blok" onclick="Views.catatUtang(\'' + mode + '\',\'baru\')">' +
        A.ic('plus') + T.baru + '</button></div>';
    }

    if (!d.pihak.length) {
      h += '<div class="kartu">' + V.kosongKartu(T.ikon, 'Tidak ada saldo', T.kosong, '') + '</div>';
    } else {
      h += '<div class="seksi-judul">Per Pihak</div><div class="daftar">' + d.pihak.map(function (p, i) {
        return '<button class="baris pihak" onclick="Views.detailPihak(\'' + mode + '\',' + i + ')">' +
          '<span class="bulat kotak" style="background:' + (mode === 'piutang' ? 'var(--sys-green)' : 'var(--sys-orange)') + '">' + A.ic('orang') + '</span>' +
          '<span class="baris-tx"><b>' + A.esc(p.nama) + '</b><span>Terakhir ' + A.esc(A.tglId(p.terakhir)) + ' · ' + p.baris.length + ' catatan</span></span>' +
          '<span class="baris-nom"><b class="' + mode + '">' + A.rp(p.saldo) + '</b></span>' +
          '<span class="chev">' + A.ic('kanan') + '</span></button>';
      }).join('') + '</div>';
    }

    var kosongAkun = !akunKelompok(T.kelompok).length;
    if (kosongAkun) {
      h += '<div class="info-box awas" style="margin-top:14px">' + A.ic('awas') +
        '<div>Belum ada akun berkelompok <b>' + (mode === 'piutang' ? 'Piutang' : 'Utang') + '</b> di Bagan Akun. ' +
        (A.bisaMaster() ? 'Tambahkan di menu Bagan Akun atau isi bagan bawaan lewat Pengaturan.' : 'Minta admin menambahkannya.') + '</div></div>';
    }
    h += '<div class="info-box" style="margin-top:14px">' + A.ic('info') +
      '<div>Saldo dihitung otomatis dari transaksi pada akun ' + (mode === 'piutang' ? 'Piutang' : 'Utang') +
      ' berdasarkan nama pihak. Gunakan penulisan nama yang sama setiap kali mencatat.</div></div>';

    A.set(h, opsi);
    document.getElementById('segUtang').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-m]'); if (!b) return;
      mode = b.getAttribute('data-m');
      utang();
    });
  }

  /** Buka formulir transaksi dengan akun & arah yang sesuai. */
  V.catatUtang = function (jenis, aksi, pihak) {
    var T = TEKS[jenis];
    var akun = akunKelompok(T.kelompok);
    if (!akun.length) { A.toast('Belum ada akun ' + (jenis === 'piutang' ? 'Piutang' : 'Utang') + ' di Bagan Akun', 'galat'); return; }
    var tipe = aksi === 'baru' ? T.baruTipe : T.bayarTipe;
    A.tutupSheet();
    setTimeout(function () {
      V.formTransaksi(null, tipe, { kategori_id: akun[0].id, pihak: pihak || '' });
    }, 220);
  };

  V.detailPihak = function (jenis, idx) {
    var T = TEKS[jenis], p = A.E.utangPiutang()[jenis].pihak[idx];
    if (!p) return;
    var tulis = A.bisaTulis();
    var saldo = 0;
    var baris = p.baris.map(function (t) {
      var plus = jenis === 'utang' ? t.tipe === 'MASUK' : t.tipe === 'KELUAR';
      saldo += plus ? t.nominal : -t.nominal;
      return { t: t, plus: plus, saldo: saldo };
    }).reverse();
    var isi =
      '<div class="detail-kepala">' +
        '<div class="bulat kotak besar" style="background:' + (jenis === 'piutang' ? 'var(--sys-green)' : 'var(--sys-orange)') + '">' + A.ic('orang') + '</div>' +
        '<div class="detail-nilai">' + A.rp(p.saldo) + '</div>' +
        '<div class="detail-sub">' + A.esc(p.nama) + ' · ' + T.sisa.toLowerCase() + '</div>' +
      '</div>' +
      (tulis ? '<div class="tombol-dua" style="margin-bottom:16px">' +
        '<button class="btn utama" onclick="Views.catatUtang(\'' + jenis + '\',\'bayar\',\'' + A.jsq(p.nama) + '\')">' + A.ic('cek') + T.bayar + '</button>' +
        '<button class="btn garis" onclick="Views.catatUtang(\'' + jenis + '\',\'baru\',\'' + A.jsq(p.nama) + '\')">' + A.ic('plus') + 'Tambah</button>' +
      '</div>' : '') +
      '<div class="seksi-judul">Riwayat</div><div class="daftar riwayat-pihak">' + baris.map(function (b) {
        var t = b.t;
        return '<div class="baris" onclick="App.tutupSheet();setTimeout(function(){Views.detailTrx(\'' + A.jsq(t.id) + '\')},220)" style="cursor:pointer">' +
          '<span class="baris-tx"><b>' + (V.kodeKat(t.kategori_id) ? '<span class="kode-akun kecil">' + A.esc(V.kodeKat(t.kategori_id)) + '</span>' : '') + A.esc(t.kategori_nama || '') + '</b>' +
            '<span>' + A.esc(A.tglId(t.tanggal)) + (t.catatan ? ' · ' + A.esc(t.catatan) : '') + '</span></span>' +
          '<span class="baris-nom"><b class="' + (b.plus ? '' : 'naik') + '">' + (b.plus ? '+ ' : '− ') + A.rp(t.nominal) + '</b>' +
            '<span class="riwayat-saldo">saldo ' + A.rpPendek(b.saldo) + '</span></span></div>';
      }).join('') + '</div>';
    A.sheet({ judul: 'Rincian Pihak', isi: isi, kaki: false });
  };

  V.daftar('utang', utang);
})(Views, App);

/*==============================================================================
  V_Kalkulator — kalkulator bunga majemuk 4 mode (dihitung di browser, instan).
==============================================================================*/
(function (V, A) {
  'use strict';
  var st = V.st;
  var MODE_KALK = [
    { id:'nilai_akhir', nama:'Nilai Akhir',  tanya:'Berapa nilai dana nanti?' },
    { id:'setoran',     nama:'Tambahan',      tanya:'Harus menambah dana berapa per bulan?' },
    { id:'waktu',       nama:'Waktu',        tanya:'Berapa lama sampai target?' },
    { id:'pensiun',     nama:'Bertahan',     tanya:'Dana tahan berapa lama kalau dipakai?' }
  ];
  function kalkulator(opsi) {
    A.judul('Kalkulator', 'Proyeksi dana abadi & investasi');
    A.aksiKanan('<button class="ikon-b" onclick="App.pergi(\'tumbuh\')">' + A.ic('naik') + '</button>');
    var m = st.kalkMode;
    var v = st.kalkInput[m] || (st.kalkInput[m] = nilaiAwalKalk(m));
    var h = '';
    h += '<div class="segmen" id="segKalk" style="margin-bottom:6px">' +
      MODE_KALK.map(function (x) {
        return '<button data-m="' + x.id + '" class="' + (x.id === m ? 'aktif' : '') + '">' + x.nama + '</button>';
      }).join('') + '</div>';
    h += '<div class="bantu" style="text-align:center;margin-bottom:14px">' +
      A.esc(MODE_KALK.filter(function (x) { return x.id === m; })[0].tanya) + '</div>';
    h += '<div id="kalkHasil"></div>';
    h += '<div class="kartu"><div class="kartu-kepala"><div><h3>Asumsi</h3><p>Ubah angkanya, hasil langsung menyesuaikan</p></div></div>' +
      formKalk(m, v) + '</div>';
    h += '<div class="kartu" id="kartuGrafik"><div class="kartu-kepala"><div><h3>Grafik Pertumbuhan</h3>' +
      '<p id="grafikSub">Saldo vs setoran pokok</p></div></div><div id="chKalk"></div></div>';
    h += '<div class="kartu" id="kartuTabel"><div class="kartu-kepala"><div><h3>Rincian per Tahun</h3></div>' +
      '<button class="btn polos kecil" onclick="Views.salinTabelKalk()">' + A.ic('unduh') + 'Salin</button></div>' +
      '<div class="tabel-gulir" id="tblKalk"></div>' +
      '<div class="bantu" style="margin-top:8px">Geser tabel ke samping bila ada kolom yang belum terlihat.</div></div>';
    h += '<div class="info-box">' + A.ic('info') +
      '<div>Hasil kalkulator adalah <b>proyeksi</b> berdasarkan asumsi yang Anda isi, bukan jaminan hasil investasi. ' +
      'Imbal hasil nyata bisa naik-turun. Gunakan sebagai gambaran perencanaan, dan konsultasikan keputusan besar dengan penasihat keuangan berizin.</div></div>';
    A.set(h, opsi);
    document.getElementById('segKalk').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-m]');
      if (!b) return;
      st.kalkMode = b.getAttribute('data-m');
      kalkulator({ transisi: false });
    });
    document.querySelectorAll('#formKalk [data-k]').forEach(function (inp) {
      var jam;
      var ev = inp.type === 'checkbox' || inp.tagName === 'SELECT' ? 'change' : 'input';
      inp.addEventListener(ev, function () {
        clearTimeout(jam);
        jam = setTimeout(hitungKalk, 140);   // dihitung di browser — tidak perlu menunggu server
      });
    });
    hitungKalk();
  }
  /** Saldo dana abadi + investasi saat ini, dipakai sebagai angka awal agar langsung relevan. */
  function saldoDana() {
    try { return Math.max(0, Math.round(A.E.tabungan().ringkas.saldo)); } catch (e) { return 0; }
  }
  function nilaiAwalKalk(m) {
    var s = saldoDana();
    var v = nilaiAwalKalk0(m);
    if (s > 0) { if (m === 'pensiun') v.dana_pensiun = s; else if ('modal_awal' in v) v.modal_awal = s; }
    return v;
  }
  function nilaiAwalKalk0(m) {
    if (m === 'setoran') return { modal_awal: 0, target: 500000000, bunga_pct: 8, tahun: 10, frekuensi: 'bulanan' };
    if (m === 'waktu') return { modal_awal: 10000000, setoran: 2000000, target: 500000000, bunga_pct: 8, frekuensi: 'bulanan' };
    if (m === 'pensiun') return { dana_pensiun: 1000000000, penarikan: 8000000, bunga_pct: 6, tahun_bertahan: 25, frekuensi: 'bulanan' };
    return { modal_awal: 10000000, setoran: 2000000, bunga_pct: 8, tahun: 10, frekuensi: 'bulanan', naik_setoran_pct: 0, inflasi_pct: 0 };
  }
  function baris2(a, b) { return '<div class="g2">' + a + b + '</div>'; }
  function fUang(kunci, label, nilai, bantu, wajib) {
    return '<div class="form-grup"><label class="lbl">' + A.esc(label) +
      ' <span class="tanda ' + (wajib ? 'isi' : 'oto') + '">' + (wajib ? 'diisi' : 'opsional') + '</span></label>' +
      '<div class="input-uang"><span class="simbol">' + A.esc(A.simbol()) + '</span>' +
      '<input type="text" data-nominal data-k="' + kunci + '" value="' + (nilai ? A.pisahRibuan(nilai, 0) : '') + '" placeholder="0"></div>' +
      (bantu ? '<div class="bantu">' + bantu + '</div>' : '') + '</div>';
  }
  function fAngka(kunci, label, nilai, satuan, bantu) {
    return '<div class="form-grup"><label class="lbl">' + A.esc(label) + '</label>' +
      '<div style="position:relative"><input type="text" inputmode="decimal" data-k="' + kunci + '" value="' + A.esc(String(nilai).replace('.', ',')) + '">' +
      '<span style="position:absolute;right:14px;top:50%;transform:translateY(-50%);font-size:13px;color:var(--tx-3)">' + A.esc(satuan) + '</span></div>' +
      (bantu ? '<div class="bantu">' + bantu + '</div>' : '') + '</div>';
  }
  function fFrekuensi(nilai) {
    return '<div class="form-grup"><label class="lbl">Frekuensi setoran</label>' +
      '<select data-k="frekuensi"><option value="bulanan"' + (nilai === 'bulanan' ? ' selected' : '') + '>Bulanan</option>' +
      '<option value="tahunan"' + (nilai === 'tahunan' ? ' selected' : '') + '>Tahunan</option></select></div>';
  }
  function formKalk(m, v) {
    var h = '<div id="formKalk">';
    if (m === 'nilai_akhir') {
      h += fUang('modal_awal', 'Modal awal', v.modal_awal, 'Terisi otomatis dari saldo dana abadi & investasi Anda; boleh diubah.');
      h += fUang('setoran', 'Tambahan dana rutin', v.setoran, '', true);
      h += baris2(fAngka('bunga_pct', 'Imbal hasil / tahun', v.bunga_pct, '%'), fAngka('tahun', 'Lama', v.tahun, 'tahun'));
      h += fFrekuensi(v.frekuensi);
      h += baris2(fAngka('naik_setoran_pct', 'Kenaikan setoran / tahun', v.naik_setoran_pct || 0, '%'),
                  fAngka('inflasi_pct', 'Asumsi inflasi', v.inflasi_pct || 0, '%'));
      h += sakelarKalk('awal_periode', 'Setor di awal periode', v.awal_periode);
    } else if (m === 'setoran') {
      h += fUang('target', 'Target dana', v.target, '', true);
      h += fUang('modal_awal', 'Dana terkumpul saat ini', v.modal_awal, 'Terisi otomatis dari saldo dana abadi & investasi.');
      h += baris2(fAngka('bunga_pct', 'Imbal hasil / tahun', v.bunga_pct, '%'), fAngka('tahun', 'Dalam', v.tahun, 'tahun'));
      h += fFrekuensi(v.frekuensi);
      h += sakelarKalk('awal_periode', 'Setor di awal periode', v.awal_periode);
    } else if (m === 'waktu') {
      h += fUang('target', 'Target dana', v.target, '', true);
      h += fUang('modal_awal', 'Modal awal', v.modal_awal, '');
      h += fUang('setoran', 'Tambahan dana rutin', v.setoran, '', true);
      h += baris2(fAngka('bunga_pct', 'Imbal hasil / tahun', v.bunga_pct, '%'), '<div></div>');
      h += fFrekuensi(v.frekuensi);
    } else {
      h += fUang('dana_pensiun', 'Dana yang tersedia', v.dana_pensiun, 'Dana abadi saat mulai dipakai.', true);
      h += fUang('penarikan', 'Rencana penarikan', v.penarikan, 'Dana yang dipakai organisasi tiap periode (mis. untuk kegiatan).', true);
      h += baris2(fAngka('bunga_pct', 'Imbal hasil / tahun', v.bunga_pct, '%'),
                  fAngka('tahun_bertahan', 'Ingin bertahan', v.tahun_bertahan, 'tahun'));
      h += fFrekuensi(v.frekuensi);
    }
    h += '</div>';
    return h;
  }
  function sakelarKalk(kunci, label, nilai) {
    return '<div class="baris-form"><div class="kir"><b style="font-size:14px">' + A.esc(label) + '</b>' +
      '<span>Anuitas due — setoran masuk sebelum bunga dihitung</span></div>' +
      '<label class="sakelar"><input type="checkbox" data-k="' + kunci + '"' + (nilai ? ' checked' : '') + '><i></i></label></div>';
  }
  function bacaFormKalk() {
    var v = {};
    document.querySelectorAll('#formKalk [data-k]').forEach(function (inp) {
      var k = inp.getAttribute('data-k');
      if (inp.type === 'checkbox') v[k] = inp.checked;
      else if (inp.tagName === 'SELECT') v[k] = inp.value;
      else if (inp.hasAttribute('data-nominal')) v[k] = A.angkaBersih(inp.value);
      else v[k] = Number(String(inp.value).replace(',', '.')) || 0;
    });
    return v;
  }
  var hasilKalk = null;
  function hitungKalk() {
    var m = st.kalkMode;
    var v = bacaFormKalk();
    st.kalkInput[m] = Object.assign({}, st.kalkInput[m], v);
    v.mode = m;
    try {
      hasilKalk = A.E.kalk(v);
      tampilHasilKalk(hasilKalk);
    } catch (e) {
      document.getElementById('kalkHasil').innerHTML =
        '<div class="info-box bahaya">' + A.ic('awas') + '<div>' + A.esc(e.message) + '</div></div>';
      Charts.kosong(document.getElementById('chKalk'), 'Perbaiki angka di atas dulu.');
      document.getElementById('tblKalk').innerHTML = '';
    }
  }
  function tampilHasilKalk(d) {
    var box = document.getElementById('kalkHasil');
    var h = '';
    if (d.mode === 'nilai_akhir') {
      h = kartuHasil('Nilai akhir', A.rp(d.nilai_akhir), d.ringkas, [
        ['Modal + setoran', A.rpPendek(d.total_pokok)],
        ['Hasil bunga', A.rpPendek(d.total_bunga)],
        ['Porsi bunga · ' + String(d.lipat).replace('.', ',') + '× lipat', A.pct(d.porsi_bunga, 0)]
      ]);
      if (d.input.inflasi_pct > 0) {
        h += '<div class="info-box awas">' + A.ic('awas') + '<div>Dengan inflasi ' + A.pct(d.input.inflasi_pct, 1) +
          ' per tahun, daya beli ' + A.rp(d.nilai_akhir) + ' itu setara <b>' + A.rp(d.nilai_riil) + '</b> uang hari ini.</div></div>';
      }
    } else if (d.mode === 'setoran') {
      h = kartuHasil('Perlu disisihkan per ' + (d.input.m === 1 ? 'tahun' : 'bulan'), A.rp(d.setoran_perlu), d.ringkas, [
        ['Total setoran', A.rpPendek(d.total_setoran)],
        ['Dibantu bunga', A.rpPendek(d.total_bunga)],
        ['Tanpa bunga', A.rpPendek(d.setoran_tanpa_bunga)]
      ]);
      if (d.hemat_karena_bunga > 0) {
        h += '<div class="info-box">' + A.ic('kilau') + '<div>Bunga majemuk menghemat setoran Anda sekitar <b>' +
          A.rp(d.hemat_karena_bunga) + '</b> per ' + (d.input.m === 1 ? 'tahun' : 'bulan') + '.</div></div>';
      }
    } else if (d.mode === 'waktu') {
      h = kartuHasil('Target tercapai dalam', d.label, d.ringkas, [
        ['Saldo akhir', A.rpPendek(d.saldo_akhir)],
        ['Total setoran', A.rpPendek(d.total_setoran)],
        ['Hasil bunga', A.rpPendek(d.total_bunga)]
      ]);
      if (d.lebih_cepat) {
        h += '<div class="info-box">' + A.ic('kilau') + '<div>Tanpa bunga, target yang sama baru tercapai dalam <b>' +
          A.esc(d.label_tanpa_bunga) + '</b> — bunga majemuk mempercepat <b>' + A.esc(d.lebih_cepat) + '</b>.</div></div>';
      }
    } else {
      h = kartuHasil('Dana bertahan', d.label_bertahan, d.ringkas, [
        ['Penarikan aman ' + d.tahun_target + ' th', A.rpPendek(d.penarikan_aman)],
        ['Agar tak pernah habis', A.rpPendek(d.penarikan_abadi)],
        [d.abadi ? 'Imbal hasil / periode' : 'Total yang ditarik',
         A.rpPendek(d.abadi ? d.imbal_per_periode : d.total_ditarik)]
      ]);
      if (d.abadi) {
        h += '<div class="info-box">' + A.ic('cek') + '<div>Penarikan Anda masih di bawah imbal hasil, sehingga dana pokok tetap utuh.</div></div>';
      } else if (d.penarikan > d.penarikan_aman && d.penarikan_aman > 0) {
        h += '<div class="info-box awas">' + A.ic('awas') + '<div>Agar bertahan ' + d.tahun_target +
          ' tahun, penarikan maksimal sekitar <b>' + A.rp(d.penarikan_aman) + '</b> per ' +
          (d.input.m === 1 ? 'tahun' : 'bulan') + '.</div></div>';
      }
    }
    box.innerHTML = h;
    A.hidupkanTampilan(box);
    var el = document.getElementById('chKalk');
    if (d.mode === 'pensiun') Charts.garis(el, d.seri);
    else Charts.area(el, d.seri);
    var sub = document.getElementById('grafikSub');
    if (sub) sub.textContent = d.mode === 'pensiun' ? 'Sisa dana dari tahun ke tahun' : 'Saldo vs setoran pokok';
    tabelKalk(d);
  }
  function kartuHasil(cap, val, ket, pecah) {
    return '<div class="kalk-hasil">' +
      '<div class="cap">' + A.esc(cap) + '</div>' +
      '<div class="val">' + A.esc(val) + '</div>' +
      '<div class="ket">' + A.esc(ket || '') + '</div>' +
      '<div class="kalk-pecah">' + pecah.map(function (p) {
        return '<div><b>' + A.esc(p[1]) + '</b><span>' + A.esc(p[0]) + '</span></div>';
      }).join('') + '</div>' +
    '</div>';
  }
  function tabelKalk(d) {
    var el = document.getElementById('tblKalk');
    if (!el) return;
    var t = d.tabel || [];
    if (!t.length) {
      el.innerHTML = '<div style="padding:16px 0;color:var(--tx-2);font-size:13.5px;text-align:center">Tidak ada rincian untuk mode ini.</div>';
      return;
    }
    var pensiun = d.mode === 'pensiun';
    el.innerHTML = '<table class="tbl"><thead><tr>' +
      '<th>Tahun</th><th>Saldo Awal</th>' +
      (pensiun ? '<th>Imbal Hasil</th><th>Penarikan</th>' : '<th>Setoran</th><th>Bunga</th>') +
      '<th>Saldo Akhir</th></tr></thead><tbody>' +
      t.map(function (r) {
        return '<tr><td>' + r.tahun + '</td><td>' + A.rp(r.saldo_awal, true) + '</td>' +
          (pensiun ? '<td class="naik">' + A.rp(r.bunga, true) + '</td><td class="turun">' + A.rp(r.penarikan, true) + '</td>'
                   : '<td>' + A.rp(r.setoran, true) + '</td><td class="naik">' + A.rp(r.bunga, true) + '</td>') +
          '<td><b>' + A.rp(r.saldo_akhir, true) + '</b></td></tr>';
      }).join('') + '</tbody></table>';
  }
  V.salinTabelKalk = function () {
    if (!hasilKalk || !hasilKalk.tabel || !hasilKalk.tabel.length) { A.toast('Belum ada tabel', 'galat'); return; }
    var pensiun = hasilKalk.mode === 'pensiun';
    var head = pensiun ? 'Tahun;Saldo Awal;Imbal Hasil;Penarikan;Saldo Akhir' : 'Tahun;Saldo Awal;Setoran;Bunga;Saldo Akhir';
    var csv = [head].concat(hasilKalk.tabel.map(function (r) {
      return [r.tahun, r.saldo_awal, pensiun ? r.bunga : r.setoran, pensiun ? r.penarikan : r.bunga, r.saldo_akhir].join(';');
    })).join('\n');
    A.unduhCsv('uangku-proyeksi-' + hasilKalk.mode + '.csv', csv);
  };
  V.daftar('kalkulator', kalkulator);
})(Views, App);

/*==============================================================================
  V_Laporan — Aktivitas (surplus/defisit), Jurnal Kas, Buku Besar, Neraca.
  Semua dihitung di browser dari data transaksi, untuk rentang tanggal bebas.
  Setiap laporan dibentuk sebagai "model tabel" lalu dipakai bersama oleh
  tampilan layar, unduh spreadsheet/CSV, gambar PNG, PDF, dan cetak.
==============================================================================*/
(function (V, A) {
  'use strict';
  var st = V.st;
  var KREDIT_NORMAL = { PENDAPATAN: 1, UTANG: 1, ASET_NETO: 1 };
  var TAB = [['aktivitas', 'Aktivitas'], ['jurnal', 'Jurnal Kas'], ['besar', 'Buku Besar'], ['neraca', 'Neraca']];

  /* ------------------------------ Gaya laporan ----------------------------- */
  var LAP_CSS =
    '.lap-doc{font-family:-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--tx,#111);font-size:13px;line-height:1.45}' +
    '.lap-doc h2{margin:0;font-size:18px;letter-spacing:-.3px}' +
    '.lap-doc .lap-org{font-size:12px;color:var(--tx-2,#555);margin-bottom:2px}' +
    '.lap-doc .lap-sub{font-size:12.5px;color:var(--tx-2,#555);margin:3px 0 12px}' +
    '.lap-doc table{width:100%;border-collapse:collapse}' +
    '.lap-doc th,.lap-doc td{padding:6px 8px;border-bottom:1px solid var(--sep,#d9d9de);text-align:left;vertical-align:top}' +
    '.lap-doc th{font-size:11px;text-transform:uppercase;letter-spacing:.3px;color:var(--tx-2,#555);border-bottom:2px solid var(--tx-2,#555);white-space:nowrap}' +
    '.lap-doc .kn{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '.lap-doc tr.kepala td{font-weight:700;background:var(--fill,#f2f2f7);border-top:1px solid var(--sep,#d9d9de)}' +
    '.lap-doc tr.total td{font-weight:700;border-top:2px solid var(--tx-2,#555)}' +
    '.lap-doc tr.sub td{font-weight:600}' +
    '.lap-doc tr.awal td{font-style:italic;color:var(--tx-2,#555)}' +
    '.lap-doc .lap-cat{margin-top:10px;font-size:11.5px;color:var(--tx-2,#555)}' +
    '.lap-gulir{overflow-x:auto;-webkit-overflow-scrolling:touch}' +
    '#cetakRoot{display:none}' +
    '@media print{body>*:not(#cetakRoot){display:none!important}' +
    'html,body{background:#fff!important}' +
    '#cetakRoot{display:block!important;--tx:#111;--tx-2:#555;--sep:#ccc;--fill:#eee;color:#111;background:#fff;padding:0}' +
    '#cetakRoot .lap-doc th,#cetakRoot .lap-doc td{padding:4px 6px}' +
    '@page{margin:14mm}}';

  var CSS_GAMBAR = LAP_CSS.split('#cetakRoot{display:none}')[0];

  function pasangCss() {
    if (document.getElementById('lapCss')) return;
    var s = document.createElement('style');
    s.id = 'lapCss'; s.textContent = LAP_CSS;
    document.head.appendChild(s);
  }

  /* ------------------------------ Utilitas -------------------------------- */
  function b2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  function namaOrg() { var s = A.Store.setting || {}; return s.pemilik || s.app_nama || 'Organisasi'; }
  function tgl(s) { return A.tglId(s, true); }
  function awalBulan(p) { return p + '-01'; }
  function akhirBulan(p) {
    var y = Number(p.substring(0, 4)), m = Number(p.substring(5, 7));
    return p + '-' + String(new Date(y, m, 0).getDate()).padStart(2, '0');
  }
  function kronologis() {
    var a = A.E.trxRapi().slice().reverse();      // lama → baru
    return a.map(function (t, i) { return { t: t, i: i }; })
      .sort(function (x, y) { return x.t.tanggal !== y.t.tanggal ? (x.t.tanggal < y.t.tanggal ? -1 : 1) : x.i - y.i; })
      .map(function (x) { return x.t; });
  }
  /** Pengaruh transaksi pada kas: semua rekening (rid kosong) atau satu rekening. */
  function delta(t, rid) {
    if (!rid) {
      if (t.tipe === 'MASUK') return t.nominal;
      if (t.tipe === 'KELUAR') return -(t.nominal + t.biaya_admin);
      return -t.biaya_admin;
    }
    if (t.tipe === 'MASUK') return t.rekening_id === rid ? t.nominal : 0;
    if (t.tipe === 'KELUAR') return t.rekening_id === rid ? -(t.nominal + t.biaya_admin) : 0;
    var d = 0;
    if (t.rekening_id === rid) d -= (t.nominal + t.biaya_admin);
    if (t.rekening_tujuan_id === rid) d += t.nominal;
    return d;
  }
  function saldoAwalRek(rid) {
    var r = A.E.rekeningSaldo(), s = 0;
    r.forEach(function (x) { if (!rid || x.id === rid) s += x.saldo_awal; });
    return s;
  }
  function akunBerurut() {
    var d = A.E.kategoriList();
    return Array.isArray(d) ? d : ((d && d.kategori) || []);
  }
  function labelAkun(k) { return (k.kode ? k.kode + ' — ' : '') + k.nama; }
  function namaKel(k) { var x = A.E.KELOMPOK && A.E.KELOMPOK[k]; return (x && x.nama) || k; }

  /* ------------------------------ Model laporan ---------------------------- */
  /* Model: { judul, sub, kolom:[{t,n}], baris:[{c:[...], k:kelas}], catatan } ; n = rata kanan */

  function modelAktivitas(dari, sampai) {
    var km = A.E.katMap(), nilai = {}, admin = 0;
    kronologis().forEach(function (t) {
      if (t.tanggal < dari || t.tanggal > sampai) return;
      admin += t.biaya_admin;
      if (t.tipe === 'PINDAH') return;
      var k = km[t.kategori_id];
      if (!k) return;
      if (k.kelompok === 'PENDAPATAN') nilai[k.id] = (nilai[k.id] || 0) + (t.tipe === 'MASUK' ? t.nominal : -t.nominal);
      else if (k.kelompok === 'BEBAN') nilai[k.id] = (nilai[k.id] || 0) + (t.tipe === 'KELUAR' ? t.nominal : -t.nominal);
    });
    var akun = akunBerurut(), baris = [], tp = 0, tb = 0;
    function bagian(kel, judul) {
      baris.push({ c: [judul, ''], k: 'kepala' });
      var tot = 0, ada = false;
      akun.forEach(function (k) {
        if (k.kelompok !== kel || !nilai[k.id]) return;
        ada = true; tot += nilai[k.id];
        baris.push({ c: [new Array((Number(k.level) || 0) + 1).join(' ') + labelAkun(k), b2(nilai[k.id])] });
      });
      if (kel === 'BEBAN' && admin > 0) { ada = true; tot += admin; baris.push({ c: ['Biaya administrasi transfer', b2(admin)] }); }
      if (!ada) baris.push({ c: ['(tidak ada)', ''], k: 'awal' });
      baris.push({ c: ['Total ' + judul, b2(tot)], k: 'sub' });
      return tot;
    }
    tp = bagian('PENDAPATAN', 'Pendapatan');
    tb = bagian('BEBAN', 'Beban');
    baris.push({ c: [(tp - tb) >= 0 ? 'SURPLUS' : 'DEFISIT', b2(tp - tb)], k: 'total' });
    return {
      judul: 'Laporan Aktivitas', sub: 'Periode ' + tgl(dari) + ' s.d. ' + tgl(sampai),
      kolom: [{ t: 'Uraian' }, { t: 'Jumlah', n: 1 }], baris: baris,
      ringkas: { pendapatan: tp, beban: tb, surplus: tp - tb }
    };
  }

  function modelJurnal(dari, sampai, rid, kid) {
    var semua = kronologis(), saldo = saldoAwalRek(rid), km = A.E.katMap();
    var rm = A.E.rekMap();
    var pakaiSaldo = !kid;
    semua.forEach(function (t) { if (t.tanggal < dari) saldo += delta(t, rid); });
    var baris = [], masuk = 0, keluar = 0, n = 0;
    if (pakaiSaldo) baris.push({ c: [dari, '', 'Saldo awal', '', '', '', b2(saldo)], k: 'awal' });
    semua.forEach(function (t) {
      if (t.tanggal < dari || t.tanggal > sampai) return;
      if (kid && t.kategori_id !== kid) return;
      if (rid && t.rekening_id !== rid && t.rekening_tujuan_id !== rid) return;
      var d = delta(t, rid);
      var uraian;
      if (t.tipe === 'PINDAH') uraian = 'Pindah dana: ' + t.rekening_nama + ' → ' + t.rekening_tujuan_nama;
      else uraian = (t.kategori_kode ? t.kategori_kode + ' ' : '') + t.kategori_nama;
      if (t.pihak) uraian += ' · ' + t.pihak;
      if (t.catatan) uraian += ' — ' + t.catatan;
      var rek = t.tipe === 'PINDAH' ? (rid && t.rekening_tujuan_id === rid ? t.rekening_tujuan_nama : t.rekening_nama) : t.rekening_nama;
      var pm = '', pg = '';
      if (kid) { if (t.tipe === 'MASUK') pm = t.nominal; else pg = t.nominal; }
      else if (d > 0) pm = d; else if (d < 0) pg = -d; else if (t.tipe === 'PINDAH') pm = '';
      if (pm !== '') masuk += pm;
      if (pg !== '') keluar += pg;
      saldo += d; n++;
      baris.push({ c: [t.tanggal, String(t.id).replace(/^tmp_/, ''), uraian, rek, pm === '' ? '' : b2(pm), pg === '' ? '' : b2(pg), pakaiSaldo ? b2(saldo) : ''] });
    });
    if (!n) baris.push({ c: ['', '', 'Tidak ada transaksi pada periode ini.', '', '', '', ''], k: 'awal' });
    baris.push({ c: ['', '', 'Jumlah', '', b2(masuk), b2(keluar), pakaiSaldo ? b2(saldo) : ''], k: 'total' });
    var ket = [];
    if (rid && rm[rid]) ket.push('Rekening: ' + rm[rid].nama);
    if (kid && km[kid]) ket.push('Akun: ' + labelAkun(km[kid]));
    return {
      judul: 'Jurnal Kas', sub: 'Periode ' + tgl(dari) + ' s.d. ' + tgl(sampai) + (ket.length ? ' · ' + ket.join(' · ') : ''),
      kolom: [{ t: 'Tanggal' }, { t: 'No.' }, { t: 'Uraian' }, { t: 'Rekening' }, { t: 'Penerimaan', n: 1 }, { t: 'Pengeluaran', n: 1 }, { t: pakaiSaldo ? 'Saldo' : '', n: 1 }],
      baris: baris, lebarMin: 760
    };
  }

  function modelBesar(dari, sampai, kid) {
    var km = A.E.katMap(), per = {}, awal = {};
    kronologis().forEach(function (t) {
      if (t.tipe === 'PINDAH' || !km[t.kategori_id]) return;
      var k = km[t.kategori_id];
      if (kid && k.id !== kid) return;
      var neraca = k.kelompok !== 'PENDAPATAN' && k.kelompok !== 'BEBAN';
      if (t.tanggal < dari) {
        if (neraca) awal[k.id] = (awal[k.id] || 0) + (t.tipe === 'KELUAR' ? t.nominal : -t.nominal);   // + = debit
        return;
      }
      if (t.tanggal > sampai) return;
      (per[k.id] = per[k.id] || []).push(t);
    });
    var baris = [], ada = false;
    akunBerurut().forEach(function (k) {
      var list = per[k.id] || [], a0 = awal[k.id] || 0;
      if (kid ? k.id !== kid : (!list.length && !a0)) return;
      ada = true;
      var kn = !!KREDIT_NORMAL[k.kelompok];
      var s = kn ? -a0 : a0, deb = 0, kre = 0;
      baris.push({ c: [labelAkun(k) + '  (' + namaKel(k.kelompok) + ')', '', '', '', ''], k: 'kepala' });
      if (k.kelompok !== 'PENDAPATAN' && k.kelompok !== 'BEBAN') baris.push({ c: [dari, 'Saldo awal', '', '', b2(s)], k: 'awal' });
      list.forEach(function (t) {
        var d = t.tipe === 'KELUAR' ? t.nominal : 0, c = t.tipe === 'MASUK' ? t.nominal : 0;
        deb += d; kre += c; s += kn ? (c - d) : (d - c);
        baris.push({ c: [t.tanggal, (t.pihak ? t.pihak + (t.catatan ? ' — ' : '') : '') + (t.catatan || '') || t.rekening_nama,
          d ? b2(d) : '', c ? b2(c) : '', b2(s)] });
      });
      baris.push({ c: ['', 'Jumlah / saldo akhir', b2(deb), b2(kre), b2(s)], k: 'sub' });
    });
    if (!ada) baris.push({ c: ['', 'Tidak ada data pada periode ini.', '', '', ''], k: 'awal' });
    return {
      judul: 'Buku Besar', sub: 'Periode ' + tgl(dari) + ' s.d. ' + tgl(sampai) + (kid && km[kid] ? ' · ' + labelAkun(km[kid]) : ''),
      kolom: [{ t: 'Tanggal' }, { t: 'Keterangan' }, { t: 'Debit', n: 1 }, { t: 'Kredit', n: 1 }, { t: 'Saldo', n: 1 }],
      baris: baris, lebarMin: 620,
      catatan: 'Pengeluaran dicatat di sisi Debit dan penerimaan di sisi Kredit pada akun lawannya; saldo mengikuti sifat normal akun.'
    };
  }

  function modelNeraca(sampai) {
    var km = A.E.katMap(), rek = A.E.rekeningSaldo();
    var mutRek = {}, nAkun = {}, surplus = 0, admin = 0;
    rek.forEach(function (r) { mutRek[r.id] = r.saldo_awal; });
    kronologis().forEach(function (t) {
      if (t.tanggal > sampai) return;
      admin += t.biaya_admin;
      if (t.tipe === 'MASUK') mutRek[t.rekening_id] = (mutRek[t.rekening_id] || 0) + t.nominal;
      else if (t.tipe === 'KELUAR') mutRek[t.rekening_id] = (mutRek[t.rekening_id] || 0) - (t.nominal + t.biaya_admin);
      else {
        mutRek[t.rekening_id] = (mutRek[t.rekening_id] || 0) - (t.nominal + t.biaya_admin);
        mutRek[t.rekening_tujuan_id] = (mutRek[t.rekening_tujuan_id] || 0) + t.nominal;
        return;
      }
      var k = km[t.kategori_id]; if (!k) return;
      var m = t.tipe === 'MASUK' ? t.nominal : -t.nominal;      // + = uang masuk
      nAkun[k.id] = (nAkun[k.id] || 0) + m;
      if (k.kelompok === 'PENDAPATAN' || k.kelompok === 'BEBAN') surplus += m;
    });
    surplus -= admin;
    var baris = [], simp = { TABUNGAN: 1, INVESTASI: 1, DANA_ABADI: 1 };
    var kas = 0, abadi = 0, awalTot = 0;
    var bKas = [], bAbadi = [];
    rek.forEach(function (r) {
      var s = b2(mutRek[r.id] || 0); awalTot += r.saldo_awal;
      if (!s && !r.aktif) return;
      (simp[r.jenis] ? bAbadi : bKas).push({ c: [' ' + r.nama, b2(s)] });
      if (simp[r.jenis]) abadi += s; else kas += s;
    });
    var akun = akunBerurut();
    function daftarAkun(kel, tanda) {
      var out = [], tot = 0;
      akun.forEach(function (k) {
        if (k.kelompok !== kel || !nAkun[k.id]) return;
        var v = b2(tanda * nAkun[k.id]); tot += v;
        out.push({ c: [' ' + labelAkun(k), v] });
      });
      return { baris: out, total: tot };
    }
    var piu = daftarAkun('PIUTANG', -1), lain = daftarAkun('ASET', -1), utg = daftarAkun('UTANG', 1), neto = daftarAkun('ASET_NETO', 1);
    var totAset = kas + abadi + piu.total + lain.total;
    baris.push({ c: ['ASET', ''], k: 'kepala' });
    baris.push({ c: ['Kas & bank', b2(kas)], k: 'sub' }); Array.prototype.push.apply(baris, bKas);
    baris.push({ c: ['Dana abadi & investasi', b2(abadi)], k: 'sub' }); Array.prototype.push.apply(baris, bAbadi);
    if (piu.baris.length) { baris.push({ c: ['Piutang', b2(piu.total)], k: 'sub' }); Array.prototype.push.apply(baris, piu.baris); }
    if (lain.baris.length) { baris.push({ c: ['Aset lain', b2(lain.total)], k: 'sub' }); Array.prototype.push.apply(baris, lain.baris); }
    baris.push({ c: ['TOTAL ASET', b2(totAset)], k: 'total' });
    baris.push({ c: ['LIABILITAS', ''], k: 'kepala' });
    if (utg.baris.length) Array.prototype.push.apply(baris, utg.baris); else baris.push({ c: [' (tidak ada)', ''], k: 'awal' });
    baris.push({ c: ['Total Liabilitas', b2(utg.total)], k: 'sub' });
    baris.push({ c: ['ASET NETO', ''], k: 'kepala' });
    baris.push({ c: [' Saldo awal', b2(awalTot)] });
    Array.prototype.push.apply(baris, neto.baris);
    baris.push({ c: [' Surplus / (defisit) kumulatif', b2(surplus)] });
    var totNeto = awalTot + neto.total + surplus;
    baris.push({ c: ['Total Aset Neto', b2(totNeto)], k: 'sub' });
    baris.push({ c: ['TOTAL LIABILITAS & ASET NETO', b2(utg.total + totNeto)], k: 'total' });
    var seimbang = Math.abs(totAset - (utg.total + totNeto)) < 0.01;
    return {
      judul: 'Neraca', sub: 'Per ' + tgl(sampai),
      kolom: [{ t: 'Uraian' }, { t: 'Jumlah', n: 1 }], baris: baris,
      catatan: seimbang ? 'Neraca seimbang.' : 'Perhatian: neraca belum seimbang (selisih ' + A.rp(totAset - (utg.total + totNeto)) + '). Periksa akun yang dipakai pada transaksi.'
    };
  }

  /* ------------------------------ Render model ----------------------------- */
  function sel(c, kolom, i) {
    var n = kolom[i] && kolom[i].n;
    var teks = typeof c === 'number' ? A.rp(c, true) : A.esc(c === null || c === undefined ? '' : c);
    var tg = typeof c === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c);
    if (tg) teks = A.esc(A.tglId(c));
    return '<td' + (n ? ' class="kn"' : '') + (tg ? ' style="white-space:nowrap"' : '') + '>' + teks + '</td>';
  }
  function htmlModel(m) {
    var h = '<div class="lap-doc"><div class="lap-org">' + A.esc(namaOrg()) + '</div><h2>' + A.esc(m.judul) + '</h2>' +
      '<div class="lap-sub">' + A.esc(m.sub) + '</div>' +
      '<div class="lap-gulir"><table' + (m.lebarMin ? ' style="min-width:' + m.lebarMin + 'px"' : '') + '><thead><tr>' +
      m.kolom.map(function (k) { return '<th' + (k.n ? ' class="kn"' : '') + '>' + A.esc(k.t) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      m.baris.map(function (b) {
        var k = b.k || '';
        if (k === 'kepala' && b.c.length && b.c.slice(1).every(function (x) { return x === ''; })) {
          return '<tr class="kepala"><td colspan="' + m.kolom.length + '">' + A.esc(b.c[0]) + '</td></tr>';
        }
        return '<tr class="' + k + '">' + b.c.map(function (c, i) { return sel(c, m.kolom, i); }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>' +
      (m.catatan ? '<div class="lap-cat">' + A.esc(m.catatan) + '</div>' : '') +
      '<div class="lap-cat">Dicetak ' + A.esc(A.tglId(A.hariIni(), true)) + '</div></div>';
    return h;
  }
  function teksSel(c) { return c === null || c === undefined ? '' : c; }

  /* -------------------------------- Unduh --------------------------------- */
  function namaBerkas(m, ext) {
    return '' + m.judul.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + A.hariIni() + '.' + ext;
  }
  function unduhBlob(blob, nama) {
    try {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = nama;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
      A.toast('Berkas diunduh', 'sukses');
    } catch (e) { A.toast('Gagal mengunduh berkas', 'galat'); }
  }
  function csvModel(m) {
    function s(v) { v = String(teksSel(v)); return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var rows = [[namaOrg()], [m.judul], [m.sub], [], m.kolom.map(function (k) { return k.t; })]
      .concat(m.baris.map(function (b) { return b.c.map(function (x) { return typeof x === 'string' ? x.replace(/^ +/, '') : x; }); }));
    return rows.map(function (r) { return r.map(s).join(';'); }).join('\n');
  }
  function xlsModel(m) {
    var h = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body>' +
      '<table border="1"><tr><td colspan="' + m.kolom.length + '"><b>' + A.esc(namaOrg()) + '</b></td></tr>' +
      '<tr><td colspan="' + m.kolom.length + '"><b>' + A.esc(m.judul) + '</b></td></tr>' +
      '<tr><td colspan="' + m.kolom.length + '">' + A.esc(m.sub) + '</td></tr>' +
      '<tr>' + m.kolom.map(function (k) { return '<th>' + A.esc(k.t) + '</th>'; }).join('') + '</tr>' +
      m.baris.map(function (b) {
        var tebal = b.k === 'kepala' || b.k === 'total' || b.k === 'sub';
        return '<tr>' + b.c.map(function (c) {
          var v = typeof c === 'string' ? c.replace(/^ +/, '') : c;
          var isi = typeof v === 'number' ? String(v) : A.esc(teksSel(v));
          return '<td' + (typeof v === 'number' ? ' x:num' : '') + '>' + (tebal ? '<b>' + isi + '</b>' : isi) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</table></body></html>';
    return h;
  }
  function gambarModel(m) {
    var lebar = Math.max(m.lebarMin || 0, 720) + 48;
    // Ukur dulu di luar layar, tetapi yang diserialisasi adalah salinan TANPA posisi di luar layar
    // (kalau tidak, isi gambar ikut tergeser keluar bingkai dan hasilnya putih kosong).
    var ukur = document.createElement('div');
    ukur.style.cssText = 'position:fixed;left:-99999px;top:0;width:' + lebar + 'px;box-sizing:border-box;background:#fff;padding:24px';
    ukur.innerHTML = '' + htmlModel(m);
    document.body.appendChild(ukur);
    var tinggi = Math.ceil(ukur.getBoundingClientRect().height);
    ukur.remove();
    var isi = '<div xmlns="http://www.w3.org/1999/xhtml" style="width:' + lebar + 'px;box-sizing:border-box;background:#fff;padding:24px;color:#111">' +
      '' + xhtmlAman(htmlModel(m)) + '</div>';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + lebar + '" height="' + tinggi + '" viewBox="0 0 ' + lebar + ' ' + tinggi + '">' +
      '<rect width="100%" height="100%" fill="#ffffff"/>' +
      '<foreignObject x="0" y="0" width="' + lebar + '" height="' + tinggi + '">' + isi + '</foreignObject></svg>';
    var img = new Image();
    img.onload = function () {
      try {
        var sk = 2, cv = document.createElement('canvas');
        cv.width = lebar * sk; cv.height = tinggi * sk;
        var cx = cv.getContext('2d');
        cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
        cx.scale(sk, sk); cx.drawImage(img, 0, 0);
        cv.toBlob(function (b) { if (b) unduhBlob(b, namaBerkas(m, 'png')); else A.toast('Gambar gagal dibuat. Gunakan PDF / Cetak.', 'galat', 5200); }, 'image/png');
      } catch (e) { A.toast('Peramban tidak mengizinkan membuat gambar. Gunakan PDF / Cetak.', 'galat', 5200); }
    };
    img.onerror = function () { A.toast('Gambar gagal dibuat. Gunakan PDF / Cetak.', 'galat', 5200); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  /** Ubah HTML laporan menjadi XHTML yang sah (tag kosong ditutup, entitas HTML diganti) untuk SVG. */
  function xhtmlAman(html) {
    var t = document.createElement('div');
    t.innerHTML = html;
    return new XMLSerializer().serializeToString(t).replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '');
  }
  function cetakModel(m) {
    var lama = document.getElementById('cetakRoot');
    if (lama) lama.remove();
    var r = document.createElement('div');
    r.id = 'cetakRoot'; r.innerHTML = htmlModel(m);
    document.body.appendChild(r);
    var bersih = function () { var x = document.getElementById('cetakRoot'); if (x) x.remove(); window.removeEventListener('afterprint', bersih); };
    window.addEventListener('afterprint', bersih);
    setTimeout(function () { try { window.print(); } catch (e) { A.toast('Cetak tidak tersedia di peramban ini', 'galat'); bersih(); } }, 60);
  }

  V.unduhLaporan = function (jenis) {
    var m = V._lapModel;
    if (!m) return;
    if (jenis === 'csv') unduhBlob(new Blob(['﻿' + csvModel(m)], { type: 'text/csv;charset=utf-8;' }), namaBerkas(m, 'csv'));
    else if (jenis === 'xls') unduhBlob(new Blob(['﻿' + xlsModel(m)], { type: 'application/vnd.ms-excel;charset=utf-8;' }), namaBerkas(m, 'xls'));
    else if (jenis === 'png') gambarModel(m);
    else if (jenis === 'pdf') { A.toast('Pilih "Simpan sebagai PDF" pada jendela cetak', '', 4200); cetakModel(m); }
    else cetakModel(m);
  };

  /* -------------------------------- Halaman ------------------------------- */
  function rentang() {
    var p = st.periode || A.periodeKini();
    if (!st.lapDari) st.lapDari = awalBulan(p);
    if (!st.lapSampai) st.lapSampai = akhirBulan(p);
    if (!st.lapTab) st.lapTab = 'aktivitas';
    if (st.lapRek === undefined) st.lapRek = '';
    if (st.lapAkun === undefined) st.lapAkun = '';
  }
  function setRentang(dari, sampai) { st.lapDari = dari; st.lapSampai = sampai; }

  function laporan(opsi) {
    pasangCss();
    rentang();
    A.judul('Laporan', 'Aktivitas, jurnal, buku besar, neraca');
    A.aksiKanan('');
    var tab = st.lapTab;

    var h = '<div class="segmen" id="segLap" style="margin-bottom:14px">' + TAB.map(function (t) {
      return '<button data-t="' + t[0] + '" class="' + (tab === t[0] ? 'aktif' : '') + '">' + t[1] + '</button>';
    }).join('') + '</div>';

    var th = A.hariIni().substring(0, 4), pk = A.periodeKini();
    h += '<div class="kartu"><div class="chip-baris" id="chipRentang" style="margin-bottom:10px">' +
      V.chip('bulan', 'Bulan ini', false, 'data-r') + V.chip('lalu', 'Bulan lalu', false, 'data-r') +
      V.chip('tahun', 'Tahun ' + th, false, 'data-r') + V.chip('semua', 'Semua', false, 'data-r') + '</div>' +
      '<div class="g2">' +
        (tab === 'neraca'
          ? '<div class="form-grup" style="margin:0"><label class="lbl">Per tanggal</label><input type="date" id="lapSampai" value="' + A.esc(st.lapSampai) + '"></div>'
          : '<div class="form-grup" style="margin:0"><label class="lbl">Dari</label><input type="date" id="lapDari" value="' + A.esc(st.lapDari) + '"></div>' +
            '<div class="form-grup" style="margin:0"><label class="lbl">Sampai</label><input type="date" id="lapSampai" value="' + A.esc(st.lapSampai) + '"></div>') +
      '</div>';

    if (tab === 'jurnal') {
      h += '<div class="g2" style="margin-top:10px"><div class="form-grup" style="margin:0"><label class="lbl">Rekening</label><select id="lapRek"><option value="">Semua rekening</option>' +
        A.E.rekeningSaldo().map(function (r) { return '<option value="' + A.esc(r.id) + '"' + (r.id === st.lapRek ? ' selected' : '') + '>' + A.esc(r.nama) + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-grup" style="margin:0"><label class="lbl">Akun</label><select id="lapAkun"><option value="">Semua akun</option>' + opsiAkun(st.lapAkun, ['PENDAPATAN', 'BEBAN', 'PIUTANG', 'UTANG', 'ASET', 'ASET_NETO']) + '</select></div></div>';
    } else if (tab === 'besar') {
      h += '<div class="form-grup" style="margin:10px 0 0"><label class="lbl">Akun</label><select id="lapAkun"><option value="">Semua akun yang bergerak</option>' +
        opsiAkun(st.lapAkun, ['ASET', 'PIUTANG', 'UTANG', 'ASET_NETO', 'PENDAPATAN', 'BEBAN']) + '</select></div>';
    }
    h += '</div>';

    var m, dari = st.lapDari, sampai = st.lapSampai;
    if (dari > sampai && tab !== 'neraca') {
      h += '<div class="info-box awas">' + A.ic('awas') + '<div>Tanggal awal tidak boleh setelah tanggal akhir.</div></div>';
      V._lapModel = null;
      A.set(h, opsi); pasangPendengar(); return;
    }
    if (tab === 'aktivitas') m = modelAktivitas(dari, sampai);
    else if (tab === 'jurnal') m = modelJurnal(dari, sampai, st.lapRek, st.lapAkun);
    else if (tab === 'besar') m = modelBesar(dari, sampai, st.lapAkun);
    else m = modelNeraca(sampai);
    V._lapModel = m;

    if (tab === 'aktivitas') {
      var r = m.ringkas;
      h += '<div class="g3" style="margin-bottom:14px">' +
        V.ubin('Pendapatan', r.pendapatan, '', 'naik', 'masuk') +
        V.ubin('Beban', r.beban, '', 'turun', 'keluar') +
        V.ubin(r.surplus >= 0 ? 'Surplus' : 'Defisit', r.surplus, '', r.surplus >= 0 ? '' : 'turun', 'kilau') + '</div>';
    }

    h += '<div class="kartu">' + htmlModel(m) + '</div>';

    h += '<div class="kartu"><div class="kartu-kepala"><div><h3>Unduh & Cetak</h3><p>Laporan yang sedang tampil</p></div></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
        '<button class="btn garis" onclick="Views.unduhLaporan(\'xls\')">' + A.ic('unduh') + 'Spreadsheet</button>' +
        '<button class="btn garis" onclick="Views.unduhLaporan(\'csv\')">' + A.ic('unduh') + 'CSV</button>' +
        '<button class="btn garis" onclick="Views.unduhLaporan(\'png\')">' + A.ic('unduh') + 'Gambar</button>' +
        '<button class="btn garis" onclick="Views.unduhLaporan(\'pdf\')">' + A.ic('doc') + 'PDF</button>' +
        '<button class="btn utama" onclick="Views.unduhLaporan(\'cetak\')">' + A.ic('doc') + 'Cetak</button>' +
      '</div></div>';

    h += '<div class="kartu"><div class="kartu-kepala"><div><h3>Data Mentah</h3><p>Berkas CSV</p></div></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
        '<button class="btn garis" onclick="Views.ekspor(\'transaksi\')">' + A.ic('unduh') + 'Transaksi</button>' +
        '<button class="btn garis" onclick="Views.ekspor(\'rekening\')">' + A.ic('unduh') + 'Rekening</button>' +
        '<button class="btn garis" onclick="Views.ekspor(\'kategori\')">' + A.ic('unduh') + 'Bagan Akun</button>' +
      '</div></div>';

    A.set(h, opsi);
    pasangPendengar();
  }

  function opsiAkun(terpilih, urutKel) {
    var out = '';
    urutKel.forEach(function (kel) {
      var isi = akunBerurut().filter(function (k) { return k.kelompok === kel; });
      if (!isi.length) return;
      out += '<optgroup label="' + A.esc(namaKel(kel)) + '">' + isi.map(function (k) {
        return '<option value="' + A.esc(k.id) + '"' + (k.id === terpilih ? ' selected' : '') + '>' +
          new Array((Number(k.level) || 0) + 1).join(' ') + A.esc(labelAkun(k)) + '</option>';
      }).join('') + '</optgroup>';
    });
    return out;
  }

  function pasangPendengar() {
    function ulang() { laporan({ transisi: false }); }
    var seg = document.getElementById('segLap');
    if (seg) seg.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-t]'); if (!b) return;
      st.lapTab = b.getAttribute('data-t'); st.lapAkun = ''; ulang();
    });
    var cr = document.getElementById('chipRentang');
    if (cr) cr.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r]'); if (!b) return;
      var r = b.getAttribute('data-r'), kini = A.periodeKini(), th = A.hariIni().substring(0, 4);
      if (r === 'bulan') setRentang(awalBulan(kini), akhirBulan(kini));
      else if (r === 'lalu') { var l = A.geserPeriode(kini, -1); setRentang(awalBulan(l), akhirBulan(l)); }
      else if (r === 'tahun') setRentang(th + '-01-01', th + '-12-31');
      else {
        var t = A.E.trxRapi(), awal = t.length ? t[t.length - 1].tanggal : A.hariIni();
        setRentang(awal, A.hariIni());
      }
      ulang();
    });
    ['lapDari', 'lapSampai'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', function () {
        if (!el.value) return;
        if (id === 'lapDari') st.lapDari = el.value; else st.lapSampai = el.value;
        ulang();
      });
    });
    var rk = document.getElementById('lapRek');
    if (rk) rk.addEventListener('change', function () { st.lapRek = rk.value; ulang(); });
    var ak = document.getElementById('lapAkun');
    if (ak) ak.addEventListener('change', function () { st.lapAkun = ak.value; ulang(); });
  }

  V.daftar('laporan', laporan);
})(Views, App);

/*==============================================================================
  V_Kategori — Bagan Akun: pohon akun per kelompok, form lengkap, hapus (ADMIN).
==============================================================================*/
(function (V, A) {
  'use strict';

  var URUT_KELOMPOK = ['ASET', 'PIUTANG', 'UTANG', 'ASET_NETO', 'PENDAPATAN', 'BEBAN'];
  var NAMA_KELOMPOK = { ASET: 'Aset', PIUTANG: 'Piutang', UTANG: 'Utang & Kewajiban', ASET_NETO: 'Aset Neto', PENDAPATAN: 'Pendapatan', BEBAN: 'Beban' };
  var IKON_KELOMPOK = { ASET: 'bank', PIUTANG: 'hand', UTANG: 'doc', ASET_NETO: 'shield', PENDAPATAN: 'masuk', BEBAN: 'keluar' };

  function namaKelompok(k) {
    var kl = A.E.KELOMPOK && A.E.KELOMPOK[k];
    return (kl && kl.nama) || NAMA_KELOMPOK[k] || k || '';
  }
  function tipeDariKelompok(k) {
    return k === 'PENDAPATAN' ? 'PEMASUKAN' : k === 'BEBAN' ? 'PENGELUARAN' : 'NERACA';
  }
  /** Daftar kategori berurutan pohon (susunan array apa pun dari A.E.kategoriList). */
  function semuaAkun() {
    var d = A.E.kategoriList();
    return Array.isArray(d) ? d : ((d && d.kategori) || []);
  }

  function kategori(opsi) {
    var admin = A.bisaMaster();
    A.judul('Bagan Akun', 'Daftar akun — pohon per kelompok');
    A.aksiKanan(admin ? '<button class="ikon-b" onclick="Views.formKategori()" aria-label="Tambah akun">' + A.ic('plus') + '</button>' : '');
    var daftar = semuaAkun();
    var h = '';

    if (!daftar.length) {
      h += '<div class="kartu">' + V.kosongKartu('tag', 'Bagan akun masih kosong',
        admin ? 'Tambahkan akun satu per satu, atau buka Pengaturan lalu pilih "Isi Bagan Akun Bawaan" untuk memulai dengan susunan standar organisasi nirlaba.'
              : 'Belum ada akun. Minta admin mengisi Bagan Akun terlebih dahulu.',
        admin ? '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
          '<button class="btn utama" onclick="Views.formKategori()">' + A.ic('plus') + 'Tambah Akun</button>' +
          '<button class="btn garis" onclick="App.pergi(\'pengaturan\')">' + A.ic('gear') + 'Ke Pengaturan</button></div>' : '') + '</div>';
      A.set(h, opsi);
      return;
    }

    URUT_KELOMPOK.forEach(function (kel) {
      var isi = daftar.filter(function (k) { return k.kelompok === kel; });
      if (!isi.length) return;
      h += '<div class="seksi-judul baris-antara"><span>' + A.esc(namaKelompok(kel)) + ' (' + isi.length + ')</span>' +
        (admin ? '<button class="btn polos kecil" onclick="Views.formKategori(null,\'' + kel + '\')">' + A.ic('plus') + 'Tambah</button>' : '') + '</div>';
      h += '<div class="daftar">' + isi.map(function (k) { return barisAkun(k, admin); }).join('') + '</div>';
    });

    // akun dengan kelompok tak dikenal (data lama/rusak) tetap ditampilkan agar tidak hilang
    var lain = daftar.filter(function (k) { return URUT_KELOMPOK.indexOf(k.kelompok) < 0; });
    if (lain.length) {
      h += '<div class="seksi-judul"><span>Lainnya (' + lain.length + ')</span></div>' +
        '<div class="daftar">' + lain.map(function (k) { return barisAkun(k, admin); }).join('') + '</div>';
    }

    h += '<div class="info-box" style="margin-top:16px">' + A.ic('info') +
      '<div>Akun induk hanya mengelompokkan tampilan, tetap boleh dipakai pada transaksi. ' +
      'Akun yang sudah dipakai transaksi atau punya sub-akun tidak bisa dihapus agar riwayat tetap utuh — nonaktifkan saja supaya tidak muncul lagi saat input.' +
      (admin ? '' : ' Hanya admin yang dapat mengubah bagan akun.') + '</div></div>';
    A.set(h, opsi);
  }

  function barisAkun(k, admin) {
    var lv = Math.max(0, Number(k.level) || 0);
    var sub = k.kelompok === 'BEBAN'
      ? (k.anggaran_bulanan > 0 ? 'Anggaran ' + A.rp(k.anggaran_bulanan) + ' / bulan' : 'Tanpa anggaran')
      : namaKelompok(k.kelompok);
    if (k.anak > 0) sub += ' · ' + k.anak + ' sub-akun';
    return '<button class="baris coa' + (k.anak > 0 ? ' induk' : '') + '" style="--lv:' + lv + '" onclick="Views.' +
      (admin ? 'formKategori' : 'detailKategori') + '(\'' + A.jsq(k.id) + '\')">' +
      '<span class="bulat kotak" style="background:' + A.esc(k.warna) + '">' + A.ic(k.ikon) + '</span>' +
      '<span class="baris-tx"><b><span class="kode-akun">' + A.esc(k.kode || '—') + '</span>' + A.esc(k.nama) +
        (k.aktif ? '' : ' <span class="redup">(nonaktif)</span>') + '</b>' +
      '<span>' + A.esc(sub) + '</span></span>' +
      '<span class="chev">' + A.ic('kanan') + '</span></button>';
  }

  /** Lembar baca-saja untuk STAF/PENINJAU. */
  V.detailKategori = function (id) {
    var km = A.E.katMap();
    var k = km[id] || km[A.Data.idAsli(id)];
    if (!k) return;
    var induk = k.induk_id ? km[k.induk_id] : null;
    var isi =
      '<div class="detail-kepala">' +
        '<div class="bulat kotak besar" style="background:' + A.esc(k.warna) + '">' + A.ic(k.ikon) + '</div>' +
        '<div class="detail-sub">' + A.esc(k.nama) + '</div>' +
      '</div>' +
      V.rowInfo('Kode', k.kode || '—') +
      V.rowInfo('Kelompok', namaKelompok(k.kelompok)) +
      V.rowInfo('Akun induk', induk ? (induk.kode ? induk.kode + ' — ' : '') + induk.nama : '—') +
      (k.kelompok === 'BEBAN' ? V.rowInfo('Anggaran bulanan', k.anggaran_bulanan > 0 ? A.rp(k.anggaran_bulanan) : 'Tanpa anggaran') : '') +
      V.rowInfo('Status', k.aktif ? 'Aktif' : 'Nonaktif');
    A.sheet({ judul: 'Detail Akun', isi: isi, kaki: false });
  };

  /** id kategori beserta seluruh turunannya (tidak boleh jadi induk dirinya sendiri). */
  function turunanDari(id, daftar) {
    var hasil = {}; hasil[id] = true;
    var berubah = true;
    while (berubah) {
      berubah = false;
      daftar.forEach(function (k) {
        if (k.induk_id && hasil[k.induk_id] && !hasil[k.id]) { hasil[k.id] = true; berubah = true; }
      });
    }
    return hasil;
  }

  function opsiInduk(daftar, terpilih, kecuali) {
    return '<option value="">(tanpa induk)</option>' + daftar.filter(function (k) { return !kecuali[k.id]; }).map(function (k) {
      var indent = new Array((Number(k.level) || 0) + 1).join(' ');
      return '<option value="' + A.esc(k.id) + '"' + (k.id === terpilih ? ' selected' : '') + '>' +
        indent + A.esc((k.kode ? k.kode + ' — ' : '') + k.nama) + '</option>';
    }).join('');
  }

  V.formKategori = function (id, kelompokAwal, indukAwal) {
    if (!A.bisaMaster()) { A.toast('Anda tidak memiliki izin', 'galat'); return; }
    var daftar = semuaAkun();
    var km = A.E.katMap();
    var k = id ? (km[id] || km[A.Data.idAsli(id)]) : null;
    var induk0 = k ? (k.induk_id || '') : (indukAwal || '');
    var v = k || { kode: '', nama: '', kelompok: kelompokAwal || 'BEBAN', induk_id: induk0,
      ikon: 'dots', warna: '#8e8e93', anggaran_bulanan: 0, aktif: true };
    var kecuali = k ? turunanDari(k.id, daftar) : {};

    var isi =
      '<div class="g2">' +
        '<div class="form-grup"><label class="lbl">Kode <span class="tanda isi">diisi</span></label>' +
          '<input type="text" id="kKode" maxlength="3" inputmode="numeric" placeholder="3 digit, mis. 511" value="' + A.esc(v.kode) + '"></div>' +
        '<div class="form-grup"><label class="lbl">Kelompok <span class="tanda isi">diisi</span></label>' +
          '<select id="kKelompok">' + URUT_KELOMPOK.map(function (kl) {
            return '<option value="' + kl + '"' + (kl === v.kelompok ? ' selected' : '') + '>' + A.esc(namaKelompok(kl)) + '</option>';
          }).join('') + '</select></div>' +
      '</div>' +
      '<div class="form-grup"><label class="lbl">Nama akun <span class="tanda isi">diisi</span></label>' +
        '<input type="text" id="kNama" maxlength="60" placeholder="mis. Konsumsi" value="' + A.esc(v.nama) + '"></div>' +
      '<div class="form-grup"><label class="lbl">Akun induk <span class="tanda oto">opsional</span></label>' +
        '<select id="kInduk">' + opsiInduk(daftar, induk0, kecuali) + '</select>' +
        '<div class="bantu">Induk hanya mengelompokkan tampilan. Akun induk tetap boleh dipakai pada transaksi.</div></div>' +
      '<div class="form-grup" id="grupAnggaran"><label class="lbl">Anggaran bulanan <span class="tanda oto">opsional</span></label>' +
        '<div class="input-uang"><span class="simbol">' + A.esc(A.simbol()) + '</span>' +
        '<input type="text" data-nominal id="kAnggaran" placeholder="0" value="' + (v.anggaran_bulanan ? A.pisahRibuan(v.anggaran_bulanan, 0) : '') + '"></div>' +
        '<div class="bantu">Hanya untuk akun Beban. Bila diisi, beranda menandai saat beban akun ini melewati batas.</div></div>' +
      '<div class="form-grup"><label class="lbl">Warna</label>' + V.pilihanWarna('kWarna', v.warna) + '</div>' +
      '<div class="form-grup"><label class="lbl">Ikon</label>' + V.pilihanIkon('kIkon', V.IKON_KAT, v.ikon) + '</div>' +
      '<div class="baris-form"><div class="kir"><b>Akun aktif</b><span>Muncul saat mencatat transaksi</span></div>' +
        '<label class="sakelar"><input type="checkbox" id="kAktif"' + (v.aktif ? ' checked' : '') + '><i></i></label></div>' +
      (k ? '<button class="btn merah blok" style="margin-top:18px" onclick="Views.hapusKategori(\'' + A.jsq(k.id) + '\')">' +
        A.ic('trash') + 'Hapus Akun</button>' : '');

    A.sheet({
      judul: k ? 'Ubah Akun' : 'Akun Baru',
      isi: isi,
      onBuka: function (tirai) {
        V.pilihGrid(tirai, '#kWarna', 'data-w');
        V.pilihGrid(tirai, '#kIkon', 'data-i');
        var sel = tirai.querySelector('#kKelompok'), ga = tirai.querySelector('#grupAnggaran');
        function tampilAnggaran() { ga.style.display = sel.value === 'BEBAN' ? '' : 'none'; }
        sel.addEventListener('change', tampilAnggaran);
        tampilAnggaran();
      },
      onSimpan: function (tirai) {
        var w = tirai.querySelector('#kWarna .aktif'), ik = tirai.querySelector('#kIkon .aktif');
        var kel = tirai.querySelector('#kKelompok').value;
        var p = {
          id: k ? k.id : '',
          kode: tirai.querySelector('#kKode').value.trim(),
          nama: tirai.querySelector('#kNama').value,
          kelompok: kel,
          tipe: tipeDariKelompok(kel),
          induk_id: tirai.querySelector('#kInduk').value,
          anggaran_bulanan: kel === 'BEBAN' ? A.angkaBersih(tirai.querySelector('#kAnggaran').value) : 0,
          warna: w ? w.getAttribute('data-w') : '#8e8e93',
          ikon: ik ? ik.getAttribute('data-i') : 'dots',
          aktif: tirai.querySelector('#kAktif').checked
        };
        if (!p.kode) { A.toast('Kode akun belum diisi', 'galat'); return; }
        if (!V.coba(function () { A.Data.simpanKategori(p); })) return;
        A.tutupSheet();
        A.toast('Akun tersimpan', 'sukses');
        A.renderSenyap();
      }
    });
  };

  V.hapusKategori = function (id) {
    if (!A.bisaMaster()) { A.toast('Anda tidak memiliki izin', 'galat'); return; }
    if (!V.coba(function () { A.E.cekHapusKategori(id); })) return;
    A.tutupSheet();
    setTimeout(function () {
      A.konfirmasi('Hapus Akun', 'Akun ini akan dihapus permanen. Lanjutkan?',
        { tombol: 'Hapus', bahaya: true }).then(function (ya) {
        if (!ya) return;
        if (!V.coba(function () { A.Data.hapusKategori(id); })) return;
        A.toast('Akun dihapus', 'sukses');
        A.renderSenyap();
      });
    }, 220);
  };

  V.daftar('kategori', kategori);
})(Views, App);

/*==============================================================================
  V_Pengaturan — akun saya, pengguna & peran, pengaturan, cek sistem, reset data,
  menu Lainnya, panduan.
==============================================================================*/
(function (V, A) {
  'use strict';
  var st = V.st;

  var PERAN = {
    ADMIN:    { nama: 'Admin',    ket: 'Akses penuh: kelola pengguna, bagan akun, rekening, dan seluruh transaksi.', warna: 'var(--sys-purple)' },
    STAF:     { nama: 'Staf',     ket: 'Menginput transaksi; hanya bisa mengubah atau menghapus transaksi miliknya sendiri.', warna: 'var(--sys-blue)' },
    PENINJAU: { nama: 'Peninjau', ket: 'Hanya melihat seluruh data, tanpa dapat mengubah apa pun.', warna: 'var(--sys-gray)' }
  };
  V.PERAN = PERAN;

  function lencanaPeran(p) {
    var x = PERAN[p] || { nama: p || '—' };
    return '<span class="lencana peran-' + String(p || '').toLowerCase() + '">' + A.esc(x.nama) + '</span>';
  }

  /* ============================= PENGATURAN ============================== */
  function pengaturan(opsi) {
    A.judul('Pengaturan');
    var admin = A.bisaMaster();
    var dis = admin ? '' : ' disabled';
    var me = A.S.me || {};
    var s = Object.assign({ app_nama: 'Kantongmu', app_subjudul: '', pemilik: '', mata_uang: 'Rp', desimal: 0, tema: 'auto',
      aksen: 'biru', kunci_idle_menit: 5 }, A.Store.setting);
    s.versi = A.S.boot.versi || s.versi || '';
    s.desimal = Number(s.desimal) === 2 ? 2 : 0;
    var h = '';

    h += '<div class="seksi-judul">Akun Saya</div><div class="kartu">' +
      '<div class="baris-antara" style="gap:12px"><div style="min-width:0"><b style="display:block;font-size:16px">' + A.esc(me.nama || '—') + '</b>' +
        '<span style="font-size:12.5px;color:var(--tx-2)">@' + A.esc(me.username || '') + '</span></div>' + lencanaPeran(me.peran) + '</div>' +
      '<div class="bantu" style="margin:8px 0 14px">' + A.esc((PERAN[me.peran] || {}).ket || '') + '</div>' +
      '<button class="btn garis blok" onclick="Views.formGantiSandi()">' + A.ic('lock') + 'Ganti Kata Sandi</button>' +
    '</div>';

    if (!admin) {
      h += '<div class="info-box">' + A.ic('info') + '<div>Pengaturan di bawah hanya dapat diubah oleh <b>Admin</b>.</div></div>';
    }

    h += '<div class="seksi-judul">Identitas Organisasi</div><div class="kartu">' +
      '<div class="form-grup"><label class="lbl">Nama aplikasi</label>' +
        '<input type="text" id="sNama" maxlength="30" value="' + A.esc(s.app_nama) + '"' + dis + '></div>' +
      '<div class="form-grup"><label class="lbl">Sub judul</label>' +
        '<input type="text" id="sSub" maxlength="40" value="' + A.esc(s.app_subjudul) + '"' + dis + '></div>' +
      '<div class="form-grup"><label class="lbl">Nama organisasi</label>' +
        '<input type="text" id="sPemilik" maxlength="40" placeholder="dipakai pada sapaan" value="' + A.esc(s.pemilik) + '"' + dis + '></div>' +
      '<div class="g2"><div class="form-grup"><label class="lbl">Simbol mata uang</label>' +
        '<input type="text" id="sMata" maxlength="5" value="' + A.esc(s.mata_uang) + '"' + dis + '></div>' +
      '<div class="form-grup"><label class="lbl">Angka desimal</label><select id="sDesimal"' + dis + '>' +
        '<option value="0"' + (s.desimal === 0 ? ' selected' : '') + '>Tanpa desimal</option>' +
        '<option value="2"' + (s.desimal === 2 ? ' selected' : '') + '>2 desimal</option></select></div></div>' +
    '</div>';

    h += '<div class="seksi-judul">Tampilan</div><div class="kartu">' +
      '<div class="form-grup"><label class="lbl">Tema</label>' +
        '<div class="segmen" id="sTema">' +
          ['auto', 'terang', 'gelap'].map(function (t) {
            var lbl = t === 'auto' ? 'Otomatis' : t === 'terang' ? 'Terang' : 'Gelap';
            return '<button data-v="' + t + '" class="' + (s.tema === t ? 'aktif' : '') + '"' + dis + '>' + lbl + '</button>';
          }).join('') + '</div></div>' +
      '<div class="form-grup"><label class="lbl">Warna aksen</label>' +
        '<div class="pilih-warna" id="sAksen">' +
          [['biru', '#0a84ff'], ['ungu', '#bf5af2'], ['hijau', '#30d158'], ['jingga', '#ff9f0a']].map(function (a) {
            return '<button type="button" data-v="' + a[0] + '" class="' + (s.aksen === a[0] ? 'aktif' : '') + '" style="background:' + a[1] + '"' + dis + '></button>';
          }).join('') + '</div></div>' +
    '</div>';

    h += '<div class="seksi-judul">Keamanan</div><div class="kartu">' +
      '<div class="form-grup" style="margin-bottom:0"><label class="lbl">Kunci otomatis saat diam</label><select id="sIdle"' + dis + '>' +
        [0, 1, 2, 5, 10, 15, 30].map(function (n) {
          return '<option value="' + n + '"' + (Number(s.kunci_idle_menit) === n ? ' selected' : '') + '>' +
            (n === 0 ? 'Tidak pernah' : n + ' menit') + '</option>';
        }).join('') + '</select></div>' +
    '</div>';

    if (admin) {
      h += '<div class="baris-antara" style="margin:18px 0"><button class="btn utama blok besar" onclick="Views.simpanPengaturan()">' +
        A.ic('cek') + 'Simpan Pengaturan</button></div>';

      h += '<div class="seksi-judul">Pengguna & Peran</div>' +
        '<div class="daftar" id="boxPengguna"><div class="kosong-kecil">Memuat pengguna…</div></div>' +
        '<div style="margin:10px 0 4px"><button class="btn garis blok" onclick="Views.formPengguna()">' + A.ic('plus') + 'Tambah Pengguna</button></div>' +
        '<div class="bantu" style="margin:6px 4px 0">' +
          '<b>Admin</b>: akses penuh. <b>Staf</b>: menginput dan mengubah transaksi miliknya sendiri. <b>Peninjau</b>: hanya melihat.</div>';

      h += '<div class="seksi-judul">Bagan Akun</div><div class="daftar">' +
        V.barisMenu('tag', 'Isi Bagan Akun Bawaan', 'Kode perkiraan standar organisasi nirlaba', 'Views.isiBagan()') +
      '</div>';
    }

    h += '<div class="seksi-judul">Sistem</div><div class="daftar">' +
      (admin ? V.barisMenu('segar', 'Cek Kesehatan Sistem', 'Pastikan struktur data sehat', 'Views.cekSistem()') : '') +
      V.barisMenu('unduh', 'Unduh Semua Transaksi', 'Berkas CSV', 'Views.ekspor(\'transaksi\')') +
      V.barisMenu('lock', 'Kunci Aplikasi Sekarang', '', 'App.kunciSekarang()') +
    '</div>';

    if (admin) {
      h += '<div class="seksi-judul" style="color:var(--sys-red)">Zona Berbahaya</div><div class="daftar">' +
        V.barisMenu('trash', 'Hapus Semua Transaksi', 'Rekening & bagan akun tetap aman', 'Views.resetData(\'transaksi\')', true) +
        V.barisMenu('awas', 'Kosongkan Seluruh Data', 'Transaksi, rekening, dan bagan akun', 'Views.resetData(\'semua\')', true) +
      '</div>';
    }

    h += '<div style="text-align:center;padding:24px 0;color:var(--tx-3);font-size:12px">' +
      A.esc(s.app_nama) + ' v' + A.esc(s.versi) + '</div>';
    A.set(h, opsi);

    if (admin) {
      document.getElementById('sTema').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-v]'); if (!b) return;
        this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('aktif', x === b); });
        A.pasangTema(b.getAttribute('data-v'), document.documentElement.getAttribute('data-aksen'));
      });
      document.getElementById('sAksen').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-v]'); if (!b) return;
        this.querySelectorAll('button').forEach(function (x) { x.classList.remove('aktif'); });
        b.classList.add('aktif');
        A.pasangTema(document.querySelector('#sTema .aktif').getAttribute('data-v'), b.getAttribute('data-v'));
      });
      V.muatPengguna();
    }
  }

  V.simpanPengaturan = function () {
    if (!A.bisaMaster()) { A.toast('Anda tidak memiliki izin untuk tindakan ini.', 'galat'); return; }
    var p = {
      app_nama: document.getElementById('sNama').value,
      app_subjudul: document.getElementById('sSub').value,
      pemilik: document.getElementById('sPemilik').value,
      mata_uang: document.getElementById('sMata').value,
      desimal: document.getElementById('sDesimal').value,
      tema: document.querySelector('#sTema .aktif').getAttribute('data-v'),
      aksen: document.querySelector('#sAksen .aktif').getAttribute('data-v'),
      kunci_idle_menit: document.getElementById('sIdle').value
    };
    // Langsung berlaku di layar; dikirim ke server di latar
    A.Data.simpanSetting(p).then(function () { A.isiIdentitas(); }).catch(function () {
      A.pasangTema(A.S.boot.tema, A.S.boot.aksen); A.isiIdentitas();
    });
    A.pasangTema(A.S.boot.tema, A.S.boot.aksen);
    A.isiIdentitas();
    A.toast('Pengaturan tersimpan', 'sukses');
  };

  /* ============================ PENGGUNA (ADMIN) ========================== */
  V.muatPengguna = function () {
    return A.Data.server('pengguna.daftar', {}).then(function (d) {
      st.pengguna = (d && d.pengguna) || [];
      var box = document.getElementById('boxPengguna');
      if (!box) return;
      if (!st.pengguna.length) { box.innerHTML = '<div class="kosong-kecil">Belum ada pengguna.</div>'; return; }
      box.innerHTML = st.pengguna.map(function (u) {
        var p = PERAN[u.peran] || {};
        return '<button class="baris" onclick="Views.formPengguna(\'' + A.jsq(u.id) + '\')">' +
          '<span class="bulat" style="background:' + (u.aktif === false ? 'var(--sys-gray)' : (p.warna || 'var(--ak)')) + '">' + A.ic('orang') + '</span>' +
          '<span class="baris-tx"><b>' + A.esc(u.nama || u.username) + '</b><span>@' + A.esc(u.username) +
            (u.terakhir_masuk ? ' · masuk ' + A.esc(String(u.terakhir_masuk).substring(0, 10)) : '') + '</span></span>' +
          (u.aktif === false ? '<span class="lencana nonaktif">Nonaktif</span>' : lencanaPeran(u.peran)) +
          '<span class="chev">' + A.ic('kanan') + '</span></button>';
      }).join('');
    }).catch(function (e) {
      var box = document.getElementById('boxPengguna');
      if (box) box.innerHTML = '<div class="kosong-kecil">' + A.esc(e.message || 'Gagal memuat pengguna.') + '</div>';
    });
  };

  V.formPengguna = function (id) {
    if (!A.bisaMaster()) return;
    var u = null;
    if (id) (st.pengguna || []).forEach(function (x) { if (x.id === id) u = x; });
    var baru = !u;
    var peran = u ? u.peran : 'STAF';
    var aktif = u ? u.aktif !== false : true;
    var isi =
      '<div class="form-grup"><label class="lbl">Nama lengkap <span class="tanda isi">diisi</span></label>' +
        '<input type="text" id="uNama" maxlength="60" value="' + A.esc(u ? u.nama : '') + '" placeholder="mis. Sari Wulandari"></div>' +
      '<div class="form-grup"><label class="lbl">Nama pengguna <span class="tanda isi">diisi</span></label>' +
        '<input type="text" id="uUser" maxlength="40" autocapitalize="none" autocorrect="off" spellcheck="false" value="' + A.esc(u ? u.username : '') + '" placeholder="huruf kecil, tanpa spasi">' +
        '<div class="bantu">Dipakai untuk masuk. Tidak boleh memakai spasi.</div></div>' +
      '<div class="form-grup"><label class="lbl">Peran</label><div class="segmen" id="uPeran">' +
        ['ADMIN', 'STAF', 'PENINJAU'].map(function (k) {
          return '<button type="button" data-v="' + k + '" class="' + (peran === k ? 'aktif' : '') + '">' + PERAN[k].nama + '</button>';
        }).join('') + '</div><div class="bantu" id="uPeranKet">' + A.esc(PERAN[peran].ket) + '</div></div>' +
      '<div class="form-grup"><label class="lbl">Kata sandi' + (baru ? ' <span class="tanda isi">diisi</span>' : '') + '</label>' +
        '<input type="text" id="uSandi" maxlength="64" autocomplete="off" placeholder="' + (baru ? 'kata sandi bebas, tanpa aturan khusus' : 'kosongkan bila tidak diganti') + '"></div>' +
      '<div class="baris-form"><div class="kir"><b>Akun aktif</b><span>Akun nonaktif tidak dapat masuk.</span></div>' +
        '<label class="sakelar"><input type="checkbox" id="uAktif"' + (aktif ? ' checked' : '') + '><i></i></label></div>' +
      (baru ? '' : '<button class="btn merah blok" style="margin-top:16px" onclick="Views.hapusPengguna(\'' + A.jsq(u.id) + '\')">' + A.ic('trash') + 'Hapus Pengguna</button>');

    A.sheet({
      judul: baru ? 'Pengguna Baru' : 'Ubah Pengguna',
      tombol: 'Simpan',
      isi: isi,
      onBuka: function (tirai) {
        tirai.querySelector('#uPeran').addEventListener('click', function (e) {
          var b = e.target.closest('button[data-v]'); if (!b) return;
          this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('aktif', x === b); });
          tirai.querySelector('#uPeranKet').textContent = PERAN[b.getAttribute('data-v')].ket;
        });
      },
      onSimpan: function (tirai) {
        var p = {
          id: u ? u.id : '',
          nama: tirai.querySelector('#uNama').value.trim(),
          username: tirai.querySelector('#uUser').value.trim().toLowerCase(),
          peran: tirai.querySelector('#uPeran .aktif').getAttribute('data-v'),
          aktif: tirai.querySelector('#uAktif').checked,
          sandi: tirai.querySelector('#uSandi').value
        };
        if (!p.nama) { A.toast('Nama lengkap wajib diisi', 'galat'); return; }
        if (!p.username) { A.toast('Nama pengguna wajib diisi', 'galat'); return; }
        if (/\s/.test(p.username)) { A.toast('Nama pengguna tidak boleh memakai spasi', 'galat'); return; }
        if (baru && !p.sandi) { A.toast('Kata sandi wajib diisi untuk pengguna baru', 'galat'); return; }
        A.tombolSibuk(tirai, true);
        A.Data.server('pengguna.simpan', p).then(function (d) {
          if (d && d.pengguna && A.S.me && d.pengguna.id === A.S.me.id) A.Data.terapkanMe(d.pengguna);
          A.tutupSheet();
          A.toast(baru ? 'Pengguna ditambahkan' : 'Pengguna diperbarui', 'sukses');
          V.muatPengguna();
        }).catch(function (e) { A.tombolSibuk(tirai, false); A.toast(e.message, 'galat', 4800); });
      }
    });
  };

  V.hapusPengguna = function (id) {
    A.konfirmasi('Hapus Pengguna', 'Akun ini tidak dapat masuk lagi. Transaksi yang pernah dibuatnya tetap tersimpan. Tindakan ini tidak bisa dibatalkan.', {
      tombol: 'Hapus', bahaya: true
    }).then(function (nilai) {
      if (!nilai) return;
      A.Data.server('pengguna.hapus', { id: id }).then(function () {
        A.tutupSheet();
        A.toast('Pengguna dihapus', 'sukses');
        V.muatPengguna();
      }).catch(function (e) { A.toast(e.message, 'galat', 4800); });
    });
  };

  /* ============================ AKUN & SANDI ============================== */
  V.formGantiSandi = function () {
    A.sheet({
      judul: 'Ganti Kata Sandi',
      tombol: 'Ganti',
      isi: '<div class="info-box">' + A.ic('info') + '<div>Kata sandi bebas, tanpa aturan khusus. Sesi di perangkat lain akan otomatis keluar.</div></div>' +
        '<div class="form-grup"><label class="lbl">Kata sandi lama <span class="tanda isi">diisi</span></label>' +
          '<input type="password" id="pLama" maxlength="64" autocomplete="current-password"></div>' +
        '<div class="form-grup"><label class="lbl">Kata sandi baru <span class="tanda isi">diisi</span></label>' +
          '<input type="password" id="pBaru" maxlength="64" autocomplete="new-password"></div>' +
        '<div class="form-grup"><label class="lbl">Ulangi kata sandi baru <span class="tanda isi">diisi</span></label>' +
          '<input type="password" id="pUlang" maxlength="64" autocomplete="new-password"></div>',
      onSimpan: function (tirai) {
        var lama = tirai.querySelector('#pLama').value;
        var baru = tirai.querySelector('#pBaru').value;
        var ulang = tirai.querySelector('#pUlang').value;
        if (!lama) { A.toast('Kata sandi lama wajib diisi', 'galat'); return; }
        if (!baru) { A.toast('Kata sandi baru wajib diisi', 'galat'); return; }
        if (baru !== ulang) { A.toast('Kata sandi baru tidak sama', 'galat'); return; }
        A.tombolSibuk(tirai, true);
        A.Data.server('akun.sandi', { sandi_lama: lama, sandi_baru: baru }).then(function () {
          A.tutupSheet(); A.toast('Kata sandi berhasil diganti', 'sukses');
        }).catch(function (e) { A.tombolSibuk(tirai, false); A.toast(e.message, 'galat'); });
      }
    });
  };

  /* ============================== BAGAN AKUN ============================== */
  V.isiBagan = function () {
    A.konfirmasi('Isi Bagan Akun Bawaan',
      'Bagan akun standar organisasi nirlaba (aset, piutang, kewajiban, aset neto, pendapatan, beban) akan dimasukkan. ' +
      'Hanya bisa dilakukan bila belum ada transaksi yang memakai kategori yang ada, karena isi bagan akun saat ini akan diganti.', {
      tombol: 'Isi Bagan', ekstra: ''
    }).then(function (nilai) {
      if (!nilai) return;
      A.toast('Mengisi bagan akun…');
      A.Data.isiBagan().then(function (d) {
        A.toast((d && d.jumlah ? d.jumlah + ' akun' : 'Bagan akun') + ' terisi', 'sukses');
      }).catch(function (e) { A.toast(e.message, 'galat', 5200); });
    });
  };

  /* ============================== SISTEM ================================== */
  V.cekSistem = function () {
    A.toast('Memeriksa…');
    A.Data.server('sistem.cek', {}).then(function (d) {
      var isi = '<div style="text-align:center;margin-bottom:16px">' +
        '<div style="font-size:30px;font-weight:700;letter-spacing:-1px;color:' +
          (d.lolos === d.total ? 'var(--sys-green)' : 'var(--sys-orange)') + '">' + d.lolos + '/' + d.total + '</div>' +
        '<div style="color:var(--tx-2);font-size:13px">pemeriksaan lolos · v' + A.esc(d.versi) + '</div></div>' +
        '<div class="daftar">' + d.item.map(function (i) {
          return '<div class="baris mati">' +
            '<span class="bulat kotak" style="background:' + (i.ok ? 'var(--sys-green)' : 'var(--sys-red)') + '">' +
              A.ic(i.ok ? 'cek' : 'x') + '</span>' +
            '<span class="baris-tx"><b>' + A.esc(i.nama) + '</b><span>' + A.esc(i.pesan || '') + '</span></span></div>';
        }).join('') + '</div>' +
        (d.lolos === d.total ? '' : '<div class="info-box awas" style="margin-top:14px">' + A.ic('awas') +
          '<div>Buka spreadsheet → menu <b>⚙︎ Menu → Pasang / Perbaiki Struktur</b> untuk memperbaiki otomatis.</div></div>');
      A.sheet({ judul: 'Cek Kesehatan', isi: isi, kaki: false });
    }).catch(function (e) { A.toast(e.message, 'galat'); });
  };

  V.resetData = function (lingkup) {
    var pesan = lingkup === 'semua'
      ? 'SELURUH data akan dihapus: transaksi, rekening, bagan akun, dan riwayat. Saldo awal ikut hilang. Akun pengguna tidak ikut terhapus. Tindakan ini <b>tidak bisa dibatalkan</b>.'
      : 'Semua transaksi akan dihapus permanen. Rekening, saldo awal, dan bagan akun tetap aman.';
    A.konfirmasi(lingkup === 'semua' ? 'Kosongkan Seluruh Data' : 'Hapus Semua Transaksi', pesan, {
      tombol: 'Hapus Permanen', bahaya: true,
      ekstra:
        '<div class="form-grup"><label class="lbl">Ketik HAPUS untuk konfirmasi</label>' +
          '<input type="text" data-f="konfirmasi" placeholder="HAPUS"></div>' +
        '<div class="form-grup"><label class="lbl">Kata sandi Anda</label>' +
          '<input type="password" data-f="sandi" autocomplete="current-password"></div>'
    }).then(function (nilai) {
      if (!nilai) return;
      A.toast('Menghapus…');
      A.Data.server('data.reset', { lingkup: lingkup, konfirmasi: nilai.konfirmasi, sandi: nilai.sandi }).then(function () {
        return A.Data.sync(true);
      }).then(function () {
        A.toast('Data dihapus', 'sukses');
        st.periode = '';
        A.pergi('beranda');
      }).catch(function (e) { A.toast(e.message, 'galat', 5200); });
    });
  };

  /* =============================== LAINNYA =============================== */
  function lainnya(opsi) {
    A.judul('Lainnya');
    var s = A.S.boot;
    var me = A.S.me || {};
    var h = '';
    h += '<div class="kartu" style="text-align:center">' +
      '<div class="bulat kotak" style="width:60px;height:60px;margin:6px auto 12px;background:linear-gradient(145deg,var(--ak),var(--ak-2))">' +
        A.ic('dompet2') + '</div>' +
      '<div style="font-size:19px;font-weight:700;letter-spacing:-.4px">' + A.esc(s.app_nama || 'Kantongmu') + '</div>' +
      '<div style="color:var(--tx-2);font-size:13px">' + A.esc(s.app_subjudul || '') + ' · v' + A.esc(s.versi || '') + '</div>' +
      '<div style="margin-top:10px">' + lencanaPeran(me.peran) + '<span style="font-size:12.5px;color:var(--tx-2);margin-left:8px">' + A.esc(me.nama || '') + '</span></div>' +
    '</div>';
    h += '<div class="seksi-judul">Kelola</div><div class="daftar">' +
      V.barisMenu('wallet', 'Rekening', 'Kas, bank, dana abadi, investasi', 'App.pergi(\'rekening\')') +
      V.barisMenu('tag', 'Bagan Akun', 'Kode perkiraan & sub kode', 'App.pergi(\'kategori\')') +
      V.barisMenu('hand', 'Utang & Piutang', 'Pinjaman anggota & uang muka', 'App.pergi(\'utang\')') +
      V.barisMenu('pie', 'Laporan', 'Aktivitas, jurnal kas, buku besar, neraca', 'App.pergi(\'laporan\')') +
    '</div>';
    if (A.bisaTulis()) {
      h += '<div class="seksi-judul">Catat Cepat</div><div class="daftar">' +
        V.barisMenu('masuk', 'Catat Pemasukan', '', 'Views.formTransaksi(null,\'MASUK\')') +
        V.barisMenu('keluar', 'Catat Pengeluaran', '', 'Views.formTransaksi(null,\'KELUAR\')') +
        V.barisMenu('swap', 'Pindah Dana', 'Antar rekening', 'Views.formTransaksi(null,\'PINDAH\')') +
      '</div>';
    }
    h += '<div class="seksi-judul">Aplikasi</div><div class="daftar">' +
      V.barisMenu('gear', 'Pengaturan', 'Akun, pengguna, tampilan', 'App.pergi(\'pengaturan\')') +
      V.barisMenu('bantu', 'Panduan Singkat', 'Cara pakai & istilah', 'Views.panduan()') +
      V.barisMenu('lock', 'Kunci Aplikasi', '', 'App.kunciSekarang()') +
    '</div>';
    A.set(h, opsi);
  }

  V.panduan = function () {
    var isi =
      bagianPanduan('Peran pengguna',
        '<b>Admin</b> memegang akses penuh. <b>Staf</b> menginput transaksi dan hanya dapat mengubah atau menghapus transaksi yang ia input sendiri. ' +
        '<b>Peninjau</b> hanya melihat seluruh data tanpa dapat mengubah apa pun. Hak ini dijaga di server, bukan hanya disembunyikan di layar.') +
      bagianPanduan('Tiga jenis transaksi',
        '<b>Pemasukan</b> menambah uang dari luar (iuran, donasi, bunga). ' +
        '<b>Pengeluaran</b> mengurangi uang organisasi (beban kegiatan, administrasi). ' +
        '<b>Pindah Dana</b> hanya memindahkan saldo antar rekening — tidak menambah atau mengurangi kekayaan.') +
      bagianPanduan('Bagan akun (kode perkiraan)',
        'Setiap transaksi dicatat ke sebuah akun dengan kode, misalnya <b>411 Iuran Bulanan</b>. Kode terdiri dari 3 digit (angka pertama menunjukkan kelompok: 1 Aset, 2 Kewajiban, 3 Aset Neto, 4 Pendapatan, 5 Beban). Akun dapat dikelompokkan di bawah akun induk (sub kode) ' +
        'dan dapat diubah oleh Admin. Kelompok: Aset, Piutang, Utang &amp; Kewajiban, Aset Neto, Pendapatan, Beban.') +
      bagianPanduan('Utang & piutang anggota',
        'Pinjaman ke anggota dicatat sebagai <b>Pengeluaran</b> ke akun Piutang, lengkap dengan nama pihak; angsurannya dicatat sebagai <b>Pemasukan</b> ke akun yang sama. ' +
        'Uang muka (DP) yang diterima dicatat sebagai <b>Pemasukan</b> ke akun Utang; saat dikembalikan atau diselesaikan dicatat sebagai <b>Pengeluaran</b>. ' +
        'Sisa per pihak tampil otomatis di menu Utang &amp; Piutang.') +
      bagianPanduan('Dana abadi & investasi',
        'Rekening berjenis Dana Abadi, Tabungan, atau Investasi dipantau di menu Tumbuh. ' +
        'Tambah modal lewat <b>Pindah Dana</b>; catat bunga atau kenaikan nilai sebagai <b>Pemasukan</b> ke rekening itu. ' +
        'Dengan begitu aplikasi memisahkan setoran pokok dari imbal hasil.') +
      bagianPanduan('Keamanan',
        'Masuk dengan nama pengguna dan kata sandi. Kata sandi disimpan hanya sebagai sidik digital (hash), bukan teks asli. ' +
        'Setelah diam beberapa menit aplikasi mengunci sendiri — atur durasinya di Pengaturan.');
    A.sheet({ judul: 'Panduan Singkat', isi: isi, kaki: false });
  };
  function bagianPanduan(judul, isi) {
    return '<div style="margin-bottom:18px"><b style="display:block;font-size:15px;margin-bottom:5px">' + A.esc(judul) + '</b>' +
      '<div style="font-size:13.5px;color:var(--tx-2);line-height:1.6">' + isi + '</div></div>';
  }

  V.daftar('pengaturan', pengaturan);
  V.daftar('lainnya', lainnya);
})(Views, App);

  if (document.readyState !== 'loading') App.mulai();
  else document.addEventListener('DOMContentLoaded', function () { App.mulai(); });
