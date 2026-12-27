import { useState } from 'react'
import { Navigate } from 'react-router'
import { WifiOff } from 'lucide-react'
import { HARI_KERJA } from '../lib/aturan.js'
import { useLayarKecil } from '../lib/layar.js'
import { useData } from '../konteks/Data.jsx'
import { PilihanPil } from '../komponen/Isian.jsx'
import { Banner } from '../komponen/Tanda.jsx'
import { Tombol } from '../komponen/Tombol.jsx'
import { useJudul } from './judul.js'

// Muncul sekali, setelah akun baru dibuat
export function HariKuliah() {
  const { keadaan, hariKuliah, simpanHariKuliah } = useData()
  const [hari, setHari] = useState([])
  const [proses, setProses] = useState(null) // null | 'simpan' | 'lewati' | 'gagal'
  const kecil = useLayarKecil()
  useJudul('Hari kuliah')
  const sibuk = proses === 'simpan' || proses === 'lewati'

  if (keadaan === 'siap' && hariKuliah !== null) return <Navigate to="/" replace />
  if (keadaan === 'gagal') return <Navigate to="/" replace />

  const kirim = async (jenis) => {
    if (sibuk) return
    setProses(jenis)
    try {
      await simpanHariKuliah(jenis === 'simpan' ? [...hari].sort() : [])
    } catch {
      setProses('gagal')
    }
  }

  return (
    <div className="tengah-layar">
      <header className="merek merek--atas">Pelacak</header>
      <main>
        <form className="hari-kuliah" onSubmit={(e) => { e.preventDefault(); kirim('simpan') }}>
          <header>
            <h1>Kuliah hari apa aja?</h1>
            <p>Magang yang harinya bentrok bakal ditandai. Bisa diubah kapan aja dari {kecil ? 'menu' : 'sidebar'}.</p>
          </header>
          {proses === 'gagal' && <Banner rupa="bahaya" ikon={WifiOff} judul="Belum tersimpan" role="alert">Cek koneksi internetmu, lalu coba lagi.</Banner>}
          <PilihanPil label="Hari kuliah" sembunyikanLabel pilihan={HARI_KERJA} nilai={hari} saatUbah={setHari} banyak rata />
          <div className="dua-tombol">
            <Tombol jenis="muda" sibuk={proses === 'lewati'} disabled={proses === 'simpan'} onClick={() => kirim('lewati')}>Lewati</Tombol>
            <Tombol type="submit" sibuk={proses === 'simpan'} disabled={proses === 'lewati'}>{proses === 'simpan' ? 'Menyimpan' : 'Simpan'}</Tombol>
          </div>
        </form>
      </main>
    </div>
  )
}
