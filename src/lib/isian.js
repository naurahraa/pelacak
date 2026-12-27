// Mengubah data lamaran menjadi isian form, dan sebaliknya.
import { masihMenunggu } from './aturan.js'
import { tanggalPendek } from './tanggal.js'

// Lamaran baru langsung bertanggal hari ini, supaya jadwal follow-up-nya pasti jalan
export function isianKosong(hariIni) {
  return {
    perusahaan: '', posisi: '', status: 'dikirim', link: '',
    tanggal_kirim: hariIni, tanggalOtomatis: true,
    uang_saku: '', uangBelumTahu: false, durasi: '', durasiBelumTahu: false,
    sistem_kerja: null, sistemDipilih: false, hari_masuk: [], tanggal_follow_up: null, catatan: '',
  }
}

export function isianDari(l) {
  return {
    perusahaan: l.perusahaan, posisi: l.posisi, status: l.status, link: l.link_lowongan ?? '',
    tanggal_kirim: l.tanggal_kirim, tanggalOtomatis: false,
    uang_saku: l.uang_saku === null ? '' : String(l.uang_saku), uangBelumTahu: l.uang_saku === null,
    durasi: l.durasi_bulan === null ? '' : String(l.durasi_bulan), durasiBelumTahu: l.durasi_bulan === null,
    sistem_kerja: l.sistem_kerja, sistemDipilih: true,
    hari_masuk: l.hari_masuk, tanggal_follow_up: l.tanggal_follow_up, catatan: l.catatan ?? '',
  }
}

// Tanggal kirim terisi hari ini saat status jadi Dikirim atau Interview, dan kosong lagi saat status
// pindah ke yang lain. Tanggal yang dipilih sendiri tidak pernah diubah.
export function gantiStatus(isian, status, hariIni) {
  const sebelum = masihMenunggu(isian)
  const sesudah = masihMenunggu({ status })
  if (!sebelum && sesudah && !isian.tanggal_kirim) return { ...isian, status, tanggal_kirim: hariIni, tanggalOtomatis: true }
  if (sebelum && !sesudah && isian.tanggalOtomatis) return { ...isian, status, tanggal_kirim: null, tanggalOtomatis: false }
  return { ...isian, status }
}

// "contoh.com/magang" dianggap "https://contoh.com/magang"
export function rapikanLink(teks) {
  const bersih = teks.trim()
  if (!bersih) return null
  return /^[a-z][a-z0-9+.-]*:/i.test(bersih) ? bersih : `https://${bersih}`
}

function linkBenar(link) {
  try {
    const url = new URL(link)
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.')
  } catch {
    return false
  }
}

export function periksa(isian) {
  const salah = {}
  if (!isian.perusahaan.trim()) salah.perusahaan = 'Isi nama perusahaannya dulu.'
  if (!isian.posisi.trim()) salah.posisi = 'Isi posisi yang kamu lamar.'
  const link = rapikanLink(isian.link)
  if (link && !linkBenar(link)) salah.link = 'Link-nya belum benar, contohnya https://contoh.com.'
  if (!isian.uangBelumTahu && isian.uang_saku.length > 9) salah.uang_saku = 'Angkanya terlalu besar.'
  if (!isian.durasiBelumTahu && isian.durasi && (Number(isian.durasi) < 1 || Number(isian.durasi) > 60)) {
    salah.durasi = 'Isi 1 sampai 60 bulan.'
  }
  if (isian.tanggal_kirim && isian.tanggal_follow_up && isian.tanggal_follow_up < isian.tanggal_kirim) {
    salah.tanggal_follow_up = `Nggak boleh sebelum tanggal kirim, ${tanggalPendek(isian.tanggal_kirim)}.`
  }
  return salah
}

export function dataDari(isian) {
  const angka = (teks, belumTahu) => (belumTahu || teks === '' ? null : Number(teks))
  return {
    perusahaan: isian.perusahaan.trim(),
    posisi: isian.posisi.trim(),
    status: isian.status,
    link_lowongan: rapikanLink(isian.link),
    tanggal_kirim: isian.tanggal_kirim,
    uang_saku: angka(isian.uang_saku, isian.uangBelumTahu),
    durasi_bulan: angka(isian.durasi, isian.durasiBelumTahu),
    sistem_kerja: isian.sistem_kerja,
    hari_masuk: [...isian.hari_masuk].sort(),
    tanggal_follow_up: isian.tanggal_follow_up,
    catatan: isian.catatan.trim() || null,
  }
}
