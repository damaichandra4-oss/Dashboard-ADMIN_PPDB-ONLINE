# Work Plan & Analisis Audit Kelengkapan Sistem PPDB Online Admin

Dokumen ini memuat hasil analisis menyeluruh terhadap arsitektur backend, frontend, database, serta rencana kerja (*work plan*) terstruktur untuk menyelesaikan seluruh fitur yang belum lengkap atau masih berupa *mock/dummy*.

---

## 1. Analisis Penyebab Error 500 (Modal Tambah Pendaftar)

Berdasarkan tangkapan layar pengguna saat menambahkan pendaftar baru (*Damai*, NISN: `121397004`, Jalur Zonasi, dsb.) yang memunculkan pesan:
> `localhost:5173 says: Gagal menambahkan: Request failed with status 500`

### Akar Masalah:
1. **Server Backend Tidak Aktif (Penyebab Utama Status 500):**
   Vite di `frontend/vite.config.js` mengonfigurasi *reverse proxy* `/api` ke `http://localhost:5000`. Jika backend Express belum dijalankan di port 5000, Vite proxy menangkap error `ECONNREFUSED` dan mengembalikan respons HTTP `500 Internal Server Error` dalam format HTML proxy error. Frontend `api.js` gagal mem-parse respons sebagai JSON dan langsung melemparkan `Request failed with status 500`.
2. **Validasi & Parsing Nilai Koma (`85,50`):**
   Input rata-rata rapor pada formulir pendaftaran berisi nilai desimal bertanda koma (`85,50`). Di JavaScript, `Number("85,50")` menghasilkan `NaN`. Driver MySQL2 akan melemparkan exception fatal jika menerima `NaN` pada query parameter numerik.
3. **Ketidaksesuaian Payload Relasi:**
   Formulir mengirim field `nama_ayah`, `no_hp_ayah`, dan `alamat`, namun model backend belum menangani pembuatan relasi satu-ke-satu ke tabel `orang_tua` dan entri default berkas dokumen ke tabel `berkas_dokumen` saat MySQL terhubung.

---

## 2. Audit Kesenjangan Arsitektur (Frontend vs Backend vs Database)

Tabel berikut merangkum kesenjangan (*gap*) antara tampilan/interaksi di frontend dengan implementasi nyata di backend dan database:

| Modul | Status Frontend | Status Backend | Status Database MySQL | Status Kesenjangan |
| :--- | :--- | :--- | :--- | :--- |
| **Pendaftar** | Form create, list, filter, CSV export | CRUD dasar ada di fallback, belum ada query SQL untuk write (create/update/delete) | Tabel `pendaftar`, `orang_tua` lengkap | **Perlu perbaikan write ops ke MySQL & validasi parsing koma** |
| **Pengaturan** | Halaman Pengaturan lengkap | **Tidak ada route, controller, atau model `/api/pengaturan`** | Tabel `pengaturan_sekolah` tersedia | **Frontend masih 100% `setTimeout` + alert palsu** |
| **Ganti Password** | Form ganti password ada di Pengaturan | Belum ada endpoint `/api/auth/change-password` | Tabel `users` tersedia | **Tombol simpan password hanya alert palsu** |
| **Verifikasi Berkas** | Tampilan Neumorphic Figma dengan toggle checklist per berkas | Hanya ada `updateStatus` umum calon siswa (`status_verifikasi`) | Tabel `berkas_dokumen` & `riwayat_verifikasi` tersedia | **Status validasi per dokumen tidak tersimpan ke backend** |
| **Seleksi & Kelulusan** | Tombol publikasi kelulusan & export SK | Hanya update `status_kelulusan` per individu, belum ada publish serentak / ranking engine | Tabel `pendaftar` kolom `skor_akhir`, `peringkat` tersedia | **Tombol Publikasi hanya `setTimeout` + alert** |
| **Keuangan** | Catat pembayaran manual & modal bukti transfer | Hanya GET & PATCH status transaksi | Tabel `pembayaran` tersedia | **Pencatatan tunai kasir (loket) hanya alert palsu** |
| **Jalur & Kuota** | Edit kuota & tanggal | Hanya update kuota jalur yang ada | Tabel `jalur_pendaftaran` tersedia | **Tombol Tambah Jalur Baru hanya alert** |
| **Pengumuman** | Buat pengumuman & hapus pengumuman | Model hanya in-memory fallback | Tabel `pengumuman` tersedia | **Belum ada query MySQL & belum ada modal Edit** |
| **Upload Berkas Fisik** | Modal preview menampilkan foto Unsplash statis | Dependensi `multer` terpasang tapi belum ada endpoint upload berkas | Kolom `file_path` tersedia | **Belum ada penyimpanan file upload lokal/multipart** |

---

## 3. Rencana Kerja Bertahap (Work Plan Roadmap)

### Fase 1: Perbaikan Kritis & Penstabilan Backend (Priority: P0) - [SELESAI ✅]
Target: Menghilangkan error 500, memastikan backend berjalan dengan baik bersama fallback dan MySQL, serta memvalidasi input.

