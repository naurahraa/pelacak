import { useEffect, useId, useRef } from 'react'
import { ChevronLeft, X } from 'lucide-react'
import { TombolIkon } from './Tombol.jsx'

// Jendela di tengah layar. Memakai <dialog>, jadi fokus keyboard tidak lari ke belakangnya.
// kembali: di mobile, tombol X diganti tombol kembali dengan tulisan ini.
// bolehTutup=false menahan Esc, klik di luar, dan tombol kembali Android, misalnya saat sedang menyimpan.
export function Jendela({ judul, saatTutup, bolehTutup = true, tombolTutup = true, kembali, className = '', children, ...sisa }) {
  const dialog = useRef(null)
  const id = useId()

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
      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); if (bolehTutup) saatTutup() } }}
      // Tombol kembali Android. Kalau browser memaksa menutup, diurus onClose supaya tidak jalan dua kali.
      onCancel={(e) => { if (!e.cancelable) return; e.preventDefault(); if (bolehTutup) saatTutup() }}
      // Ditutup paksa oleh browser: dibuka lagi dulu, lalu ditutup lewat jalur yang biasa.
      onClose={() => {
        if (!dialog.current || dialog.current.open) return
        dialog.current.showModal()
        if (bolehTutup) saatTutup()
      }}
      onPointerDown={(e) => { if (e.target === dialog.current && bolehTutup) saatTutup() }}
    >
      <div className="jendela__isi">
        {kembali && <button type="button" className="kembali" onClick={saatTutup}><ChevronLeft aria-hidden />{kembali}</button>}
        <header className="jendela__kepala">
          <h2 id={id}>{judul}</h2>
          {tombolTutup && !kembali && <TombolIkon ikon={X} label="Tutup" onClick={saatTutup} />}
        </header>
        {children}
      </div>
    </dialog>
  )
}
