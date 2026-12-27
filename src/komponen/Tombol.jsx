import { Link } from 'react-router'
import { LoaderCircle } from 'lucide-react'

// jenis: utama | muda | polos | bahaya | bahaya-polos
export function Tombol({ jenis = 'utama', ikon: Ikon, sibuk = false, lebar = false, ke, className = '', children, ...sisa }) {
  const kelas = `tombol tombol--${jenis} ${lebar ? 'tombol--lebar' : ''} ${className}`
  const isi = (
    <>
      {sibuk ? <LoaderCircle className="putar" aria-hidden /> : Ikon && <Ikon aria-hidden />}
      <span>{children}</span>
    </>
  )
  if (ke) return <Link to={ke} className={kelas} {...sisa}>{isi}</Link>
  return <button type="button" className={`${kelas} ${sibuk ? 'tombol--sibuk' : ''}`} aria-disabled={sibuk || undefined} {...sisa}>{isi}</button>
}

// Link ke halaman lain di dalam teks atau form. Bukan tombol, jadi tanpa kotak: waktu di-hover cuma muncul garis bawah.
export function Tautan({ ke, className = '', ...sisa }) {
  return <Link to={ke} className={`tautan ${className}`} {...sisa} />
}

export function TombolIkon({ ikon: Ikon, label, className = '', ...sisa }) {
  return (
    <button type="button" className={`tombol-ikon ${className}`} aria-label={label} title={label} {...sisa}>
      <Ikon aria-hidden />
    </button>
  )
}
