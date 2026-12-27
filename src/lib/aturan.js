// Aturan Pelacak: kapan perlu follow-up, kapan bentrok, dan info apa yang belum jelas.
import { selisihHari, tambahHari, tanggalPendek } from './tanggal.js'

export const JARAK_FOLLOW_UP = 7

export const STATUS = [
  { id: 'disimpan', label: 'Disimpan' },
  { id: 'dikirim', label: 'Dikirim' },
  { id: 'interview', label: 'Interview' },
  { id: 'diterima', label: 'Diterima' },
  { id: 'tidak_lanjut', label: 'Tidak lanjut' },
]
export const labelStatus = (id) => STATUS.find((s) => s.id === id)?.label ?? id

export const SISTEM_KERJA = [
  { id: 'on_site', label: 'On-site' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'remote', label: 'Remote' },
]
export const labelSistemKerja = (id) => SISTEM_KERJA.find((s) => s.id === id)?.label

// 1 = Senin ... 5 = Jumat
export const HARI_KERJA = [
  { id: 1, pendek: 'Sen', nama: 'Senin' },
  { id: 2, pendek: 'Sel', nama: 'Selasa' },
  { id: 3, pendek: 'Rab', nama: 'Rabu' },
  { id: 4, pendek: 'Kam', nama: 'Kamis' },
  { id: 5, pendek: 'Jum', nama: 'Jumat' },
]

const pilihHari = (hari) => HARI_KERJA.filter((h) => (hari ?? []).includes(h.id))

// "Selasa dan Kamis", "Senin, Rabu, dan Jumat"
export function sebutkan(kata) {
  if (kata.length < 2) return kata.join('')
  if (kata.length === 2) return kata.join(' dan ')
  return `${kata.slice(0, -1).join(', ')}, dan ${kata.at(-1)}`
}

// Untuk baris info: "Senin sampai Jumat", "Sen, Rab, Jum", "Senin"
export function hariRingkas(hari) {
  const pilihan = pilihHari(hari)
  if (pilihan.length === 5) return 'Senin sampai Jumat'
  if (pilihan.length === 1) return pilihan[0].nama
  return pilihan.map((h) => h.pendek).join(', ')
}

// Untuk kalimat: "Senin sampai Jumat", "Senin, Rabu, dan Jumat"
export function hariKalimat(hari) {
  const pilihan = pilihHari(hari)
  if (pilihan.length === 5) return 'Senin sampai Jumat'
  return sebutkan(pilihan.map((h) => h.nama))
}

// Follow-up hanya berlaku untuk lamaran yang masih menunggu kabar
export const masihMenunggu = (l) => l.status === 'dikirim' || l.status === 'interview'

// Kalau tanggal follow-up kosong, otomatis 7 hari setelah tanggal kirim
export function tanggalFollowUp(l) {
  if (!masihMenunggu(l)) return null
  if (l.tanggal_follow_up) return l.tanggal_follow_up
  if (l.tanggal_kirim) return tambahHari(l.tanggal_kirim, JARAK_FOLLOW_UP)
  return null
}

export function perluFollowUp(l, hariIni) {
  const tanggal = tanggalFollowUp(l)
  return tanggal !== null && tanggal <= hariIni
}

// Sudah dua kali follow-up dan jadwalnya jatuh lagi: tawarkan Tidak lanjut
export const tawarkanTidakLanjut = (l, hariIni) => l.jumlah_follow_up >= 2 && perluFollowUp(l, hariIni)

// "Hari ini" atau "Lewat 3 hari"
export function teksTelat(l, hariIni) {
  const lewat = selisihHari(tanggalFollowUp(l), hariIni)
  return lewat === 0 ? 'Hari ini' : `Lewat ${lewat} hari`
}

// Hari magang yang sama dengan hari kuliah, kecuali kerjanya remote
export function hariBentrok(l, hariKuliah) {
  if (l.sistem_kerja === 'remote' || l.status === 'tidak_lanjut') return []
  return pilihHari(l.hari_masuk).filter((h) => (hariKuliah ?? []).includes(h.id))
}

// Info yang masih "Belum tahu", dalam bentuk pertanyaan untuk HR
export function pertanyaanHR(l) {
  const daftar = []
  if (l.uang_saku === null) daftar.push('Berapa uang saku per bulannya?')
  if (l.durasi_bulan === null) daftar.push('Berapa bulan durasi magangnya?')
  if (l.sistem_kerja === null) daftar.push('Kerjanya on-site, hybrid, atau remote?')
  return daftar
}

// Kalimat tanggal di kartu dan baris
export function ringkasanTanggal(l) {
  if (l.status === 'disimpan') return 'Belum dikirim'
  const kirim = l.tanggal_kirim ? `Dikirim ${tanggalPendek(l.tanggal_kirim)}` : 'Tanggal kirim belum diisi'
  const followUp = tanggalFollowUp(l)
  return followUp ? `${kirim}, follow-up ${tanggalPendek(followUp)}` : kirim
}

// Urutan daftar: perlu follow-up, diterima, menunggu, disimpan, tidak lanjut
export function urutkan(daftar, hariIni) {
  const golongan = (l) => {
    if (perluFollowUp(l, hariIni)) return 0
    return { diterima: 1, dikirim: 2, interview: 2, disimpan: 3, tidak_lanjut: 4 }[l.status]
  }
  const kunci = (l) => tanggalFollowUp(l) ?? '9999'
  return [...daftar].sort(
    (a, b) => golongan(a) - golongan(b) || kunci(a).localeCompare(kunci(b)) || b.dibuat_pada.localeCompare(a.dibuat_pada),
  )
}

export const rupiah = (angka) => `Rp ${String(angka).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`
