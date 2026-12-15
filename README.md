# Kantong Kita

```
backend/   Google Apps Script + Spreadsheet (API JSON)
frontend/  situs statis PWA (GitHub Pages / Vercel)
```

Baca **PANDUAN-DEPLOY.md** untuk langkah deploy.

## Catatan perubahan dari proyek asli (Kantong Kita)
- `include('Css2')` dihapus dari `Index.html`: file `Css2.html` ternyata salinan persis `V_Utang.html` (skrip, bukan CSS) dan dimuat sebelum `Views` ada. Di Apps Script hanya menimbulkan error diam-diam; setelah digabung jadi satu `app.js` error itu menghentikan seluruh aplikasi. Anda juga boleh menghapus file `Css2.html` dari proyek Apps Script lama.
- `window.BOOT` (dulu disuntik server lewat `<?!= boot ?>`) kini diambil lewat aksi API `boot`, lalu disimpan di `localStorage` (`kk_boot`) agar pembukaan berikutnya instan.
- Tombol Kembali: setiap pindah menu = satu entri riwayat (`#/laporan`, dst.), dan sheet/jendela bawah ditutup lebih dulu oleh tombol Kembali.
- Token sesi tetap di `sessionStorage` (sengaja, karena aplikasi punya kunci otomatis saat idle): tutup aplikasi = login lagi.
