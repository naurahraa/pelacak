import { Link, useLocation } from 'react-router'
import { SearchX } from 'lucide-react'
import { PesanKosong } from '../komponen/PesanKosong.jsx'
import { Tombol } from '../komponen/Tombol.jsx'
import { useJudul } from './judul.js'

// penuh: menutupi kerangka, dipakai saat lamaran di alamatnya sudah tidak ada
export function TidakKetemu({ penuh = false }) {
  useJudul('Halaman nggak ketemu')
  const { pathname } = useLocation()
  const ke = pathname.startsWith('/contoh') ? '/contoh' : '/'
  return (
    <div className={`tengah-layar ${penuh ? 'tengah-layar--penuh' : ''}`}>
      <header className="merek merek--atas"><Link to={ke} className="merek merek--tautan" aria-label="Pelacak, ke Beranda">Pelacak</Link></header>
      <main>
        <PesanKosong besar ikon={SearchX} judul="Halaman ini nggak ketemu" keterangan="Link-nya mungkin salah, atau lamarannya sudah dihapus.">
          <Tombol ke={ke}>Ke Beranda</Tombol>
        </PesanKosong>
      </main>
    </div>
  )
}
