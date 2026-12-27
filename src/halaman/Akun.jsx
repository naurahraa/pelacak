import { useRef, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { Clock, Mail, Timer, WifiOff } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import { useSesi } from '../konteks/Sesi.jsx'
import { TempatPesan, usePesan } from '../konteks/Pesan.jsx'
import { IsianPassword, IsianTeks } from '../komponen/Isian.jsx'
import { PanelMasuk } from '../komponen/PanelMasuk.jsx'
import { Banner } from '../komponen/Tanda.jsx'
import { Tombol } from '../komponen/Tombol.jsx'
import { useJudul } from './judul.js'

const MINIMAL = 8
const emailLengkap = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)

const BANNER = {
  koneksiDaftar: { ikon: WifiOff, judul: 'Akun belum dibuat', teks: 'Cek koneksi internetmu, lalu coba lagi. Isianmu masih ada.' },
  koneksiMasuk: { ikon: WifiOff, judul: 'Belum bisa masuk', teks: 'Cek koneksi internetmu, lalu coba lagi.' },
  terlaluSering: { ikon: Timer, judul: 'Terlalu banyak percobaan', teks: 'Tunggu beberapa menit, lalu coba lagi.' },
  belumAktif: { ikon: Mail, judul: 'Akunmu belum aktif', teks: 'Buka link di emailmu dulu, lalu masuk lagi.' },
}

// Bagian yang sama antara Masuk dan Daftar
function HalamanAkun({ judul, keterangan, banner, children, bawah }) {
  const { sesi } = useSesi()
  const { state } = useLocation()
  useJudul(judul)
  if (sesi) return <Navigate to={state?.dari ?? '/'} replace />
  return (
    <div className="akun-halaman">
      <div className="akun-halaman__kiri">
        <header className="merek merek--atas">Pelacak</header>
        <main>
          <div className="akun-form">
            <header><h1>{judul}</h1><p>{keterangan}</p></header>
            {banner}
            {children}
            {bawah}
          </div>
        </main>
        <TempatPesan />
      </div>
      <PanelMasuk />
    </div>
  )
}

function useFormAkun(periksa, kirim) {
  const [isian, setIsian] = useState({ email: '', password: '' })
  const [salah, setSalah] = useState({})
  const [banner, setBanner] = useState(null)
  const [sibuk, setSibuk] = useState(false)
  const form = useRef(null)

  const ketik = (kolom) => (e) => {
    setIsian({ ...isian, [kolom]: e.target.value })
    if (salah[kolom] || salah.keduanya) setSalah(salah.keduanya ? {} : { ...salah, [kolom]: undefined })
  }

  async function saatKirim(e) {
    e.preventDefault()
    if (sibuk) return
    const bersih = { email: isian.email.trim(), password: isian.password }
    const temuan = periksa(bersih)
    setSalah(temuan)
    if (Object.keys(temuan).length === 0) {
      setBanner(null)
      setSibuk(true)
      const hasil = await kirim(bersih)
      setSibuk(false)
      if (hasil.salah) setSalah(hasil.salah)
      if (hasil.banner) setBanner(hasil.banner)
      if (!hasil.salah) return
    }
    requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]')?.focus())
  }

  return { isian, salah, banner, sibuk, form, ketik, saatKirim }
}

const TampilBanner = ({ jenis }) => {
  const b = BANNER[jenis]
  return b ? <Banner rupa="bahaya" ikon={b.ikon} judul={b.judul} role="alert">{b.teks}</Banner> : null
}

// Supabase memberi tahu alasan gagalnya lewat error.code
const terlaluSering = (error) => error.status === 429
const gangguan = (error) => !error.status || error.status >= 500

