/*******************************************************************************
 * 01_Lib.gs — Lapisan data (Sheets sebagai tabel) + utilitas umum
 ******************************************************************************/

/* ------------------------------ Spreadsheet ------------------------------ */

var _ssMemo = null;
function SS_() {
  return _ssMemo || (_ssMemo = SpreadsheetApp.getActiveSpreadsheet());
}

function sheetOf_(nama) {
  var sh = SS_().getSheetByName(nama);
  if (!sh) throw new Error('Sheet "' + nama + '" tidak ditemukan. Jalankan menu ⚙︎ Menu → Pasang / Perbaiki Struktur.');
  return sh;
}

/** Pembungkus sheet sebagai tabel objek: {kolom: nilai, _row: nomorBaris}. */
/*
 * Sheet & header diingat selama satu eksekusi, dan isi tabel data utama
 * (REKENING, KATEGORI, TRANSAKSI) dibaca SEKALI per eksekusi. Setiap penulisan
 * lewat Tabel otomatis membuang ingatan tabel itu, jadi data tetap akurat.
 */
var _MEMO = {};
var MEMO_ISI = { REKENING: 1, KATEGORI: 1, TRANSAKSI: 1 };

function Tabel(nama) {
  this.nama = nama;
  var m = _MEMO[nama];
  if (!m) {
    var sh = sheetOf_(nama);
    m = _MEMO[nama] = {
      sheet: sh,
      headers: sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0].map(function (h) { return String(h).trim(); }),
      values: null
    };
  }
  this.sheet = m.sheet;
  this.headers = m.headers;
}

Tabel.prototype.lupakan_ = function () { if (_MEMO[this.nama]) _MEMO[this.nama].values = null; };

Tabel.prototype.all = function () {
  var m = _MEMO[this.nama], values;
  if (MEMO_ISI[this.nama] && m && m.values) values = m.values;
  else {
    var last = this.sheet.getLastRow();
    values = last < 2 ? [] : this.sheet.getRange(2, 1, last - 1, this.headers.length).getValues();
    if (MEMO_ISI[this.nama] && m) m.values = values;
  }
  if (!values.length) return [];
  var headers = this.headers;
  var out = [];
  for (var i = 0; i < values.length; i++) {
    var kosong = true;
    var obj = { _row: i + 2 };
    for (var c = 0; c < headers.length; c++) {
      if (!headers[c]) continue;
      var v = values[i][c];
      obj[headers[c]] = v;
      if (v !== '' && v !== null) kosong = false;
    }
    if (!kosong) out.push(obj);
  }
  return out;
};

Tabel.prototype.find = function (predikat) {
  var rows = this.all();
  for (var i = 0; i < rows.length; i++) if (predikat(rows[i])) return rows[i];
  return null;
};

Tabel.prototype.findById = function (id) {
  return this.find(function (r) { return String(r.id) === String(id); });
};

Tabel.prototype.filter = function (predikat) {
  return this.all().filter(predikat);
};

Tabel.prototype.insert = function (obj) {
  var row = this.headers.map(function (h) {
    return (obj[h] === undefined || obj[h] === null) ? '' : obj[h];
  });
  this.sheet.appendRow(row);
  this.lupakan_();
  return obj;
};

Tabel.prototype.insertMany = function (arr) {
  if (!arr || !arr.length) return 0;
  var headers = this.headers;
  var rows = arr.map(function (obj) {
    return headers.map(function (h) {
      return (obj[h] === undefined || obj[h] === null) ? '' : obj[h];
    });
  });
  this.sheet.getRange(this.sheet.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows);
  this.lupakan_();
  return rows.length;
};

Tabel.prototype.updateByRow = function (rowNumber, patch) {
  var headers = this.headers;
  var range = this.sheet.getRange(rowNumber, 1, 1, headers.length);
  var current = range.getValues()[0];
  headers.forEach(function (h, i) {
    if (h && Object.prototype.hasOwnProperty.call(patch, h)) current[i] = patch[h];
  });
  range.setValues([current]);
  this.lupakan_();
  return true;
};

/**
 * Cari nomor baris berdasarkan id memakai TextFinder — jauh lebih cepat daripada
 * membaca seluruh tabel (penting untuk TRANSAKSI yang bisa ribuan baris).
 */
Tabel.prototype.barisDariId_ = function (id) {
  var idx = this.headers.indexOf('id');
  var last = this.sheet.getLastRow();
  if (idx < 0 || last < 2 || !id) return 0;
  var r = this.sheet.getRange(2, idx + 1, last - 1, 1)
    .createTextFinder(String(id)).matchEntireCell(true).matchCase(true).findNext();
  return r ? r.getRow() : 0;
};

