/*******************************************************************************
 * 04_Trx.gs — Transaksi: pemasukan, pengeluaran, pindah dana (sisi tulis)
 *
 * v3: perhitungan saldo, daftar, dan laporan dilakukan di browser.
 * Server hanya memvalidasi, menulis ke sheet, dan mengembalikan baris yang tersimpan.
 ******************************************************************************/

var TIPE_TRX = { MASUK: 1, KELUAR: 1, PINDAH: 1 };

/** Kelompok akun yang boleh dipakai pada tiap jenis transaksi. */
var KELOMPOK_TRX = {
  MASUK: ['PENDAPATAN', 'UTANG', 'PIUTANG', 'ASET', 'ASET_NETO'],
  KELUAR: ['BEBAN', 'PIUTANG', 'UTANG', 'ASET', 'ASET_NETO']
};

function perluPihak_(kelompok) { return kelompok === 'PIUTANG' || kelompok === 'UTANG'; }

/** ADMIN: semua. STAF: hanya baris miliknya (dibuat_oleh = id sendiri). Selain itu: ditolak. */
function bolehUbahTrx_(sesi, dibuatOleh) {
  if (!sesi) return false;
  if (sesi.peran === 'ADMIN') return true;
  if (sesi.peran === 'STAF') return String(dibuatOleh || '') !== '' && String(dibuatOleh) === String(sesi.uid);
  return false;
}

var PESAN_TANPA_IZIN = 'Anda tidak memiliki izin untuk tindakan ini.';

function trxSimpan_(p, sesi) {
  if (!sesi || (sesi.peran !== 'ADMIN' && sesi.peran !== 'STAF')) throw new Error(PESAN_TANPA_IZIN);
  cekLaju_(p.token, 'trx', 90);

  var cache = cekIdempoten_(p.req_id);
  if (cache) return cache;

  var tipe = String(wajib_(p.tipe, 'Jenis transaksi')).toUpperCase();
  if (!Object.prototype.hasOwnProperty.call(TIPE_TRX, tipe)) {
    throw new Error('Jenis transaksi harus MASUK, KELUAR, atau PINDAH.');
  }

  var tanggal = tanggalTeks_(p.tanggal || tanggalHariIni_());
  if (!validTanggal_(tanggal)) throw new Error('Tanggal tidak valid.');
  if (tanggal > geserHari_(tanggalHariIni_(), 1)) throw new Error('Tanggal tidak boleh lebih dari besok.');

  var nominal = angka_(p.nominal);
  if (nominal <= 0) throw new Error('Nominal harus lebih besar dari nol.');
  if (nominal > 1e15) throw new Error('Nominal terlalu besar.');
  var admin = Math.max(0, angka_(p.biaya_admin));

  // Validasi relasi cukup membaca REKENING & KATEGORI (kecil), bukan seluruh transaksi.
  var rekId = String(wajib_(p.rekening_id, 'Rekening'));
  var rekAda = {};
  new Tabel('REKENING').all().forEach(function (r) { rekAda[String(r.id)] = 1; });
  if (!rekAda[rekId]) throw new Error('Rekening tidak ditemukan.');

  var tujuanId = '', katId = '', pihak = '';
  if (tipe === 'PINDAH') {
    tujuanId = String(wajib_(p.rekening_tujuan_id, 'Rekening tujuan'));
    if (!rekAda[tujuanId]) throw new Error('Rekening tujuan tidak ditemukan.');
    if (tujuanId === rekId) throw new Error('Rekening asal dan tujuan tidak boleh sama.');
  } else {
    katId = String(wajib_(p.kategori_id, 'Kategori'));
    var kat = null;
    kategoriSemua_().forEach(function (k) { if (k.id === katId) kat = k; });
    if (!kat) throw new Error('Kategori tidak ditemukan.');
    if (KELOMPOK_TRX[tipe].indexOf(kat.kelompok) < 0) {
      throw new Error('Akun "' + kat.nama + '" (' + kat.kelompok + ') tidak bisa dipakai untuk ' +
        (tipe === 'MASUK' ? 'pemasukan' : 'pengeluaran') + '.');
    }
    pihak = teksAman_(p.pihak, 60);
    if (perluPihak_(kat.kelompok) && !pihak) {
      throw new Error('Pihak (anggota) wajib diisi untuk transaksi piutang/utang.');
    }
    if (tipe === 'MASUK') admin = 0;
  }

  var isi = {
    tanggal: tanggal,
    periode: tanggal.substring(0, 7),
    tipe: tipe,
    kategori_id: katId,
    rekening_id: rekId,
    rekening_tujuan_id: tujuanId,
    nominal: nominal,
    biaya_admin: admin,
    catatan: teksAman_(p.catatan, 200),
    pihak: pihak
  };

  var hasil = denganKunci_(function () {
    var t = new Tabel('TRANSAKSI');
    var id;
    if (p.id) {
      var baris = t.barisDariId_(p.id);
      if (!baris) throw new Error('Transaksi tidak ditemukan.');
      var lama = t.ambilBaris_(baris);
      if (!bolehUbahTrx_(sesi, lama.dibuat_oleh)) throw new Error(PESAN_TANPA_IZIN);
      isi.diubah = sekarang_();
      isi.diubah_oleh = sesi.uid;
      t.updateByRow(baris, isi);
      id = String(p.id);
      isi.dibuat_oleh = String(lama.dibuat_oleh || '');
      catatLog_('TRX_UBAH', id + ' ' + tipe + ' ' + nominal);
    } else {
      id = t.nextId('T', 5);
      isi.id = id;
      isi.req_id = teksAman_(p.req_id, 40);
      isi.dibuat = sekarang_();
      isi.diubah = '';
      isi.dibuat_oleh = sesi.uid;
      isi.diubah_oleh = '';
      t.insert(isi);
      catatLog_('TRX_TAMBAH', id + ' ' + tipe + ' ' + nominal);
    }
    isi.id = id;
    return { id: id, baru: !p.id, trx: trxKeRingkas_(function (k) { return isi[k]; }) };
  });

  simpanIdempoten_(p.req_id, hasil);
  return hasil;
}

