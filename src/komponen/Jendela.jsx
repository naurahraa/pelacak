import { useEffect, useId, useRef } from 'react'
import { ChevronLeft, X } from 'lucide-react'
import { TombolIkon } from './Tombol.jsx'

// Jendela di tengah layar. Memakai <dialog>, jadi fokus keyboard tidak lari ke belakangnya.
// kembali: di mobile, tombol X diganti tombol kembali dengan tulisan ini.
// bolehTutup=false menahan semua cara menutup (X, Esc, klik di luar, tombol kembali), misalnya saat sedang menyimpan.
export function Jendela({ judul, saatTutup, bolehTutup = true, tombolTutup = true, kembali, className = '', children, ...sisa }) {
  const dialog = useRef(null)
  const id = useId()
  const tutup = () => { if (bolehTutup) saatTutup() }

  useEffect(() => {
    const d = dialog.current
    d.showModal()
    d.querySelector('[data-fokus]')?.focus()
    return () => d.close()
  }, [])

  return (
    <dialog
      ref={dialog} className={`jendela ${className}`} aria-labelledby={id} {...sisa}
      // Chrome memaksa jendela tertutup kalau Esc ditekan dua kali, jadi Esc diurus sendiri di sini
      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); tutup() } }}
      // Tombol kembali Android. Kalau browser memaksa menutup, diurus onClose supaya tidak jalan dua kali.
      onCancel={(e) => { if (!e.cancelable) return; e.preventDefault(); tutup() }}
      // Ditutup paksa oleh browser: dibuka lagi dulu, lalu ditutup lewat jalur yang biasa.
      onClose={() => {
        if (!dialog.current || dialog.current.open) return
        dialog.current.showModal()
        tutup()
      }}
      onPointerDown={(e) => { if (e.target === dialog.current) tutup() }}
    >
      <div className="jendela__isi">
        {kembali && <button type="button" className="kembali" onClick={tutup}><ChevronLeft aria-hidden />{kembali}</button>}
        <header className="jendela__kepala">
          <h2 id={id}>{judul}</h2>
          {tombolTutup && !kembali && <TombolIkon ikon={X} label="Tutup" onClick={tutup} />}
        </header>
        {children}
      </div>
    </dialog>
  )
}