/** Baca satu kolom saja (mis. id) tanpa memuat seluruh tabel. */
Tabel.prototype.kolom_ = function (nama) {
  var idx = this.headers.indexOf(nama);
  var last = this.sheet.getLastRow();
  if (idx < 0 || last < 2) return [];
  return this.sheet.getRange(2, idx + 1, last - 1, 1).getValues().map(function (r) { return r[0]; });
};

/** Satu baris sebagai objek. */
Tabel.prototype.ambilBaris_ = function (rowNumber) {
  var v = this.sheet.getRange(rowNumber, 1, 1, this.headers.length).getValues()[0];
  var o = { _row: rowNumber };
  this.headers.forEach(function (h, i) { if (h) o[h] = v[i]; });
  return o;
};

Tabel.prototype.updateById = function (id, patch) {
  var row = this.barisDariId_(id);
  if (!row) throw new Error('Data dengan ID ' + id + ' tidak ditemukan.');
  return this.updateByRow(row, patch);
};

Tabel.prototype.deleteById = function (id) {
  var row = this.barisDariId_(id);
  if (!row) throw new Error('Data dengan ID ' + id + ' tidak ditemukan.');
  this.sheet.deleteRow(row);
  this.lupakan_();
  return true;
};

Tabel.prototype.nextId = function (prefix, digits) {
  digits = digits || 3;
  var maks = 0;
  this.kolom_('id').forEach(function (v) {
    var s = String(v || '');
    if (s.indexOf(prefix) === 0) {
      var n = parseInt(s.substring(prefix.length), 10);
      if (!isNaN(n) && n > maks) maks = n;
    }
  });
  return prefix + pad(maks + 1, digits);
};

/* -------------------------------- Settings ------------------------------- */

var _settingCache = null;

function semuaSetting() {
  if (_settingCache) return _settingCache;
  var rows = new Tabel('SETTINGS').all();
  var map = {};
  rows.forEach(function (r) { map[String(r.key)] = r.value; });
  _settingCache = map;
  return map;
}

function getSetting(key, fallback) {
  var v = semuaSetting()[key];
  return (v === undefined || v === '') ? (fallback === undefined ? '' : fallback) : v;
}

function setSetting(key, value) {
  var t = new Tabel('SETTINGS');
  var row = t.find(function (r) { return String(r.key) === key; });
  if (row) t.updateByRow(row._row, { value: value });
  else t.insert({ key: key, value: value, keterangan: '' });
  _settingCache = null;
  return true;
}

/* ------------------------------- Waktu ----------------------------------- */

var _tzMemo = null;
function zonaWaktu_() {
  if (_tzMemo) return _tzMemo;
  try { _tzMemo = SS_().getSpreadsheetTimeZone() || 'Asia/Jakarta'; }
  catch (e) { _tzMemo = 'Asia/Jakarta'; }
  return _tzMemo;
}

function sekarang_() { return new Date(); }

function pad(n, len) {
  var s = String(n);
  while (s.length < len) s = '0' + s;
  return s;
}

/**
 * Normalkan tanggal menjadi teks "YYYY-MM-DD".
 * Google Sheets diam-diam mengubah teks tanggal menjadi objek Date, jadi
 * SETIAP pembacaan kolom tanggal harus lewat sini.
 */
function tanggalTeks_(v) {
  if (v === null || v === undefined || v === '') return '';
  if (v instanceof Date) {
    return isNaN(v.getTime()) ? '' : Utilities.formatDate(v, zonaWaktu_(), 'yyyy-MM-dd');
  }
  var s = String(v).trim();
  var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + '-' + pad(Number(m[2]), 2) + '-' + pad(Number(m[3]), 2);
  var d = new Date(s);
  if (!isNaN(d.getTime())) return Utilities.formatDate(d, zonaWaktu_(), 'yyyy-MM-dd');
  return s;
}

/** Normalkan periode menjadi teks "YYYY-MM" (lihat catatan di tanggalTeks_). */
function periodeTeks_(v) {
  if (v === null || v === undefined || v === '') return '';
  if (v instanceof Date) {
    return isNaN(v.getTime()) ? '' : Utilities.formatDate(v, zonaWaktu_(), 'yyyy-MM');
  }
  var s = String(v).trim();
  var m = s.match(/^(\d{4})-(\d{1,2})/);
  if (m) return m[1] + '-' + pad(Number(m[2]), 2);
  var d = new Date(s);
  if (!isNaN(d.getTime())) return Utilities.formatDate(d, zonaWaktu_(), 'yyyy-MM');
  return s;
}

function tahunPeriode_(v) { return periodeTeks_(v).substring(0, 4); }

function periodeDariTanggal_(tgl) { return tanggalTeks_(tgl).substring(0, 7); }

