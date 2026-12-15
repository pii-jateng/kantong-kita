/*******************************************************************************
 * Kantongmu — Aplikasi Keuangan Organisasi
 * 00_Setup.gs — Skema spreadsheet, instalasi, migrasi, menu
 ******************************************************************************/

var APP_VERSION = '4.0.0';

/* ------------------------------- Skema tabel ------------------------------ */
/* Kolom baru SELALU ditambahkan di akhir agar data lama tidak bergeser. */

var SCHEMA = {
  SETTINGS: ['key', 'value', 'keterangan'],

  REKENING: [
    'id', 'nama', 'jenis', 'saldo_awal', 'warna', 'ikon',
    'target_nominal', 'target_tanggal', 'imbal_hasil_pct', 'setoran_rutin',
    'catatan', 'aktif', 'urutan', 'dibuat'
  ],

  KATEGORI: [
    'id', 'nama', 'tipe', 'ikon', 'warna', 'anggaran_bulanan',
    'aktif', 'urutan', 'dibuat',
    'kode', 'kelompok', 'induk_id'
  ],

  TRANSAKSI: [
    'id', 'req_id', 'tanggal', 'periode', 'tipe', 'kategori_id',
    'rekening_id', 'rekening_tujuan_id', 'nominal', 'biaya_admin',
    'catatan', 'dibuat', 'diubah',
    'pihak', 'dibuat_oleh', 'diubah_oleh'
  ],

  SESI: ['token', 'dibuat', 'terakhir', 'kadaluarsa', 'perangkat', 'user_id'],

  PENGGUNA: [
    'id', 'username', 'nama', 'peran', 'sandi_hash', 'sandi_salt',
    'aktif', 'dibuat', 'terakhir_masuk'
  ],

  BUKTI: [
    'id', 'trx_id', 'nama_file', 'file_id', 'mime', 'ukuran',
    'diunggah_oleh', 'diunggah_pada'
  ],

  LOG: ['waktu', 'aksi', 'detail']
};

/** Kolom yang WAJIB berformat teks agar Sheets tidak mengubahnya jadi tanggal/angka. */
var KOLOM_TEKS = {
  TRANSAKSI: ['periode', 'tanggal', 'req_id', 'pihak'],
  REKENING: ['target_tanggal'],
  KATEGORI: ['kode'],
  PENGGUNA: ['username', 'sandi_hash', 'sandi_salt'],
  SETTINGS: ['value']
};

/** Kolom nominal — diberi format ribuan agar enak dibaca langsung di Sheets. */
var KOLOM_NOMINAL = {
  REKENING: ['saldo_awal', 'target_nominal', 'setoran_rutin'],
  KATEGORI: ['anggaran_bulanan'],
  TRANSAKSI: ['nominal', 'biaya_admin'],
  BUKTI: ['ukuran']
};

var DEFAULT_SETTINGS = [
  ['app_nama', 'Kantongmu', 'Nama aplikasi yang tampil di header'],
  ['app_subjudul', 'Keuangan Organisasi', 'Sub judul kecil di bawah nama'],
  ['pemilik', 'Organisasi', 'Nama organisasi — dipakai pada sapaan dashboard'],
  ['mata_uang', 'Rp', 'Simbol mata uang'],
  ['desimal', '0', 'Jumlah angka di belakang koma (0 atau 2)'],
  ['tema', 'auto', 'auto | terang | gelap'],
  ['aksen', 'biru', 'biru | ungu | hijau | jingga'],
  ['sesi_menit', '720', 'Umur sesi dalam menit'],
  ['kunci_idle_menit', '5', 'Auto-kunci layar setelah diam sekian menit (0 = mati)'],
  ['mulai_periode', '', 'Periode awal pembukuan (YYYY-MM), kosong = otomatis'],
  ['versi', APP_VERSION, 'Versi aplikasi saat instalasi terakhir']
];

