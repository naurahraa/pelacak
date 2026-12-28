import { useRef, useState } from 'react'
import { Copy, TriangleAlert } from 'lucide-react'
import { TANDA_NAMA, buatPesan, gantiNama, namaTersimpan, simpanNama } from '../lib/pesan.js'
import { useData } from '../konteks/Data.jsx'
import { usePesan } from '../konteks/Pesan.jsx'
import { AreaTeks, IsianTeks } from './Isian.jsx'
import { Jendela } from './Jendela.jsx'
import { Banner } from './Tanda.jsx'
import { Tombol } from './Tombol.jsx'

// Pesan ke HR yang sudah terisi dari data lamaran. Bisa diubah dulu, lalu disalin.
export function JendelaPesan({ lamaran, saatTutup }) {
  const { contoh } = useData()
  const tampilkan = usePesan()
  const [nama, setNama] = useState(() => (contoh ? 'Naya' : namaTersimpan()))
  const [pesan, setPesan] = useState(() => buatPesan(lamaran, nama))
  const [salah, setSalah] = useState('')
  const [gagal, setGagal] = useState(false)
  const form = useRef(null)
  const menyalin = useRef(false)

  function ubahNama(e) {
    const baru = e.target.value
    setPesan(gantiNama(pesan, nama.trim(), baru.trim()))
    setNama(baru)
    setSalah('')
  }

  async function salin(e) {
    e.preventDefault()
    if (menyalin.current) return
    if (pesan.includes(TANDA_NAMA)) {
      setSalah('Isi namamu dulu, biar pesannya siap dikirim.')
      form.current.querySelector('input').focus()
      return
    }
    menyalin.current = true
    try {
      await navigator.clipboard.writeText(pesan)
      if (!contoh) simpanNama(nama.trim())
      if (form.current) saatTutup() // kosong kalau jendelanya sudah ditutup selagi menyalin
      tampilkan('Pesan disalin, tinggal ditempel')
    } catch {
      menyalin.current = false
      setGagal(true)
      form.current?.querySelector('textarea').select()
    }
  }

  return (
    <Jendela judul="Pesan ke HR" className="jendela--pesan" saatTutup={saatTutup}>
      <form ref={form} onSubmit={salin} noValidate>
        {gagal && (
          <Banner rupa="bahaya" ikon={TriangleAlert} judul="Belum bisa disalin" role="alert">Teksnya sudah dipilih, jadi tinggal salin dari menu HP atau Ctrl+C.</Banner>
        )}
        <IsianTeks label="Namamu" placeholder="Nama yang dipakai di pesan" maxLength={80} autoComplete="name" data-fokus={nama ? undefined : true} value={nama} onChange={ubahNama} salah={salah} />
        <AreaTeks label="Pesan" keterangan="Boleh diubah dulu sebelum disalin." maxLength={2000} value={pesan} onChange={(e) => setPesan(e.target.value)} />
        <footer>
          <Tombol jenis="muda" className="hanya-desktop" onClick={saatTutup}>Batal</Tombol>
          <Tombol type="submit" ikon={Copy} disabled={!pesan.trim()}>Salin pesan</Tombol>
        </footer>
      </form>
    </Jendela>
  )
}