function trxHapus_(p, sesi) {
  if (!sesi || (sesi.peran !== 'ADMIN' && sesi.peran !== 'STAF')) throw new Error(PESAN_TANPA_IZIN);
  var id = String(wajib_(p.id, 'ID transaksi'));
  return denganKunci_(function () {
    var t = new Tabel('TRANSAKSI');
    var baris = t.barisDariId_(id);
    if (!baris) return { ok: true, id: id, sudah_tidak_ada: true };   // sudah terhapus → anggap sukses
    var row = t.ambilBaris_(baris);
    if (!bolehUbahTrx_(sesi, row.dibuat_oleh)) throw new Error(PESAN_TANPA_IZIN);
    if (sesi.peran !== 'ADMIN' && adaBuktiUntukTrx_(id)) {
      throw new Error('Transaksi ini memiliki bukti terlampir. Hanya admin yang dapat menghapusnya.');
    }
    if (sesi.peran === 'ADMIN') buktiHapusUntukTrx_(id);
    t.sheet.deleteRow(baris);
    t.lupakan_();
    catatLog_('TRX_HAPUS', id + ' ' + String(row.tipe) + ' ' + angka_(row.nominal));
    return { ok: true, id: id };
  });
}

/* ------------------------------- Pembantu --------------------------------- */

function geserHari_(tanggal, n) {
  var t = tanggalTeks_(tanggal);
  var d = new Date(Number(t.substring(0, 4)), Number(t.substring(5, 7)) - 1, Number(t.substring(8, 10)));
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + pad(d.getMonth() + 1, 2) + '-' + pad(d.getDate(), 2);
}