var REKENING_CONTOH = [
  { nama: 'Kas Organisasi', jenis: 'TUNAI', saldo_awal: 0, warna: '#34c759', ikon: 'cash' },
  { nama: 'Bank Utama', jenis: 'BANK', saldo_awal: 0, warna: '#0a84ff', ikon: 'bank' },
  { nama: 'E-Wallet', jenis: 'EWALLET', saldo_awal: 0, warna: '#5e5ce6', ikon: 'wallet' },
  { nama: 'Dana Abadi', jenis: 'DANA_ABADI', saldo_awal: 0, warna: '#ff9f0a', ikon: 'shield', target_nominal: 0, imbal_hasil_pct: 0 },
  { nama: 'Deposito / Reksa Dana', jenis: 'INVESTASI', saldo_awal: 0, warna: '#ff375f', ikon: 'chart', target_nominal: 0, imbal_hasil_pct: 6 }
];

/**
 * Bagan akun bawaan (nirlaba sederhana).
 * Baris: [kode, nama, kelompok, kode induk, ikon, warna]
 */
var BAGAN_BAWAAN = [
  ['100', 'Aset', 'ASET', '', 'briefcase', '#0a84ff'],
  ['110', 'Piutang', 'PIUTANG', '100', 'doc', '#ff9f0a'],
  ['111', 'Piutang Anggota', 'PIUTANG', '110', 'hand', '#ff9f0a'],
  ['112', 'Piutang Lain', 'PIUTANG', '110', 'doc', '#98989d'],
  ['120', 'Aset Tetap & Inventaris', 'ASET', '100', 'store', '#5e5ce6'],
  ['200', 'Kewajiban', 'UTANG', '', 'doc', '#ff375f'],
  ['210', 'Uang Muka / DP Diterima', 'UTANG', '200', 'gift', '#ff375f'],
  ['220', 'Utang Usaha', 'UTANG', '200', 'cart', '#ff375f'],
  ['230', 'Pinjaman Diterima', 'UTANG', '200', 'doc', '#bf5af2'],
  ['300', 'Aset Neto', 'ASET_NETO', '', 'chart', '#30d158'],
  ['310', 'Aset Neto Tanpa Pembatasan', 'ASET_NETO', '300', 'chart', '#34c759'],
  ['320', 'Aset Neto Dengan Pembatasan / Dana Abadi', 'ASET_NETO', '300', 'heart', '#30d158'],
  ['400', 'Pendapatan', 'PENDAPATAN', '', 'plus', '#34c759'],
  ['410', 'Iuran Anggota', 'PENDAPATAN', '400', 'hand', '#0a84ff'],
  ['411', 'Iuran Bulanan', 'PENDAPATAN', '410', 'hand', '#0a84ff'],
  ['412', 'Iuran Pendaftaran', 'PENDAPATAN', '410', 'plus', '#64d2ff'],
  ['420', 'Donasi & Hibah', 'PENDAPATAN', '400', 'gift', '#5e5ce6'],
  ['421', 'Donasi Umum', 'PENDAPATAN', '420', 'gift', '#5e5ce6'],
  ['422', 'Hibah', 'PENDAPATAN', '420', 'briefcase', '#bf5af2'],
  ['430', 'Pendapatan Kegiatan & Usaha', 'PENDAPATAN', '400', 'store', '#34c759'],
  ['440', 'Imbal Hasil Investasi', 'PENDAPATAN', '400', 'chart', '#ff9f0a'],
  ['490', 'Pendapatan Lain', 'PENDAPATAN', '400', 'plus', '#8e8e93'],
  ['500', 'Beban', 'BEBAN', '', 'dots', '#ff375f'],
  ['510', 'Beban Program & Kegiatan', 'BEBAN', '500', 'play', '#bf5af2'],
  ['511', 'Konsumsi', 'BEBAN', '510', 'food', '#ff9f0a'],
  ['512', 'Transportasi', 'BEBAN', '510', 'car', '#0a84ff'],
  ['513', 'Perlengkapan Kegiatan', 'BEBAN', '510', 'cart', '#5e5ce6'],
  ['520', 'Beban Administrasi', 'BEBAN', '500', 'doc', '#64d2ff'],
  ['521', 'ATK & Cetak', 'BEBAN', '520', 'book', '#64d2ff'],
  ['522', 'Komunikasi & Internet', 'BEBAN', '520', 'bolt', '#ff375f'],
  ['523', 'Listrik & Air', 'BEBAN', '520', 'bolt', '#ff9f0a'],
  ['524', 'Biaya Bank', 'BEBAN', '520', 'doc', '#8e8e93'],
  ['530', 'Honor & Gaji', 'BEBAN', '500', 'briefcase', '#0a84ff'],
  ['540', 'Beban Sosial & Bantuan', 'BEBAN', '500', 'heart', '#30d158'],
  ['590', 'Beban Lain', 'BEBAN', '500', 'dots', '#98989d']
];

