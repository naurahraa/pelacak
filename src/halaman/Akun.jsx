import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { Clock, Mail, MailX, Timer, WifiOff } from 'lucide-react'
import { supabase } from '../lib/supabase.js'
import { sedangGantiPassword, tandaiGantiPassword } from '../lib/linkEmail.js'
import { useSesi } from '../konteks/Sesi.jsx'
import { TempatPesan, usePesan } from '../konteks/Pesan.jsx'
import { IsianPassword, IsianTeks } from '../komponen/Isian.jsx'
import { PanelMasuk } from '../komponen/PanelMasuk.jsx'
import { Banner } from '../komponen/Tanda.jsx'
import { Tautan, Tombol } from '../komponen/Tombol.jsx'
import { useJudul } from './judul.js'

const MINIMAL = 8
const JEDA_KIRIM = 60 // detik, sama dengan jeda di Supabase
const emailLengkap = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)

const BANNER = {
  koneksiDaftar: { ikon: WifiOff, judul: 'Akun belum dibuat', teks: 'Cek koneksi internetmu, lalu coba lagi. Isianmu masih ada.' },
  koneksiMasuk: { ikon: WifiOff, judul: 'Belum bisa masuk', teks: 'Cek koneksi internetmu, lalu coba lagi.' },
  terlaluSering: { ikon: Timer, judul: 'Terlalu banyak percobaan', teks: 'Tunggu beberapa menit, lalu coba lagi.' },
  koneksiLink: { ikon: WifiOff, judul: 'Link belum terkirim', teks: 'Cek koneksi internetmu, lalu coba lagi.' },
  linkDitolak: {
    ikon: MailX, judul: 'Link belum bisa dikirim',
    teks: 'Pelacak masih versi awal dan belum bisa mengirim email ke alamat ini. Sementara ini, coba ingat password-mu atau buat akun baru pakai email lain.',
  },
  koneksiPassword: { ikon: WifiOff, judul: 'Password belum tersimpan', teks: 'Cek koneksi internetmu, lalu coba lagi.' },
  belumAktif: { ikon: Mail, judul: 'Akunmu belum aktif', teks: 'Buka link di emailmu dulu, lalu masuk lagi.' },
}

const periksaEmail = (email) => (!email ? { email: 'Isi emailmu dulu.' } : !emailLengkap(email) && { email: 'Emailnya belum lengkap, contohnya nama@email.com.' })
const periksaPasswordBaru = (password) => (!password
  ? { password: `Buat password minimal ${MINIMAL} karakter.` }
  : password.length < MINIMAL && { password: `Password masih ${password.length} karakter, minimal ${MINIMAL}.` })

// Bagian yang sama di semua halaman akun.
// tetapTampil: halaman password baru dibuka lewat link email, jadi pengguna sudah masuk saat membukanya.
function HalamanAkun({ judul, keterangan, banner, children, bawah, tetapTampil = false }) {
  const { sesi } = useSesi()
  const { state } = useLocation()
  useJudul(judul)
  if (sesi && !tetapTampil) return <Navigate to={state?.dari ?? '/'} replace />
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

function useFormAkun(periksa, kirim, awal) {
  const [isian, setIsian] = useState({ email: '', password: '', ...awal })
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
      ...periksaEmail(email),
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
          <p className="pindah">Belum punya akun? <Tautan ke="/daftar">Daftar</Tautan></p>
        </>
      }
    >
      <form ref={f.form} onSubmit={f.saatKirim} noValidate>
        <IsianTeks label="Email" type="email" name="email" autoComplete="email" placeholder="nama@email.com" value={f.isian.email} onChange={f.ketik('email')} salah={f.salah.email} tandai={f.salah.keduanya} />
        <IsianPassword label="Password" name="password" autoComplete="current-password" placeholder="Password kamu" value={f.isian.password} onChange={f.ketik('password')} salah={f.salah.password} />
        <Tautan className="lupa" ke="/lupa-password" state={{ email: f.isian.email.trim() }}>Lupa password?</Tautan>
        <Tombol type="submit" lebar sibuk={f.sibuk}>{f.sibuk ? 'Sedang masuk' : 'Masuk'}</Tombol>
      </form>
    </HalamanAkun>
  )
}

