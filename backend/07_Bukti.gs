/*******************************************************************************
 * 08_Bukti.gs — Bukti transaksi (foto nota / kuitansi / PDF)
 *
 *   • Semua berkas disimpan dalam SATU folder Drive (tanpa pemisahan per bulan).
 *   • Nama berkas diawali tanggal & jam bukti dikirim:
 *       2026-11-14_153012_T00001_nota-konsumsi.jpg
 *   • ADMIN dan STAF boleh mengunggah (STAF hanya pada transaksi miliknya).
 *   • Hanya ADMIN yang boleh menghapus bukti. Semua peran boleh melihat.
 *   • Isi berkas dikirim ke browser sebagai base64 (sudah dikompres di browser).
 ******************************************************************************/

var BUKTI_MAKS_BYTE = 6 * 1024 * 1024;          // batas ukuran berkas hasil unggah
var BUKTI_MAKS_PER_TRX = 10;
var BUKTI_MIME = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
  'application/pdf': 'pdf'
};

/** Ubah galat izin Drive Apps Script menjadi petunjuk yang bisa langsung dikerjakan pemilik. */
function galatDrive_(e) {
  var m = String(e && e.message ? e.message : e);
  if (/izin|permission|authoriz|otorisasi|scope|auth\/drive|DriveApp/i.test(m)) {
    return new Error('Izin Drive belum aktif untuk aplikasi ini. Pemilik script: (1) pastikan appsscript.json memuat ' +
      '"https://www.googleapis.com/auth/drive", (2) di editor Apps Script jalankan fungsi otorisasiDrive lalu setujui izinnya, ' +
      '(3) Deploy > Kelola deployment > Versi baru, dengan "Jalankan sebagai: Saya".');
  }
  return e instanceof Error ? e : new Error(m);
}

/** Folder bukti tunggal. Dibuat otomatis pada unggahan pertama; id disimpan di properti skrip. */
function folderBukti_() {
  try { return folderBuktiAsli_(); } catch (e) { throw galatDrive_(e); }
}

function folderBuktiAsli_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('bukti_folder_id');
  if (id) {
    try {
      var f = DriveApp.getFolderById(id);
      if (!f.isTrashed()) return f;
    } catch (e) { /* folder hilang → buat baru */ }
  }
  var nama = 'Bukti Transaksi - ' + String(getSetting('app_nama', 'Kantongmu') || 'Kantongmu');
  var baru = DriveApp.createFolder(nama);
  props.setProperty('bukti_folder_id', baru.getId());
  catatLog_('BUKTI_FOLDER', 'Folder dibuat: ' + baru.getId());
  return baru;
}

/** Bentuk metadata aman (tanpa file_id) untuk dikirim ke browser. */
function bentukBukti_(r) {
  return {
    id: String(r.id), trx_id: String(r.trx_id), nama_file: String(r.nama_file),
    mime: String(r.mime), ukuran: angka_(r.ukuran),
    diunggah_oleh: String(r.diunggah_oleh), diunggah_pada: waktuIso_(r.diunggah_pada)
  };
}

function namaBerkasAman_(nama, ext) {
  var s = String(nama || 'bukti').replace(/\.[A-Za-z0-9]{1,5}$/, '');
  s = s.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^[-.]+|[-.]+$/g, '');
  if (!s) s = 'bukti';
  return s.substring(0, 40) + '.' + ext;
}

function buktiDaftar_(p) {
  var trxId = String(wajib_(p.trx_id, 'ID transaksi'));
  var list = new Tabel('BUKTI').all().filter(function (r) { return String(r.trx_id) === trxId; });
  list.sort(function (a, b) { return String(a.id) < String(b.id) ? -1 : 1; });
  return { trx_id: trxId, bukti: list.map(bentukBukti_) };
}

