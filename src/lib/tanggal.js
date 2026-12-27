// Semua tanggal disimpan sebagai teks "2026-12-26", sama seperti di database.

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

const dua = (n) => String(n).padStart(2, '0')
const keTeks = (d) => `${d.getUTCFullYear()}-${dua(d.getUTCMonth() + 1)}-${dua(d.getUTCDate())}`
const keWaktu = (teks) => {
  const [t, b, h] = teks.split('-').map(Number)
  return new Date(Date.UTC(t, b - 1, h))
}

// Tanggal hari ini menurut jam di perangkat pengguna
export function tanggalHariIni(sekarang = new Date()) {
  return `${sekarang.getFullYear()}-${dua(sekarang.getMonth() + 1)}-${dua(sekarang.getDate())}`
}

export function tambahHari(teks, jumlah) {
  const d = keWaktu(teks)
  d.setUTCDate(d.getUTCDate() + jumlah)
  return keTeks(d)
}

export function tambahBulan(teks, jumlah) {
  const d = keWaktu(teks)
  const hari = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + jumlah)
  const akhir = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  d.setUTCDate(Math.min(hari, akhir))
  return keTeks(d)
}

export function selisihHari(dari, sampai) {
  return Math.round((keWaktu(sampai) - keWaktu(dari)) / 86400000)
}

// "26 Des"
export function tanggalPendek(teks) {
  const d = keWaktu(teks)
  return `${d.getUTCDate()} ${BULAN_PENDEK[d.getUTCMonth()]}`
}

// "26 Des 2026"
export function tanggalLengkap(teks) {
  return `${tanggalPendek(teks)} ${teks.slice(0, 4)}`
}

// "Sabtu, 26 Desember 2026"
export function tanggalPanjang(teks) {
  const d = keWaktu(teks)
  return `${HARI[d.getUTCDay()]}, ${d.getUTCDate()} ${BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

// "Desember 2026"
export function namaBulan(teks) {
  const d = keWaktu(teks)
  return `${BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

// Isi kalender satu bulan: daftar minggu, mulai dari Senin
export function mingguDalamBulan(teks) {
  const awal = `${teks.slice(0, 7)}-01`
  const geser = (keWaktu(awal).getUTCDay() + 6) % 7
  let hari = tambahHari(awal, -geser)
  const minggu = []
  do {
    minggu.push(Array.from({ length: 7 }, (_, i) => tambahHari(hari, i)))
    hari = tambahHari(hari, 7)
  } while (hari.slice(0, 7) === teks.slice(0, 7))
  return minggu
}
