// Data contoh memakai perusahaan karangan. Tanggalnya mengikuti hari ini,
// supaya selalu ada yang perlu di-follow-up.
import { tambahHari, tanggalHariIni } from './tanggal.js'

export function lamaranContoh(hariIni = tanggalHariIni()) {
  const h = (n) => tambahHari(hariIni, n)
  const dasar = { link_lowongan: 'https://example.com/magang', jumlah_follow_up: 0, tanggal_follow_up: null, catatan: null }
  return [
    {
      ...dasar, id: 'rasi-lentera', perusahaan: 'Rasi Lentera', posisi: 'UI/UX Designer Intern', status: 'dikirim',
      tanggal_kirim: h(-10), uang_saku: null, durasi_bulan: null, sistem_kerja: 'hybrid', hari_masuk: [1, 3, 5],
      catatan: 'Daftar lewat Google Form. Portofolio yang dikirim versi terbaru.', dibuat_pada: h(-10),
    },
    {
      ...dasar, id: 'ombak-kertas', perusahaan: 'Ombak Kertas', posisi: 'Product Design Intern', status: 'interview',
      tanggal_kirim: h(-8), tanggal_follow_up: h(0), uang_saku: 1500000, durasi_bulan: 4, sistem_kerja: 'hybrid', hari_masuk: [1, 3, 5],
      catatan: 'Interview online lewat Google Meet. Siapkan cerita studi kasus.', dibuat_pada: h(-8),
    },
    {
      ...dasar, id: 'kebun-piksel', perusahaan: 'Kebun Piksel', posisi: 'UI Designer Intern', status: 'dikirim',
      tanggal_kirim: h(-5), uang_saku: 1800000, durasi_bulan: 3, sistem_kerja: 'on_site', hari_masuk: [1, 2, 3, 4, 5], dibuat_pada: h(-5),
    },
    {
      ...dasar, id: 'satu-jendela', perusahaan: 'Satu Jendela', posisi: 'UX Research Intern', status: 'dikirim',
      tanggal_kirim: h(-2), uang_saku: null, durasi_bulan: null, sistem_kerja: null, hari_masuk: [], dibuat_pada: h(-2),
    },
    {
      ...dasar, id: 'awan-kelima', perusahaan: 'Awan Kelima', posisi: 'Web Designer Intern', status: 'disimpan',
      tanggal_kirim: null, uang_saku: null, durasi_bulan: 3, sistem_kerja: 'remote', hari_masuk: [1, 2, 3, 4, 5], dibuat_pada: h(-1),
    },
  ]
}
