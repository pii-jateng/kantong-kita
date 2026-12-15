/*******************************************************************************
 * 07_Contoh.gs — Data contoh lengkap organisasi (3 bulan terakhir)
 *
 * Menu: ⚙︎ Menu → Isi Data Contoh Lengkap
 * Mengganti isi REKENING, KATEGORI, dan TRANSAKSI. Pengguna dan pengaturan TIDAK diubah.
 ******************************************************************************/

function isiDataContohLengkap() {
  var ui = SpreadsheetApp.getUi();
  var jwb = ui.alert('Isi Data Contoh Lengkap',
    'Isi sheet REKENING, KATEGORI, dan TRANSAKSI akan DIGANTI dengan data contoh organisasi 3 bulan terakhir ' +
    '(iuran, donasi, beban kegiatan, pinjaman anggota, uang muka, setoran dana abadi).\n\n' +
    'Pengguna dan pengaturan tidak berubah. Lanjutkan?', ui.ButtonSet.YES_NO);
  if (jwb !== ui.Button.YES) return false;

  var n = denganKunci_(function () { return tulisDataContoh_(); }, 40000);
  ui.alert('Selesai', 'Data contoh sudah terisi: 5 rekening, ' + BAGAN_BAWAAN.length + ' akun, dan ' + n +
    ' transaksi.\n\nBuka aplikasinya untuk melihat hasilnya. Semua data bisa diubah atau dihapus kapan saja.', ui.ButtonSet.OK);
  return true;
}

