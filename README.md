# PPDB Online — Dashboard Admin Panel

Sistem Informasi Penerimaan Peserta Didik Baru (PPDB) — Panel Administrasi Terintegrasi

## Tech Stack

### Frontend
- React.js 18, Vite 6, Tailwind CSS 3, Framer Motion, Lucide React, React Router 6

### Backend
- Node.js + Express.js, MySQL2, JWT, bcryptjs
- In-Memory Fallback jika MySQL tidak tersedia

## Cara Menjalankan

### Backend API
```bash
cd backend
npm install
npm run dev
# Berjalan di http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Berjalan di http://localhost:5173
```

## Akun Demo

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@ppdb.ac.id | superadmin123 |
| Verifikator | verif@ppdb.ac.id | verifikator123 |
| Keuangan | tatausaha@ppdb.ac.id | keuangan123 |

## Halaman

| Halaman | Route |
|---------|-------|
| Login | /login |
| Dashboard | / |
| Data Pendaftar | /pendaftar |
| Detail Pendaftar | /pendaftar/:id |
| Verifikasi Berkas | /verifikasi |
| Jalur & Kuota | /jalur-kuota |
| Hasil Kelulusan | /seleksi |
| Keuangan | /keuangan |
| Pengumuman | /pengumuman |
| Pengaturan | /pengaturan |

## Database

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p ppdb_db < database/seed.sql
```

Sistem PPDB Online (c) 2025/2026
