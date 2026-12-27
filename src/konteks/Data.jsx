import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { SesiHabis } from '../lib/gudang.js'
import { JARAK_FOLLOW_UP, urutkan } from '../lib/aturan.js'
import { tambahHari, tanggalHariIni, tanggalPendek } from '../lib/tanggal.js'
import { usePesan } from './Pesan.jsx'

const KonteksData = createContext(null)
export const useData = () => useContext(KonteksData)

// Tanggal hari ini, ikut berganti kalau tab dibiarkan terbuka lewat tengah malam
function useHariIni() {
  const [hariIni, setHariIni] = useState(tanggalHariIni)
  useEffect(() => {
    const cek = () => setHariIni(tanggalHariIni())
    const jam = setInterval(cek, 60000)
    document.addEventListener('visibilitychange', cek)
    return () => { clearInterval(jam); document.removeEventListener('visibilitychange', cek) }
  }, [])
  return hariIni
}

// Setelah satu follow-up dicatat, tombol sejenis dikunci sebentar. Kartu di bawahnya naik ke posisi yang sama,
// jadi klik kedua dari klik dobel bisa kena lamaran lain.
const LAMA_KUNCI = 700

function useKunciSebentar() {
  const [terkunci, setTerkunci] = useState(false)
  const kunci = useRef(null)
  useEffect(() => () => clearTimeout(kunci.current), [])
  const sekali = useCallback((lakukan) => {
    if (kunci.current) return
    kunci.current = setTimeout(() => { kunci.current = null; setTerkunci(false) }, LAMA_KUNCI)
    setTerkunci(true)
    return lakukan()
  }, [])
  return [terkunci, sekali]
}

// jalur: awalan alamat, '' untuk akun asli dan '/contoh' untuk Coba tanpa akun
export function PenyediaData({ gudang, jalur, contoh = false, saatSesiHabis, children }) {
  const [keadaan, setKeadaan] = useState('memuat') // memuat | siap | gagal
  const [lamaran, setLamaran] = useState([])
  const [hariKuliah, setHariKuliah] = useState(null)
  const [terhapus, setTerhapus] = useState([]) // id yang dihapus selama tab ini terbuka
  const hariIni = useHariIni()
  const tampilkan = usePesan()
  const [terkunci, sekali] = useKunciSebentar()

  const cekSesi = useCallback((galat) => {
    if (galat instanceof SesiHabis) saatSesiHabis?.()
    throw galat
  }, [saatSesiHabis])

  const muat = useCallback(async () => {
    setKeadaan('memuat')
    try {
      const data = await gudang.muat().catch(cekSesi)
      setLamaran(data.lamaran)
      setHariKuliah(data.hariKuliah)
      setKeadaan('siap')
    } catch {
      setKeadaan('gagal')
    }
  }, [gudang, cekSesi])

  useEffect(() => { muat() }, [muat])

  const aksi = useMemo(() => {
    const ganti = (baru) => setLamaran((semua) => semua.map((l) => (l.id === baru.id ? baru : l)))

    async function ubah(lama, isi) {
      const baru = await gudang.ubah(lama.id, isi, lama).catch(cekSesi)
      ganti(baru)
      return baru
    }

    // Langsung tampil di layar, lalu dikembalikan kalau ternyata gagal tersimpan
    async function ubahCepat(lama, isi, teks) {
      const kembali = Object.fromEntries(Object.keys(isi).map((k) => [k, lama[k]]))
      ganti({ ...lama, ...isi })
      try {
        const baru = await gudang.ubah(lama.id, isi, lama).catch(cekSesi)
        ganti(baru)
        if (teks) tampilkan(teks, { batalkan: () => ubahCepat(baru, kembali) })
      } catch {
        ganti(lama)
        tampilkan('Belum tersimpan. Cek koneksimu, lalu coba lagi.', { gagal: true })
      }
    }

    return {
      ubah,
      async tambah(isi) {
        const baru = await gudang.tambah(isi).catch(cekSesi)
        setLamaran((semua) => [...semua, baru])
        return baru
      },
      async hapus(l) {
        await gudang.hapus(l.id).catch(cekSesi)
        setTerhapus((id) => [...id, l.id])
        setLamaran((semua) => semua.filter((x) => x.id !== l.id))
      },
      async simpanHariKuliah(hari) {
        await gudang.simpanHariKuliah(hari).catch(cekSesi)
        setHariKuliah(hari)
      },
      sudahFollowUp(l) {
        const berikutnya = tambahHari(tanggalHariIni(), JARAK_FOLLOW_UP)
        return sekali(() => ubahCepat(
          l,
          { tanggal_follow_up: berikutnya, jumlah_follow_up: l.jumlah_follow_up + 1 },
          `Dicatat, berikutnya ${tanggalPendek(berikutnya)}`,
        ))
      },
      tandaiTidakLanjut: (l) => sekali(() => ubahCepat(l, { status: 'tidak_lanjut' }, 'Ditandai Tidak lanjut')),
      hapusAkun: () => gudang.hapusAkun().catch(cekSesi),
    }
  }, [gudang, cekSesi, tampilkan, sekali])

  const nilai = useMemo(
    () => ({ keadaan, lamaran: urutkan(lamaran, hariIni), hariKuliah, terhapus, hariIni, jalur, contoh, terkunci, muat, ...aksi }),
    [keadaan, lamaran, hariKuliah, terhapus, hariIni, jalur, contoh, terkunci, muat, aksi],
  )
  return <KonteksData.Provider value={nilai}>{children}</KonteksData.Provider>
}
