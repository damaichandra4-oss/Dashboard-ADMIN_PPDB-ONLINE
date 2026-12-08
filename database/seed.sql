-- ==============================================================
-- DATABASE SEED DATA: PPDB ONLINE REALISTIC SAMPLE DATA
-- ==============================================================

USE ppdb_db;

-- 1. Seed Users (Demo Accounts)
INSERT INTO users (id, name, email, password, role, avatar) VALUES
(1, 'Drs. H. Mulyadi, M.Pd.', 'admin@ppdb.ac.id', '$2b$10$XdsnTa2.AbcvCUA2wY3oPuv6IOfXqzUuHjqC2ki7Bna573dZwfl6W', 'super_admin', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'),
(2, 'Siti Rahmawati, S.Pd.', 'verif@ppdb.ac.id', '$2b$10$.7DdZIhYN.jNRsQ6SKEnieAq10rA0EcWDXJvRENKnk2mj2BaE2Fka', 'verifikator', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'),
(3, 'Budi Santoso, S.E.', 'tatausaha@ppdb.ac.id', '$2b$10$GIgdpvZ.JAUOKzOpw8ZVKeA3HajfrmE55Ue4EGm1iA91BNrfkySO.', 'keuangan', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80')
ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email), password=VALUES(password);

-- 2. Seed Jalur Pendaftaran
INSERT INTO jalur_pendaftaran (id, nama_jalur, kode, kuota, persentase, terisi, tanggal_buka, tanggal_tutup, deskripsi, syarat_khusus, status) VALUES
(1, 'Jalur Zonasi', 'ZONASI', 180, 50, 142, '2025-06-01', '2025-06-20', 'Jalur berdasarkan jarak tempat tinggal calon siswa dengan sekolah sesuai Kartu Keluarga.', 'Kartu Keluarga terbit minimal 1 tahun sebelum pendaftaran.', 'aktif'),
(2, 'Jalur Prestasi', 'PRESTASI', 108, 30, 89, '2025-06-05', '2025-06-22', 'Jalur berdasarkan prestasi akademik (nilai rapor) atau non-akademik (piagam/kejuaraan resmi).', 'Rata-rata nilai rapor min. 85.00 atau sertifikat juara minimal tingkat kota/kabupaten.', 'aktif'),
(3, 'Jalur Afirmasi', 'AFIRMASI', 54, 15, 38, '2025-06-01', '2025-06-25', 'Jalur khusus untuk keluarga ekonomi tidak mampu dan penyandang disabilitas.', 'Memiliki KIP, PKH, KKS atau bukti terdaftar di DTKS Kemensos.', 'aktif'),
(4, 'Jalur Perpindahan Tugas Orang Tua', 'MUTASI', 18, 5, 12, '2025-06-10', '2025-06-25', 'Jalur bagi calon peserta didik yang mengikuti mutasi tugas orang tua/wali.', 'Surat penugasan resmi dari instansi/perusahaan minimal 6 bulan terakhir.', 'aktif')
ON DUPLICATE KEY UPDATE kuota=VALUES(kuota);

-- 3. Seed Pengaturan Sekolah
INSERT INTO pengaturan_sekolah (id, nama_sekolah, npsn, tahun_ajaran, status_gelombang, kuota_total, tanggal_buka_ppdb, tanggal_tutup_ppdb, tanggal_pengumuman, email_resmi, telepon_resmi, alamat_lengkap) VALUES
(1, 'SMA Negeri 1 Indonesia Merdeka', '20103241', '2025/2026', 'Gelombang 1 Reguler', 360, '2025-06-01', '2025-06-25', '2025-07-02', 'info@sman1indonesia.sch.id', '(022) 7201948', 'Jl. Pendidikan No. 45, Coblong, Kota Bandung, Jawa Barat')
ON DUPLICATE KEY UPDATE nama_sekolah=VALUES(nama_sekolah);

-- 4. Seed Pendaftar Sample
INSERT INTO pendaftar (id, no_pendaftaran, nisn, nik, nama_lengkap, jenis_kelamin, tempat_lahir, tanggal_lahir, agama, alamat, rt_rw, kelurahan, kecamatan, kota_kab, provinsi, koordinat_lat, koordinat_lng, jarak_sekolah_m, asal_sekolah, jalur_id, nilai_rata_rata, skor_akhir, peringkat, foto_profil, status_verifikasi, status_kelulusan, catatan_verifikasi, tanggal_daftar) VALUES
(1, 'PPDB-2025-0001', '0087612341', '3273011405080001', 'Ahmad Farhan Pratama', 'L', 'Bandung', '2009-04-12', 'Islam', 'Jl. Dago Asri No. 12', '03/05', 'Dago', 'Coblong', 'Kota Bandung', 'Jawa Barat', -6.88214, 107.61834, 450, 'SMP Negeri 2 Bandung', 1, 88.50, 94.20, 1, 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80', 'terverifikasi', 'lolos', 'Semua berkas lengkap dan sesuai KK asli.', '2025-06-02 08:30:00'),
(2, 'PPDB-2025-0002', '0087612342', '3273012508080002', 'Nadhira Putri Aulia', 'P', 'Bandung', '2009-08-15', 'Islam', 'Jl. Dipati Ukur No. 88', '02/08', 'Lebakgede', 'Coblong', 'Kota Bandung', 'Jawa Barat', -6.89123, 107.61745, 620, 'SMP Negeri 5 Bandung', 2, 94.20, 96.50, 2, 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80', 'terverifikasi', 'lolos', 'Prestasi Juara 1 OSN Matematika Tingkat Provinsi valid.', '2025-06-02 09:15:00'),
(3, 'PPDB-2025-0003', '0087612343', '3273011902090003', 'Rian Aditya Nugraha', 'L', 'Cimahi', '2009-02-19', 'Islam', 'Jl. Ciumbuleuit No. 40', '01/02', 'Hegarmanah', 'Cidadap', 'Kota Bandung', 'Jawa Barat', -6.87411, 107.60421, 1450, 'SMP Al-Azhar 36', 1, 86.00, 85.30, 8, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', 'menunggu', 'proses', 'Menunggu verifikasi fisik kartu keluarga.', '2025-06-03 10:45:00'),
(4, 'PPDB-2025-0004', '0087612344', '3273014411080004', 'Clarissa Michelle Tan', 'P', 'Jakarta', '2008-11-20', 'Kristen', 'Jl. Siliwangi No. 15', '04/06', 'Cipaganti', 'Coblong', 'Kota Bandung', 'Jawa Barat', -6.88790, 107.60510, 890, 'SMP Santa Angela', 2, 92.80, 93.10, 3, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', 'terverifikasi', 'lolos', 'Nilai rapor sangat baik, sertifikat TOEFL Junior valid.', '2025-06-03 13:20:00'),
(5, 'PPDB-2025-0005', '0087612345', '3273010705090005', 'Muhammad Rizky Fadhil', 'L', 'Bandung', '2009-05-07', 'Islam', 'Jl. Sadang Serang No. 3', '05/04', 'Sekeloa', 'Coblong', 'Kota Bandung', 'Jawa Barat', -6.88901, 107.62514, 980, 'SMP Negeri 7 Bandung', 3, 84.40, 89.00, 5, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80', 'terverifikasi', 'lolos', 'Kartu Indonesia Pintar (KIP) aktif & terverifikasi.', '2025-06-04 11:10:00'),
(6, 'PPDB-2025-0006', '0087612346', '3273015509080006', 'Siti Zahra Aisyah', 'P', 'Bandung', '2008-09-18', 'Islam', 'Jl. Tubagus Ismail No. 22', '02/03', 'Sekeloa', 'Coblong', 'Kota Bandung', 'Jawa Barat', -6.88640, 107.62190, 750, 'SMP Negeri 14 Bandung', 1, 87.20, 89.80, 4, 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80', 'revisi', 'proses', 'Foto Kartu Keluarga buram, mohon unggah ulang yang jelas.', '2025-06-04 14:05:00'),
(7, 'PPDB-2025-0007', '0087612347', '3273011210080007', 'Dimas Arya Pamungkas', 'L', 'Surabaya', '2008-10-12', 'Islam', 'Jl. Sangkuriang No. 9', '01/01', 'Dago', 'Coblong', 'Kota Bandung', 'Jawa Barat', -6.87910, 107.61100, 1100, 'SMP Negeri 1 Surabaya', 4, 85.60, 87.40, 7, 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80', 'terverifikasi', 'cadangan', 'SK Mutasi Dinas Ayah di Kodam III Siliwangi valid.', '2025-06-05 09:30:00'),
(8, 'PPDB-2025-0008', '0087612348', '3273016001090008', 'Jessica Aurelia', 'P', 'Bandung', '2009-01-20', 'Katolik', 'Jl. Cisitu Lama No. 5', '03/10', 'Dago', 'Coblong', 'Kota Bandung', 'Jawa Barat', -6.87650, 107.61520, 1250, 'SMP Taruna Bakti', 1, 89.00, 88.20, 6, 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80', 'menunggu', 'proses', 'Menunggu antrean verifikasi berkas.', '2025-06-05 15:00:00'),
(9, 'PPDB-2025-0009', '0087612349', '3273012903090009', 'Kevin Jonathan', 'L', 'Jakarta', '2009-03-29', 'Kristen', 'Jl. Riau No. 110', '07/02', 'Cihapit', 'Bandung Wetan', 'Kota Bandung', 'Jawa Barat', -6.90900, 107.62500, 3100, 'SMP BPK Penabur', 1, 81.50, 72.00, 15, 'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150&auto=format&fit=crop&q=80', 'ditolak', 'tidak_lolos', 'Jarak tempat tinggal di luar radius zonasi maksimal (3 km).', '2025-06-06 10:15:00'),
(10, 'PPDB-2025-0010', '0087612350', '3273015012080010', 'Tiara Ramadhani', 'P', 'Bandung', '2008-12-30', 'Islam', 'Jl. Tamansari No. 64', '04/05', 'Tamansari', 'Bandung Wetan', 'Kota Bandung', 'Jawa Barat', -6.89850, 107.60870, 1300, 'SMP Pasundan 1', 3, 86.80, 88.90, 9, 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', 'terverifikasi', 'lolos', 'Berkas KKS & surat keterangan RT/RW lengkap.', '2025-06-06 13:40:00')
ON DUPLICATE KEY UPDATE nama_lengkap=VALUES(nama_lengkap);

-- 5. Seed Orang Tua
INSERT INTO orang_tua (id, pendaftar_id, nama_ayah, pekerjaan_ayah, penghasilan_ayah, no_hp_ayah, nama_ibu, pekerjaan_ibu, penghasilan_ibu, no_hp_ibu) VALUES
(1, 1, 'Herman Pratama', 'PNS / ASN', 'Rp 5.000.000 - Rp 10.000.000', '081223344551', 'Dewi Sartika', 'Ibu Rumah Tangga', 'Tidak Berpenghasilan', '081223344552'),
(2, 2, 'Ir. Bambang Aulia', 'Karyawan Swasta BUMN', '> Rp 10.000.000', '081334455661', 'drg. Maya Sari', 'Dokter Gigi', '> Rp 10.000.000', '081334455662'),
(3, 3, 'Dedi Nugraha', 'Wiraswasta', 'Rp 3.000.000 - Rp 5.000.000', '081445566771', 'Endah Sulastri', 'Wiraswasta', 'Rp 2.000.000 - Rp 3.000.000', '081445566772'),
(4, 4, 'David Tan', 'Pengusaha', '> Rp 10.000.000', '081556677881', 'Silvia Tan', 'Ibu Rumah Tangga', 'Tidak Berpenghasilan', '081556677882'),
(5, 5, 'Kusnadi Fadhil', 'Buruh Harian Lepas', '< Rp 2.000.000', '081667788991', 'Aminah', 'Pedagang Kecil', '< Rp 2.000.000', '081667788992')
ON DUPLICATE KEY UPDATE nama_ayah=VALUES(nama_ayah);

-- 6. Seed Berkas Dokumen
INSERT INTO berkas_dokumen (id, pendaftar_id, jenis_dokumen, nama_dokumen, file_path, file_size_kb, status_dokumen, catatan) VALUES
(1, 1, 'kartu_keluarga', 'KK_Ahmad_Farhan.pdf', '/uploads/kk_001.pdf', 840, 'valid', 'Sesuai dengan alamat domisili'),
(2, 1, 'akta_kelahiran', 'Akta_Ahmad_Farhan.pdf', '/uploads/akta_001.pdf', 620, 'valid', 'Legalisir cap basah lengkap'),
(3, 1, 'rapor', 'Rapor_Semester_1_5_Farhan.pdf', '/uploads/rapor_001.pdf', 1540, 'valid', 'Nilai rata-rata 88.50'),
(4, 1, 'ijazah_skl', 'SKL_Ahmad_Farhan.pdf', '/uploads/skl_001.pdf', 430, 'valid', 'Lulus tahun ajaran 2024/2025'),
(5, 2, 'kartu_keluarga', 'KK_Nadhira_Putri.pdf', '/uploads/kk_002.pdf', 790, 'valid', 'Domisili terkonfirmasi'),
(6, 2, 'sertifikat_prestasi', 'Juara_1_OSN_Matematika.pdf', '/uploads/sertif_002.pdf', 1250, 'valid', 'Sertifikat resmi Dinas Pendidikan')
ON DUPLICATE KEY UPDATE nama_dokumen=VALUES(nama_dokumen);

-- 7. Seed Pembayaran
INSERT INTO pembayaran (id, invoice_no, pendaftar_id, jenis_biaya, nominal, metode_pembayaran, bank_tujuan, bukti_transfer, status_bayar, tanggal_bayar, tanggal_verifikasi, catatan) VALUES
(1, 'INV-2025-001', 1, 'Formulir Pendaftaran', 150000.00, 'Transfer Bank', 'Bank Mandiri', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&auto=format&fit=crop&q=80', 'lunas', '2025-06-02 09:00:00', '2025-06-02 09:30:00', 'Pembayaran terverifikasi otomatis via mutasi'),
(2, 'INV-2025-002', 2, 'Formulir Pendaftaran', 150000.00, 'QRIS', 'Gopay / ShopeePay', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&auto=format&fit=crop&q=80', 'lunas', '2025-06-02 09:40:00', '2025-06-02 10:00:00', 'QRIS Dinamis sukses'),
(3, 'INV-2025-003', 3, 'Formulir Pendaftaran', 150000.00, 'Transfer Bank', 'Bank BCA', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&auto=format&fit=crop&q=80', 'menunggu_verifikasi', '2025-06-03 11:20:00', NULL, 'Perlu cek bukti transfer slip ATM'),
(4, 'INV-2025-004', 4, 'Formulir Pendaftaran', 150000.00, 'Virtual Account', 'BNI Virtual Account', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&auto=format&fit=crop&q=80', 'lunas', '2025-06-03 14:00:00', '2025-06-03 14:05:00', 'VA Terkonfirmasi'),
(5, 'INV-2025-005', 5, 'Formulir Pendaftaran', 0.00, 'Tunai', 'Bebas Biaya (Afirmasi)', NULL, 'lunas', '2025-06-04 11:15:00', '2025-06-04 11:20:00', 'Pembebasan biaya jalur afirmasi KIP/PKH'),
(6, 'INV-2025-006', 6, 'Formulir Pendaftaran', 150000.00, 'Transfer Bank', 'Bank BRI', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&auto=format&fit=crop&q=80', 'menunggu_verifikasi', '2025-06-04 14:25:00', NULL, 'Menunggu konfirmasi bagian kasir'),
(7, 'INV-2025-007', 7, 'Formulir Pendaftaran', 150000.00, 'Transfer Bank', 'Bank Mandiri', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=400&auto=format&fit=crop&q=80', 'lunas', '2025-06-05 10:00:00', '2025-06-05 10:15:00', 'Lunas'),
(8, 'INV-2025-008', 8, 'Formulir Pendaftaran', 150000.00, 'QRIS', 'QRIS Standar', NULL, 'belum_bayar', NULL, NULL, 'Batas bayar 24 jam')
ON DUPLICATE KEY UPDATE nominal=VALUES(nominal);

-- 8. Seed Pengumuman
INSERT INTO pengumuman (id, judul, kategori, target_audience, konten, lampiran_nama, lampiran_file, status, is_pinned, view_count, author_name, created_at) VALUES
(1, 'Jadwal dan Tata Cara Verifikasi Berkas Fisik PPDB 2025', 'Jadwal Seleksi', 'Semua', 'Bagi calon peserta didik yang telah dinyatakan terverifikasi berkas online, diharapkan hadir ke sekolah untuk melakukan validasi fisik berkas asli pada tanggal 24-26 Juni 2025 sesuai nomor antrean masing-masing.', 'Panduan_Verifikasi_Fisik_2025.pdf', '/downloads/panduan_verifikasi.pdf', 'publish', TRUE, 1420, 'Panitia PPDB', '2025-06-01 07:00:00'),
(2, 'Ketentuan Jalur Afirmasi dan Verifikasi DTKS Kemensos', 'Informasi Umum', 'Calon Siswa', 'Calon siswa yang mendaftar melalui jalur Afirmasi wajib memastikan data keluarga telah terdaftar aktif pada DTKS Kemensos Republik Indonesia. Kartu KIP fisik harap dibawa saat daftar ulang.', 'Syarat_Afirmasi_2025.pdf', '/downloads/syarat_afirmasi.pdf', 'publish', FALSE, 875, 'Admin Kesiswaan', '2025-06-03 10:00:00'),
(3, 'Pengumuman Hasil Akhir Seleksi PPDB Tahap 1', 'Hasil Kelulusan', 'Semua', 'Hasil seleksi akhir PPDB Tahun Ajaran 2025/2026 akan diumumkan serentak pada tanggal 2 Juli 2025 pukul 10.00 WIB melalui portal resmi dan dashboard siswa.', 'SK_Kelulusan_Tahap_1_Draft.pdf', '/downloads/sk_kelulusan.pdf', 'draft', FALSE, 45, 'Ketua Panitia PPDB', '2025-06-05 16:30:00')
ON DUPLICATE KEY UPDATE judul=VALUES(judul);