function buktiUnggah_(p, sesi) {
  if (!sesi || (sesi.peran !== 'ADMIN' && sesi.peran !== 'STAF')) throw new Error(PESAN_TANPA_IZIN);
  cekLaju_(p.token, 'bukti', 20);
  var trxId = String(wajib_(p.trx_id, 'ID transaksi'));
  var mime = String(p.mime || '').toLowerCase();
  var ext = BUKTI_MIME[mime];
  if (!ext) throw new Error('Jenis berkas tidak didukung. Gunakan foto (JPG, PNG, WebP) atau PDF.');
  var b64 = String(p.data || '');
  if (!b64) throw new Error('Berkas kosong.');
  if (b64.length > BUKTI_MAKS_BYTE * 1.4) throw new Error('Berkas terlalu besar (maksimal 6 MB).');

  var trx = new Tabel('TRANSAKSI');
  var baris = trx.barisDariId_(trxId);
  if (!baris) throw new Error('Transaksi tidak ditemukan.');
  var row = trx.ambilBaris_(baris);
  if (!bolehUbahTrx_(sesi, row.dibuat_oleh)) throw new Error(PESAN_TANPA_IZIN);

  var byte = Utilities.base64Decode(b64);
  if (byte.length > BUKTI_MAKS_BYTE) throw new Error('Berkas terlalu besar (maksimal 6 MB).');
  var jumlah = new Tabel('BUKTI').all().filter(function (r) { return String(r.trx_id) === trxId; }).length;
  if (jumlah >= BUKTI_MAKS_PER_TRX) throw new Error('Satu transaksi maksimal ' + BUKTI_MAKS_PER_TRX + ' bukti.');

  var kini = sekarang_();
  var stempel = Utilities.formatDate(kini, zonaWaktu_(), 'yyyy-MM-dd_HHmmss');
  var nama = stempel + '_' + trxId + '_' + namaBerkasAman_(p.nama, ext);
  var blob = Utilities.newBlob(byte, mime, nama);
  var file;
  try { file = folderBukti_().createFile(blob); } catch (e) { throw galatDrive_(e); }

  try {
    return denganKunci_(function () {
      var tb = new Tabel('BUKTI');
      var meta = {
        id: tb.nextId('B', 5), trx_id: trxId, nama_file: nama, file_id: file.getId(),
        mime: mime, ukuran: byte.length, diunggah_oleh: sesi.nama || sesi.username || '',
        diunggah_pada: kini
      };
      tb.insert(meta);
      catatLog_('BUKTI_UNGGAH', meta.id + ' ' + trxId + ' ' + nama);
      return { ok: true, bukti: bentukBukti_(meta) };
    });
  } catch (e) {
    try { file.setTrashed(true); } catch (e2) {}
    throw e;
  }
}

function buktiBaca_(p) {
  var id = String(wajib_(p.id, 'ID bukti'));
  var r = new Tabel('BUKTI').findById(id);
  if (!r) throw new Error('Bukti tidak ditemukan.');
  var file;
  try { file = DriveApp.getFileById(String(r.file_id)); } catch (e) {
    var g = galatDrive_(e);
    throw g.message.indexOf('Izin Drive') === 0 ? g : new Error('Berkas bukti tidak ada di Drive.');
  }
  if (file.isTrashed()) throw new Error('Berkas bukti sudah dihapus dari Drive.');
  var blob = file.getBlob();
  return { id: id, nama_file: String(r.nama_file), mime: String(r.mime), data: Utilities.base64Encode(blob.getBytes()) };
}

function buktiHapus_(p, sesi) {
  if (!sesi || sesi.peran !== 'ADMIN') throw new Error('Hanya admin yang dapat menghapus bukti transaksi.');
  var id = String(wajib_(p.id, 'ID bukti'));
  return denganKunci_(function () {
    var tb = new Tabel('BUKTI');
    var r = tb.findById(id);
    if (!r) return { ok: true, id: id, sudah_tidak_ada: true };
    try { DriveApp.getFileById(String(r.file_id)).setTrashed(true); } catch (e) { /* berkas sudah tak ada */ }
    tb.deleteById(id);
    catatLog_('BUKTI_HAPUS', id + ' ' + r.nama_file);
    return { ok: true, id: id };
  });
}

/** Dipakai trxHapus_: hapus semua bukti milik satu transaksi (ADMIN). Mengembalikan jumlah. */
function buktiHapusUntukTrx_(trxId) {
  var tb = new Tabel('BUKTI');
  var list = tb.all().filter(function (r) { return String(r.trx_id) === String(trxId); });
  list.forEach(function (r) {
    try { DriveApp.getFileById(String(r.file_id)).setTrashed(true); } catch (e) {}
    tb.deleteById(String(r.id));
  });
  return list.length;
}

function adaBuktiUntukTrx_(trxId) {
  return new Tabel('BUKTI').all().some(function (r) { return String(r.trx_id) === String(trxId); });
}
