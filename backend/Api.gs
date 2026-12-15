/**
 * Api.gs - Pintu masuk API JSON untuk frontend yang dihosting terpisah (GitHub Pages / Vercel).
 *
 * Frontend memanggil Web App ini dengan:
 *   POST <URL Web App /exec>   body (text/plain): {"fn":"namaFungsi","args":[...]}
 * Balasan:  {"ok":true,"data":<hasil>}  atau  {"ok":false,"error":"pesan"}
 *
 * HANYA fungsi di daftar API_PUBLIK yang boleh dipanggil dari luar. Fungsi menu, setup, trigger,
 * dan helper berakhiran _ tidak pernah dapat dijangkau. Pastikan pemeriksaan sesi/peran tetap ada
 * di dalam fungsi-fungsinya, karena API ini publik (akses "Siapa saja").
 */
const API_PUBLIK = ['api'];

function apiFungsi_() {
  return {
    api: api
  };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw) return json_({ ok: false, error: 'Permintaan kosong.' });
    const req = JSON.parse(raw), fn = String(req.fn || ''), f = apiFungsi_()[fn];
    if (API_PUBLIK.indexOf(fn) < 0 || typeof f !== 'function') return json_({ ok: false, error: 'Fungsi tidak dikenal: ' + fn });
    return json_({ ok: true, data: f.apply(null, Array.isArray(req.args) ? req.args : []) });
  } catch (err) {
    console.error('doPost', err && err.stack || err);
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

/**
 * Uji koneksi: buka URL Web App di browser -> JSON status.
 * Tautan lama (mis. QR tercetak ?param=nilai) dialihkan ke frontend bila Script Property FRONTEND_URL diisi
 * (query string ikut dibawa; petakan nama parameternya di frontend jika berbeda).
 */
function doGet(e) {
  try { // beberapa proyek menyimpan ID Spreadsheet saat dibuka; lakukan juga di sini bila ada
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss) PropertiesService.getScriptProperties().setProperty('DB_ID', ss.getId());
  } catch (err) {}
  const fe = PropertiesService.getScriptProperties().getProperty('FRONTEND_URL');
  const qs = e && e.queryString;
  if (fe && qs) {
    const u = fe.replace(/\/+$/, '') + '/?' + qs;
    return HtmlService.createHtmlOutput('<!DOCTYPE html><meta charset="utf-8"><title>Mengalihkan…</title><p>Mengalihkan ke <a target="_top" href="' + u.replace(/"/g, '&quot;') + '">aplikasi</a>…</p><script>window.top.location.replace(' + JSON.stringify(u) + ');</script>');
  }
  return json_({ ok: true, service: 'Kantong Kita API', waktu: new Date().toISOString() });
}