export function Daftar() {
  const f = useFormAkun(
    ({ email, password }) => ({
      ...periksaEmail(email),
      ...periksaPasswordBaru(password),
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
      bawah={<p className="pindah">Sudah punya akun? <Tautan ke="/masuk">Masuk</Tautan></p>}
    >
      <form ref={f.form} onSubmit={f.saatKirim} noValidate>
        <IsianTeks label="Email" type="email" name="email" autoComplete="email" placeholder="nama@email.com" value={f.isian.email} onChange={f.ketik('email')} salah={f.salah.email} />
        <IsianPassword label="Password" name="password" autoComplete="new-password" placeholder="Buat password" value={f.isian.password} onChange={f.ketik('password')} salah={f.salah.password} keterangan={`Minimal ${MINIMAL} karakter.`} />
        <Tombol type="submit" lebar sibuk={f.sibuk}>{f.sibuk ? 'Membuat akun' : 'Buat akun'}</Tombol>
      </form>
    </HalamanAkun>
  )
}

const KembaliKeMasuk = () => <p className="pindah"><Tautan ke="/masuk">Kembali ke Masuk</Tautan></p>

// Hitung mundur sebelum link boleh dikirim lagi
function useJeda() {
  const [sisa, setSisa] = useState(0)
  useEffect(() => {
    if (!sisa) return
    const jam = setTimeout(() => setSisa(sisa - 1), 1000)
    return () => clearTimeout(jam)
  }, [sisa])
  return [sisa, () => setSisa(JEDA_KIRIM)]
}

export function LupaPassword() {
  const { state } = useLocation()
  const tampilkan = usePesan()
  const [tujuan, setTujuan] = useState(null) // email yang sudah dikirimi link
  const [sisa, mulaiJeda] = useJeda()

  const f = useFormAkun(
    ({ email }) => ({ ...periksaEmail(email) }),
    async ({ email }) => {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/password-baru` })
      if (!error) {
        if (tujuan) tampilkan('Link dikirim ulang')
        setTujuan(email)
        mulaiJeda()
        return {}
      }
      if (terlaluSering(error)) return { banner: 'terlaluSering' }
      if (gangguan(error)) return { banner: 'koneksiLink' }
      if (error.code === 'validation_failed') return { salah: { email: 'Email ini nggak bisa dipakai. Coba email lain.' } }
      return { banner: 'linkDitolak' }
    },
    { email: state?.email ?? '' },
  )

  if (tujuan) {
    return (
      <HalamanAkun
        judul="Cek email kamu" banner={<TampilBanner jenis={f.banner} />} bawah={<KembaliKeMasuk />}
        keterangan={<>Kalau <b>{tujuan}</b> terdaftar, <span className="utuh">link-nya</span> sudah dikirim. Cek folder spam juga. Pelacak masih versi awal, jadi emailnya bisa saja nggak sampai.</>}
      >
        <Tombol jenis="muda" lebar sibuk={f.sibuk} disabled={sisa > 0} onClick={f.saatKirim}>
          {f.sibuk ? 'Mengirim' : sisa > 0 ? `Kirim ulang dalam ${sisa} detik` : 'Kirim ulang'}
        </Tombol>
      </HalamanAkun>
    )
  }

  return (
    <HalamanAkun
      judul="Lupa password" keterangan="Tulis email akunmu. Link buat bikin password baru dikirim ke situ."
      banner={<TampilBanner jenis={f.banner} />} bawah={<KembaliKeMasuk />}
    >
      <form ref={f.form} onSubmit={f.saatKirim} noValidate>
        <IsianTeks label="Email" type="email" name="email" autoComplete="email" placeholder="nama@email.com" value={f.isian.email} onChange={f.ketik('email')} salah={f.salah.email} />
        <Tombol type="submit" lebar sibuk={f.sibuk}>{f.sibuk ? 'Mengirim' : 'Kirim link'}</Tombol>
      </form>
    </HalamanAkun>
  )
}

// Dibuka dari link di email. Link-nya sekaligus membuat pengguna masuk, jadi tinggal mengganti password.
export function PasswordBaru() {
  const { sesi } = useSesi()
  const pindah = useNavigate()
  const tampilkan = usePesan()
  const [berlaku, setBerlaku] = useState(sedangGantiPassword)

  const f = useFormAkun(
    ({ password }) => ({ ...periksaPasswordBaru(password) }),
    async ({ password }) => {
      const { error } = await supabase.auth.updateUser({ password })
      if (!error) {
        tandaiGantiPassword(false)
        pindah('/', { replace: true })
        tampilkan('Password sudah diganti')
        return {}
      }
      if (terlaluSering(error)) return { banner: 'terlaluSering' }
      if (error.code === 'same_password') return { salah: { password: 'Password ini sama dengan yang lama. Buat yang beda.' } }
      if (error.code === 'weak_password') return { salah: { password: 'Password ini terlalu gampang ditebak. Coba yang lain.' } }
      if (gangguan(error) && error.name !== 'AuthSessionMissingError') return { banner: 'koneksiPassword' }
      tandaiGantiPassword(false)
      setBerlaku(false)
      return {}
    },
  )

  if (sesi === undefined) return null
  if (!berlaku || !sesi) {
    return (
      <HalamanAkun
        tetapTampil judul="Link sudah nggak berlaku" bawah={<KembaliKeMasuk />}
        keterangan="Link ganti password cuma berlaku sebentar. Minta link baru, lalu buka dari emailmu."
      >
        <Tombol lebar ke="/lupa-password">Kirim link baru</Tombol>
      </HalamanAkun>
    )
  }

  return (
    <HalamanAkun tetapTampil judul="Buat password baru" keterangan="Setelah disimpan, kamu langsung masuk." banner={<TampilBanner jenis={f.banner} />}>
      <form ref={f.form} onSubmit={f.saatKirim} noValidate>
        {/* Supaya pengelola password menyimpannya ke akun yang benar */}
        <input type="email" name="email" autoComplete="username" value={sesi.user.email} readOnly hidden />
        <IsianPassword label="Password baru" name="password" autoComplete="new-password" placeholder="Buat password" value={f.isian.password} onChange={f.ketik('password')} salah={f.salah.password} keterangan={`Minimal ${MINIMAL} karakter.`} />
        <Tombol type="submit" lebar sibuk={f.sibuk}>{f.sibuk ? 'Menyimpan' : 'Simpan password'}</Tombol>
      </form>
    </HalamanAkun>
  )
}