export function Masuk() {
  const { sesiHabis } = useSesi()
  const tampilkan = usePesan()
  const f = useFormAkun(
    ({ email, password }) => ({
      ...(!email ? { email: 'Isi emailmu dulu.' } : !emailLengkap(email) && { email: 'Emailnya belum lengkap, contohnya nama@email.com.' }),
      ...(!password && { password: 'Isi passwordmu dulu.' }),
    }),
    async (isian) => {
      const { error } = await supabase.auth.signInWithPassword(isian)
      if (!error) { tampilkan(null); return {} }
      if (terlaluSering(error)) return { banner: 'terlaluSering' }
      if (error.code === 'email_not_confirmed') return { banner: 'belumAktif' }
      if (gangguan(error)) return { banner: 'koneksiMasuk' }
      return { salah: { keduanya: true, password: 'Email atau password salah.' } }
    },
  )

  return (
    <HalamanAkun
      judul="Masuk ke Pelacak" keterangan="Lanjutkan pantau lamaran magangmu."
      banner={
        f.banner ? <TampilBanner jenis={f.banner} />
          : sesiHabis && <Banner ikon={Clock} judul="Sesimu habis" role="status">Masuk lagi buat lanjut. Lamaranmu tetap tersimpan.</Banner>
      }
      bawah={
        <>
          <Tombol jenis="muda" lebar ke="/contoh">Coba tanpa akun</Tombol>
          <p className="pindah">Belum punya akun? <Tombol jenis="polos" ke="/daftar">Daftar</Tombol></p>
        </>
      }
    >
      <form ref={f.form} onSubmit={f.saatKirim} noValidate>
        <IsianTeks label="Email" type="email" name="email" autoComplete="email" placeholder="nama@email.com" value={f.isian.email} onChange={f.ketik('email')} salah={f.salah.email} tandai={f.salah.keduanya} />
        <IsianPassword label="Password" name="password" autoComplete="current-password" placeholder="Password kamu" value={f.isian.password} onChange={f.ketik('password')} salah={f.salah.password} />
        <Tombol type="submit" lebar sibuk={f.sibuk}>{f.sibuk ? 'Sedang masuk' : 'Masuk'}</Tombol>
      </form>
    </HalamanAkun>
  )
}

export function Daftar() {
  const f = useFormAkun(
    ({ email, password }) => ({
      ...(!email ? { email: 'Isi emailmu dulu.' } : !emailLengkap(email) && { email: 'Emailnya belum lengkap, contohnya nama@email.com.' }),
      ...(!password
        ? { password: `Buat password minimal ${MINIMAL} karakter.` }
        : password.length < MINIMAL && { password: `Password masih ${password.length} karakter, minimal ${MINIMAL}.` }),
    }),
    async (isian) => {
      const { data, error } = await supabase.auth.signUp(isian)
      if (!error) {
        // Kalau verifikasi email dinyalakan lagi, akun baru belum punya sesi
        return data.session ? {} : { banner: 'belumAktif' }
      }
      if (terlaluSering(error)) return { banner: 'terlaluSering' }
      if (gangguan(error)) return { banner: 'koneksiDaftar' }
      if (error.code === 'user_already_exists' || error.code === 'email_exists') {
        return { salah: { email: 'Email ini sudah terdaftar. Masuk, atau pakai email lain.' } }
      }
      if (error.code === 'weak_password') return { salah: { password: 'Password ini terlalu gampang ditebak. Coba yang lain.' } }
      if (error.code === 'email_address_invalid' || error.code === 'validation_failed') {
        return { salah: { email: 'Email ini nggak bisa dipakai. Coba email lain.' } }
      }
      return { banner: 'koneksiDaftar' }
    },
  )

  return (
    <HalamanAkun
      judul="Buat akun" keterangan="Lamaranmu tersimpan di akun dan bisa dibuka dari perangkat lain."
      banner={<TampilBanner jenis={f.banner} />}
      bawah={<p className="pindah">Sudah punya akun? <Tombol jenis="polos" ke="/masuk">Masuk</Tombol></p>}
    >
      <form ref={f.form} onSubmit={f.saatKirim} noValidate>
        <IsianTeks label="Email" type="email" name="email" autoComplete="email" placeholder="nama@email.com" value={f.isian.email} onChange={f.ketik('email')} salah={f.salah.email} />
        <IsianPassword label="Password" name="password" autoComplete="new-password" placeholder="Buat password" value={f.isian.password} onChange={f.ketik('password')} salah={f.salah.password} keterangan={`Minimal ${MINIMAL} karakter.`} />
        <Tombol type="submit" lebar sibuk={f.sibuk}>{f.sibuk ? 'Membuat akun' : 'Buat akun'}</Tombol>
      </form>
    </HalamanAkun>
  )
}
