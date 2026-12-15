/*******************************************************************************
 * 05_Master.gs — Rekening, kategori/bagan akun, pengaturan, reset data (sisi tulis)
 *
 * Setiap aksi simpan mengembalikan baris yang tersimpan dalam bentuk yang sama
 * dengan snapshot, supaya browser bisa langsung menambal datanya.
 ******************************************************************************/

/* ============================== REKENING ================================== */

function rekeningSimpan_(p) {
  cekLaju_(p.token, 'rek', 30);
  var nama = teksAman_(wajib_(p.nama, 'Nama rekening'), 40);
  var jenis = String(p.jenis || 'BANK').toUpperCase();
  if (JENIS_REKENING.indexOf(jenis) < 0) throw new Error('Jenis rekening tidak dikenal.');

  var tgl = p.target_tanggal ? tanggalTeks_(p.target_tanggal) : '';
  if (tgl && !validTanggal_(tgl)) throw new Error('Tanggal target tidak valid.');

  return denganKunci_(function () {
    var t = new Tabel('REKENING');
    var semua = t.all();
    var kembar = semua.filter(function (r) {
      return String(r.nama).trim().toLowerCase() === nama.toLowerCase() && String(r.id) !== String(p.id || '');
    })[0];
    if (kembar) throw new Error('Sudah ada rekening bernama "' + nama + '".');

    var isi = {
      nama: nama,
      jenis: jenis,
      saldo_awal: angka_(p.saldo_awal),
      warna: teksAman_(p.warna || '#0a84ff', 12),
      ikon: teksAman_(p.ikon || 'wallet', 20),
      target_nominal: angka_(p.target_nominal),
      target_tanggal: tgl,
      imbal_hasil_pct: angka_(p.imbal_hasil_pct),
      setoran_rutin: 0,
      catatan: teksAman_(p.catatan, 200),
      aktif: p.aktif === undefined ? true : bool_(p.aktif)
    };

    var id;
    if (p.id) {
      var lama = semua.filter(function (r) { return String(r.id) === String(p.id); })[0];
      if (!lama) throw new Error('Rekening tidak ditemukan.');
      // setoran_rutin tidak lagi diedit dari tampilan: pertahankan nilai lama bila tidak dikirim
      isi.setoran_rutin = p.setoran_rutin === undefined ? angka_(lama.setoran_rutin) : angka_(p.setoran_rutin);
      t.updateByRow(lama._row, isi);
      id = String(p.id);
      isi.urutan = lama.urutan;
      catatLog_('REKENING_UBAH', nama);
    } else {
      id = t.nextId('R', 3);
      isi.id = id;
      isi.setoran_rutin = angka_(p.setoran_rutin);
      isi.urutan = semua.length + 1;
      isi.dibuat = sekarang_();
      t.insert(isi);
      catatLog_('REKENING_TAMBAH', nama);
    }
    isi.id = id;
    return { id: id, baru: !p.id, rekening: bentukRekening_(isi) };
  });
}

function rekeningHapus_(p) {
  var id = String(wajib_(p.id, 'ID rekening'));
  return denganKunci_(function () {
    var tt = new Tabel('TRANSAKSI');
    var asal = tt.kolom_('rekening_id'), tujuan = tt.kolom_('rekening_tujuan_id'), n = 0;
    for (var i = 0; i < asal.length; i++) if (String(asal[i]) === id || String(tujuan[i]) === id) n++;
    if (n) {
      throw new Error('Rekening ini dipakai oleh ' + n + ' transaksi. ' +
        'Hapus atau pindahkan transaksinya dulu, atau nonaktifkan rekening ini saja.');
    }
    var t = new Tabel('REKENING');
    var r = t.findById(id);
    if (!r) return { ok: true, id: id };
    t.sheet.deleteRow(r._row);
    t.lupakan_();
    catatLog_('REKENING_HAPUS', String(r.nama));
    return { ok: true, id: id };
  });
}

function rekeningUrut_(p) {
  var urutan = p.urutan || [];
  return denganKunci_(function () {
    var t = new Tabel('REKENING');
    urutan.forEach(function (id, i) {
      try { t.updateById(id, { urutan: i + 1 }); } catch (e) {}
    });
    return { ok: true };
  });
}

/* ============================== KATEGORI ================================== */

/** Apakah `calonInduk` berada di bawah (atau sama dengan) `id`? Dipakai untuk menolak siklus. */
function indukMelingkar_(semua, id, calonInduk) {
  var peta = {};
  semua.forEach(function (k) { peta[String(k.id)] = String(k.induk_id || ''); });
  var cur = String(calonInduk), jaga = 0;
  while (cur && jaga++ < 1000) {
    if (cur === String(id)) return true;
    cur = peta[cur] || '';
  }
  return false;
}