/* --------------------------------- Menu ---------------------------------- */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('⚙︎ Menu')
    .addItem('Pasang / Perbaiki Struktur', 'setupAplikasi')
    .addSeparator()
    .addItem('Isi Bagan Akun Bawaan', 'isiBaganAkunBawaan')
    .addItem('Isi Data Contoh Lengkap', 'isiDataContohLengkap')
    .addSeparator()
    .addItem('Cek Kesehatan Sistem', 'jalankanCekKesehatan')
    .addItem('Otorisasi Drive', 'otorisasiDrive')
    .addSeparator()
    .addItem('Atur Ulang Semua Akun', 'resetSemuaAkun')
    .addItem('Hapus Semua Transaksi', 'hapusSemuaTransaksi')
    .addToUi();
}

/* ------------------------------- Instalasi -------------------------------- */

function setupAplikasi() {
  try { naikkanVersi_(); } catch (e) {}
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  Object.keys(SCHEMA).forEach(function (nama) {
    var sh = ss.getSheetByName(nama);
    if (!sh) sh = ss.insertSheet(nama);
    pasangHeader_(sh, SCHEMA[nama]);
  });

  // Isi setting bawaan bila belum ada
  var tset = new Tabel('SETTINGS');
  var ada = {};
  tset.all().forEach(function (r) { ada[String(r.key)] = true; });
  var baru = [];
  DEFAULT_SETTINGS.forEach(function (d) {
    if (!ada[d[0]]) baru.push({ key: d[0], value: d[1], keterangan: d[2] });
  });
  if (baru.length) tset.insertMany(baru);
  setSetting('versi', APP_VERSION);

  _MEMO = {};
  formatKolom_();
  migrasiPeriodeTeks_();
  migrasiKategori_();
  migrasiTransfer_();
  _MEMO = {};
  rapikanTampilanSheet_();
  try { naikkanVersi_(); } catch (e) {}

  var ui;
  try { ui = SpreadsheetApp.getUi(); } catch (e) { ui = null; }
  if (ui) {
    ui.alert('Kantongmu ' + APP_VERSION,
      'Struktur siap.\n\n' +
      'Langkah berikutnya:\n' +
      '1. Menu "Isi Bagan Akun Bawaan" (opsional) atau "Isi Data Contoh Lengkap"\n' +
      '2. Deploy → New deployment → Web app\n' +
      '     Execute as: Me   |   Who has access: Anyone\n' +
      '3. Buka URL-nya, lalu buat akun admin pertama.',
      ui.ButtonSet.OK);
  }
  return true;
}

function pasangHeader_(sh, headers) {
  if (sh.getMaxColumns() < headers.length) {
    sh.insertColumnsAfter(sh.getMaxColumns(), headers.length - sh.getMaxColumns());
  }
  var lebar = Math.max(sh.getLastColumn(), headers.length);
  var kini = sh.getRange(1, 1, 1, lebar).getValues()[0].map(function (h) { return String(h).trim(); });
  var sama = headers.every(function (h, i) { return kini[i] === h; });
  if (!sama) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  var hdr = sh.getRange(1, 1, 1, headers.length);
  hdr.setFontWeight('bold').setBackground('#0b0b0f').setFontColor('#ffffff').setVerticalAlignment('middle');
  sh.setFrozenRows(1);
  if (sh.getMaxColumns() > headers.length) {
    sh.deleteColumns(headers.length + 1, sh.getMaxColumns() - headers.length);
  }
  return sh;
}

