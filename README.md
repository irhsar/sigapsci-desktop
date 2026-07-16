# SIGAP — Sistem Informasi Gesit Administrasi Operasional Proyek

Aplikasi web administrasi dokumen COW (Certificate of Weight) & COA (Certificate of Analysis) untuk tim survei muatan kapal. Dibangun sebagai **aplikasi interaktif** (bukan sekadar mockup statis) menggunakan **HTML, CSS, dan JavaScript murni** — tanpa framework, tanpa build step — sehingga siap di-push ke GitHub dan langsung di-deploy ke Vercel.

## ⚠️ WAJIB DIBACA DULU: Backend Bersama (sigapsci-api)

Project ini **sekarang terhubung ke backend sungguhan** bernama `sigapsci-api` (project Vercel terpisah) yang juga dipakai oleh **SIGAP Mobile**. Login, data dokumen, dan konfigurasi form & formula tersimpan di server yang sama — bukan lagi di `localStorage`/`sessionStorage` browser masing-masing.

**Sebelum project ini bisa dipakai, deploy dulu `sigapsci-api`** (lihat README di folder project tersebut), lalu:
1. Buka `js/config.js` di project ini
2. Ganti `API_BASE_URL` dengan URL `sigapsci-api` yang sudah kamu deploy
3. Commit & push — Vercel otomatis redeploy

Tanpa langkah ini, halaman login akan gagal terus (karena masih menunjuk ke URL placeholder).

## ✨ Apa yang berubah dari versi sebelumnya