function kategoriSimpan_(p) {
  cekLaju_(p.token, 'kat', 40);
  var kode = teksAman_(wajib_(p.kode, 'Kode akun'), 20);
  if (!/^\d{3}$/.test(kode)) throw new Error('Kode akun harus 3 digit angka, misalnya 511.');
  var nama = teksAman_(wajib_(p.nama, 'Nama akun'), 60);
  var kelompok = String(p.kelompok || '').toUpperCase();
  if (KELOMPOK_AKUN.indexOf(kelompok) < 0) throw new Error('Kelompok akun tidak valid.');
  var tipe = tipeDariKelompok_(kelompok);
  var indukId = String(p.induk_id || '').trim();

  return denganKunci_(function () {
    var t = new Tabel('KATEGORI');
    var semua = t.all();
    var kembar = semua.filter(function (r) {
      return String(r.kode).trim().toLowerCase() === kode.toLowerCase() && String(r.id) !== String(p.id || '');
    })[0];
    if (kembar) throw new Error('Kode "' + kode + '" sudah dipakai akun "' + kembar.nama + '".');

    if (indukId) {
      var induk = semua.filter(function (r) { return String(r.id) === indukId; })[0];
      if (!induk) throw new Error('Akun induk tidak ditemukan.');
      if (p.id && indukMelingkar_(semua, p.id, indukId)) {
        throw new Error('Akun induk tidak boleh akun itu sendiri atau turunannya.');
      }
    }

    var isi = {
      kode: kode,
      nama: nama,
      kelompok: kelompok,
      tipe: tipe,
      induk_id: indukId,
      ikon: teksAman_(p.ikon || (kelompok === 'PENDAPATAN' ? 'plus' : 'dots'), 20),
      warna: teksAman_(p.warna || '#8e8e93', 12),
      anggaran_bulanan: kelompok === 'BEBAN' ? Math.max(0, angka_(p.anggaran_bulanan)) : 0,
      aktif: p.aktif === undefined ? true : bool_(p.aktif)
    };

    var id;
    if (p.id) {
      var lama = semua.filter(function (r) { return String(r.id) === String(p.id); })[0];
      if (!lama) throw new Error('Akun tidak ditemukan.');
      var kelLama = bentukKategori_(lama).kelompok;
      if (kelLama !== kelompok) {
        var n = new Tabel('TRANSAKSI').kolom_('kategori_id').filter(function (x) { return String(x) === String(p.id); }).length;
        if (n) throw new Error('Kelompok akun tidak bisa diubah karena sudah dipakai ' + n + ' transaksi.');
      }
      t.updateByRow(lama._row, isi);
      id = String(p.id);
      isi.urutan = lama.urutan;
      catatLog_('KATEGORI_UBAH', kode + ' ' + nama);
    } else {
      id = t.nextId('K', 3);
      isi.id = id;
      isi.urutan = semua.length + 1;
      isi.dibuat = sekarang_();
      t.insert(isi);
      catatLog_('KATEGORI_TAMBAH', kode + ' ' + nama);
    }
    isi.id = id;
    return { id: id, baru: !p.id, kategori: bentukKategori_(isi) };
  });
}

function kategoriHapus_(p) {
  var id = String(wajib_(p.id, 'ID akun'));
  return denganKunci_(function () {
    var n = new Tabel('TRANSAKSI').kolom_('kategori_id').filter(function (x) { return String(x) === id; }).length;
    if (n) {
      throw new Error('Akun ini dipakai oleh ' + n + ' transaksi. Nonaktifkan saja agar riwayat lama tetap utuh.');
    }
    var t = new Tabel('KATEGORI');
    var anak = t.all().filter(function (r) { return String(r.induk_id || '') === id; }).length;
    if (anak) {
      throw new Error('Akun ini memiliki ' + anak + ' akun turunan. Hapus atau pindahkan akun turunannya dulu.');
    }
    var k = t.findById(id);
    if (!k) return { ok: true, id: id };
    t.sheet.deleteRow(k._row);
    t.lupakan_();
    catatLog_('KATEGORI_HAPUS', String(k.kode || '') + ' ' + String(k.nama));
    return { ok: true, id: id };
  });
}

/**
 * Ganti isi KATEGORI dengan bagan akun bawaan. Pemanggil bertanggung jawab atas kunci.
 * `anggaran` (opsional): peta {kode: nominal} untuk akun BEBAN.
 */