/** Kunci kolom teks jadi '@' dan beri format ribuan pada kolom nominal. */
function formatKolom_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  function terapkan(peta, format) {
    Object.keys(peta).forEach(function (namaSheet) {
      var sh = ss.getSheetByName(namaSheet);
      if (!sh) return;
      var headers = SCHEMA[namaSheet];
      peta[namaSheet].forEach(function (kolom) {
        var idx = headers.indexOf(kolom);
        if (idx < 0) return;
        sh.getRange(2, idx + 1, Math.max(sh.getMaxRows() - 1, 1), 1).setNumberFormat(format);
      });
    });
  }

  terapkan(KOLOM_TEKS, '@');
  terapkan(KOLOM_NOMINAL, '#,##0');
  return true;
}

function rapikanTampilanSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var lebar = {
    SETTINGS: [170, 280, 360],
    REKENING: [80, 190, 110, 120, 90, 90, 130, 120, 110, 120, 220, 70, 70, 160],
    KATEGORI: [80, 200, 130, 90, 90, 130, 70, 70, 160, 90, 110, 90],
    TRANSAKSI: [90, 150, 110, 90, 90, 110, 110, 130, 130, 110, 260, 160, 160, 160, 90, 90],
    SESI: [260, 160, 160, 160, 220, 90],
    PENGGUNA: [80, 140, 180, 90, 300, 140, 70, 160, 160],
    BUKTI: [90, 90, 220, 220, 120, 90, 100, 160],
    LOG: [160, 160, 420]
  };
  Object.keys(lebar).forEach(function (nama) {
    var sh = ss.getSheetByName(nama);
    if (!sh) return;
    lebar[nama].forEach(function (w, i) {
      try { sh.setColumnWidth(i + 1, w); } catch (e) {}
    });
  });
  return true;
}

/* -------------------------------- Migrasi -------------------------------- */

/**
 * Perbaiki baris lama yang periodenya sudah terlanjur berubah jadi Date
 * oleh Google Sheets. Tulis ulang sebagai teks "YYYY-MM".
 */
function migrasiPeriodeTeks_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('TRANSAKSI');
  if (!sh) return 0;
  var last = sh.getLastRow();
  if (last < 2) return 0;

  var iPeriode = SCHEMA.TRANSAKSI.indexOf('periode') + 1;
  var iTanggal = SCHEMA.TRANSAKSI.indexOf('tanggal') + 1;
  var n = 0;

  [[iPeriode, periodeTeks_], [iTanggal, tanggalTeks_]].forEach(function (pasang) {
    var kol = pasang[0], fn = pasang[1];
    var rng = sh.getRange(2, kol, last - 1, 1);
    var nilai = rng.getValues();
    var ubah = false;
    var keluar = nilai.map(function (baris) {
      var asli = baris[0];
      var rapi = fn(asli);
      if (String(asli) !== rapi) { ubah = true; n++; }
      return [rapi];
    });
    rng.setNumberFormat('@');
    if (ubah) rng.setValues(keluar);
  });

  return n;
}

/**
 * Lengkapi kolom kelompok & kode pada kategori lama (idempoten).
 * PEMASUKAN -> PENDAPATAN (4-9xx), selain itu BEBAN (5-9xx).
 */