/** Menulis data contoh. Dipisah dari menu agar bisa dijalankan langsung dari editor. */
function tulisDataContoh_() {
  var ss = SS_();
  ['REKENING', 'KATEGORI', 'TRANSAKSI'].forEach(function (nama) {
    var sh = ss.getSheetByName(nama);
    if (!sh) throw new Error('Sheet ' + nama + ' belum ada. Jalankan "Pasang / Perbaiki Struktur" dulu.');
    if (sh.getLastRow() > 1) sh.deleteRows(2, sh.getLastRow() - 1);
  });
  _MEMO = {};
  var kini = sekarang_();

  // id admin pertama (bila ada) untuk kolom dibuat_oleh
  var adminId = '';
  try {
    var adm = new Tabel('PENGGUNA').all().filter(function (u) {
      return String(u.peran).toUpperCase() === 'ADMIN' && penggunaAktif_(u);
    })[0];
    if (adm) adminId = String(adm.id);
  } catch (e) {}

  /* ---------- rekening ---------- */
  var rek = [
    { id: 'R001', nama: 'Kas Organisasi', jenis: 'TUNAI', saldo_awal: 2000000, warna: '#34c759', ikon: 'cash' },
    { id: 'R002', nama: 'Bank Utama', jenis: 'BANK', saldo_awal: 25000000, warna: '#0a84ff', ikon: 'bank' },
    { id: 'R003', nama: 'E-Wallet', jenis: 'EWALLET', saldo_awal: 500000, warna: '#5e5ce6', ikon: 'wallet' },
    { id: 'R004', nama: 'Dana Abadi', jenis: 'DANA_ABADI', saldo_awal: 20000000, warna: '#ff9f0a', ikon: 'shield',
      target_nominal: 100000000, target_tanggal: '2028-12-31', catatan: 'Dana abadi organisasi' },
    { id: 'R005', nama: 'Deposito / Reksa Dana', jenis: 'INVESTASI', saldo_awal: 15000000, warna: '#ff375f', ikon: 'chart',
      target_nominal: 30000000, target_tanggal: '2028-12-31', imbal_hasil_pct: 6, catatan: 'Deposito berjangka' }
  ];
  new Tabel('REKENING').insertMany(rek.map(function (r, i) {
    return { id: r.id, nama: r.nama, jenis: r.jenis, saldo_awal: r.saldo_awal, warna: r.warna, ikon: r.ikon,
      target_nominal: r.target_nominal || 0, target_tanggal: r.target_tanggal || '', imbal_hasil_pct: r.imbal_hasil_pct || 0,
      setoran_rutin: 0, catatan: r.catatan || '', aktif: true, urutan: i + 1, dibuat: kini };
  }));

  /* ---------- bagan akun bawaan (dengan anggaran bulanan untuk beberapa beban) ---------- */
  var coa = isiBaganBawaan_({ '511': 1000000, '512': 500000, '521': 300000, '522': 400000, '523': 700000 });
  var idKode = coa.id_kode;

  /* ---------- transaksi (3 bulan terakhir) ---------- */
  var trx = [];
  var today = new Date();
  var fmtTgl = function (y, m, d) {
    var dt = new Date(y, m, d);
    if (dt > today) return null;
    return dt.getFullYear() + '-' + pad(dt.getMonth() + 1, 2) + '-' + pad(dt.getDate(), 2);
  };
  var tambah = function (tgl, tipe, rekId, rekTujuan, kode, nominal, catatan, pihak) {
    if (!tgl) return;
    trx.push({
      tanggal: tgl, periode: tgl.substring(0, 7), tipe: tipe,
      rekening_id: rekId, rekening_tujuan_id: rekTujuan || '',
      kategori_id: tipe === 'PINDAH' ? '' : idKode[kode],
      nominal: nominal, biaya_admin: 0, catatan: catatan || '',
      pihak: pihak || '', dibuat_oleh: adminId, diubah_oleh: ''
    });
  };

  for (var b = 2; b >= 0; b--) {
    var ref = new Date(today.getFullYear(), today.getMonth() - b, 1);
    var y = ref.getFullYear();
    var m = ref.getMonth();

    // Pendapatan
    tambah(fmtTgl(y, m, 3), 'MASUK', 'R002', '', '411', 4200000, 'Iuran bulanan anggota (transfer)');
    tambah(fmtTgl(y, m, 10), 'MASUK', 'R001', '', '411', 1500000, 'Iuran bulanan anggota (tunai)');
    if (b === 2) tambah(fmtTgl(y, m, 12), 'MASUK', 'R002', '', '421', 2500000, 'Donasi simpatisan');
    if (b === 1) tambah(fmtTgl(y, m, 18), 'MASUK', 'R002', '', '422', 10000000, 'Hibah program pemberdayaan');
    if (b === 1) tambah(fmtTgl(y, m, 25), 'MASUK', 'R005', '', '440', 250000, 'Bunga deposito');
    if (b === 0) tambah(fmtTgl(y, m, 8), 'MASUK', 'R003', '', '421', 1000000, 'Donasi online');

    // Beban administrasi
    tambah(fmtTgl(y, m, 5), 'KELUAR', 'R002', '', '522', 350000, 'Internet sekretariat');
    tambah(fmtTgl(y, m, 6), 'KELUAR', 'R002', '', '523', 600000, 'Listrik & air sekretariat');
    tambah(fmtTgl(y, m, 9), 'KELUAR', 'R001', '', '521', 275000, 'ATK & fotokopi');
    tambah(fmtTgl(y, m, 28), 'KELUAR', 'R002', '', '524', 15000, 'Biaya administrasi bank');

    // Beban program
    tambah(fmtTgl(y, m, 14), 'KELUAR', 'R001', '', '511', 850000, 'Konsumsi pertemuan anggota');
    tambah(fmtTgl(y, m, 16), 'KELUAR', 'R003', '', '512', 400000, 'Transportasi kegiatan');
    if (b === 1) tambah(fmtTgl(y, m, 22), 'KELUAR', 'R001', '', '513', 1200000, 'Perlengkapan bakti sosial');
    if (b === 0) tambah(fmtTgl(y, m, 12), 'KELUAR', 'R002', '', '540', 1500000, 'Bantuan untuk anggota terdampak bencana');

    // Pinjaman anggota (PIUTANG) + angsuran
    if (b === 2) tambah(fmtTgl(y, m, 15), 'KELUAR', 'R002', '', '111', 5000000, 'Pinjaman anggota', 'Budi Santoso');
    if (b === 1) tambah(fmtTgl(y, m, 15), 'MASUK', 'R002', '', '111', 2000000, 'Angsuran pinjaman ke-1', 'Budi Santoso');
    if (b === 0) tambah(fmtTgl(y, m, 15), 'MASUK', 'R002', '', '111', 1000000, 'Angsuran pinjaman ke-2', 'Budi Santoso');

    // Uang muka (DP) diterima (UTANG)
    if (b === 1) tambah(fmtTgl(y, m, 20), 'MASUK', 'R002', '', '210', 3000000, 'DP sewa aula', 'Panitia Seminar Mitra');

    // Pindah dana: top up e-wallet & setoran dana abadi
    tambah(fmtTgl(y, m, 4), 'PINDAH', 'R002', 'R003', '', 500000, 'Top up e-wallet');
    tambah(fmtTgl(y, m, 20), 'PINDAH', 'R002', 'R004', '', b === 2 ? 5000000 : (b === 1 ? 3000000 : 2000000), 'Setoran dana abadi');
  }

  trx.sort(function (a, c) { return a.tanggal < c.tanggal ? -1 : a.tanggal > c.tanggal ? 1 : 0; });
  new Tabel('TRANSAKSI').insertMany(trx.map(function (x, i) {
    x.id = 'T' + pad(i + 1, 5); x.req_id = ''; x.dibuat = kini; x.diubah = ''; return x;
  }));

  formatKolom_();
  catatLog_('CONTOH', trx.length + ' transaksi contoh');
  naikkanVersi_();
  return trx.length;
}
