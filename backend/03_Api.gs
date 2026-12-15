/*******************************************************************************
 * 03_Api.gs — Satu pintu masuk untuk semua permintaan dari browser
 *
 * ARSITEKTUR v3 (cepat):
 *   • Server TIDAK lagi menghitung dashboard/laporan/daftar untuk setiap menu.
 *   • Browser mengambil SATU snapshot data (aksi "sync"), lalu semua menu dihitung
 *     di browser → pindah menu instan, tanpa menunggu server.
 *   • Aksi tulis mengembalikan baris yang tersimpan + versi data baru, sehingga
 *     browser cukup menambal datanya sendiri (tidak perlu memuat ulang semuanya).
 ******************************************************************************/

/** Aksi yang boleh dipanggil tanpa token sesi. */
var AKSI_PUBLIK = { 'boot': 1, 'login': 1, 'admin.pasang': 1 };

/** Aksi yang mengubah data: setelah berhasil, versi data dinaikkan. */
var AKSI_TULIS = {
  'trx.simpan': 1, 'trx.hapus': 1,
  'rekening.simpan': 1, 'rekening.hapus': 1, 'rekening.urut': 1,
  'kategori.simpan': 1, 'kategori.hapus': 1, 'coa.isi_bawaan': 1,
  'setting.simpan': 1, 'data.reset': 1
};

/** Matriks hak: peran yang boleh menjalankan tiap aksi bersesi. Aksi di luar daftar ditolak. */
var SEMUA_PERAN = ['ADMIN', 'STAF', 'PENINJAU'];
var HAK_AKSI = {
  'sync': SEMUA_PERAN, 'ping': SEMUA_PERAN, 'keluar': SEMUA_PERAN, 'akun.sandi': SEMUA_PERAN,
  'trx.simpan': ['ADMIN', 'STAF'], 'trx.hapus': ['ADMIN', 'STAF'],
  'bukti.unggah': ['ADMIN', 'STAF'], 'bukti.daftar': SEMUA_PERAN, 'bukti.baca': SEMUA_PERAN, 'bukti.hapus': ['ADMIN'],
  'rekening.simpan': ['ADMIN'], 'rekening.hapus': ['ADMIN'], 'rekening.urut': ['ADMIN'],
  'kategori.simpan': ['ADMIN'], 'kategori.hapus': ['ADMIN'], 'coa.isi_bawaan': ['ADMIN'],
  'setting.simpan': ['ADMIN'], 'data.reset': ['ADMIN'], 'sistem.cek': ['ADMIN'],
  'pengguna.daftar': ['ADMIN'], 'pengguna.simpan': ['ADMIN'], 'pengguna.hapus': ['ADMIN']
};

function api(aksi, p) {
  aksi = String(aksi || '');
  p = p || {};
  try {
    var sesi = null;
    if (!AKSI_PUBLIK[aksi]) {
      sesi = ambilSesi_(p.token);
      var boleh = HAK_AKSI[aksi];
      if (!boleh) throw new Error('Aksi "' + aksi + '" tidak dikenal.');
      // Cek peran SEBELUM aksi dijalankan
      if (boleh.indexOf(sesi.peran) < 0) throw new Error('Anda tidak memiliki izin untuk tindakan ini.');
    }

    // Snapshot dikirim sebagai TEKS JSON: jauh lebih cepat daripada membiarkan
    // google.script.run menserialisasi ribuan objek satu per satu.
    if (aksi === 'sync') return sync_(p, sesi);

    var verLama = AKSI_TULIS[aksi] ? versiData_() : '';
    var data = jalankanAksi_(aksi, p, sesi);
    if (AKSI_TULIS[aksi]) {
      data = data || {};
      data.ver_lama = verLama;
      data.ver = naikkanVersi_();
    }
    return { ok: true, aksi: aksi, data: bersihkan_(data) };
  } catch (err) {
    var pesan = (err && err.message) ? String(err.message) : String(err);
    var kode = pesan === 'SESI_HABIS' ? 'SESI_HABIS' : 'GAGAL';
    if (kode === 'SESI_HABIS') pesan = 'Sesi berakhir. Silakan masuk kembali.';
    return { ok: false, aksi: aksi, error: pesan, code: kode };
  }
}

