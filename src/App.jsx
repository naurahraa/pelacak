import { useMemo } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router'
import { gudangContoh, gudangOnline } from './lib/gudang.js'
import { PenyediaData, useData } from './konteks/Data.jsx'
import { usePesan } from './konteks/Pesan.jsx'
import { useSesi } from './konteks/Sesi.jsx'
import { Kerangka } from './komponen/Kerangka.jsx'
import { Daftar, LupaPassword, Masuk, PasswordBaru } from './halaman/Akun.jsx'
import { Beranda } from './halaman/Beranda.jsx'
import { HariKuliah } from './halaman/HariKuliah.jsx'
import { Lamaran } from './halaman/Lamaran.jsx'
import { TidakKetemu } from './halaman/TidakKetemu.jsx'

// Halaman yang hanya bisa dibuka setelah masuk
function HarusMasuk() {
  const { sesi, sengajaKeluar, tandaiSesiHabis } = useSesi()
  const { pathname, search } = useLocation()
  const idPengguna = sesi?.user.id
  const gudang = useMemo(() => (idPengguna ? gudangOnline() : null), [idPengguna])
  if (sesi === undefined) return null
  // Setelah masuk lagi, kembali ke halaman yang tadi dibuka. Kecuali kalau memang sengaja keluar.
  if (!sesi) return <Navigate to="/masuk" replace state={sengajaKeluar || pathname === '/' ? undefined : { dari: pathname + search }} />
  return <PenyediaData key={idPengguna} gudang={gudang} jalur="" saatSesiHabis={tandaiSesiHabis}><Outlet /></PenyediaData>
}

function KerangkaAkun() {
  const { sesi, keluar } = useSesi()
  const { keadaan, hariKuliah } = useData()
  const tampilkan = usePesan()
  if (keadaan === 'siap' && hariKuliah === null) return <Navigate to="/hari-kuliah" replace />
  const saatKeluar = async () => {
    await keluar()
    tampilkan('Kamu sudah keluar')
  }
  const saatAkunTerhapus = async () => {
    await keluar()
    tampilkan('Akun sudah dihapus')
  }
  return <Kerangka email={sesi.user.email} saatKeluar={saatKeluar} saatAkunTerhapus={saatAkunTerhapus} />
}

// Coba tanpa akun: data contoh, tidak ada yang dikirim ke Supabase
function ModeContoh() {
  const gudang = useMemo(gudangContoh, [])
  const tampilkan = usePesan()
  const pindah = useNavigate()
  const saatKeluar = () => { tampilkan(null); pindah('/masuk') }
  return <PenyediaData gudang={gudang} jalur="/contoh" contoh><Kerangka email="Data contoh" saatKeluar={saatKeluar} /></PenyediaData>
}

export function App() {
  return (
    <Routes>
      <Route path="/masuk" element={<Masuk />} />
      <Route path="/daftar" element={<Daftar />} />
      <Route path="/lupa-password" element={<LupaPassword />} />
      <Route path="/password-baru" element={<PasswordBaru />} />
      <Route path="/contoh" element={<ModeContoh />}>
        <Route index element={<Beranda />} />
        <Route path="lamaran" element={<Lamaran />} />
        <Route path="lamaran/:id" element={<Lamaran />} />
      </Route>
      <Route element={<HarusMasuk />}>
        <Route path="/hari-kuliah" element={<HariKuliah />} />
        <Route element={<KerangkaAkun />}>
          <Route index element={<Beranda />} />
          <Route path="/lamaran" element={<Lamaran />} />
          <Route path="/lamaran/:id" element={<Lamaran />} />
        </Route>
      </Route>
      <Route path="*" element={<TidakKetemu />} />
    </Routes>
  )
}
