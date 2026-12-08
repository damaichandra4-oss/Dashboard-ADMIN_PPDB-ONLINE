const SATUAN = [
  '', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan',
  'sepuluh', 'sebelas'
];

function convertNumber(num) {
  const n = Math.floor(num);
  if (n < 12) return SATUAN[n];
  if (n < 20) return `${convertNumber(n - 10)} belas`;
  if (n < 100) {
    const puluh = Math.floor(n / 10);
    const sisa = n % 10;
    return `${convertNumber(puluh)} puluh${sisa ? ` ${convertNumber(sisa)}` : ''}`;
  }
  if (n < 200) return `seratus${n - 100 ? ` ${convertNumber(n - 100)}` : ''}`;
  if (n < 1000) {
    const ratus = Math.floor(n / 100);
    const sisa = n % 100;
    return `${convertNumber(ratus)} ratus${sisa ? ` ${convertNumber(sisa)}` : ''}`;
  }
  if (n < 2000) return `seribu${n - 1000 ? ` ${convertNumber(n - 1000)}` : ''}`;
  if (n < 1000000) {
    const ribu = Math.floor(n / 1000);
    const sisa = n % 1000;
    return `${convertNumber(ribu)} ribu${sisa ? ` ${convertNumber(sisa)}` : ''}`;
  }
  if (n < 1000000000) {
    const juta = Math.floor(n / 1000000);
    const sisa = n % 1000000;
    return `${convertNumber(juta)} juta${sisa ? ` ${convertNumber(sisa)}` : ''}`;
  }
  if (n < 1000000000000) {
    const miliar = Math.floor(n / 1000000000);
    const sisa = n % 1000000000;
    return `${convertNumber(miliar)} miliar${sisa ? ` ${convertNumber(sisa)}` : ''}`;
  }
  const triliun = Math.floor(n / 1000000000000);
  const sisa = n % 1000000000000;
  return `${convertNumber(triliun)} triliun${sisa ? ` ${convertNumber(sisa)}` : ''}`;
}

export function terbilang(nilai) {
  const n = Number(nilai);
  if (Number.isNaN(n) || n <= 0) return 'nol rupiah';
  return `${convertNumber(n).replace(/\s+/g, ' ').trim()} rupiah`;
}
