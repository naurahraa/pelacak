import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

const JARAK = 8

// Kotak yang mengambang di dekat tombolnya: menu, dropdown, kalender.
// Muncul di bawah tombol, atau di atasnya kalau di bawah tidak cukup.
export function Melayang({ jangkar, saatTutup, rata = 'kiri', selebarJangkar = false, className = '', children, ...sisa }) {
  const kotak = useRef(null)

  useLayoutEffect(() => {
    const atur = () => {
      const j = jangkar.current?.getBoundingClientRect()
      const k = kotak.current
      if (!j || !k) return
      if (selebarJangkar) k.style.width = `${j.width}px`
      const lebar = k.offsetWidth
      const tinggi = k.offsetHeight
      const muatBawah = j.bottom + JARAK + tinggi <= window.innerHeight - JARAK
      const muatAtas = j.top - JARAK - tinggi >= JARAK
      const atas = muatBawah ? j.bottom + JARAK : muatAtas ? j.top - JARAK - tinggi : Math.max(JARAK, window.innerHeight - tinggi - JARAK)
      const kiri = rata === 'kanan' ? j.right - lebar : j.left
      k.style.top = `${atas}px`
      k.style.left = `${Math.max(JARAK, Math.min(kiri, window.innerWidth - lebar - JARAK))}px`
    }
    atur()
    window.addEventListener('resize', atur)
    window.addEventListener('scroll', atur, true)
    return () => { window.removeEventListener('resize', atur); window.removeEventListener('scroll', atur, true) }
  }, [jangkar, rata, selebarJangkar])

  useEffect(() => {
    const klik = (e) => {
      if (!kotak.current?.contains(e.target) && !jangkar.current?.contains(e.target)) saatTutup(false)
    }
    const tombol = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      saatTutup(true)
    }
    document.addEventListener('pointerdown', klik)
    document.addEventListener('keydown', tombol, true)
    return () => { document.removeEventListener('pointerdown', klik); document.removeEventListener('keydown', tombol, true) }
  }, [jangkar, saatTutup])

  // Ditaruh di luar bagian yang menggulung, tapi tetap di dalam jendela kalau tombolnya di jendela
  return createPortal(
    <div ref={kotak} className={`melayang ${className}`} {...sisa}>
      {children}
    </div>,
    jangkar.current?.closest('dialog') ?? document.body,
  )
}
