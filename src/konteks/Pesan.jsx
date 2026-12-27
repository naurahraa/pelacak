import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Check, WifiOff } from 'lucide-react'

const KonteksPesan = createContext(null)
export const usePesan = () => useContext(KonteksPesan).tampilkan

const LAMA = 6000

// Pesan singkat di bawah layar, misalnya "Lamaran tersimpan"
export function PenyediaPesan({ children }) {
  const [pesan, setPesan] = useState(null)
  const tampilkan = useCallback((teks, pilihan = {}) => setPesan(teks ? { teks, ...pilihan, kunci: Date.now() } : null), [])
  return <KonteksPesan.Provider value={{ pesan, tampilkan }}>{children}</KonteksPesan.Provider>
}

export function TempatPesan() {
  const { pesan, tampilkan } = useContext(KonteksPesan)
  const [ditahan, setDitahan] = useState(false)
  const waktu = useRef()

  useEffect(() => {
    if (!pesan || ditahan) return
    waktu.current = setTimeout(() => tampilkan(null), LAMA)
    return () => clearTimeout(waktu.current)
  }, [pesan, ditahan, tampilkan])

  return (
    <div className="tempat-pesan" role="status">
      {pesan && (
        <div
          className="pesan" key={pesan.kunci}
          onMouseEnter={() => setDitahan(true)} onMouseLeave={() => setDitahan(false)}
          onFocus={() => setDitahan(true)} onBlur={() => setDitahan(false)}
        >
          {pesan.gagal ? <WifiOff aria-hidden /> : <Check aria-hidden />}
          <span>{pesan.teks}</span>
          {pesan.batalkan && (
            <button
              type="button" className="pesan__tombol"
              onClick={() => { setDitahan(false); tampilkan(null); pesan.batalkan() }}
            >
              Batalkan
            </button>
          )}
        </div>
      )}
    </div>
  )
}
