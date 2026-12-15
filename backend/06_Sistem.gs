/*******************************************************************************
 * 06_Sistem.gs — Cek kesehatan sistem (dipanggil dari aplikasi & menu spreadsheet)
 ******************************************************************************/

/* --------------------------- Cek kesehatan -------------------------------- */

function cekKesehatan() {
  var item = [];
  function uji(nama, fn) {
    try {
      var pesan = fn();
      item.push({ nama: nama, ok: true, pesan: pesan || '' });
    } catch (e) {
      item.push({ nama: nama, ok: false, pesan: String(e && e.message ? e.message : e) });
    }
  }

  Object.keys(SCHEMA).forEach(function (nama) {
    uji('Sheet ' + nama, function () {
      var sh = SS_().getSheetByName(nama);
      if (!sh) throw new Error('belum dibuat');
      var h = sh.getRange(1, 1, 1, SCHEMA[nama].length).getValues()[0].map(function (x) { return String(x).trim(); });
      var beda = SCHEMA[nama].filter(function (k, i) { return h[i] !== k; });
      if (beda.length) throw new Error('kolom tidak cocok: ' + beda.join(', '));
      return (Math.max(sh.getLastRow() - 1, 0)) + ' baris';
    });
  });

  uji('Format kolom periode = teks', function () {
    var sh = SS_().getSheetByName('TRANSAKSI');
    var idx = SCHEMA.TRANSAKSI.indexOf('periode') + 1;
    var f = sh.getRange(2, idx).getNumberFormat();
    if (f !== '@') throw new Error('format "' + f + '" — jalankan Pasang / Perbaiki Struktur');
    return 'teks';
  });

  uji('Periode tersimpan rapi', function () {
    var rusak = new Tabel('TRANSAKSI').all().filter(function (t) {
      return t.periode instanceof Date || !validPeriode_(periodeTeks_(t.periode));
    });
    if (rusak.length) throw new Error(rusak.length + ' baris perlu diperbaiki');
    return 'semua "YYYY-MM"';
  });

  uji('Izin Drive (untuk bukti transaksi)', function () {
    try { DriveApp.getRootFolder(); } catch (e) { throw galatDrive_(e); }
    var id = PropertiesService.getScriptProperties().getProperty('bukti_folder_id');
    return id ? 'aktif · folder bukti sudah dibuat' : 'aktif · folder dibuat saat bukti pertama diunggah';
  });

  uji('Admin aktif', function () {
    var n = new Tabel('PENGGUNA').all().filter(function (u) {
      return String(u.peran).toUpperCase() === 'ADMIN' && penggunaAktif_(u);
    }).length;
    if (!n) throw new Error('belum ada admin aktif');
    return n + ' admin';
  });

  uji('Rekening aktif', function () {
    var n = new Tabel('REKENING').all().length;
    if (!n) throw new Error('belum ada rekening');
    return n + ' rekening';
  });

  uji('Bagan akun tersedia', function () {
    var k = kategoriSemua_();
    var masuk = k.filter(function (x) { return x.kelompok === 'PENDAPATAN'; }).length;
    var keluar = k.filter(function (x) { return x.kelompok === 'BEBAN'; }).length;
    if (!masuk || !keluar) throw new Error('perlu minimal 1 akun pendapatan dan 1 akun beban');
    return k.length + ' akun (' + masuk + ' pendapatan, ' + keluar + ' beban)';
  });

  uji('Kode akun unik', function () {
    var lihat = {}, dobel = [];
    kategoriSemua_().forEach(function (k) {
      var c = String(k.kode).trim().toLowerCase();
      if (!c) { dobel.push('(kosong) ' + k.nama); return; }
      if (lihat[c]) dobel.push(k.kode); else lihat[c] = 1;
    });
    if (dobel.length) throw new Error('bermasalah: ' + dobel.slice(0, 5).join(', '));
    return 'unik';
  });

  uji('Induk akun valid', function () {
    var semua = kategoriSemua_(), ada = {}, rusak = [];
    semua.forEach(function (k) { ada[k.id] = k; });
    semua.forEach(function (k) {
      if (!k.induk_id) return;
      if (!ada[k.induk_id]) { rusak.push(k.kode + ' (induk hilang)'); return; }
      var cur = k.induk_id, jaga = 0;
      while (cur && jaga++ < 1000) {
        if (cur === k.id) { rusak.push(k.kode + ' (siklus)'); return; }
        cur = ada[cur] ? ada[cur].induk_id : '';
      }
    });
    if (rusak.length) throw new Error(rusak.slice(0, 5).join(', '));
    return 'bersih';
  });

  uji('Transaksi piutang/utang punya pihak', function () {
    var kel = {};
    kategoriSemua_().forEach(function (k) { kel[k.id] = k.kelompok; });
    var tanpa = 0;
    new Tabel('TRANSAKSI').all().forEach(function (t) {
      var kg = kel[String(t.kategori_id)];
      if ((kg === 'PIUTANG' || kg === 'UTANG') && !String(t.pihak || '').trim()) tanpa++;
    });
    if (tanpa) throw new Error(tanpa + ' transaksi belum diberi pihak');
    return 'lengkap';
  });

  uji('Integritas relasi transaksi', function () {
    var rek = {}, kat = {};
    new Tabel('REKENING').all().forEach(function (r) { rek[String(r.id)] = 1; });
    new Tabel('KATEGORI').all().forEach(function (k) { kat[String(k.id)] = 1; });
    var yatim = 0;
    new Tabel('TRANSAKSI').all().forEach(function (t) {
      var tp = String(t.tipe).toUpperCase();
      var pindah = tp === 'PINDAH' || tp === 'TRANSFER';
      if (!rek[String(t.rekening_id)]) yatim++;
      else if (pindah && !rek[String(t.rekening_tujuan_id)]) yatim++;
      else if (!pindah && t.kategori_id && !kat[String(t.kategori_id)]) yatim++;
    });
    if (yatim) throw new Error(yatim + ' transaksi menunjuk data yang sudah dihapus');
    return 'bersih';
  });

  uji('Snapshot data terbaca', function () {
    var d = JSON.parse(snapshotJson_());
    return d.snap.trx.length + ' transaksi · ' + Math.round(JSON.stringify(d).length / 1024) + ' KB';
  });

  var lolos = item.filter(function (i) { return i.ok; }).length;
  return { versi: APP_VERSION, item: item, lolos: lolos, total: item.length };
}