- **Judul & branding** diganti menjadi **SIGAP: Sistem Informasi Gesit Administrasi Operasional Proyek** (sebelumnya "Waterline Control").
- **Grafik pada Dashboard (Layer 1)** sekarang menampilkan **jumlah dokumen per bulan** (bar chart), menggantikan grafik tren tonase sebelumnya.
- **Tombol ikon Edit & Lihat (View)** ditambahkan pada setiap baris dokumen di tabel dashboard — tombol *Lihat* membuka halaman **Detail Hasil Dokumen** (Layer 4), tombol *Edit* membuka form edit yang datanya tersinkron dengan halaman detail.
- **Seluruh ikon** (menu sidebar, tombol aksi, status, dsb.) diganti dari emoji/teks menjadi **ikon SVG outline profesional** buatan sendiri (tanpa dependensi CDN pihak ketiga).
- Prototipe "scroll mockup satu halaman" diubah menjadi **aplikasi multi-halaman sungguhan** dengan navigasi antar file HTML, form yang benar-benar bisa disimpan, serta filter & pencarian yang berfungsi.
- **Halaman Login baru** (`index.html`) dengan emblem PT SUCOFINDO, form username & password, terintegrasi ke Dashboard — lengkap dengan penjaga otentikasi di setiap halaman dan tombol Keluar yang berfungsi.
- **Dua peran login (baru)**: Analis/Operator dan **Verifikator** — setiap peran mendapat halaman utama & kewenangan berbeda (lihat bagian [👤 Peran Verifikator](#-peran-verifikator-baru) di bawah).
- **Penamaan menu lebih formal (baru)**: "Semua Dokumen" → **List Dokumen**, "Arsip COA per Bulan" → **Arsip Dokumen**, "Admin Pengiriman COA" → **Kirim Dokumen Final**.
- **Fitur edit template email (baru)** pada halaman Kirim Dokumen Final — subjek & isi pesan bisa diubah, mendukung token dinamis, dan ada pratinjau sebelum dikirim.
- **Tipografi profesional (baru)**: font diganti dari Poppins/Inter menjadi **Public Sans** (dipakai lembaga resmi seperti U.S. Web Design System) + IBM Plex Mono untuk data teknis — kesan lebih formal/institusional dan tidak generik.
- **Backend bersama (baru)**: login, dokumen, dan konfigurasi form & formula sekarang tersimpan di server (`sigapsci-api`) dan benar-benar tersinkron real-time dengan SIGAP Mobile — bukan lagi simulasi `localStorage` per-browser.
- **Halaman Status Dokumen (baru)**: "Verifikasi Dokumen" di sisi operator diubah menjadi pelacak progres nyata — 3 tahap (Diajukan Operator → Menunggu Verifikasi → Perlu Revisi/Terverifikasi) berdasarkan status dokumen sesungguhnya, dengan dropdown untuk memilih dokumen mana yang mau dilihat progresnya.
- **Notifikasi (baru)**: tombol lonceng di dashboard (operator & verifikator) sekarang menampilkan daftar nyata — operator diberi tahu saat dokumennya terkirim/diverifikasi/perlu revisi, verifikator diberi tahu saat ada dokumen baru yang perlu ditinjau. Dihitung langsung dari data dokumen terbaru setiap dibuka.
- **Hapus dokumen (baru)**: tombol ikon hapus (×) muncul di setiap baris dokumen List Dokumen — **hanya untuk dokumen yang diajukan oleh diri sendiri** (tersembunyi untuk dokumen milik operator lain, dan sama sekali tidak muncul di sisi Verifikator). Ada konfirmasi sebelum benar-benar terhapus, dan penghapusan langsung tersimpan di server (`DELETE /api/documents/:id`).

## 👤 Peran Verifikator (baru)

Halaman login (`index.html`) sekarang punya segmented control untuk memilih peran sebelum masuk:

**Analis / Operator** — alur kerja yang sudah ada sebelumnya (Dashboard, List Dokumen, Arsip Dokumen, Verifikasi Dokumen, Kirim Dokumen Final).

**Verifikator** — mendapat tampilan &amp; halaman utama yang sepenuhnya berbeda:
- **`pages/verifikator-dashboard.html`** — kartu statistik (Total, Menunggu Verifikasi, Terverifikasi, Perlu Revisi) + tabel **seluruh dokumen** beserta status, dengan tombol **Tinjau** (dokumen menunggu) atau **Lihat** (dokumen lain).
- **`pages/verifikator-detail.html`** — detail lengkap dokumen (informasi umum, draught survey, hasil analisis) + aksi **Setujui** atau **Minta Revisi** (wajib isi alasan penolakan). Dokumen yang direvisi otomatis berstatus "Perlu Revisi" lengkap dengan catatan penolakannya.
- **`pages/konfigurasi-form.html`** — halaman untuk mengatur **kolom input & formula** yang dipakai formulir Certificate of Weight dan Certificate of Analysis di **SIGAP Mobile (tampilan Analis/Operator)**: tambah/hapus baris draught survey, ubah jenis formula (Input Manual / Rata-rata Otomatis / Tabel Hidrostatik, dst.), atur parameter COA beserta satuan & basis perhitungannya. Tersimpan langsung di server bersama (`sigapsci-api`) lewat `GET`/`PUT /api/form-config`.
  > ⚠️ Catatan jujur: konfigurasi ini sudah tersimpan & bisa diambil API, tapi form di SIGAP Mobile **belum otomatis berubah bentuk** mengikutinya (field masih tetap). Menjadikan form benar-benar dinamis adalah langkah pengembangan lanjutan.

Sistem menjaga agar operator tidak bisa membuka halaman verifikator dan sebaliknya — mencoba mengakses langsung lewat URL akan otomatis diarahkan kembali ke halaman utama sesuai peran.

## 📧 Edit Template Email (baru)

Di halaman **Kirim Dokumen Final** (`pages/admin-email.html`), tersedia bagian "Template Pesan Email Notifikasi":
- Subjek & isi pesan bisa diedit bebas.
- Token dinamis yang bisa disisipkan: `{{no_sertifikat}}`, `{{vessel}}`, `{{nama_klien}}`, `{{buyer_unit}}`, `{{tanggal}}` — klik token untuk menyisipkannya ke posisi kursor.
- Tombol **Lihat Pratinjau** menampilkan hasil akhir email dengan token yang sudah tergantikan data dokumen yang dipilih.
- Tombol **Simpan Template** menyimpan ke `localStorage` (kunci `sigap_email_template`); **Kembalikan Default** mengembalikan ke teks bawaan.

## 🗂️ Struktur folder

```
sigap-app/
├── index.html              # Halaman Login (pilih peran: Analis/Operator atau Verifikator)
├── css/
│   └── style.css           # Seluruh gaya aplikasi
├── js/
│   ├── data.js             # Lapisan pemanggilan API (dokumen, konfigurasi, sesi login)
│   ├── config.js           # URL backend sigapsci-api — WAJIB diisi setelah API di-deploy
│   ├── icons.js            # Pustaka ikon SVG mandiri
│   ├── app.js               # Utilitas bersama (toast, filter chip, bar chart)
│   ├── auth.js              # Guard login+peran, logout, personalisasi nama pengguna
│   ├── login.js             # Logika form login + pilihan peran
│   ├── dashboard.js         # [Operator] Logika halaman Dashboard
│   ├── verifikasi.js        # [Operator] Logika halaman Verifikasi
│   ├── detail.js             # [Operator] Logika halaman Detail Dokumen
│   ├── edit.js               # [Operator] Logika halaman Edit Dokumen
│   ├── verifikator.js        # [Verifikator] Dashboard tinjau + aksi setujui/tolak
│   └── konfigurasi.js        # [Verifikator] Logika Konfigurasi Form & Formula
├── pages/
│   ├── dashboard.html               # [Operator] Dashboard utama
│   ├── verifikasi.html              # [Operator] Alur verifikasi/approval (read-only)
│   ├── proses.html                  # [Operator] Simulasi submit ke Draft COA
│   ├── detail.html                  # [Operator] Detail hasil dokumen
│   ├── edit.html                    # [Operator] Halaman edit dokumen
│   ├── arsip.html                   # [Operator] Arsip Dokumen
│   ├── admin-email.html             # [Operator] Kirim Dokumen Final + edit template email
│   ├── verifikator-dashboard.html   # [Verifikator] Seluruh dokumen + statistik
│   ├── verifikator-detail.html      # [Verifikator] Detail + aksi setujui/minta revisi
│   └── konfigurasi-form.html        # [Verifikator] Konfigurasi kolom input & formula
├── vercel.json
├── package.json
└── .gitignore
```

## 🔐 Halaman Login

`index.html` (root) kini adalah **halaman login** — gerbang masuk sebelum bisa mengakses dashboard dan seluruh halaman lain di folder `pages/`.

- Menampilkan emblem/lambang, nama organisasi **PT SUCOFINDO (Persero)**, dan nama aplikasi **SIGAP**.
- Form **Username** & **Password** dengan tombol tampilkan/sembunyikan password.
- Setelah submit berhasil, kredensial diverifikasi oleh `sigapsci-api`, token sesi disimpan di `localStorage` (kunci `sigap_session`), lalu diarahkan ke `pages/dashboard.html`.
- Semua halaman di folder `pages/` memiliki **penjaga otentikasi** (`js/auth.js`) — jika diakses langsung tanpa login, otomatis diarahkan kembali ke halaman login.
- Nama yang diketik saat login akan tampil otomatis di sidebar & topbar (personalisasi sederhana).
- Tombol **Keluar** di sidebar akan menghapus sesi dan kembali ke halaman login.

> ⚠️ **Catatan penting soal logo:** Emblem pada halaman login saat ini adalah **ikon generik placeholder** (bukan reproduksi logo resmi PT SUCOFINDO), karena logo resmi perusahaan adalah aset bermerek dagang yang tidak dapat dibuat ulang oleh AI. Untuk produksi, ganti emblem ini dengan **file logo resmi SUCOFINDO** yang sah dimiliki/digunakan organisasi Anda:
> 1. Simpan file logo resmi (mis. `logo-sucofindo.svg` atau `.png`) ke folder `assets/`
> 2. Di `index.html`, ganti blok `<div class="login-emblem">...</div>` dengan `<img src="assets/logo-sucofindo.svg" alt="Logo PT Sucofindo" style="width:56px;height:56px;">`

## 🔑 Mode otentikasi

Login sekarang memanggil **API sungguhan** (`sigapsci-api`) — username, password, dan peran diverifikasi di server (password di-hash dengan bcrypt, sesi memakai token JWT berlaku 12 jam). Token disimpan di `localStorage` (kunci `sigap_session`) dan dikirim sebagai header `Authorization: Bearer <token>` pada setiap panggilan API.

Akun demo yang sudah tersedia (lihat README `sigapsci-api`): `andra.wicaksono` (Operator) dan `irfan.maulana` (Verifikator), password `sigap123` untuk keduanya.

## 🔗 Alur navigasi dokumen

Login (`index.html`) → submit username/password (diverifikasi server) → `pages/dashboard.html` (Layer 1).
Dashboard (tabel dokumen, dimuat dari API) → ikon **Lihat** → `pages/detail.html?id=<ID_DOKUMEN>` → menampilkan seluruh data hasil (Draught Survey & Certificate of Analysis).
Ikon **Edit** → `pages/edit.html?id=<ID_DOKUMEN>` → perubahan dikirim lewat `PATCH /api/documents/:id`, lalu kembali otomatis ke halaman detail dengan data terbaru dari server.

Setiap dokumen memiliki `id` unik (mis. `COW-PTN3-0142-2026`) yang diteruskan lewat parameter URL (`?id=...`) sehingga setiap halaman selalu menampilkan data yang konsisten satu sama lain.

## 🧪 Menjalankan secara lokal

Karena beberapa halaman memuat data lewat JavaScript, buka proyek ini melalui server lokal (bukan `file://`):

```bash
npx serve .
# atau
python3 -m http.server 8080
```

Lalu buka `http://localhost:8080` (atau port yang tertera) di browser. **Pastikan `sigapsci-api` sudah berjalan** (di Vercel, atau lokal lewat `local-server.js` di project itu) dan `js/config.js` menunjuk ke URL yang benar, kalau tidak halaman login akan gagal terus.

## 🚀 Deploy ke GitHub + Vercel

> Pastikan `sigapsci-api` sudah di-deploy lebih dulu dan `js/config.js` sudah diarahkan ke URL-nya (lihat bagian ⚠️ di atas) sebelum langkah ini.

1. **Inisialisasi Git & push ke GitHub**
   ```bash
   cd sigap-app
   git init
   git add .
   git commit -m "Initial commit: SIGAP administrasi operasional"
   git branch -M main
   git remote add origin https://github.com/<username>/<nama-repo>.git
   git push -u origin main
   ```

2. **Deploy ke Vercel**
   - Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repository GitHub ini.
   - Framework preset: pilih **Other** (tidak perlu build command, ini situs statis).
   - Root Directory: biarkan default (root repo).
   - Klik **Deploy** — selesai dalam hitungan detik karena tidak ada proses build.

   Atau lewat CLI:
   ```bash
   npm i -g vercel
   vercel
   vercel --prod
   ```

## 📝 Catatan tentang data

Dokumen tidak lagi berasal dari data statis di `js/data.js` — file itu sekarang murni lapisan pemanggilan API (`ensureDocsLoaded()`, `getAllDocs()`, `saveOverride()`, dst.) yang membaca/menulis ke `sigapsci-api`. Data contoh (seed) yang muncul pertama kali diatur di `lib/db.js` pada project `sigapsci-api`, bukan lagi di project ini.

Fitur **Edit** mengirim perubahan lewat `PATCH /api/documents/:id` — langsung tersimpan di server dan langsung terlihat oleh SIGAP Mobile maupun sesi browser lain, tanpa perlu refresh manual di banyak tempat.