function migrasiKategori_() {
  var t = new Tabel('KATEGORI');
  var rows = t.all();
  var dipakai = {}, urut = {};
  rows.forEach(function (r) { if (String(r.kode || '').trim()) dipakai[String(r.kode).trim().toLowerCase()] = 1; });
  var awalKode = { ASET: '1', PIUTANG: '1', UTANG: '2', ASET_NETO: '3', PENDAPATAN: '4', BEBAN: '5' };
  var n = 0;
  rows.forEach(function (r) {
    var kel = String(r.kelompok || '').trim().toUpperCase();
    var kode = String(r.kode || '').trim();
    if (kel && kode) return;
    var patch = {};
    if (!kel) {
      kel = String(r.tipe || '').toUpperCase() === 'PEMASUKAN' ? 'PENDAPATAN' : 'BEBAN';
      patch.kelompok = kel;
    }
    if (!kode) {
      var awal = awalKode[kel] || '5';
      var no = urut[awal] || 900;
      do { no++; kode = awal + '-' + pad(no, 3); } while (dipakai[kode.toLowerCase()]);
      urut[awal] = no;
      dipakai[kode.toLowerCase()] = 1;
      patch.kode = kode;
    }
    t.updateByRow(r._row, patch);
    n++;
  });
  if (n) catatLog_('MIGRASI', 'Kategori dilengkapi: ' + n);
  return n;
}

/** Ubah tipe transaksi lama TRANSFER menjadi PINDAH (idempoten). */
function migrasiTransfer_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('TRANSAKSI');
  if (!sh || sh.getLastRow() < 2) return 0;
  var kol = SCHEMA.TRANSAKSI.indexOf('tipe') + 1;
  var rng = sh.getRange(2, kol, sh.getLastRow() - 1, 1);
  var nilai = rng.getValues(), n = 0;
  nilai.forEach(function (b) {
    if (String(b[0]).trim().toUpperCase() === 'TRANSFER') { b[0] = 'PINDAH'; n++; }
  });
  if (n) { rng.setValues(nilai); catatLog_('MIGRASI', 'TRANSFER -> PINDAH: ' + n); }
  return n;
}

/* ------------------------------ Data contoh ------------------------------- */

function seedContoh() {
  try { naikkanVersi_(); } catch (e) {}
  var trek = new Tabel('REKENING');
  var tkat = new Tabel('KATEGORI');
  var kini = sekarang_();

  if (!trek.all().length) {
    var urut = 0;
    trek.insertMany(REKENING_CONTOH.map(function (r) {
      urut++;
      return {
        id: 'R' + pad(urut, 3),
        nama: r.nama,
        jenis: r.jenis,
        saldo_awal: r.saldo_awal || 0,
        warna: r.warna,
        ikon: r.ikon,
        target_nominal: r.target_nominal || 0,
        target_tanggal: '',
        imbal_hasil_pct: r.imbal_hasil_pct || 0,
        setoran_rutin: 0,
        catatan: '',
        aktif: true,
        urutan: urut,
        dibuat: kini
      };
    }));
  }

  if (!tkat.all().length) isiBaganBawaan_();

  formatKolom_();

  var ui;
  try { ui = SpreadsheetApp.getUi(); } catch (e) { ui = null; }
  if (ui) ui.alert('Selesai', 'Rekening contoh dan bagan akun bawaan sudah terisi. Semuanya bisa diubah, ditambah, atau dihapus dari dalam aplikasi.', ui.ButtonSet.OK);
  return true;
}

/* -------------------------------- Utilitas -------------------------------- */

function tampilkanUrlWebApp() {
  var url = '';
  try { url = ScriptApp.getService().getUrl(); } catch (e) {}
  var ui = SpreadsheetApp.getUi();
  if (!url) {
    ui.alert('Belum di-deploy', 'Buka Deploy → New deployment → Web app terlebih dahulu.', ui.ButtonSet.OK);
    return '';
  }
  ui.alert('URL Aplikasi', url + '\n\nSalin dan buka di ponsel. Tambahkan ke Layar Utama agar terasa seperti aplikasi.', ui.ButtonSet.OK);
  return url;
}

