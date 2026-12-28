import test from 'node:test'
import assert from 'node:assert/strict'
import * as a from '../src/lib/aturan.js'
import * as t from '../src/lib/tanggal.js'
import { dataDari, gantiStatus, isianDari, isianKosong, periksa, rapikanLink } from '../src/lib/isian.js'
import { bacaLinkEmail } from '../src/lib/linkEmail.js'
import { adaPesan, buatPesan, gantiNama } from '../src/lib/pesan.js'
import { lamaranContoh } from '../src/lib/dataContoh.js'

const HARI_INI = '2026-12-26'
const contoh = Object.fromEntries(lamaranContoh(HARI_INI).map((l) => [l.id, l]))
const rasi = contoh['rasi-lentera']

test('follow-up otomatis 7 hari setelah tanggal kirim', () => {
  assert.equal(a.tanggalFollowUp(rasi), '2026-12-23')
  assert.equal(a.tanggalFollowUp({ ...rasi, tanggal_follow_up: '2027-01-02' }), '2027-01-02')
  assert.equal(a.tanggalFollowUp({ ...rasi, tanggal_kirim: null }), null)
})

test('perlu follow-up kalau jadwalnya hari ini atau sudah lewat', () => {
  assert.equal(a.perluFollowUp(rasi, HARI_INI), true)
  assert.equal(a.teksTelat(rasi, HARI_INI), 'Lewat 3 hari')
  assert.equal(a.perluFollowUp(contoh['ombak-kertas'], HARI_INI), true)
  assert.equal(a.teksTelat(contoh['ombak-kertas'], HARI_INI), 'Hari ini')
  assert.equal(a.perluFollowUp(contoh['kebun-piksel'], HARI_INI), false)
})

test('status selain Dikirim dan Interview tidak pernah perlu follow-up', () => {
  for (const status of ['disimpan', 'diterima', 'tidak_lanjut']) assert.equal(a.perluFollowUp({ ...rasi, status }, HARI_INI), false)
})

test('bentrok kalau hari magang sama dengan hari kuliah, kecuali remote', () => {
  assert.deepEqual(a.hariBentrok(contoh['kebun-piksel'], [2, 4]).map((h) => h.nama), ['Selasa', 'Kamis'])
  assert.deepEqual(a.hariBentrok({ ...contoh['kebun-piksel'], sistem_kerja: 'remote' }, [2, 4]), [])
  assert.deepEqual(a.hariBentrok(rasi, [2, 4]), [])
  assert.deepEqual(a.hariBentrok(rasi, []), [])
})

test('info yang belum tahu jadi pertanyaan untuk HR', () => {
  assert.equal(a.pertanyaanHR(rasi).length, 2)
  assert.equal(a.pertanyaanHR(contoh['satu-jendela']).length, 3)
  assert.equal(a.pertanyaanHR(contoh['awan-kelima']).length, 1)
  assert.equal(a.pertanyaanHR({ ...contoh['awan-kelima'], uang_saku: 0 }).length, 0)
})

test('Tidak lanjut ditawarkan setelah dua kali follow-up dan jatuh tempo lagi', () => {
  assert.equal(a.tawarkanTidakLanjut({ ...rasi, jumlah_follow_up: 1 }, HARI_INI), false)
  assert.equal(a.tawarkanTidakLanjut({ ...rasi, jumlah_follow_up: 2 }, HARI_INI), true)
  assert.equal(a.tawarkanTidakLanjut({ ...rasi, jumlah_follow_up: 2, tanggal_follow_up: '2027-01-02' }, HARI_INI), false)
})

test('urutan daftar', () => {
  const urut = (l) => a.urutkan(l, HARI_INI).map((x) => x.id)
  const semua = Object.values(contoh)
  assert.deepEqual(urut([...semua].reverse()), ['rasi-lentera', 'ombak-kertas', 'kebun-piksel', 'satu-jendela', 'awan-kelima'])
  assert.deepEqual(urut(semua.map((l) => (l === rasi ? { ...l, status: 'diterima' } : l)))[1], 'rasi-lentera')
  assert.deepEqual(urut(semua.map((l) => (l === rasi ? { ...l, status: 'tidak_lanjut' } : l))).at(-1), 'rasi-lentera')
})

