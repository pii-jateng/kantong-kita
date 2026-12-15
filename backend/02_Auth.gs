/*******************************************************************************
 * 02_Auth.gs — Web app entry point, login pengguna, sesi
 ******************************************************************************/

function doGetHtmlLama_(e) {
  var t = HtmlService.createTemplateFromFile('Index');
  t.boot = JSON.stringify(dataBoot_());
  return t.evaluate()
    .setTitle(String(getSetting('app_nama', 'Kantong kita')))
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1, user-scalable=no')
    .addMetaTag('mobile-web-app-capable', 'yes')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Dipanggil template: <?!= include('Nama'); ?> — menyisipkan isi file HTML lain. */
function include(nama) {
  return HtmlService.createHtmlOutputFromFile(String(nama)).getContent();
}

/** Data yang dibutuhkan layar kunci sebelum login. */
function dataBoot_() {
  var siap = true;
  var adaPengguna = true;
  var s = {};
  try {
    s = semuaSetting();
    adaPengguna = new Tabel('PENGGUNA').all().length > 0;
  } catch (e) {
    siap = false;
  }
  return {
    versi: APP_VERSION,
    siap: siap,
    ada_pengguna: adaPengguna,
    app_nama: String(s.app_nama || 'Kantong kita'),
    app_subjudul: String(s.app_subjudul || 'Keuangan Organisasi'),
    pemilik: String(s.pemilik || ''),
    mata_uang: String(s.mata_uang || 'Rp'),
    desimal: Number(s.desimal || 0) === 2 ? 2 : 0,
    tema: String(s.tema || 'auto'),
    aksen: String(s.aksen || 'biru'),
    kunci_idle_menit: Number(s.kunci_idle_menit === undefined || s.kunci_idle_menit === '' ? 5 : s.kunci_idle_menit)
  };
}

/* ------------------------------- Rate limit ------------------------------- */
/* Pembatas percobaan gagal dihitung per username. */

function kunciGagal_(username) {
  return 'uangku_gagal_' + String(username || '').toLowerCase().substring(0, 64);
}

function statusGembok_(username) {
  var d = cacheAmbil_(kunciGagal_(username)) || { n: 0, sampai: 0 };
  var sisa = Math.ceil((Number(d.sampai || 0) - Date.now()) / 1000);
  return { gagal: Number(d.n || 0), terkunci: sisa > 0, sisa_detik: sisa > 0 ? sisa : 0 };
}

function catatGagal_(username) {
  var d = cacheAmbil_(kunciGagal_(username)) || { n: 0, sampai: 0 };
  d.n = Number(d.n || 0) + 1;
  // 5 kali salah → 1 menit, lalu 5 menit, lalu 15 menit
  var jeda = 0;
  if (d.n >= 5) jeda = 60;
  if (d.n >= 8) jeda = 300;
  if (d.n >= 11) jeda = 900;
  if (jeda) d.sampai = Date.now() + jeda * 1000;
  cacheSimpan_(kunciGagal_(username), d, 3600);
  return d;
}

function resetGagal_(username) { cacheHapus_(kunciGagal_(username)); }

function cekGembok_(username) {
  var g = statusGembok_(username);
  if (g.terkunci) throw new Error('Terlalu banyak percobaan. Coba lagi dalam ' + g.sisa_detik + ' detik.');
}

/* ------------------------------- Pengguna --------------------------------- */

var PERAN = ['ADMIN', 'STAF', 'PENINJAU'];

function usernameBersih_(v) { return String(v === undefined || v === null ? '' : v).trim().toLowerCase(); }

function validasiUsername_(v) {
  var u = usernameBersih_(v);
  if (!u) throw new Error('Username wajib diisi.');
  if (u.length > 64) throw new Error('Username maksimal 64 karakter.');
  if (/\s/.test(u)) throw new Error('Username tidak boleh mengandung spasi.');
  return u;
}

function validasiSandi_(v) {
  var s = String(v === undefined || v === null ? '' : v);
  if (!s) throw new Error('Kata sandi wajib diisi.');
  if (s.length > 64) throw new Error('Kata sandi maksimal 64 karakter.');
  return s;
}

function penggunaPublik_(u) {
  return {
    id: String(u.id),
    username: String(u.username || ''),
    nama: String(u.nama || ''),
    peran: String(u.peran || '').toUpperCase(),
    aktif: u.aktif === '' || u.aktif === null || u.aktif === undefined ? true : bool_(u.aktif),
    terakhir_masuk: waktuIso_(u.terakhir_masuk)
  };
}

function meDari_(u) {
  return { id: String(u.id), username: String(u.username || ''), nama: String(u.nama || ''), peran: String(u.peran || '').toUpperCase() };
}

function penggunaAktif_(u) {
  return u.aktif === '' || u.aktif === null || u.aktif === undefined ? true : bool_(u.aktif);
}

function jumlahAdminAktif_(daftar) {
  return daftar.filter(function (u) { return String(u.peran).toUpperCase() === 'ADMIN' && penggunaAktif_(u); }).length;
}

function loginMasuk_(p) {
  var username = usernameBersih_(p.username);
  var sandi = String(p.password === undefined || p.password === null ? '' : p.password);
  if (!username || !sandi) throw new Error('Username dan kata sandi wajib diisi.');
  if (username.length > 64 || sandi.length > 64) throw new Error('Username atau kata sandi salah.');
  cekGembok_(username);

  var u = new Tabel('PENGGUNA').find(function (r) { return usernameBersih_(r.username) === username; });
  var salt = u ? String(u.sandi_salt) : 'x';
  var hash = hashSandi_(sandi, salt);
  if (!u || !samaAman_(hash, String(u.sandi_hash))) {
    var d = catatGagal_(username);
    var sisa = Math.max(0, 5 - d.n);
    throw new Error('Username atau kata sandi salah.' + (sisa > 0 && d.n >= 2 ? ' Sisa ' + sisa + ' percobaan.' : ''));
  }
  if (!penggunaAktif_(u)) throw new Error('Akun dinonaktifkan. Hubungi admin.');

  resetGagal_(username);
  return denganKunci_(function () {
    new Tabel('PENGGUNA').updateByRow(u._row, { terakhir_masuk: sekarang_() });
    return buatSesi_(p.perangkat, u);
  });
}

/** Buat admin pertama — hanya valid saat tabel PENGGUNA masih kosong. */
function adminPasang_(p) {
  var username = validasiUsername_(p.username);
  var nama = teksAman_(wajib_(p.nama, 'Nama'), 60);
  var sandi = validasiSandi_(p.password);
  return denganKunci_(function () {
    var t = new Tabel('PENGGUNA');
    if (t.all().length) throw new Error('Akun admin sudah dibuat. Silakan masuk.');
    var salt = acakToken_().substring(0, 16);
    var u = {
      id: 'U001', username: username, nama: nama, peran: 'ADMIN',
      sandi_hash: hashSandi_(sandi, salt), sandi_salt: salt,
      aktif: true, dibuat: sekarang_(), terakhir_masuk: sekarang_()
    };
    t.insert(u);
    catatLog_('ADMIN_PASANG', 'Admin pertama: ' + username);
    return buatSesi_(p.perangkat, u);
  });
}

function akunSandi_(p, sesi) {
  var lama = String(p.sandi_lama === undefined || p.sandi_lama === null ? '' : p.sandi_lama);
  var baru = validasiSandi_(p.sandi_baru);
  return denganKunci_(function () {
    var t = new Tabel('PENGGUNA');
    var u = t.findById(sesi.uid);
    if (!u) throw new Error('SESI_HABIS');
    cekGembok_(u.username);
    if (!samaAman_(hashSandi_(lama, u.sandi_salt), String(u.sandi_hash))) {
      catatGagal_(u.username);
      throw new Error('Kata sandi lama salah.');
    }
    resetGagal_(u.username);
    var salt = acakToken_().substring(0, 16);
    t.updateByRow(u._row, { sandi_salt: salt, sandi_hash: hashSandi_(baru, salt) });
    hapusSesiPengguna_(u.id, sesi.token);
    catatLog_('SANDI_GANTI', u.username);
    return { ok: true };
  });
}

function penggunaDaftar_() {
  return { pengguna: new Tabel('PENGGUNA').all().map(penggunaPublik_) };
}

function penggunaSimpan_(p, sesi) {
  cekLaju_(p.token, 'pengguna', 30);
  var username = validasiUsername_(p.username);
  var nama = teksAman_(wajib_(p.nama, 'Nama'), 60);
  var peran = String(p.peran || '').toUpperCase();
  if (PERAN.indexOf(peran) < 0) throw new Error('Peran harus ADMIN, STAF, atau PENINJAU.');
  var sandi = (p.sandi === undefined || p.sandi === null || p.sandi === '') ? '' : validasiSandi_(p.sandi);

  return denganKunci_(function () {
    var t = new Tabel('PENGGUNA');
    var semua = t.all();
    var kembar = semua.filter(function (u) { return usernameBersih_(u.username) === username && String(u.id) !== String(p.id || ''); })[0];
    if (kembar) throw new Error('Username "' + username + '" sudah dipakai.');

    var lama = null;
    if (p.id) {
      lama = semua.filter(function (u) { return String(u.id) === String(p.id); })[0];
      if (!lama) throw new Error('Pengguna tidak ditemukan.');
    } else if (!sandi) {
      throw new Error('Kata sandi wajib diisi untuk pengguna baru.');
    }
    var aktif = p.aktif === undefined ? (lama ? penggunaAktif_(lama) : true) : bool_(p.aktif);

    // Harus selalu tersisa minimal satu admin aktif.
    var sesudah = semua.map(function (u) {
      if (lama && String(u.id) === String(lama.id)) return { id: u.id, peran: peran, aktif: aktif };
      return u;
    });
    if (lama && jumlahAdminAktif_(sesudah) < 1) throw new Error('Harus tersisa minimal satu admin aktif.');

    var isi = { username: username, nama: nama, peran: peran, aktif: aktif };
    var id;
    if (lama) {
      id = String(lama.id);
      if (sandi) {
        var salt = acakToken_().substring(0, 16);
        isi.sandi_salt = salt;
        isi.sandi_hash = hashSandi_(sandi, salt);
      }
      t.updateByRow(lama._row, isi);
      var diriSendiri = String(id) === String(sesi.uid);
      var tetapHidup = diriSendiri && aktif && peran === String(lama.peran).toUpperCase() &&
        username === usernameBersih_(lama.username) && !sandi;
      hapusSesiPengguna_(id, tetapHidup ? sesi.token : '');
      if (tetapHidup) {
        var c = cacheAmbil_('sesi_' + sesi.token);
        if (c) { c.nm = nama; cacheSimpan_('sesi_' + sesi.token, c, 21600); }
      }
      catatLog_('PENGGUNA_UBAH', username + ' ' + peran + (aktif ? '' : ' nonaktif'));
    } else {
      id = t.nextId('U', 3);
      var salt2 = acakToken_().substring(0, 16);
      isi.id = id;
      isi.sandi_salt = salt2;
      isi.sandi_hash = hashSandi_(sandi, salt2);
      isi.dibuat = sekarang_();
      isi.terakhir_masuk = '';
      t.insert(isi);
      catatLog_('PENGGUNA_TAMBAH', username + ' ' + peran);
    }
    var baris = t.findById(id);
    return { pengguna: penggunaPublik_(baris) };
  });
}

function penggunaHapus_(p) {
  var id = String(wajib_(p.id, 'ID pengguna'));
  return denganKunci_(function () {
    var t = new Tabel('PENGGUNA');
    var semua = t.all();
    var u = semua.filter(function (x) { return String(x.id) === id; })[0];
    if (!u) return { ok: true, id: id };
    var sisa = semua.filter(function (x) { return String(x.id) !== id; });
    if (jumlahAdminAktif_(sisa) < 1) throw new Error('Harus tersisa minimal satu admin aktif.');
    hapusSesiPengguna_(id, '');
    t.sheet.deleteRow(u._row);
    t.lupakan_();
    catatLog_('PENGGUNA_HAPUS', String(u.username));
    return { ok: true, id: id };
  });
}

/* ---------------------------------- Sesi ---------------------------------- */

/** Sheet SESI memakai kolom kunci "token", bukan "id" — jadi butuh penghapus sendiri. */
function hapusSesi_(t, token) {
  var row = t.find(function (r) { return String(r.token) === String(token); });
  if (!row) return false;
  try { t.sheet.deleteRow(row._row); } catch (e) { return false; }
  return true;
}

/** Hapus semua sesi milik satu pengguna (kecuali satu token bila diberikan). */
function hapusSesiPengguna_(uid, kecualiToken) {
  var t = new Tabel('SESI');
  var buang = t.all().filter(function (r) {
    return String(r.user_id) === String(uid) && String(r.token) !== String(kecualiToken || '');
  });
  buang.sort(function (a, b) { return b._row - a._row; });
  buang.forEach(function (r) {
    cacheHapus_('sesi_' + r.token);
    try { t.sheet.deleteRow(r._row); } catch (e) {}
  });
  return buang.length;
}

function umurSesiMenit_() {
  var n = Number(getSetting('sesi_menit', 720));
  return (!isFinite(n) || n < 10) ? 720 : n;
}

function buatSesi_(perangkat, user) {
  var t = new Tabel('SESI');
  rapikanSesi_(t);
  var token = acakToken_();
  var kini = sekarang_();
  var exp = new Date(kini.getTime() + umurSesiMenit_() * 60000);
  var me = meDari_(user);
  t.insert({
    token: token,
    dibuat: kini,
    terakhir: kini,
    kadaluarsa: exp,
    perangkat: teksAman_(perangkat, 120),
    user_id: me.id
  });
  cacheSimpan_('sesi_' + token, { exp: exp.getTime(), uid: me.id, peran: me.peran, un: me.username, nm: me.nama }, 21600);
  catatLog_('BUKA', me.username + ' · ' + teksAman_(perangkat, 60));
  // v3: seluruh data ikut dikirim di jawaban login, jadi aplikasi langsung siap tanpa panggilan kedua.
  return { token: token, kadaluarsa: waktuIso_(exp), boot: dataBoot_(), snap: snapshotJson_(me), me: me };
}

function rapikanSesi_(t) {
  t = t || new Tabel('SESI');
  var kini = Date.now();
  var rows = t.all();
  var hidup = [];
  var buang = [];
  rows.forEach(function (r) {
    var exp = r.kadaluarsa instanceof Date ? r.kadaluarsa.getTime() : new Date(r.kadaluarsa).getTime();
    if (!isFinite(exp) || exp < kini) buang.push(r);
    else hidup.push(r);
  });

  // Batasi maksimal 40 sesi hidup — buang yang paling tua
  if (hidup.length > 40) {
    hidup.sort(function (a, b) {
      return new Date(a.dibuat).getTime() - new Date(b.dibuat).getTime();
    });
    buang = buang.concat(hidup.slice(0, hidup.length - 40));
  }

  // Hapus dari baris paling bawah agar nomor baris di atasnya tidak bergeser
  buang.sort(function (a, b) { return b._row - a._row; });
  buang.forEach(function (r) {
    cacheHapus_('sesi_' + r.token);
    try { t.sheet.deleteRow(r._row); } catch (e) {}
  });
  return true;
}

/** Kembalikan {token, uid, peran, username, nama} atau lempar SESI_HABIS. */
function ambilSesi_(token) {
  if (!token) throw new Error('SESI_HABIS');
  var c = cacheAmbil_('sesi_' + token);
  if (c && c.uid && Number(c.exp) > Date.now()) {
    return { token: token, uid: String(c.uid), peran: String(c.peran), username: String(c.un || ''), nama: String(c.nm || '') };
  }

  var t = new Tabel('SESI');
  var row = t.find(function (r) { return String(r.token) === String(token); });
  if (!row) throw new Error('SESI_HABIS');
  var exp = row.kadaluarsa instanceof Date ? row.kadaluarsa.getTime() : new Date(row.kadaluarsa).getTime();
  if (!isFinite(exp) || exp < Date.now() || !row.user_id) {
    try { t.sheet.deleteRow(row._row); } catch (e) {}
    throw new Error('SESI_HABIS');
  }
  var u = new Tabel('PENGGUNA').findById(row.user_id);
  if (!u || !penggunaAktif_(u)) throw new Error('SESI_HABIS');
  var me = meDari_(u);
  cacheSimpan_('sesi_' + token, { exp: exp, uid: me.id, peran: me.peran, un: me.username, nm: me.nama }, 21600);
  return { token: token, uid: me.id, peran: me.peran, username: me.username, nama: me.nama };
}

function meDariSesi_(sesi) {
  return { id: sesi.uid, username: sesi.username, nama: sesi.nama, peran: sesi.peran };
}

function sesiTutup_(token) {
  try {
    cacheHapus_('sesi_' + token);
    hapusSesi_(new Tabel('SESI'), token);
  } catch (e) {}
  return { ok: true };
}

/* ----------------------------- Anti spam klik ----------------------------- */

/** Batasi jumlah panggilan tulis per menit agar tidak membanjiri sheet. */
function cekLaju_(token, aksi, maks) {
  var kunci = 'laju_' + String(token).substring(0, 12) + '_' + aksi;
  var d = cacheAmbil_(kunci) || { n: 0 };
  d.n = Number(d.n || 0) + 1;
  cacheSimpan_(kunci, d, 60);
  if (d.n > (maks || 40)) {
    throw new Error('Terlalu banyak permintaan dalam waktu singkat. Tunggu sebentar ya.');
  }
  return true;
}

/** Cegah simpan ganda akibat klik dobel / retry jaringan. */
function cekIdempoten_(reqId) {
  if (!reqId) return null;
  var kunci = 'req_' + String(reqId).substring(0, 40);
  var ada = cacheAmbil_(kunci);
  if (ada) return ada;
  return null;
}

function simpanIdempoten_(reqId, hasil) {
  if (!reqId) return;
  cacheSimpan_('req_' + String(reqId).substring(0, 40), hasil, 900);
}