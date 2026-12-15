# Panduan Deploy Kantong Kita: Apps Script (backend) + GitHub + Vercel / GitHub Pages (frontend)

Urutan: **A. Backend → B. Sambungkan frontend → C. Upload ke GitHub → D. Deploy → E. Pasang sebagai aplikasi → F. Tes → G. Memperbarui**

| Folder | Isi | Dipasang di |
|---|---|---|
| `backend/` | `00_Setup.gs`, `01_Lib.gs`, `02_Auth.gs`, `03_Api.gs`, `04_Trx.gs`, `05_Master.gs`, `05_Report.gs`, `06_Sistem.gs`, `07_Bukti.gs`, `07_Contoh.gs`, `Api.gs`, `appsscript.json` | Google Apps Script (terikat ke Spreadsheet) |
| `frontend/` | `index.html`, `config.js`, `css/`, `js/`, `sw.js`, `manifest.webmanifest`, `icons/` | Vercel atau GitHub Pages |

---

## A. Backend: Spreadsheet + Apps Script

### A1. Buka editor skrip
1. Buka Google Spreadsheet proyek Anda (atau buat baru di sheets.new).
2. Menu **Ekstensi → Apps Script**.
3. Ikon roda gigi **Pengaturan proyek** → centang **Tampilkan file manifes "appsscript.json" di editor**.

### A2. Salin kode
1. **Hapus** file `.html` lama di proyek Apps Script (tidak dipakai lagi).
2. Salin isi setiap file di folder `backend/` ke proyek (tombol **+ → Skrip**, nama tanpa `.gs`). **`Api.gs` adalah file baru.** Ganti isi `appsscript.json`.
3. Pastikan hanya ada satu `doGet` dan satu `doPost` (keduanya di `Api.gs`; versi lama diganti nama menjadi `doGetHtmlLama_`). Klik **Simpan**.

### A3. Siapkan database / izin
Muat ulang Spreadsheet, jalankan menu setup bawaan aplikasi Anda bila ada (mis. "Setup Database"). Saat pertama kali Google meminta izin: **Lanjutan → Buka … (tidak aman) → Izinkan**. Itu normal untuk skrip milik sendiri.

### A4. Deploy sebagai Web App
1. **Deploy → Deployment baru** → roda gigi → **Aplikasi web**.
2. **Jalankan sebagai: Saya** · **Yang memiliki akses: Siapa saja** → **Deploy**.
3. **Salin URL aplikasi web** (`https://script.google.com/macros/s/AKfycb.../exec`).
4. Tes: buka URL itu di browser. Harus tampil JSON: `{"ok":true,"service":"Kantong Kita API",...}`.

> Setiap mengubah kode backend: **Deploy → Kelola deployment → ✏️ → Versi: Versi baru → Deploy**. URL `/exec` tetap sama. Jangan membuat "Deployment baru" lagi.

---

## B. Sambungkan frontend ke backend
Edit `frontend/config.js`:
```js
window.APP_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycb.../exec'   // dari langkah A4
};
```
Uji lokal (opsional): `cd frontend` lalu `python -m http.server 8080` → buka `http://localhost:8080`.

---

## C. Upload ke GitHub
1. Buat repo di `https://github.com/new`: nama `kantong-kita`, **Public**, **jangan** centang README/.gitignore/license → **Create repository**.
2. Di PowerShell masuk ke folder yang **langsung berisi** `backend`, `frontend`, dan `README.md` (bukan satu tingkat di atasnya; folder zip sering bertumpuk `nama\nama`):
```powershell
cd C:\Users\NAMA\Downloads\kantong-kita
dir
```
3. Identitas Git (sekali saja), lalu upload. **Ganti `USERNAME` dengan username GitHub Anda** (jangan disalin apa adanya, dan alamatnya tanpa `/users/`):
```powershell
git config --global user.name "Nama Anda"
git config --global user.email "email-github@contoh.com"

git init -b main
git add -A
git commit -m "Versi awal"
git remote add origin https://github.com/USERNAME/kantong-kita.git
git push -u origin main
```
Diminta password? Pakai **Personal Access Token** (GitHub → Settings → Developer settings → Personal access tokens → centang `repo` dan `workflow`).
4. Cek `git ls-files`: harus ada `frontend/index.html`, `backend/Api.gs`, `.github/workflows/pages.yml`.