- [x] **1.1. Perbaiki Parser Payload Pendaftar Baru (`pendaftarController.js` & `pendaftarModel.js`):**
  - Parsing nilai rata-rata rapor: ganti tanda koma menjadi titik sebelum dikonversi ke float (`parseFloat(String(val).replace(',', '.')) || 0`).
  - Generate nomor pendaftaran otomatis dengan format resmi tahun berjalan (`PPDB-YYYY-XXXX`).
  - Inisialisasi entri default orang tua dan status 3 berkas awal (`kartu_keluarga`, `akta_kelahiran`, `rapor`).
  - Query INSERT ke MySQL langsung ditangani jika database tersambung.
- [x] **1.2. Root Script Orchestration (`package.json` utama):**
  - Buat `package.json` di root direktori dengan script `npm run dev` dan runner `scripts/start-dev.js` yang menjalankan backend dan frontend secara bersamaan dengan logging terpadu.
- [x] **1.3. Auto-Setup Seluruh Tabel MySQL (`database.js`):**
  - Lengkapi fungsi `autoSetupTables()` agar otomatis mengeksekusi DDL seluruh tabel (`schema.sql`) dan seeding (`seed.sql`) jika database baru dibuat.

---

### Fase 2: Implementasi Modul yang Hilang (Priority: P1) - [SELESAI ✅]
Target: Mengimplementasikan backend route, controller, model, dan service yang belum ada sama sekali.

- [x] **2.1. Modul Pengaturan Sekolah (`/api/pengaturan`):**
  - Buat `backend/src/models/pengaturanModel.js` (operasi GET data sekolah & UPDATE pengaturan dengan dukungan MySQL dan fallback).
  - Buat `backend/src/controllers/pengaturanController.js`.
  - Buat `backend/src/routes/pengaturanRoutes.js` dan daftarkan di `server.js`.
  - Buat `frontend/src/services/pengaturanService.js`.
  - Sambungkan form di `Pengaturan.jsx` agar membaca data nyata dan menyimpan perubahan ke backend.
- [x] **2.2. Endpoint Ganti Kata Sandi (`/api/auth/change-password`):**
  - Buat controller untuk memvalidasi password lama, hashing bcrypt password baru, dan update ke tabel `users` serta fallback store.
  - Sambungkan tab "Keamanan Akun" di `Pengaturan.jsx`.
- [x] **2.3. Pencatatan Pembayaran Manual / Kasir (`POST /api/keuangan/transaksi`):**
  - Tambahkan method create transaksi pembayaran tunai di `keuanganModel.js`, `keuanganController.js`, dan `keuanganRoutes.js`.
  - Sambungkan form di `KeuanganPembayaran.jsx` agar langsung membukukan penerimaan tunai kasir dan update statistik kas.

---

### Fase 3: Integrasi Verifikasi Berkas & Seleksi (Priority: P2) - [SELESAI ✅]
Target: Menyimpan status validasi dokumen granular dan fitur seleksi otomatis.

- [x] **3.1. Persistensi Status Dokumen Per Berkas:**
  - Tambahkan endpoint `PATCH /api/pendaftar/:id/berkas/:berkasId` dan batch update berkas di backend.
  - Sambungkan toggle per-dokumen di [VerifikasiBerkas.jsx](file:///d:/Dashboard%20ADMIN%20PPDB%20online/frontend/src/pages/VerifikasiBerkas.jsx) dan modal di [PendaftarDetail.jsx](file:///d:/Dashboard%20ADMIN%20PPDB%20online/frontend/src/pages/PendaftarDetail.jsx) agar status tiap dokumen tersimpan permanen.
- [x] **3.2. Fitur Publikasi & Perhitungan Kelulusan:**
  - Endpoint `POST /api/pendaftar/seleksi/publish` untuk menandai pengumuman resmi telah dibuka ke publik.
  - Otomatisasi kalkulasi status lolos berdasarkan kuota masing-masing jalur dan perankingan berdasarkan skor akhir.
  - Export rekap kelulusan langsung ke file CSV nyata di `SeleksiKelulusan.jsx`.
- [x] **3.3. CRUD Pengumuman & Modal Edit:**
  - Tambahkan modal edit pada halaman [Pengumuman.jsx](file:///d:/Dashboard%20ADMIN%20PPDB%20online/frontend/src/pages/Pengumuman.jsx).
  - Hubungkan ke endpoint `PUT /api/pengumuman/:id`.

---

### Fase 4: Persistensi Lengkap Database MySQL (Priority: P2/P3)
Target: Memastikan aplikasi bekerja 100% konsisten baik saat tersambung ke MySQL maupun saat fallback in-memory.

- [ ] **4.1. Implementasi Query MySQL pada Model Backend:**
  - `pendaftarModel.js`: Query INSERT, UPDATE, dan DELETE ke tabel `pendaftar`, `orang_tua`, dan `berkas_dokumen`.
  - `jalurModel.js`: Query UPDATE kuota & jadwal ke tabel `jalur_pendaftaran`.
  - `keuanganModel.js`: Query SELECT, INSERT, dan UPDATE ke tabel `pembayaran`.
  - `pengumumanModel.js`: Query CRUD lengkap ke tabel `pengumuman`.
- [ ] **4.2. Penanganan Upload File Dokumen (Multer):**
  - Konfigurasi middleware `multer` untuk menerima upload file fisik (PDF, JPG, PNG) ke folder `backend/uploads`.
  - Sajikan folder upload secara statis (`express.static`).
