import { Link, Navigate, useLocation, useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router'
import { Briefcase, ChevronLeft, Plus, RefreshCw, WifiOff } from 'lucide-react'
import { STATUS, labelStatus } from '../lib/aturan.js'
import { useLayarKecil } from '../lib/layar.js'
import { useData } from '../konteks/Data.jsx'
import { DetailLamaran } from '../komponen/DetailLamaran.jsx'
import { Dropdown } from '../komponen/Dropdown.jsx'
import { KartuLamaran } from '../komponen/KartuLamaran.jsx'
import { PesanKosong, SkeletonDetail, SkeletonKartu } from '../komponen/PesanKosong.jsx'
import { Tombol } from '../komponen/Tombol.jsx'
import { TidakKetemu } from './TidakKetemu.jsx'
import { useJudul } from './judul.js'

const PILIHAN_FILTER = [{ id: 'semua', label: 'Semua' }, ...STATUS]
const JUDUL_KOSONG = {
  disimpan: 'Belum ada yang disimpan', dikirim: 'Belum ada yang dikirim', interview: 'Belum ada yang interview',
  diterima: 'Belum ada yang diterima', tidak_lanjut: 'Belum ada yang tidak lanjut',
}

export function Lamaran() {
  const { keadaan, lamaran, terhapus, jalur, muat } = useData()
  const kecil = useLayarKecil()
  const { tambah, ubah, pesan } = useOutletContext()
  const { id } = useParams()
  const [cari] = useSearchParams()
  const pindah = useNavigate()
  const { state } = useLocation()

  const filter = STATUS.some((s) => s.id === cari.get('status')) ? cari.get('status') : 'semua'
  const akhiran = filter === 'semua' ? '' : `?status=${filter}`
  const tersaring = filter === 'semua' ? lamaran : lamaran.filter((l) => l.status === filter)
  // Di desktop, alamat /lamaran langsung membuka lamaran paling atas. Di mobile hanya daftarnya.
  const terpilih = id ? lamaran.find((l) => l.id === id) : kecil ? undefined : tersaring[0]
  useJudul(id && terpilih ? terpilih.perusahaan : 'Lamaran')

  if (keadaan === 'siap' && id && !terpilih) {
    if (!terhapus.includes(id)) return <TidakKetemu penuh />
    // Baru dihapus: Kerangka yang memindahkan ke daftar. Kalau lewat tombol kembali, dipindahkan dari sini.
    return state?.jendela ? null : <Navigate to={`${jalur}/lamaran`} replace />
  }

  const gantiFilter = (baru) => pindah(`${jalur}/lamaran${baru === 'semua' ? '' : `?status=${baru}`}`)

  let isiDaftar
  if (keadaan === 'memuat') isiDaftar = <div className="daftar__kartu tunda" aria-busy="true">{[1, 2, 3, 4, 5].map((n) => <SkeletonKartu key={n} />)}</div>
  else if (keadaan === 'gagal') {
    isiDaftar = (
      <PesanKosong ikon={WifiOff} judul="Lamaran belum bisa dimuat" keterangan="Cek koneksi internetmu, lalu coba lagi. Datamu tetap aman.">
        <Tombol ikon={RefreshCw} onClick={muat}>Coba lagi</Tombol>
      </PesanKosong>
    )
  } else if (lamaran.length === 0) {
    isiDaftar = (
      <PesanKosong ikon={Briefcase} judul="Belum ada lamaran" keterangan="Semua lamaran yang kamu catat bakal muncul di sini.">
        <Tombol ikon={Plus} onClick={tambah}>Tambah lamaran pertama</Tombol>
      </PesanKosong>
    )
  } else if (tersaring.length === 0) {
    isiDaftar = (
      <PesanKosong ikon={Briefcase} judul={JUDUL_KOSONG[filter]} keterangan={`Lamaran dengan status ${labelStatus(filter)} bakal muncul di sini.`}>
        <Tombol jenis="muda" onClick={() => gantiFilter('semua')}>Lihat semua lamaran</Tombol>
      </PesanKosong>
    )
  } else {
    isiDaftar = (
      <ul className="daftar__kartu">
        {tersaring.map((l) => (
          <li key={l.id}><KartuLamaran lamaran={l} terpilih={l.id === terpilih?.id} ke={`${jalur}/lamaran/${l.id}${akhiran}`} /></li>
        ))}
      </ul>
    )
  }

  const detail = keadaan === 'memuat' ? <SkeletonDetail /> : keadaan === 'siap' && terpilih && <DetailLamaran lamaran={terpilih} saatUbah={() => ubah(terpilih)} saatPesan={() => pesan(terpilih)} />

  if (kecil && id && keadaan !== 'gagal') {
    return (
      <div className="halaman-detail">
        <Link to={`${jalur}/lamaran${akhiran}`} className="kembali"><ChevronLeft aria-hidden />Semua lamaran</Link>
        {detail}
      </div>
    )
  }

  return (
    <div className="lamaran">
      <section className="daftar" aria-label="Daftar lamaran">
        {kecil && <h1>Lamaran</h1>}
        {(keadaan === 'memuat' || (keadaan === 'siap' && lamaran.length > 0)) && (
          <div className={keadaan === 'memuat' ? 'tunda' : undefined}><Dropdown label="Status" tampil={PILIHAN_FILTER.find((p) => p.id === filter).label} pilihan={PILIHAN_FILTER} nilai={filter} aktif={filter !== 'semua'} saatPilih={gantiFilter} /></div>
        )}
        {isiDaftar}
      </section>
      {!kecil && <div className="lamaran__detail" key={terpilih?.id}>{detail}</div>}
    </div>
  )
}