| Error | Penyebab & solusi |
|---|---|
| `Repository not found` | `USERNAME` belum diganti, atau repo belum dibuat di GitHub |
| `src refspec main does not match any` | Belum ada commit (Git belum tahu nama/email, atau `git commit` terlewat). Jalankan lagi langkah `config`, `add`, `commit` |
| `embedded git repository` | Ada folder `.git` di dalam folder lain. Hapus `.git` yang di dalam (`Remove-Item -Recurse -Force .git`) dan ulangi dari folder yang benar |
| Push ditolak (repo sudah berisi) | Repo baru harus kosong. Atau `git push -u origin main --force` bila isinya memang ingin diganti |

---

## D1. Deploy ke Vercel (disarankan)
1. Login `vercel.com` dengan GitHub → **Add New → Project** → **Import** repo `kantong-kita` (tidak muncul? **Adjust GitHub App Permissions** → pilih repo → Save).
2. Atur: **Framework Preset: Other** · **Root Directory: `frontend`** (klik Edit) · Build Command & Output Directory: **kosongkan**.
3. **Deploy**. Alamat: `https://kantong-kita.vercel.app`. Setiap `git push` ke `main` otomatis deploy ulang.
4. Jika Vercel dipakai, workflow GitHub Pages boleh dihapus agar tidak muncul silang merah: `git rm .github/workflows/pages.yml`, commit, push.

## D2. Deploy ke GitHub Pages (alternatif)
1. Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**. **Lakukan ini lebih dulu**, kalau tidak workflow gagal dengan "Get Pages site failed ... Not Found".
2. Tab **Actions** → **Deploy ke GitHub Pages** → **Run workflow** (atau **Re-run all jobs** bila sudah gagal).
3. Alamat: `https://USERNAME.github.io/kantong-kita/` (semua path sudah relatif sehingga aman di sub-folder). Repo harus **Public**.

---

## E. Pasang sebagai aplikasi
- **Android (Chrome)**: tombol/spanduk **Pasang aplikasi**, atau menu ⋮ → **Instal aplikasi**.
- **iPhone (Safari)**: **Bagikan** → **Tambahkan ke Layar Utama**.
- **Laptop (Chrome/Edge)**: ikon pasang di kanan kolom alamat.
Ikon ada di `frontend/icons/` (ganti dengan logo Anda memakai nama dan ukuran yang sama).

## F. Tes setelah online
1. Buka situs, lalu jalankan fitur utama aplikasi.
2. Pindah beberapa halaman lalu tekan **Kembali** (HP/browser): kembali ke halaman sebelumnya atau menutup jendela/menu yang terbuka. Di aplikasi terpasang, dari halaman awal tekan Kembali dua kali untuk keluar.
3. Matikan internet lalu buka aplikasi: tampilan tetap muncul dengan pita "Anda sedang offline".

| Gejala | Penyebab & solusi |
|---|---|
| "API_URL belum diatur" | `config.js` belum diisi / belum di-push |
| Tidak bisa terhubung, error CORS, atau halaman login Google | Akses Web App belum **Siapa saja**, atau memakai URL `/dev`. Deploy ulang sesuai A4 |
| `Fungsi tidak dikenal: ...` | Fungsi itu belum ada di daftar `API_PUBLIK` di `Api.gs` (tambahkan), atau belum **Versi baru** |
| Data tidak berubah setelah edit backend | Belum membuat **Versi baru** pada deployment |
| Tampilan lama setelah update frontend | Naikkan versi (lihat G), atau tutup-buka aplikasi / Ctrl+F5 |

## G. Memperbarui
- **Frontend**: ubah file di `frontend/`, lalu `git add -A`, `git commit -m "..."`, `git push`. Agar perangkat pengguna langsung memuat versi baru: naikkan `?v=1.0.0` di `index.html` dan `VERSION` di `sw.js` (cari-ganti `1.0.0` di kedua file).
- **Backend**: ubah di editor Apps Script, lalu **Deploy → Kelola deployment → Edit → Versi baru → Deploy**.
- Fungsi baru yang dipanggil frontend wajib ditambahkan ke `API_PUBLIK` dan `apiFungsi_()` di `Api.gs`.

## Catatan keamanan & kecepatan
- API ini publik. Pemeriksaan login/peran harus tetap dilakukan **di dalam fungsi backend**, bukan di frontend. Hanya fungsi di `API_PUBLIK` yang bisa dipanggil dari luar.
- Jangan menyimpan rahasia (kunci API, sandi) di `frontend/` atau repo publik.
- Kecepatan data dibatasi Apps Script (±1–3 detik per permintaan, lebih lambat saat "dingin"). Frontend memakai cache perangkat, font/ikon lokal, dan service worker agar terasa cepat.
