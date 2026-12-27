import { Link, useOutletContext } from 'react-router'
import { Briefcase, Check, Plus, RefreshCw, WifiOff } from 'lucide-react'
import { perluFollowUp, ringkasanTanggal, tanggalFollowUp, teksTelat } from '../lib/aturan.js'
import { tanggalPanjang, tanggalPendek } from '../lib/tanggal.js'
import { useLayarKecil } from '../lib/layar.js'
import { useData } from '../konteks/Data.jsx'
import { PesanKosong, SkeletonBaris } from '../komponen/PesanKosong.jsx'
import { Tanda } from '../komponen/Tanda.jsx'
import { Tombol } from '../komponen/Tombol.jsx'
import { useJudul } from './judul.js'

// Baris ringkas: nama, posisi, dan satu tanda
function BarisRingkas({ lamaran: l, jenis, children }) {
  const { jalur } = useData()
  return (
    <li>
      <Link to={`${jalur}/lamaran/${l.id}`} className="baris-jadwal">
        <span><span className="judul-kecil">{l.perusahaan}</span><span className="teks-kecil">{l.posisi}</span></span>
        <Tanda jenis={jenis}>{children}</Tanda>
      </Link>
    </li>
  )
}

function BarisFollowUp({ lamaran: l }) {
  const { hariIni, jalur, sudahFollowUp } = useData()
  const kecil = useLayarKecil()
  if (kecil) return <BarisRingkas lamaran={l} jenis="follow-up">{teksTelat(l, hariIni)}</BarisRingkas>
  return (
    <li className="baris-follow-up">
      <Link to={`${jalur}/lamaran/${l.id}`} className="baris-follow-up__teks">
        <span className="judul-kecil">{l.perusahaan}</span>
        <span>{l.posisi}</span>
        <span className="teks-kecil redup">{ringkasanTanggal(l)}</span>
      </Link>
      <Tanda jenis="follow-up">{teksTelat(l, hariIni)}</Tanda>
      <Tombol ikon={Check} aria-label={`Sudah follow-up ${l.perusahaan}`} onClick={() => sudahFollowUp(l)}>Sudah follow-up</Tombol>
    </li>
  )
}

function Berikutnya({ daftar }) {
  return (
    <section className="berikutnya">
      <h2>Berikutnya</h2>
      <ul>
        {daftar.map((l) => <BarisRingkas key={l.id} lamaran={l} jenis="jadwal">{tanggalPendek(tanggalFollowUp(l))}</BarisRingkas>)}
      </ul>
    </section>
  )
}

export function Beranda() {
  const { keadaan, lamaran, hariIni, muat } = useData()
  const { tambah } = useOutletContext()
  useJudul('Beranda')

  if (keadaan === 'gagal') {
    return (
      <div className="beranda">
        <PesanKosong besar ikon={WifiOff} judul="Data belum bisa dimuat" keterangan="Cek koneksi internetmu, lalu coba lagi. Lamaranmu tetap aman.">
          <Tombol ikon={RefreshCw} onClick={muat}>Coba lagi</Tombol>
        </PesanKosong>
      </div>
    )
  }

  if (keadaan === 'memuat') {
    return (
      <div className="beranda" aria-busy="true">
        <header className="beranda__judul"><h1>Perlu diurus hari ini</h1><p>{tanggalPanjang(hariIni)}</p></header>
        <div className="beranda__kolom">
          <section className="perlu"><h2>Perlu follow-up</h2><SkeletonBaris tinggi={102} /><SkeletonBaris tinggi={102} /></section>
          <section className="berikutnya"><h2>Berikutnya</h2><SkeletonBaris tinggi={70} /><SkeletonBaris tinggi={70} /></section>
        </div>
      </div>
    )
  }

  if (lamaran.length === 0) {
    return (
      <div className="beranda">
        <PesanKosong besar ikon={Briefcase} judul="Belum ada lamaran" keterangan="Catat lamaran pertamamu. Cukup isi perusahaan, posisi, dan status.">
          <Tombol ikon={Plus} onClick={tambah}>Tambah lamaran pertama</Tombol>
        </PesanKosong>
      </div>
    )
  }

  const perlu = lamaran.filter((l) => perluFollowUp(l, hariIni))
  const berikutnya = lamaran.filter((l) => tanggalFollowUp(l) && !perluFollowUp(l, hariIni))

  if (perlu.length === 0) {
    return (
      <div className="beranda">
        <header className="beranda__judul"><h1>Semua sudah diurus</h1><p>Nggak ada yang perlu di-follow-up hari ini.</p></header>
        {berikutnya.length > 0 && <div className="beranda__kolom beranda__kolom--beres"><Berikutnya daftar={berikutnya} /></div>}
      </div>
    )
  }

  return (
    <div className="beranda">
      <header className="beranda__judul"><h1>Perlu diurus hari ini</h1><p>{tanggalPanjang(hariIni)}</p></header>
      <div className="beranda__kolom">
        <section className="perlu">
          <h2>Perlu follow-up ({perlu.length})</h2>
          <ul>{perlu.map((l) => <BarisFollowUp key={l.id} lamaran={l} />)}</ul>
        </section>
        {berikutnya.length > 0 && <Berikutnya daftar={berikutnya} />}
      </div>
    </div>
  )
}