function resetSemuaAkun() {
  try { naikkanVersi_(); } catch (e) {}
  var ui = SpreadsheetApp.getUi();
  var jwb = ui.alert('Atur Ulang Semua Akun',
    'SEMUA akun pengguna dan sesi login akan dihapus. Saat aplikasi dibuka lagi, Anda diminta membuat akun admin pertama.\nData keuangan tidak berubah.\n\nLanjutkan?',
    ui.ButtonSet.YES_NO);
  if (jwb !== ui.Button.YES) return false;

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ['PENGGUNA', 'SESI'].forEach(function (nama) {
    var sh = ss.getSheetByName(nama);
    if (sh && sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
  });
  _MEMO = {};
  catatLog_('RESET_AKUN', 'Semua akun dihapus lewat menu');
  ui.alert('Selesai', 'Semua akun sudah dihapus. Buka aplikasi untuk membuat akun admin baru.', ui.ButtonSet.OK);
  return true;
}

/**
 * Memicu dialog izin Drive dan langsung membuat folder bukti (bila belum ada).
 * Jalankan dari editor Apps Script (pilih fungsi ini → Jalankan) atau dari menu spreadsheet.
 * Setelah izin disetujui, lakukan Deploy > Kelola deployment > Versi baru.
 */
function otorisasiDrive() {
  var folder = folderBukti_();
  var info = 'Izin Drive aktif.\nFolder bukti: ' + folder.getName() + '\n' + folder.getUrl() +
    '\n\nLangkah berikutnya: Deploy > Kelola deployment > Versi baru (Jalankan sebagai: Saya).';
  Logger.log(info);
  try {
    var ui = SpreadsheetApp.getUi();
    ui.alert('Otorisasi Drive', info, ui.ButtonSet.OK);
  } catch (e) { /* dijalankan dari editor tanpa UI: cukup log */ }
  return folder.getUrl();
}

/** Menu: isi bagan akun bawaan (hanya bila belum ada transaksi yang memakai kategori). */
function isiBaganAkunBawaan() {
  var ui = SpreadsheetApp.getUi();
  var jwb = ui.alert('Isi Bagan Akun Bawaan',
    'Isi sheet KATEGORI akan DIGANTI dengan bagan akun nirlaba bawaan. Hanya bisa bila tidak ada transaksi yang memakai kategori.\n\nLanjutkan?',
    ui.ButtonSet.YES_NO);
  if (jwb !== ui.Button.YES) return false;
  try {
    var h = denganKunci_(function () { return coaIsiBawaan_({ konfirmasi: 'ISI' }); });
    ui.alert('Selesai', h.jumlah + ' akun bawaan sudah terisi.', ui.ButtonSet.OK);
  } catch (e) {
    ui.alert('Gagal', String(e && e.message ? e.message : e), ui.ButtonSet.OK);
  }
  return true;
}

function hapusSemuaTransaksi() {
  try { naikkanVersi_(); } catch (e) {}
  var ui = SpreadsheetApp.getUi();
  var jwb = ui.alert('Hapus Semua Transaksi',
    'SELURUH isi sheet TRANSAKSI akan dihapus permanen.\nRekening, kategori, dan saldo awal TIDAK ikut terhapus.\n\nLanjutkan?',
    ui.ButtonSet.YES_NO);
  if (jwb !== ui.Button.YES) return false;

  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('TRANSAKSI');
  if (sh && sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
  naikkanVersi_();
  ui.alert('Selesai', 'Semua transaksi sudah dihapus.', ui.ButtonSet.OK);
  return true;
}

function jalankanCekKesehatan() {
  var hasil = cekKesehatan();
  var teks = hasil.item.map(function (i) {
    return (i.ok ? '✓ ' : '✗ ') + i.nama + (i.pesan ? ' — ' + i.pesan : '');
  }).join('\n');
  var ui = SpreadsheetApp.getUi();
  ui.alert('Cek Kesehatan — Kantongmu ' + APP_VERSION,
    teks + '\n\n' + hasil.lolos + ' dari ' + hasil.total + ' pemeriksaan lolos.',
    ui.ButtonSet.OK);
  return hasil;
}