test('tulisan tanggal dan hari', () => {
  assert.equal(a.ringkasanTanggal(rasi), 'Dikirim 16 Des, follow-up 23 Des')
  assert.equal(a.ringkasanTanggal(contoh['awan-kelima']), 'Belum dikirim')
  assert.equal(a.ringkasanTanggal({ ...rasi, tanggal_kirim: null }), 'Tanggal kirim belum diisi')
  assert.equal(a.hariRingkas([1, 3, 5]), 'Sen, Rab, Jum')
  assert.equal(a.hariRingkas([1, 2, 3, 4, 5]), 'Senin sampai Jumat')
  assert.equal(a.hariKalimat([1, 3, 5]), 'Senin, Rabu, dan Jumat')
  assert.equal(a.rupiah(1500000), 'Rp 1.500.000')
  assert.equal(t.tanggalPanjang(HARI_INI), 'Sabtu, 26 Desember 2026')
  assert.equal(t.tambahHari('2026-12-26', 7), '2027-01-02')
  assert.equal(t.tambahBulan('2027-01-31', 1), '2027-02-28')
})

test('kalender mulai Senin dan memuat seluruh bulan', () => {
  const des = t.mingguDalamBulan('2026-12-26')
  assert.equal(des[0][0], '2026-11-30')
  assert.equal(des.length, 5)
  for (const b of ['2026-02-01', '2027-02-14', '2027-05-31', '2026-08-01']) {
    const m = t.mingguDalamBulan(b).flat().filter((h) => h.slice(0, 7) === b.slice(0, 7))
    assert.equal(m.length, new Date(Date.UTC(+b.slice(0, 4), +b.slice(5, 7), 0)).getUTCDate())
  }
})

test('isian form', () => {
  assert.deepEqual(Object.keys(periksa(isianKosong(HARI_INI))), ['perusahaan', 'posisi'])
  assert.equal(rapikanLink('contoh.com/a'), 'https://contoh.com/a')
  const isi = { ...isianKosong(HARI_INI), perusahaan: ' A ', posisi: 'B' }
  assert.ok(periksa({ ...isi, link: 'javascript:alert(1)' }).link)
  assert.ok(periksa({ ...isi, link: 'halo' }).link)
  assert.deepEqual(periksa({ ...isi, link: 'contoh.com' }), {})
  assert.equal(dataDari(isi).perusahaan, 'A')
  assert.equal(dataDari(isi).uang_saku, null)
  assert.equal(dataDari({ ...isi, uang_saku: '0' }).uang_saku, 0)
  assert.equal(dataDari({ ...isi, uang_saku: '50', uangBelumTahu: true }).uang_saku, null)
  const { id, dibuat_pada, jumlah_follow_up, ...data } = rasi
  assert.deepEqual(dataDari(isianDari(rasi)), data)
})

test('tanggal follow-up tidak boleh sebelum tanggal kirim', () => {
  const isi = { ...isianKosong(HARI_INI), perusahaan: 'A', posisi: 'B', tanggal_kirim: '2026-12-25' }
  assert.equal(periksa({ ...isi, tanggal_follow_up: '2026-12-10' }).tanggal_follow_up, 'Nggak boleh sebelum tanggal kirim, 25 Des.')
  for (const tanggal_follow_up of ['2026-12-25', '2027-01-02', null]) assert.deepEqual(periksa({ ...isi, tanggal_follow_up }), {})
  assert.deepEqual(periksa({ ...isi, tanggal_kirim: null, tanggal_follow_up: '2026-12-10' }), {})
})

test('link ganti password dari email', () => {
  const baca = (hash, search = '') => bacaLinkEmail({ hash, search })
  assert.equal(baca('#access_token=abc&refresh_token=x&type=recovery'), 'ganti')
  assert.equal(baca('#error=access_denied&error_code=otp_expired&error_description=x'), 'kedaluwarsa')
  assert.equal(baca('', '?error_code=otp_expired'), 'kedaluwarsa')
  assert.equal(baca('#access_token=abc&type=signup'), null)
  assert.equal(baca('', '?status=dikirim'), null)
})

