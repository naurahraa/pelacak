// Menyusun pesan ke HR dari data lamaran, supaya tinggal disalin ke WhatsApp, email, atau portal lowongan.
import { pertanyaanHR } from './aturan.js'
import { tanggalPanjang } from './tanggal.js'

export const TANDA_NAMA = '[nama]'

// Tidak ada yang perlu ditanyakan kalau lamarannya tidak lanjut, atau sudah diterima dan infonya lengkap
export const adaPesan = (l) => l.status !== 'tidak_lanjut' && !(l.status === 'diterima' && pertanyaanHR(l).length === 0)

function pembuka(l) {
  const lowongan = `posisi ${l.posisi} di ${l.perusahaan}`
  const kirim = l.tanggal_kirim ? ` pada ${tanggalPanjang(l.tanggal_kirim).split(', ')[1]}` : ''
  return {
    disimpan: `Saya tertarik melamar ${lowongan}.`,
    dikirim: `Saya melamar ${lowongan}${kirim} dan ingin menanyakan perkembangannya.`,
    interview: `Saya sedang mengikuti seleksi ${lowongan} dan ingin menanyakan kelanjutannya.`,
    diterima: `Terima kasih sudah menerima saya untuk ${lowongan}.`,
  }[l.status]
}

const PENGANTAR = {
  disimpan: 'Sebelum mendaftar, saya ingin bertanya',
  dikirim: 'Saya juga ingin bertanya',
  interview: 'Saya juga ingin bertanya',
  diterima: 'Sebelum mulai, saya ingin bertanya',
}

export function buatPesan(l, nama) {
  const tanya = pertanyaanHR(l).map((p) => p.replace(/^Kerjanya/, 'Apakah kerjanya'))
  if (l.status === 'disimpan') tanya.unshift('Apakah lowongannya masih dibuka?')

  const bagian = [`Halo Kak, saya ${nama || TANDA_NAMA}. ${pembuka(l)}`]
  if (tanya.length === 1) bagian.push(`${PENGANTAR[l.status]}, ${tanya[0][0].toLowerCase()}${tanya[0].slice(1)}`)
  if (tanya.length > 1) bagian.push([`${PENGANTAR[l.status]} beberapa hal:`, ...tanya.map((p, i) => `${i + 1}. ${p}`)].join('\n'))
  bagian.push('Terima kasih, Kak.')
  return bagian.join('\n\n')
}

// Nama diganti di tempatnya saja, jadi perubahan lain yang sudah diketik di pesan tidak hilang
export const gantiNama = (pesan, lama, baru) =>
  pesan.replace(`saya ${lama || TANDA_NAMA}.`, () => `saya ${baru || TANDA_NAMA}.`)

// Nama diingat di browser ini saja, tidak dikirim ke server, dan dihapus saat keluar
const KUNCI = 'pelacak-nama'
export const namaTersimpan = () => {
  try { return localStorage.getItem(KUNCI) ?? '' } catch { return '' }
}
export const simpanNama = (nama) => {
  try {
    if (nama) localStorage.setItem(KUNCI, nama)
    else localStorage.removeItem(KUNCI)
  } catch { /* penyimpanan browser dimatikan */ }
}