function tanggalHariIni_() {
  return Utilities.formatDate(new Date(), zonaWaktu_(), 'yyyy-MM-dd');
}

function periodeSekarang_() {
  return Utilities.formatDate(new Date(), zonaWaktu_(), 'yyyy-MM');
}

function waktuIso_(v) {
  if (!v) return '';
  var d = (v instanceof Date) ? v : new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return Utilities.formatDate(d, zonaWaktu_(), 'yyyy-MM-dd HH:mm:ss');
}

function validTanggal_(s) { return /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(String(s)); }
function validPeriode_(s) { return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(s)); }

/** Geser periode "YYYY-MM" sebanyak n bulan (boleh negatif). */
function geserPeriode_(periode, n) {
  var p = periodeTeks_(periode);
  var th = parseInt(p.substring(0, 4), 10);
  var bl = parseInt(p.substring(5, 7), 10) - 1 + n;
  th += Math.floor(bl / 12);
  bl = ((bl % 12) + 12) % 12;
  return th + '-' + pad(bl + 1, 2);
}

var NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var BULAN_SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function namaPeriode_(p) {
  var t = periodeTeks_(p);
  if (!validPeriode_(t)) return t;
  return NAMA_BULAN[parseInt(t.substring(5, 7), 10) - 1] + ' ' + t.substring(0, 4);
}

function namaPeriodeSingkat_(p) {
  var t = periodeTeks_(p);
  if (!validPeriode_(t)) return t;
  return BULAN_SINGKAT[parseInt(t.substring(5, 7), 10) - 1] + ' ' + t.substring(2, 4);
}

/* ------------------------------- Angka ----------------------------------- */

function angka_(v) {
  if (v === '' || v === null || v === undefined) return 0;
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  var s = String(v).trim().replace(/\s/g, '');
  var negatif = /^.*$/.test(s) || /^-/.test(s);
  s = s.replace(/[()]/g, '').replace(/[^0-9,.\-]/g, '');
  // Format Indonesia: titik = pemisah ribuan, koma = desimal
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, '');
  var n = parseFloat(s);
  if (isNaN(n)) return 0;
  n = Math.abs(n);
  return negatif ? -n : n;
}

