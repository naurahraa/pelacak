import { useState } from 'react'
import { WifiOff } from 'lucide-react'
import { HARI_KERJA } from '../lib/aturan.js'
import { useData } from '../konteks/Data.jsx'
import { usePesan } from '../konteks/Pesan.jsx'
import { PilihanPil } from './Isian.jsx'
import { Jendela } from './Jendela.jsx'
import { Banner } from './Tanda.jsx'
import { Tombol } from './Tombol.jsx'

const Gagal = ({ judul }) => <Banner rupa="bahaya" ikon={WifiOff} judul={judul} role="alert">Cek koneksi internetmu, lalu coba lagi.</Banner>

export function JendelaHariKuliah({ saatTutup }) {
  const { hariKuliah, simpanHariKuliah } = useData()
  const tampilkan = usePesan()
  const [hari, setHari] = useState(hariKuliah ?? [])
  const [keadaan, setKeadaan] = useState('isi')
  const sibuk = keadaan === 'menyimpan'

  async function simpan(e) {
    e.preventDefault()
    if (sibuk) return
    setKeadaan('menyimpan')
    try {
      await simpanHariKuliah([...hari].sort())
      saatTutup()
      tampilkan('Hari kuliah tersimpan')
    } catch {
      setKeadaan('gagal')
    }
  }

  return (
    <Jendela judul="Hari kuliah kamu" className="jendela--hari" saatTutup={saatTutup} bolehTutup={!sibuk}>
      <form onSubmit={simpan}>
        <p>Magang yang masuk di hari ini bakal ditandai bentrok.</p>
        {keadaan === 'gagal' && <Gagal judul="Belum tersimpan" />}
        <PilihanPil label="Hari kuliah" sembunyikanLabel pilihan={HARI_KERJA} nilai={hari} saatUbah={setHari} banyak rata />
        <footer>
          <Tombol jenis="muda" className="hanya-desktop" disabled={sibuk} onClick={saatTutup}>Batal</Tombol>
          <Tombol type="submit" sibuk={sibuk}>{sibuk ? 'Menyimpan' : 'Simpan'}</Tombol>
        </footer>
      </form>
    </Jendela>
  )
}

// Muncul kalau form ditutup padahal isiannya sudah berubah
export function KonfirmasiBuang({ lamaran, saatLanjutIsi, saatBuang }) {
  return (
    <Jendela judul={lamaran ? 'Buang perubahan ini?' : 'Buang isian ini?'} className="jendela--hapus" saatTutup={saatLanjutIsi} tombolTutup={false} role="alertdialog">
      <p>{lamaran ? `Perubahan di ${lamaran.perusahaan} belum disimpan.` : 'Lamaran ini belum disimpan. Kalau ditutup, isiannya hilang.'}</p>
      <footer>
        <Tombol jenis="muda" data-fokus onClick={saatLanjutIsi}>Lanjut isi</Tombol>
        <Tombol jenis="bahaya" onClick={saatBuang}>Buang</Tombol>
      </footer>
    </Jendela>
  )
}

export function KonfirmasiHapus({ lamaran, saatTutup, saatTerhapus }) {
  const { hapus } = useData()
  const [keadaan, setKeadaan] = useState('tanya')
  const sibuk = keadaan === 'menghapus'

  async function lanjut() {
    if (sibuk) return
    setKeadaan('menghapus')
    try {
      await hapus(lamaran)
      saatTerhapus()
    } catch {
      setKeadaan('gagal')
    }
  }

  return (
    <Jendela judul="Hapus lamaran ini?" className="jendela--hapus" saatTutup={saatTutup} bolehTutup={!sibuk} tombolTutup={false} role="alertdialog">
      <p>{lamaran.perusahaan}, {lamaran.posisi}. Catatannya ikut hilang dan nggak bisa dikembalikan.</p>
      {keadaan === 'gagal' && <Gagal judul="Belum terhapus" />}
      <footer>
        <Tombol jenis="muda" disabled={sibuk} data-fokus onClick={saatTutup}>Batal</Tombol>
        <Tombol jenis="bahaya" sibuk={sibuk} onClick={lanjut}>{sibuk ? 'Menghapus' : 'Hapus'}</Tombol>
      </footer>
    </Jendela>
  )
}

export function KonfirmasiHapusAkun({ email, saatTutup, saatTerhapus }) {
  const { lamaran, hapusAkun } = useData()
  const [keadaan, setKeadaan] = useState('tanya')
  const sibuk = keadaan === 'menghapus'

  async function lanjut() {
    if (sibuk) return
    setKeadaan('menghapus')
    try {
      await hapusAkun()
      saatTerhapus()
    } catch {
      setKeadaan('gagal')
    }
  }

  return (
    <Jendela judul="Hapus akun ini?" className="jendela--hapus" saatTutup={saatTutup} bolehTutup={!sibuk} tombolTutup={false} role="alertdialog">
      <p>
        Akun <b>{email}</b>{lamaran.length > 0 ? ` dan ${lamaran.length} lamaran di dalamnya` : ''} dihapus selamanya dan nggak bisa dikembalikan. Kamu tetap bisa daftar lagi pakai email ini.
      </p>
      {keadaan === 'gagal' && <Gagal judul="Akun belum terhapus" />}
      <footer>
        <Tombol jenis="muda" disabled={sibuk} data-fokus onClick={saatTutup}>Batal</Tombol>
        <Tombol jenis="bahaya" sibuk={sibuk} onClick={lanjut}>{sibuk ? 'Menghapus' : 'Hapus akun'}</Tombol>
      </footer>
    </Jendela>
  )
}
