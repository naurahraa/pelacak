import { useEffect, useRef, useState } from 'react'
import { useBlocker, useLocation } from 'react-router'
import { Trash, WifiOff } from 'lucide-react'
import { HARI_KERJA, SISTEM_KERJA, STATUS, labelSistemKerja, labelStatus, rupiah } from '../lib/aturan.js'
import { dataDari, gantiStatus, isianDari, isianKosong, periksa } from '../lib/isian.js'
import { useLayarKecil } from '../lib/layar.js'
import { useData } from '../konteks/Data.jsx'
import { AreaTeks, Centang, IsianTeks, Kolom, PilihanPil } from './Isian.jsx'
import { IsianTanggal } from './IsianTanggal.jsx'
import { Dropdown } from './Dropdown.jsx'
import { Jendela } from './Jendela.jsx'
import { KonfirmasiBuang } from './JendelaKecil.jsx'
import { Banner } from './Tanda.jsx'
import { Tombol } from './Tombol.jsx'

const hanyaAngka = (teks) => teks.replace(/\D/g, '').replace(/^0+(?=\d)/, '')

// Kolom angka dengan centang "Belum tahu" di sebelahnya
function IsianAngka({ label, contoh, nilai, tampil, salah, belumTahu, saatUbah, saatBelumTahu }) {
  const [diketik, setDiketik] = useState(false)
  return (
    <div className="isian-angka">
      <IsianTeks
        label={label} salah={salah} inputMode="numeric" placeholder={contoh} autoComplete="off" disabled={belumTahu}
        value={belumTahu ? 'Belum tahu' : nilai === '' || diketik ? nilai : tampil(nilai)}
        onFocus={() => setDiketik(true)} onBlur={() => setDiketik(false)} onChange={(e) => saatUbah(hanyaAngka(e.target.value))}
      />
      <Centang label="Belum tahu" dicentang={belumTahu} saatUbah={saatBelumTahu} />
    </div>
  )
}

// Isian yang belum disimpan dititipkan di tab ini, supaya tidak hilang kalau halamannya dimuat ulang.
// Titipannya dihapus begitu form ditutup atau disimpan.
function useIsian(awal) {
  const kunci = `pelacak-isian-${useLocation().key}`
  const [isian, setIsian] = useState(() => {
    try {
      return { ...awal, ...JSON.parse(sessionStorage.getItem(kunci)) }
    } catch {
      return awal
    }
  })
  useEffect(() => {
    try { sessionStorage.setItem(kunci, JSON.stringify(isian)) } catch { /* penyimpanan browser dimatikan */ }
  }, [kunci, isian])
  useEffect(() => () => {
    try { sessionStorage.removeItem(kunci) } catch { /* penyimpanan browser dimatikan */ }
  }, [kunci])
  return [isian, setIsian]
}

// Tanda otomatis bukan isian pengguna, jadi tidak ikut dibandingkan
const isinya = ({ tanggalOtomatis, ...isian }) => JSON.stringify(isian)

const PILIHAN_SISTEM = [...SISTEM_KERJA, { id: null, label: 'Belum tahu' }]

