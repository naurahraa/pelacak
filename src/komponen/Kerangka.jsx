import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router'
import { Briefcase, GraduationCap, House, Info, LogOut, Menu, Plus, UserX, X } from 'lucide-react'
import { HARI_KERJA } from '../lib/aturan.js'
import { useLayarKecil } from '../lib/layar.js'
import { useData } from '../konteks/Data.jsx'
import { TempatPesan, usePesan } from '../konteks/Pesan.jsx'
import { FormLamaran } from './FormLamaran.jsx'
import { JendelaPesan } from './JendelaPesan.jsx'
import { JendelaHariKuliah, KonfirmasiHapus, KonfirmasiHapusAkun } from './JendelaKecil.jsx'
import { Melayang } from './Melayang.jsx'
import { Tombol, TombolIkon } from './Tombol.jsx'

function ringkasHari(hari) {
  if (!hari?.length) return 'Belum ada'
  if (hari.length > 2) return `${hari.length} hari`
  return HARI_KERJA.filter((h) => hari.includes(h.id)).map((h) => h.pendek).join(', ')
}

// Nama Pelacak di kiri atas, kembali ke Beranda
function Merek() {
  const { jalur } = useData()
  return <Link to={jalur || '/'} className="merek merek--tautan" aria-label="Pelacak, ke Beranda">Pelacak</Link>
}

// Isi navigasi yang sama untuk sidebar desktop dan menu mobile
function TautanHalaman() {
  const { jalur } = useData()
  return (
    <>
      <NavLink to={jalur || '/'} end className="sidebar__item"><House aria-hidden />Beranda</NavLink>
      <NavLink to={`${jalur}/lamaran`} className="sidebar__item"><Briefcase aria-hidden />Lamaran</NavLink>
    </>
  )
}

function TombolHariKuliah({ saatKlik }) {
  const { hariKuliah, keadaan } = useData()
  return (
    <button type="button" className="sidebar__item sidebar__hari" disabled={keadaan !== 'siap'} onClick={saatKlik}>
      <GraduationCap aria-hidden />Hari kuliah
      {keadaan === 'siap' && <span className="sidebar__nilai">{ringkasHari(hariKuliah)}</span>}
    </button>
  )
}

function MenuAkun({ email, saatKeluar, saatHapusAkun }) {
  const { contoh } = useData()
  const [terbuka, setTerbuka] = useState(false)
  const tombol = useRef(null)
  const tutup = useCallback((fokus) => {
    setTerbuka(false)
    if (fokus) tombol.current?.focus()
  }, [])
  return (
    <>
      <button ref={tombol} type="button" className="akun" aria-label="Akun" aria-haspopup="menu" aria-expanded={terbuka} onClick={() => setTerbuka(!terbuka)}>
        {email[0].toUpperCase()}
      </button>
      {terbuka && (
        <Melayang jangkar={tombol} saatTutup={tutup} rata="kanan" className="menu" role="menu">
          <p className="menu__akun">{email}</p>
          <button type="button" role="menuitem" className="menu__item" autoFocus onClick={saatKeluar}>
            <LogOut aria-hidden />{contoh ? 'Keluar dari contoh' : 'Keluar'}
          </button>
          {!contoh && (
            <button type="button" role="menuitem" className="menu__item menu__item--bahaya" onClick={() => { setTerbuka(false); saatHapusAkun() }}>
              <UserX aria-hidden />Hapus akun
            </button>
          )}
        </Melayang>
      )}
    </>
  )
}

function KepalaDesktop({ email, saatKeluar, saatHapusAkun, saatTambah, saatHariKuliah }) {
  const { jalur, keadaan } = useData()
  const { pathname } = useLocation()
  return (
    <>
      <aside className="sidebar">
        <Merek />
        <nav aria-label="Navigasi utama"><TautanHalaman /></nav>
        <TombolHariKuliah saatKlik={saatHariKuliah} />
      </aside>
      <header className="top-bar">
        <p className="top-bar__judul">{pathname.startsWith(`${jalur}/lamaran`) ? 'Lamaran' : 'Beranda'}</p>
        <Tombol jenis="muda" ikon={Plus} disabled={keadaan !== 'siap'} onClick={saatTambah}>Tambah lamaran</Tombol>
        <MenuAkun email={email} saatKeluar={saatKeluar} saatHapusAkun={saatHapusAkun} />
      </header>
    </>
  )
}