test('tanggal kirim otomatis mengikuti status', () => {
  const baru = isianKosong(HARI_INI)
  assert.equal(baru.tanggal_kirim, HARI_INI)
  assert.equal(gantiStatus(baru, 'interview', HARI_INI).tanggal_kirim, HARI_INI)
  const disimpan = gantiStatus(baru, 'disimpan', HARI_INI)
  assert.equal(disimpan.tanggal_kirim, null)
  assert.equal(gantiStatus(disimpan, 'dikirim', HARI_INI).tanggal_kirim, HARI_INI)

  // Lamaran yang tadinya Disimpan: cukup ganti status, jadwalnya langsung jalan
  const awan = gantiStatus(isianDari(contoh['awan-kelima']), 'dikirim', HARI_INI)
  assert.equal(a.tanggalFollowUp(dataDari(awan)), '2027-01-02')

  // Tanggal yang dipilih sendiri tidak ikut berubah
  const sendiri = { ...baru, tanggal_kirim: '2026-12-20', tanggalOtomatis: false }
  for (const status of ['disimpan', 'diterima', 'interview']) assert.equal(gantiStatus(sendiri, status, HARI_INI).tanggal_kirim, '2026-12-20')
  const lama = isianDari(rasi)
  assert.equal(gantiStatus(gantiStatus(lama, 'diterima', HARI_INI), 'dikirim', HARI_INI).tanggal_kirim, '2026-12-16')
  // Lamaran lama tanpa tanggal tidak diisi diam-diam
  assert.equal(gantiStatus(isianDari({ ...rasi, tanggal_kirim: null }), 'interview', HARI_INI).tanggal_kirim, null)
})

test('pesan ke HR mengikuti status dan info yang belum jelas', () => {
  const [rasi, ombak, , satu, awan] = lamaranContoh('2026-12-26')
  assert.equal(buatPesan(rasi, 'Naya'), [
    'Halo Kak, saya Naya. Saya melamar posisi UI/UX Designer Intern di Rasi Lentera pada 16 Desember 2026 dan ingin menanyakan perkembangannya.',
    'Saya juga ingin bertanya beberapa hal:\n1. Berapa uang saku per bulannya?\n2. Berapa bulan durasi magangnya?',
    'Terima kasih, Kak.',
  ].join('\n\n'))
  assert.equal(buatPesan(ombak, 'Naya'), 'Halo Kak, saya Naya. Saya sedang mengikuti seleksi posisi Product Design Intern di Ombak Kertas dan ingin menanyakan kelanjutannya.\n\nTerima kasih, Kak.')
  assert.match(buatPesan(satu, 'Naya'), /3\. Apakah kerjanya on-site, hybrid, atau remote\?/)
  assert.match(buatPesan(awan, 'Naya'), /^Halo Kak, saya Naya\. Saya tertarik melamar .*\n\nSebelum mendaftar, saya ingin bertanya beberapa hal:\n1\. Apakah lowongannya masih dibuka\?\n2\. Berapa uang saku per bulannya\?/)
  assert.match(buatPesan({ ...rasi, durasi_bulan: 3, tanggal_kirim: null }, 'Naya'), /di Rasi Lentera dan ingin menanyakan perkembangannya\.\n\nSaya juga ingin bertanya, berapa uang saku per bulannya\?/)
  assert.match(buatPesan({ ...rasi, status: 'diterima' }, 'Naya'), /Terima kasih sudah menerima saya untuk posisi .*\n\nSebelum mulai, saya ingin bertanya beberapa hal:/)
  assert.equal(adaPesan({ ...rasi, status: 'tidak_lanjut' }), false)
  assert.equal(adaPesan({ ...ombak, status: 'diterima' }), false)
  assert.equal(adaPesan({ ...rasi, status: 'diterima' }), true)
})

test('mengganti nama tidak menghapus perubahan di pesan', () => {
  const [rasi] = lamaranContoh('2026-12-26')
  let pesan = buatPesan(rasi, '')
  assert.match(pesan, /saya \[nama\]\./)
  let lama = ''
  for (const baru of ['a', 'al', 'al $& a', '', 'Naya']) { pesan = gantiNama(pesan, lama, baru); lama = baru }
  assert.equal(pesan, buatPesan(rasi, 'Naya'))
  assert.equal(gantiNama(`${pesan} Salam.`, 'Naya', 'Rani'), `${buatPesan(rasi, 'Rani')} Salam.`)
})
