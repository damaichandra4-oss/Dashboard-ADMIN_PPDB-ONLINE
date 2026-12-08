import ExcelJS from 'exceljs';

const HEADER_FILL = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF005EA1' },
};

const HEADER_FONT = {
  name: 'Calibri',
  size: 11,
  bold: true,
  color: { argb: 'FFFFFFFF' },
};

const DATA_FONT = {
  name: 'Calibri',
  size: 11,
  color: { argb: 'FF171C21' },
};

const ZEBRA_FILL = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFF8FAFC' },
};

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
  right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
};

const COLUMN_DEFS = {
  pendaftar: [
    { header: 'No', key: 'no', width: 6, align: 'center', numFmt: '0' },
    { header: 'No. Pendaftaran', key: 'no_pendaftaran', width: 20, align: 'center', numFmt: '@' },
    { header: 'NISN', key: 'nisn', width: 15, align: 'center', numFmt: '@' },
    { header: 'NIK', key: 'nik', width: 20, align: 'center', numFmt: '@' },
    { header: 'Nama Lengkap', key: 'nama_lengkap', width: 28, align: 'left' },
    { header: 'L/P', key: 'jenis_kelamin', width: 8, align: 'center' },
    { header: 'Jalur Pendaftaran', key: 'jalur_nama', width: 26, align: 'left' },
    { header: 'Asal Sekolah', key: 'asal_sekolah', width: 26, align: 'left' },
    { header: 'Nilai Rata-rata', key: 'nilai_rata_rata', width: 16, align: 'right', numFmt: '0.00' },
    { header: 'Skor Akhir', key: 'skor_akhir', width: 14, align: 'right', numFmt: '0.00' },
    { header: 'Status Berkas', key: 'status_verifikasi', width: 16, align: 'center' },
    { header: 'Status Pembayaran', key: 'status_pembayaran', width: 20, align: 'center' },
    { header: 'Status Kelulusan', key: 'status_kelulusan', width: 16, align: 'center' },
    { header: 'Tanggal Daftar', key: 'tanggal_daftar', width: 16, align: 'center' },
  ],
  seleksi: [
    { header: 'Peringkat', key: 'peringkat', width: 12, align: 'center', numFmt: '0' },
    { header: 'No. Pendaftaran', key: 'no_pendaftaran', width: 20, align: 'center', numFmt: '@' },
    { header: 'Nama Siswa', key: 'nama_lengkap', width: 28, align: 'left' },
    { header: 'NISN', key: 'nisn', width: 15, align: 'center', numFmt: '@' },
    { header: 'Jalur Pendaftaran', key: 'jalur_nama', width: 26, align: 'left' },
    { header: 'Asal Sekolah', key: 'asal_sekolah', width: 26, align: 'left' },
    { header: 'Nilai Rapor', key: 'nilai_rata_rata', width: 14, align: 'right', numFmt: '0.00' },
    { header: 'Skor Akhir', key: 'skor_akhir', width: 14, align: 'right', numFmt: '0.00' },
    { header: 'Status Verifikasi', key: 'status_verifikasi', width: 18, align: 'center' },
    { header: 'Status Kelulusan', key: 'status_kelulusan', width: 18, align: 'center' },
  ],
};

function formatStatusLabel(val) {
  const map = {
    terverifikasi: 'Terverifikasi',
    menunggu: 'Menunggu',
    revisi: 'Perlu Revisi',
    ditolak: 'Ditolak',
    lunas: 'Lunas',
    menunggu_verifikasi: 'Menunggu Konfirmasi',
    belum_bayar: 'Belum Bayar',
    dibatalkan: 'Dibatalkan',
    lolos: 'Lolos',
    cadangan: 'Cadangan',
    tidak_lolos: 'Tidak Lolos',
    proses: 'Dalam Proses',
  };
  return map[String(val || '').toLowerCase()] || (val || '-');
}

export async function buildPendaftarExcel(rows, mode = 'pendaftar') {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'PPDB Online Admin Panel';
  workbook.created = new Date();

  const sheetName = mode === 'seleksi' ? 'Hasil Seleksi PPDB' : 'Data Pendaftar PPDB';
  const worksheet = workbook.addWorksheet(sheetName, {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  const cols = COLUMN_DEFS[mode] || COLUMN_DEFS.pendaftar;
  worksheet.columns = cols.map((c) => ({
    header: c.header,
    key: c.key,
    width: c.width,
  }));

  // Style header row (row 1)
  const headerRow = worksheet.getRow(1);
  headerRow.height = 28;
  headerRow.eachCell((cell) => {
    cell.fill = HEADER_FILL;
    cell.font = HEADER_FONT;
    cell.border = THIN_BORDER;
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  });

  // Enable AutoFilter across header columns
  const lastColLetter = worksheet.getColumn(cols.length).letter;
  worksheet.autoFilter = `A1:${lastColLetter}1`;

  if (!rows || rows.length === 0) {
    const emptyRow = worksheet.addRow(['Belum ada data pendaftar yang sesuai dengan filter.']);
    emptyRow.height = 24;
    worksheet.mergeCells(`A2:${lastColLetter}2`);
    const cell = worksheet.getCell('A2');
    cell.font = { ...DATA_FONT, italic: true, color: { argb: 'FF64748B' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    for (let c = 1; c <= cols.length; c++) {
      emptyRow.getCell(c).border = THIN_BORDER;
    }
    return workbook;
  }

  rows.forEach((p, idx) => {
    const rowData = {
      no: idx + 1,
      peringkat: p.peringkat != null ? Number(p.peringkat) : idx + 1,
      no_pendaftaran: String(p.no_pendaftaran || '-'),
      nisn: String(p.nisn || '-'),
      nik: String(p.nik || '-'),
      nama_lengkap: p.nama_lengkap || '-',
      jenis_kelamin: p.jenis_kelamin || '-',
      jalur_nama: p.jalur_nama || '-',
      asal_sekolah: p.asal_sekolah || '-',
      nilai_rata_rata: Number(p.nilai_rata_rata ?? 0),
      skor_akhir: Number(p.skor_akhir ?? 0),
      status_verifikasi: formatStatusLabel(p.status_verifikasi),
      status_pembayaran: formatStatusLabel(p.status_pembayaran || 'belum_bayar'),
      status_kelulusan: formatStatusLabel(p.status_kelulusan),
      tanggal_daftar: p.tanggal_daftar
        ? new Date(p.tanggal_daftar).toLocaleDateString('id-ID')
        : '-',
    };

    const excelRow = worksheet.addRow(rowData);
    excelRow.height = 22;

    cols.forEach((colDef, colIdx) => {
      const cell = excelRow.getCell(colIdx + 1);
      cell.font = DATA_FONT;
      cell.border = THIN_BORDER;
      cell.alignment = {
        vertical: 'middle',
        horizontal: colDef.align || 'left',
        wrapText: true,
      };
      if (colDef.numFmt) {
        cell.numFmt = colDef.numFmt;
      }
      if (idx % 2 === 1) {
        cell.fill = ZEBRA_FILL;
      }
    });
  });

  // Auto-fit column widths based on actual content
  cols.forEach((colDef, colIdx) => {
    const column = worksheet.getColumn(colIdx + 1);
    let maxLen = colDef.header.length + 4;
    column.eachCell({ includeEmpty: false }, (cell, rowNumber) => {
      if (rowNumber === 1) return;
      const len = String(cell.value ?? '').length + 3;
      if (len > maxLen) maxLen = len;
    });
    column.width = Math.min(Math.max(maxLen, colDef.width || 10), 42);
  });

  return workbook;
}