function jalankanAksi_(aksi, p, sesi) {
  switch (aksi) {
    /* ---- publik ---- */
    case 'boot':            return dataBoot_();
    case 'login':           return loginMasuk_(p);
    case 'admin.pasang':    return adminPasang_(p);

    /* ---- sesi ---- */
    case 'akun.sandi':      return akunSandi_(p, sesi);
    case 'keluar':          return sesiTutup_(p.token);
    case 'ping':            return { ok: true, waktu: waktuIso_(sekarang_()) };

    /* ---- transaksi ---- */
    case 'trx.simpan':      return trxSimpan_(p, sesi);
    case 'trx.hapus':       return trxHapus_(p, sesi);

    /* ---- bukti transaksi ---- */
    case 'bukti.unggah':    return buktiUnggah_(p, sesi);
    case 'bukti.daftar':    return buktiDaftar_(p);
    case 'bukti.baca':      return buktiBaca_(p);
    case 'bukti.hapus':     return buktiHapus_(p, sesi);

    /* ---- rekening ---- */
    case 'rekening.simpan': return rekeningSimpan_(p);
    case 'rekening.hapus':  return rekeningHapus_(p);
    case 'rekening.urut':   return rekeningUrut_(p);

    /* ---- kategori / bagan akun ---- */
    case 'kategori.simpan': return kategoriSimpan_(p);
    case 'kategori.hapus':  return kategoriHapus_(p);
    case 'coa.isi_bawaan':  return denganKunci_(function () { return coaIsiBawaan_(p); }, 40000);

    /* ---- pengguna ---- */
    case 'pengguna.daftar': return penggunaDaftar_();
    case 'pengguna.simpan': return penggunaSimpan_(p, sesi);
    case 'pengguna.hapus':  return penggunaHapus_(p);

    /* ---- pengaturan & sistem ---- */
    case 'setting.simpan':  return settingSimpan_(p);
    case 'sistem.cek':      return cekKesehatan();
    case 'data.reset':      return dataReset_(p, sesi);

    default:
      throw new Error('Aksi "' + aksi + '" tidak dikenal.');
  }
}

/* ================================ SYNC ==================================== */

/**
 * Kirim seluruh data dalam satu jawaban.
 * Bila browser mengirim versi yang sama dengan versi server, cukup jawab "sama"
 * (beberapa byte saja) — dipakai untuk cek perubahan di latar belakang.
 */
function sync_(p, sesi) {
  var me = sesi ? meDariSesi_(sesi) : null;
  var ver = versiData_();
  if (p.ver && String(p.ver) === ver) {
    return { ok: true, aksi: 'sync', data: { sama: true, ver: ver, me: me } };
  }
  return { ok: true, aksi: 'sync', json: snapshotJson_(me) };
}

/**
 * Snapshot data sebagai teks JSON, di-cache per versi data.
 * Data khusus pengguna ("me") ada DI LUAR bagian snap yang di-cache bersama.
 */
function snapshotJson_(me) {
  var ver = versiData_();
  var kunci = 'snap_' + ver;
  var isi = cacheBesarAmbil_(kunci);
  if (!isi) {
    isi = JSON.stringify({
      ver: ver,
      setting: settingPublik_(),
      rekening: new Tabel('REKENING').all().map(bentukRekening_),
      kategori: kategoriSemua_(),
      trx: trxRingkas_()
    });
    cacheBesarSimpan_(kunci, isi, 21600);
  }
  // hari_ini dan me di luar cache karena berganti tiap hari / khusus pengguna
  return '{"hari_ini":"' + tanggalHariIni_() + '","me":' + JSON.stringify(me || null) + ',"snap":' + isi + '}';
}

/**
 * Transaksi dalam bentuk array ringkas:
 * [id, tanggal, tipe, kategori_id, rekening_id, rekening_tujuan_id, nominal, biaya_admin, catatan, periode, pihak, dibuat_oleh]
 */
var KOLOM_RINGKAS = ['id', 'tanggal', 'tipe', 'kategori_id', 'rekening_id', 'rekening_tujuan_id', 'nominal', 'biaya_admin', 'catatan', 'periode', 'pihak', 'dibuat_oleh'];

function trxRingkas_() {
  var t = new Tabel('TRANSAKSI');
  var last = t.sheet.getLastRow();
  if (last < 2) return [];
  var values = t.sheet.getRange(2, 1, last - 1, t.headers.length).getValues();
  var idx = {};
  t.headers.forEach(function (h, i) { idx[h] = i; });
  var out = [];
  for (var r = 0; r < values.length; r++) {
    var v = values[r];
    var a = trxKeRingkas_(function (k) { return idx[k] === undefined ? '' : v[idx[k]]; });
    if (a) out.push(a);
  }
  return out;
}

