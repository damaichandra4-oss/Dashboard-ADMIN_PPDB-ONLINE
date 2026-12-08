-- ==============================================================
-- DATABASE SCHEMA: SISTEM INFORMASI PPDB ONLINE (ADMIN PANEL)
-- Engine: MySQL / MariaDB
-- ==============================================================

CREATE DATABASE IF NOT EXISTS ppdb_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ppdb_db;

-- 1. Tabel Users / Admin
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'verifikator', 'keuangan') DEFAULT 'super_admin',
    avatar VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Tabel Jalur Pendaftaran
CREATE TABLE IF NOT EXISTS jalur_pendaftaran (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_jalur VARCHAR(100) NOT NULL,
    kode VARCHAR(20) NOT NULL UNIQUE,
    kuota INT NOT NULL DEFAULT 100,
    persentase INT NOT NULL DEFAULT 25,
    terisi INT NOT NULL DEFAULT 0,
    tanggal_buka DATE NOT NULL,
    tanggal_tutup DATE NOT NULL,
    deskripsi TEXT,
    syarat_khusus TEXT,
    status ENUM('aktif', 'tutup') DEFAULT 'aktif',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Tabel Data Pendaftar (Calon Siswa)
CREATE TABLE IF NOT EXISTS pendaftar (
    id INT AUTO_INCREMENT PRIMARY KEY,
    no_pendaftaran VARCHAR(30) NOT NULL UNIQUE,
    nisn VARCHAR(20) NOT NULL UNIQUE,
    nik VARCHAR(20) NOT NULL UNIQUE,
    nama_lengkap VARCHAR(150) NOT NULL,
    jenis_kelamin ENUM('L', 'P') NOT NULL,
    tempat_lahir VARCHAR(100) NOT NULL,
    tanggal_lahir DATE NOT NULL,
    agama VARCHAR(50) NOT NULL,
    alamat TEXT NOT NULL,
    rt_rw VARCHAR(20),
    kelurahan VARCHAR(100),
    kecamatan VARCHAR(100),
    kota_kab VARCHAR(100) DEFAULT 'Kota Bandung',
    provinsi VARCHAR(100) DEFAULT 'Jawa Barat',
    koordinat_lat DECIMAL(10, 8) DEFAULT NULL,
    koordinat_lng DECIMAL(11, 8) DEFAULT NULL,
    jarak_sekolah_m INT DEFAULT 850,
    asal_sekolah VARCHAR(150) NOT NULL,
    jalur_id INT NOT NULL,
    nilai_rata_rata DECIMAL(5, 2) DEFAULT 0.00,
    skor_akhir DECIMAL(5, 2) DEFAULT 0.00,
    peringkat INT DEFAULT NULL,
    foto_profil VARCHAR(255) DEFAULT NULL,
    status_verifikasi ENUM('menunggu', 'terverifikasi', 'revisi', 'ditolak') DEFAULT 'menunggu',
    status_kelulusan ENUM('proses', 'lolos', 'cadangan', 'tidak_lolos') DEFAULT 'proses',
    catatan_verifikasi TEXT,
    tanggal_daftar TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (jalur_id) REFERENCES jalur_pendaftaran(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 4. Tabel Data Orang Tua / Wali
CREATE TABLE IF NOT EXISTS orang_tua (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pendaftar_id INT NOT NULL UNIQUE,
    nama_ayah VARCHAR(150),
    pekerjaan_ayah VARCHAR(100),
    penghasilan_ayah VARCHAR(100),
    no_hp_ayah VARCHAR(25),
    nama_ibu VARCHAR(150),
    pekerjaan_ibu VARCHAR(100),
    penghasilan_ibu VARCHAR(100),
    no_hp_ibu VARCHAR(25),
    nama_wali VARCHAR(150) DEFAULT NULL,
    hubungan_wali VARCHAR(50) DEFAULT NULL,
    no_hp_wali VARCHAR(25) DEFAULT NULL,
    FOREIGN KEY (pendaftar_id) REFERENCES pendaftar(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Tabel Berkas & Dokumen Pendaftar
CREATE TABLE IF NOT EXISTS berkas_dokumen (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pendaftar_id INT NOT NULL,
    jenis_dokumen ENUM('kartu_keluarga', 'akta_kelahiran', 'rapor', 'ijazah_skl', 'sertifikat_prestasi', 'surat_pernyataan', 'kartu_bantuan') NOT NULL,
    nama_dokumen VARCHAR(150) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_size_kb INT DEFAULT 0,
    status_dokumen ENUM('valid', 'perlu_revisi', 'tidak_valid', 'menunggu') DEFAULT 'menunggu',
    catatan VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pendaftar_id) REFERENCES pendaftar(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Tabel Keuangan & Transaksi Pembayaran
CREATE TABLE IF NOT EXISTS pembayaran (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_no VARCHAR(50) NOT NULL UNIQUE,
    pendaftar_id INT NOT NULL,
    jenis_biaya ENUM('Formulir Pendaftaran', 'Daftar Ulang', 'Seragam & Atribut') NOT NULL,
    nominal DECIMAL(12, 2) NOT NULL,
    metode_pembayaran ENUM('Transfer Bank', 'Virtual Account', 'QRIS', 'Tunai') NOT NULL,
    bank_tujuan VARCHAR(50) DEFAULT 'Bank Mandiri',
    bukti_transfer VARCHAR(255) DEFAULT NULL,
    status_bayar ENUM('lunas', 'menunggu_verifikasi', 'belum_bayar', 'ditolak', 'dibatalkan') DEFAULT 'belum_bayar',
    tanggal_bayar DATETIME DEFAULT NULL,
    tanggal_verifikasi DATETIME DEFAULT NULL,
    catatan TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (pendaftar_id) REFERENCES pendaftar(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Tabel Pengumuman & Berita
CREATE TABLE IF NOT EXISTS pengumuman (
    id INT AUTO_INCREMENT PRIMARY KEY,
    judul VARCHAR(200) NOT NULL,
    kategori ENUM('Informasi Umum', 'Jadwal Seleksi', 'Hasil Kelulusan', 'Daftar Ulang') NOT NULL,
    target_audience ENUM('Semua', 'Calon Siswa', 'Orang Tua / Wali', 'Jalur Khusus') DEFAULT 'Semua',
    konten TEXT NOT NULL,
    lampiran_nama VARCHAR(150) DEFAULT NULL,
    lampiran_file VARCHAR(255) DEFAULT NULL,
    status ENUM('publish', 'draft', 'arsip') DEFAULT 'publish',
    is_pinned BOOLEAN DEFAULT FALSE,
    view_count INT DEFAULT 0,
    author_name VARCHAR(100) DEFAULT 'Admin PPDB',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 8. Tabel Pengaturan Sistem & Profil Sekolah
CREATE TABLE IF NOT EXISTS pengaturan_sekolah (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_sekolah VARCHAR(150) NOT NULL,
    npsn VARCHAR(20) NOT NULL,
    tahun_ajaran VARCHAR(20) NOT NULL DEFAULT '2025/2026',
    status_gelombang VARCHAR(50) DEFAULT 'Gelombang 1 Reguler',
    kuota_total INT NOT NULL DEFAULT 360,
    tanggal_buka_ppdb DATE NOT NULL,
    tanggal_tutup_ppdb DATE NOT NULL,
    tanggal_pengumuman DATE NOT NULL,
    email_resmi VARCHAR(100),
    telepon_resmi VARCHAR(50),
    alamat_lengkap TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