function isiBaganBawaan_(anggaran) {
  anggaran = anggaran || {};
  var sh = sheetOf_('KATEGORI');
  if (sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
  _MEMO = {};
  var idKode = {};
  BAGAN_BAWAAN.forEach(function (b, i) { idKode[b[0]] = 'K' + pad(i + 1, 3); });
  var kini = sekarang_();
  var rows = BAGAN_BAWAAN.map(function (b, i) {
    return {
      id: idKode[b[0]], kode: b[0], nama: b[1], kelompok: b[2], tipe: tipeDariKelompok_(b[2]),
      induk_id: b[3] ? idKode[b[3]] : '', ikon: b[4], warna: b[5],
      anggaran_bulanan: b[2] === 'BEBAN' ? (anggaran[b[0]] || 0) : 0,
      aktif: true, urutan: i + 1, dibuat: kini
    };
  });
  new Tabel('KATEGORI').insertMany(rows);
  catatLog_('COA_BAWAAN', rows.length + ' akun');
  return { jumlah: rows.length, id_kode: idKode };
}

/** Aksi coa.isi_bawaan (dipanggil dalam kunci). */
function coaIsiBawaan_(p) {
  if (String(p.konfirmasi || '') !== 'ISI') throw new Error('Konfirmasi tidak valid.');
  var kosong = new Tabel('KATEGORI').all().length === 0;
  if (!kosong) {
    var dipakai = new Tabel('TRANSAKSI').kolom_('kategori_id').filter(function (x) { return String(x) !== ''; }).length;
    if (dipakai) throw new Error('Bagan akun tidak bisa diganti karena ' + dipakai + ' transaksi sudah memakai akun.');
  }
  var h = isiBaganBawaan_();
  return { ok: true, jumlah: h.jumlah, kategori: kategoriSemua_() };
}

/* ============================== PENGATURAN ================================ */

function settingSimpan_(p) {
  var boleh = {
    app_nama: function (v) { return teksAman_(v, 30) || 'Kantongmu'; },
    app_subjudul: function (v) { return teksAman_(v, 40); },
    pemilik: function (v) { return teksAman_(v, 40); },
    mata_uang: function (v) { return teksAman_(v, 5) || 'Rp'; },
    desimal: function (v) { return Number(v) === 2 ? 2 : 0; },
    tema: function (v) { return ['auto', 'terang', 'gelap'].indexOf(String(v)) >= 0 ? String(v) : 'auto'; },
    aksen: function (v) { return ['biru', 'ungu', 'hijau', 'jingga'].indexOf(String(v)) >= 0 ? String(v) : 'biru'; },
    kunci_idle_menit: function (v) { var n = angka_(v); return Math.max(0, Math.min(120, n)); },
    sesi_menit: function (v) { var n = angka_(v); return Math.max(30, Math.min(10080, n)); }
  };

  return denganKunci_(function () {
    // Satu kali tulis untuk semua kunci (dulu: satu tulis per kunci)
    var t = new Tabel('SETTINGS');
    var baris = {};
    t.all().forEach(function (r) { baris[String(r.key)] = r._row; });
    var baru = [];
    Object.keys(boleh).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(p, k)) return;
      var v = boleh[k](p[k]);
      if (baris[k]) t.sheet.getRange(baris[k], 2).setValue(v);
      else baru.push({ key: k, value: v, keterangan: '' });
    });
    if (baru.length) t.insertMany(baru);
    _settingCache = null;
    catatLog_('SETTING', 'Pengaturan diperbarui');
    return { setting: settingPublik_() };
  });
}

/* ------------------------------ Reset data -------------------------------- */

function dataReset_(p, sesi) {
  var lingkup = String(p.lingkup || '');
  if (String(p.konfirmasi || '') !== 'HAPUS') throw new Error('Ketik HAPUS untuk mengonfirmasi.');

  // Verifikasi kata sandi admin yang sedang login
  var u = new Tabel('PENGGUNA').findById(sesi.uid);
  if (!u) throw new Error('SESI_HABIS');
  cekGembok_(u.username);
  if (!samaAman_(hashSandi_(String(p.sandi || ''), u.sandi_salt), String(u.sandi_hash))) {
    catatGagal_(u.username);
    throw new Error('Kata sandi salah.');
  }
  resetGagal_(u.username);

  return denganKunci_(function () {
    var ss = SS_();
    function kosongkan(nama) {
      var sh = ss.getSheetByName(nama);
      if (sh && sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
    }
    if (lingkup === 'transaksi') {
      kosongkan('TRANSAKSI');
    } else if (lingkup === 'semua') {
      kosongkan('TRANSAKSI');
      kosongkan('REKENING');
      kosongkan('KATEGORI');
      kosongkan('LOG');
      kosongkan('BUKTI');
    } else {
      throw new Error('Lingkup reset tidak dikenal.');
    }
    _MEMO = {};
    formatKolom_();
    catatLog_('RESET', lingkup + ' oleh ' + u.username);
    return { ok: true, lingkup: lingkup };
  }, 40000);
}