/** Bulatkan ke 2 desimal untuk menghindari galat floating point. */
function bulat2_(n) {
  if (!isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

function bool_(v) {
  if (v === true) return true;
  if (v === false || v === '' || v === null || v === undefined) return false;
  var s = String(v).trim().toLowerCase();
  return s === 'true' || s === '1' || s === 'ya' || s === 'yes' || s === 'aktif';
}

/* ------------------------------ Keamanan --------------------------------- */

function hashSandi_(sandi, salt) {
  var raw = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(salt) + '::' + String(sandi) + '::uangku',
    Utilities.Charset.UTF_8
  );
  return raw.map(function (b) {
    var v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

/** Bandingkan teks tanpa berhenti di karakter pertama yang beda. */
function samaAman_(a, b) {
  a = String(a); b = String(b);
  var beda = a.length === b.length ? 0 : 1;
  var n = Math.max(a.length, b.length);
  for (var i = 0; i < n; i++) beda |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return beda === 0;
}

/** Perbandingan teks "natural" (angka dibandingkan sebagai angka) untuk urut kode akun. */
function bandingKode_(a, b) {
  var pa = String(a || '').toLowerCase().match(/\d+|\D+/g) || [];
  var pb = String(b || '').toLowerCase().match(/\d+|\D+/g) || [];
  var n = Math.min(pa.length, pb.length);
  for (var i = 0; i < n; i++) {
    var x = pa[i], y = pb[i];
    if (/^\d/.test(x) && /^\d/.test(y)) {
      var d = parseInt(x, 10) - parseInt(y, 10);
      if (d) return d < 0 ? -1 : 1;
    } else if (x !== y) {
      return x < y ? -1 : 1;
    }
  }
  return pa.length === pb.length ? 0 : (pa.length < pb.length ? -1 : 1);
}

function acakToken_() {
  return Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').substring(0, 8);
}

/* ------------------------------ Eksekusi --------------------------------- */

function denganKunci_(fn, timeoutMs) {
  var lock = LockService.getScriptLock();
  var ok = lock.tryLock(timeoutMs || 25000);
  if (!ok) throw new Error('Sistem sedang memproses data lain. Tunggu beberapa detik lalu coba lagi.');
  try { return fn(); }
  finally { try { lock.releaseLock(); } catch (e) {} }
}

function catatLog_(aksi, detail) {
  try {
    new Tabel('LOG').insert({
      waktu: sekarang_(),
      aksi: aksi,
      detail: typeof detail === 'string' ? detail : JSON.stringify(detail)
    });
  } catch (e) { /* log tidak boleh menggagalkan transaksi */ }
}

function teksAman_(v, maks) {
  var s = String(v === undefined || v === null ? '' : v).trim();
  if (maks && s.length > maks) s = s.substring(0, maks);
  return s;
}

function wajib_(nilai, namaField) {
  if (nilai === '' || nilai === null || nilai === undefined) {
    throw new Error('Kolom "' + namaField + '" wajib diisi.');
  }
  return nilai;
}

/**
 * Ubah hasil apa pun menjadi struktur yang PASTI bisa dikirim google.script.run.
 * Satu nilai Date / NaN / fungsi yang lolos membuat SELURUH balasan jadi kosong
 * di sisi browser ("Tidak ada balasan dari server").
 */
function bersihkan_(v, kedalaman) {
  kedalaman = kedalaman || 0;
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return waktuIso_(v);

  var t = typeof v;
  if (t === 'number') return isFinite(v) ? v : 0;
  if (t === 'string' || t === 'boolean') return v;
  if (t === 'function') return null;
  if (t !== 'object') return String(v);
  if (kedalaman > 8) return null;

  if (Object.prototype.toString.call(v) === '[object Array]') {
    var arr = [];
    for (var i = 0; i < v.length; i++) arr.push(bersihkan_(v[i], kedalaman + 1));
    return arr;
  }

  var out = {};
  for (var k in v) {
    if (!Object.prototype.hasOwnProperty.call(v, k)) continue;
    if (k === '_row') continue;
    out[k] = bersihkan_(v[k], kedalaman + 1);
  }
  return out;
}

/* --------------------------- Cache sederhana ------------------------------ */

function cacheAmbil_(kunci) {
  try {
    var s = CacheService.getScriptCache().get(kunci);
    return s ? JSON.parse(s) : null;
  } catch (e) { return null; }
}

function cacheSimpan_(kunci, nilai, detik) {
  try { CacheService.getScriptCache().put(kunci, JSON.stringify(nilai), detik || 300); }
  catch (e) {}
}

function cacheHapus_(kunci) {
  try { CacheService.getScriptCache().remove(kunci); } catch (e) {}
}

/* ------------------------- Cache untuk teks besar -------------------------- */
/*
 * CacheService membatasi satu nilai maksimal 100 KB. Snapshot data bisa lebih besar,
 * jadi dipotong menjadi beberapa bagian dan disimpan/diambil sekaligus (putAll/getAll).
 */
var POTONG_CACHE = 90000;

function cacheBesarSimpan_(kunci, teks, detik) {
  try {
    var n = Math.ceil(teks.length / POTONG_CACHE) || 1;
    if (n > 80) return false;                       // terlalu besar, tidak usah di-cache
    var peta = {};
    peta[kunci + '_n'] = String(n);
    for (var i = 0; i < n; i++) peta[kunci + '_' + i] = teks.substring(i * POTONG_CACHE, (i + 1) * POTONG_CACHE);
    CacheService.getScriptCache().putAll(peta, detik || 21600);
    return true;
  } catch (e) { return false; }
}

function cacheBesarAmbil_(kunci) {
  try {
    var c = CacheService.getScriptCache();
    var n = Number(c.get(kunci + '_n') || 0);
    if (!n) return null;
    var kunciList = [];
    for (var i = 0; i < n; i++) kunciList.push(kunci + '_' + i);
    var hasil = c.getAll(kunciList);
    var out = '';
    for (var j = 0; j < n; j++) {
      var bag = hasil[kunciList[j]];
      if (bag === undefined || bag === null) return null;
      out += bag;
    }
    return out;
  } catch (e) { return null; }
}

/* ---------------------- Versi data (untuk cache hasil) --------------------- */
/*
 * Snapshot data disimpan di cache server dengan kunci yang memuat "versi data".
 * Setiap ada perubahan data, versi dinaikkan sehingga cache lama otomatis tidak dipakai.
 * Aplikasi di browser juga menyimpan versi ini untuk tahu kapan perlu sinkron ulang.
 */
function versiData_() {
  var c = CacheService.getScriptCache();
  var v = null;
  try { v = c.get('uangku_ver'); } catch (e) {}
  if (!v) {
    try { v = PropertiesService.getScriptProperties().getProperty('uangku_ver'); } catch (e) {}
    v = v || String(Date.now());
    try { c.put('uangku_ver', v, 21600); } catch (e) {}
  }
  return v;
}

function naikkanVersi_() {
  var v = String(Date.now());
  try { PropertiesService.getScriptProperties().setProperty('uangku_ver', v); } catch (e) {}
  try { CacheService.getScriptCache().put('uangku_ver', v, 21600); } catch (e) {}
  return v;
}