/** Ubah satu baris transaksi (lewat fungsi pembaca kolom) menjadi array ringkas. */
function trxKeRingkas_(ambil) {
  var id = String(ambil('id') || '');
  var tgl = tanggalTeks_(ambil('tanggal'));
  if (!id && !tgl) return null;
  var tipe = String(ambil('tipe') || '').toUpperCase();
  if (tipe === 'TRANSFER') tipe = 'PINDAH';
  var per = periodeTeks_(ambil('periode')) || tgl.substring(0, 7);
  return [
    id, tgl, tipe,
    String(ambil('kategori_id') || ''), String(ambil('rekening_id') || ''), String(ambil('rekening_tujuan_id') || ''),
    angka_(ambil('nominal')), angka_(ambil('biaya_admin')), String(ambil('catatan') || ''),
    per, String(ambil('pihak') || ''), String(ambil('dibuat_oleh') || '')
  ];
}

/* ------------------------- Bentuk data master ----------------------------- */

var JENIS_REKENING = ['TUNAI', 'BANK', 'EWALLET', 'TABUNGAN', 'INVESTASI', 'DANA_ABADI'];
var JENIS_SIMPANAN = { TABUNGAN: 1, INVESTASI: 1, DANA_ABADI: 1 };

function bentukRekening_(r) {
  return {
    id: String(r.id),
    nama: String(r.nama || ''),
    jenis: String(r.jenis || 'BANK').toUpperCase(),
    saldo_awal: angka_(r.saldo_awal),
    warna: String(r.warna || '#0a84ff'),
    ikon: String(r.ikon || 'wallet'),
    target_nominal: angka_(r.target_nominal),
    target_tanggal: tanggalTeks_(r.target_tanggal),
    imbal_hasil_pct: angka_(r.imbal_hasil_pct),
    setoran_rutin: angka_(r.setoran_rutin),
    catatan: String(r.catatan || ''),
    aktif: r.aktif === '' || r.aktif === null || r.aktif === undefined ? true : bool_(r.aktif),
    urutan: angka_(r.urutan)
  };
}

/* Kelompok akun & turunan tipe */
var KELOMPOK_AKUN = ['ASET', 'PIUTANG', 'UTANG', 'ASET_NETO', 'PENDAPATAN', 'BEBAN'];

function tipeDariKelompok_(kel) {
  return kel === 'PENDAPATAN' ? 'PEMASUKAN' : (kel === 'BEBAN' ? 'PENGELUARAN' : 'NERACA');
}

function bentukKategori_(k) {
  var kel = String(k.kelompok || '').toUpperCase();
  if (!kel) kel = String(k.tipe || '').toUpperCase() === 'PEMASUKAN' ? 'PENDAPATAN' : 'BEBAN';
  return {
    id: String(k.id),
    kode: String(k.kode === undefined || k.kode === null ? '' : k.kode),
    nama: String(k.nama || ''),
    kelompok: kel,
    tipe: tipeDariKelompok_(kel),
    induk_id: String(k.induk_id || ''),
    ikon: String(k.ikon || 'dots'),
    warna: String(k.warna || '#8e8e93'),
    anggaran_bulanan: angka_(k.anggaran_bulanan),
    aktif: k.aktif === '' || k.aktif === null || k.aktif === undefined ? true : bool_(k.aktif),
    urutan: angka_(k.urutan)
  };
}

/** Semua kategori, urut menurut kode (natural). */
function kategoriSemua_() {
  return new Tabel('KATEGORI').all().map(bentukKategori_).sort(function (a, b) {
    return bandingKode_(a.kode, b.kode) || (a.urutan - b.urutan);
  });
}

function settingPublik_() {
  var s = semuaSetting();
  return {
    app_nama: String(s.app_nama || 'Kantongmu'),
    app_subjudul: String(s.app_subjudul || 'Keuangan Organisasi'),
    pemilik: String(s.pemilik || ''),
    mata_uang: String(s.mata_uang || 'Rp'),
    desimal: Number(s.desimal || 0) === 2 ? 2 : 0,
    tema: String(s.tema || 'auto'),
    aksen: String(s.aksen || 'biru'),
    kunci_idle_menit: Number(s.kunci_idle_menit === undefined || s.kunci_idle_menit === '' ? 5 : s.kunci_idle_menit),
    sesi_menit: Number(s.sesi_menit || 720),
    versi: APP_VERSION
  };
}