function KepalaMobile({ email, saatKeluar, saatHapusAkun, saatTambah, saatHariKuliah }) {
  const { contoh, keadaan } = useData()
  const { key } = useLocation()
  const [terbuka, setTerbuka] = useState(false)
  const tombol = useRef(null)

  useEffect(() => { setTerbuka(false) }, [key])
  useEffect(() => {
    if (!terbuka) return
    const tutup = (e) => {
      if (e.key !== 'Escape') return
      setTerbuka(false)
      tombol.current?.querySelector('button:last-child')?.focus()
    }
    document.addEventListener('keydown', tutup)
    return () => document.removeEventListener('keydown', tutup)
  }, [terbuka])

  return (
    <header className="navbar" ref={tombol}>
      <Merek />
      <Tombol jenis="muda" ikon={Plus} aria-label="Tambah lamaran" disabled={keadaan !== 'siap'} onClick={saatTambah}>Tambah</Tombol>
      <TombolIkon ikon={terbuka ? X : Menu} label={terbuka ? 'Tutup menu' : 'Buka menu'} aria-expanded={terbuka} onClick={() => setTerbuka(!terbuka)} />
      {terbuka && (
        <>
          <div className="menu-mobile__latar" onClick={() => setTerbuka(false)} />
          <div className="menu-mobile">
            <nav aria-label="Navigasi utama"><TautanHalaman /></nav>
            <TombolHariKuliah saatKlik={() => { setTerbuka(false); saatHariKuliah() }} />
            <div className="menu-mobile__akun">
              <p>{email}</p>
              <button type="button" className="sidebar__item" onClick={saatKeluar}><LogOut aria-hidden />{contoh ? 'Keluar dari contoh' : 'Keluar'}</button>
              {!contoh && (
                <button type="button" className="sidebar__item sidebar__item--bahaya" onClick={() => { setTerbuka(false); saatHapusAkun() }}><UserX aria-hidden />Hapus akun</button>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  )
}

// Halaman baru mulai dari atas. Tombol kembali mengembalikan ke posisi gulungan semula.
function useIngatGulungan() {
  const { key, pathname } = useLocation()
  const jenis = useNavigationType()
  const posisi = useRef(new Map())
  const halaman = useRef(pathname)
  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'
    if (jenis === 'POP') window.scrollTo(0, posisi.current.get(key) ?? 0)
    else if (halaman.current !== pathname) window.scrollTo(0, 0)
    halaman.current = pathname
    const catat = () => posisi.current.set(key, window.scrollY)
    catat()
    window.addEventListener('scroll', catat, { passive: true })
    return () => window.removeEventListener('scroll', catat)
  }, [key, pathname, jenis])
}

// Menutup jendela berarti mundur satu langkah. Browser baru mundur sesaat setelah diminta, jadi ketukan dobel
// diabaikan selama masih mundur, atau kalau sudah mundur tapi layarnya belum berganti.
// Tanpa ini, ketukan dobel mundur dua langkah dan keluar dari detail lamaran.
function useMundurSekali() {
  const pindah = useNavigate()
  const { key } = useLocation()
  const sedangMundur = useRef(false)
  const yangTampil = useRef('')
  useLayoutEffect(() => { yangTampil.current = JSON.stringify(history.state) }, [key])
  return useCallback(() => {
    if (sedangMundur.current || JSON.stringify(history.state) !== yangTampil.current) return
    sedangMundur.current = true
    window.addEventListener('popstate', () => { sedangMundur.current = false }, { once: true })
    pindah(-1)
  }, [pindah])
}

// Kerangka halaman setelah masuk: navigasi, isi, dan jendela form.
// Jendela yang terbuka dicatat di riwayat browser, jadi tombol kembali menutup jendelanya dulu.
export function Kerangka({ email, saatKeluar, saatAkunTerhapus }) {
  const { jalur, contoh, keadaan, lamaran } = useData()
  const tampilkan = usePesan()
  const pindah = useNavigate()
  const { pathname, search, state } = useLocation()
  const kecil = useLayarKecil()
  const jendela = keadaan === 'siap' ? state?.jendela : undefined
  const pilihan = lamaran.find((l) => l.id === state?.id)
  const alamat = pathname + search

  const tutup = useMundurSekali()
  const buka = useMemo(() => {
    const ke = (jendela, id) => () => pindah(alamat, { state: { jendela, id } })
    return { tambah: ke('tambah'), hariKuliah: ke('hari'), hapusAkun: ke('hapus-akun'), ubah: (l) => ke('ubah', l.id)(), pesan: (l) => ke('pesan', l.id)() }
  }, [pindah, alamat])

  useIngatGulungan()

  const saatTersimpan = (l, baru) => {
    const tujuan = `${jalur}/lamaran/${l.id}`
    if (pathname === tujuan) tutup()
    else pindah(tujuan, { replace: true })
    tampilkan(baru ? 'Lamaran tersimpan' : 'Perubahan tersimpan')
  }
  const saatTerhapus = () => {
    pindah(`${jalur}/lamaran`, { replace: true })
    tampilkan('Lamaran dihapus')
  }

  const Kepala = kecil ? KepalaMobile : KepalaDesktop
  return (
    <div className="kerangka">
      <Kepala email={email} saatKeluar={saatKeluar} saatHapusAkun={buka.hapusAkun} saatTambah={buka.tambah} saatHariKuliah={buka.hariKuliah} />
      {contoh && (
        <aside className="bar-contoh" aria-label="Mode contoh">
          <Info aria-hidden />
          <p>Ini data contoh. Perubahanmu hilang kalau halaman ditutup.</p>
          <Tombol jenis="polos" ke="/daftar">Buat akun</Tombol>
        </aside>
      )}
      <main className="isi"><Outlet context={buka} /></main>
      <TempatPesan />
      {jendela === 'tambah' && <FormLamaran lamaran={null} saatTutup={tutup} saatTersimpan={saatTersimpan} />}
      {jendela === 'ubah' && pilihan && (
        <FormLamaran
          key={pilihan.id} lamaran={pilihan} saatTutup={tutup} saatTersimpan={saatTersimpan}
          saatHapus={() => pindah(alamat, { replace: true, state: { jendela: 'hapus', id: pilihan.id } })}
        />
      )}
      {jendela === 'hapus' && pilihan && <KonfirmasiHapus lamaran={pilihan} saatTutup={tutup} saatTerhapus={saatTerhapus} />}
      {jendela === 'pesan' && pilihan && <JendelaPesan lamaran={pilihan} saatTutup={tutup} />}
      {jendela === 'hari' && <JendelaHariKuliah saatTutup={tutup} />}
      {jendela === 'hapus-akun' && !contoh && <KonfirmasiHapusAkun email={email} saatTutup={tutup} saatTerhapus={saatAkunTerhapus} />}
    </div>
  )
}