// Dipakai untuk menambah (lamaran kosong) dan mengubah lamaran
export function FormLamaran({ lamaran, saatTutup, saatTersimpan, saatHapus }) {
  const { tambah, ubah, hariIni } = useData()
  const kecil = useLayarKecil()
  const [awal] = useState(() => (lamaran ? isianDari(lamaran) : isianKosong(hariIni)))
  const [isian, setIsian] = useIsian(awal)
  const [salah, setSalah] = useState({})
  const [keadaan, setKeadaan] = useState('isi') // isi | menyimpan | gagal
  const form = useRef(null)
  const banner = useRef(null)
  const menyimpan = keadaan === 'menyimpan'
  const berubah = isinya(isian) !== isinya(awal)
  // Semua cara menutup form (Batal, X, Esc, tombol kembali) ditahan dulu kalau isiannya sudah berubah
  const bolehPergi = useRef(false)
  const tahan = useBlocker(({ currentLocation, nextLocation }) => berubah && !bolehPergi.current && currentLocation.key !== nextLocation.key)

  const atur = (kolom) => (nilai) => {
    setIsian((i) => ({ ...i, [kolom]: nilai }))
    setSalah((s) => (s[kolom] ? { ...s, [kolom]: undefined } : s))
  }
  const aturStatus = (status) => setIsian((i) => gantiStatus(i, status, hariIni))
  const aturTanggalKirim = (tanggal) => {
    setIsian((i) => ({ ...i, tanggal_kirim: tanggal, tanggalOtomatis: false }))
    setSalah((s) => ({ ...s, tanggal_follow_up: undefined }))
  }
  const ketik = (kolom) => (e) => atur(kolom)(e.target.value)

  async function simpan(e) {
    e.preventDefault()
    if (menyimpan) return
    const temuan = periksa(isian)
    setSalah(temuan)
    if (Object.keys(temuan).length) {
      requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"], [data-salah]')?.focus())
      return
    }
    setKeadaan('menyimpan')
    try {
      const data = dataDari(isian)
      const hasil = lamaran ? await ubah(lamaran, data) : await tambah(data)
      bolehPergi.current = true
      saatTersimpan(hasil, !lamaran)
    } catch {
      setKeadaan('gagal')
      requestAnimationFrame(() => banner.current?.scrollIntoView({ block: 'center' }))
    }
  }

  const pesanGagal = keadaan === 'gagal' && (
    <div ref={banner}>
      <Banner rupa="bahaya" ikon={WifiOff} judul="Belum tersimpan" role="alert">Cek koneksi internetmu, lalu coba lagi. Isianmu masih ada.</Banner>
    </div>
  )
  const tombolSimpan = (
    <Tombol type="submit" lebar={kecil} sibuk={menyimpan}>{menyimpan ? 'Menyimpan' : lamaran ? 'Simpan perubahan' : 'Simpan lamaran'}</Tombol>
  )
  const tombolHapus = lamaran && (
    <Tombol jenis="bahaya-polos" lebar={kecil} ikon={Trash} disabled={menyimpan} onClick={() => { bolehPergi.current = true; saatHapus() }}>Hapus lamaran</Tombol>
  )

  return (
    <>
      <Jendela judul={lamaran ? 'Ubah lamaran' : 'Tambah lamaran'} kembali={kecil ? 'Batal' : undefined} className="jendela--form" saatTutup={saatTutup} bolehTutup={!menyimpan}>
        <form className="form" onSubmit={simpan} noValidate>
          <div className="form__isi" ref={form} inert={menyimpan}>
            {!kecil && pesanGagal}
            <div className="form__baris">
              <IsianTeks label="Perusahaan (wajib)" placeholder="Nama perusahaan" maxLength={120} autoComplete="off" data-fokus={kecil ? undefined : true} value={isian.perusahaan} onChange={ketik('perusahaan')} salah={salah.perusahaan} />
              <IsianTeks label="Posisi (wajib)" placeholder="Contoh: UI/UX Intern" maxLength={120} autoComplete="off" value={isian.posisi} onChange={ketik('posisi')} salah={salah.posisi} />
            </div>
            {kecil ? (
              <Kolom label="Status (wajib)">
                <Dropdown rupa="isian" label="Status" pilihan={STATUS} nilai={isian.status} tampil={labelStatus(isian.status)} saatPilih={aturStatus} />
              </Kolom>
            ) : <PilihanPil label="Status (wajib)" pilihan={STATUS} nilai={isian.status} saatUbah={aturStatus} />}
            {kecil ? <div className="form__pembuka"><h3>Info tambahan</h3><p>Boleh diisi nanti.</p></div> : <h3>Info tambahan, boleh diisi nanti</h3>}
            <div className="form__baris">
              <IsianTeks label="Link lowongan" type="url" inputMode="url" placeholder="https://" maxLength={2000} autoComplete="off" value={isian.link} onChange={ketik('link')} salah={salah.link} />
              <IsianTanggal label="Tanggal kirim" nilai={isian.tanggal_kirim} saatUbah={aturTanggalKirim} />
            </div>
            <div className="form__baris">
              <IsianAngka
                label="Uang saku per bulan" contoh="Rp" nilai={isian.uang_saku} tampil={rupiah} salah={salah.uang_saku}
                belumTahu={isian.uangBelumTahu} saatUbah={atur('uang_saku')} saatBelumTahu={atur('uangBelumTahu')}
              />
              <IsianAngka
                label="Durasi" contoh="Jumlah bulan" nilai={isian.durasi} tampil={(n) => `${n} bulan`} salah={salah.durasi}
                belumTahu={isian.durasiBelumTahu} saatUbah={atur('durasi')} saatBelumTahu={atur('durasiBelumTahu')}
              />
            </div>
            <div className="form__baris">
              <Kolom label="Sistem kerja">
                <Dropdown
                  rupa="isian" label="Sistem kerja" pilihan={PILIHAN_SISTEM} nilai={isian.sistemDipilih ? isian.sistem_kerja : undefined} kosong={!isian.sistemDipilih}
                  tampil={isian.sistemDipilih ? labelSistemKerja(isian.sistem_kerja) ?? 'Belum tahu' : 'Pilih sistem kerja'}
                  saatPilih={(id) => setIsian((i) => ({ ...i, sistem_kerja: id, sistemDipilih: true }))}
                />
              </Kolom>
              <PilihanPil label="Hari masuk" pilihan={HARI_KERJA} nilai={isian.hari_masuk} saatUbah={atur('hari_masuk')} banyak rata />
            </div>
            <div className="form__baris">
              <IsianTanggal label="Tanggal follow-up" nilai={isian.tanggal_follow_up} saatUbah={atur('tanggal_follow_up')} mulai={isian.tanggal_kirim} salah={salah.tanggal_follow_up} keterangan="Kosongkan biar otomatis 7 hari setelah dikirim." />
              <AreaTeks label="Catatan" placeholder="Tulis catatan" maxLength={5000} value={isian.catatan} onChange={ketik('catatan')} />
            </div>
          </div>
          {kecil ? (
            <footer className="form__tombol">{pesanGagal}{tombolSimpan}{tombolHapus}</footer>
          ) : (
            <footer className="form__tombol">
              {tombolHapus}
              <span className="pemisah" />
              <Tombol jenis="muda" disabled={menyimpan} onClick={saatTutup}>Batal</Tombol>
              {tombolSimpan}
            </footer>
          )}
        </form>
      </Jendela>
      {tahan.state === 'blocked' && <KonfirmasiBuang lamaran={lamaran} saatLanjutIsi={() => tahan.reset()} saatBuang={() => tahan.proceed()} />}
    </>
  )
}
