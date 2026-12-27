import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { Melayang } from './Melayang.jsx'

// Dropdown pilih satu, bisa dipakai dengan mouse maupun keyboard.
// rupa: 'filter' (pil di atas daftar) atau 'isian' (kolom di form)
export function Dropdown({ rupa = 'filter', label, tampil, pilihan, nilai, saatPilih, aktif = false, kosong = false }) {
  const [terbuka, setTerbuka] = useState(false)
  const [sorot, setSorot] = useState(0)
  const tombol = useRef(null)
  const daftar = useRef(null)
  const id = useId()

  const tutup = useCallback((fokus = true) => {
    setTerbuka(false)
    if (fokus) tombol.current?.focus()
  }, [])

  const buka = () => {
    setSorot(Math.max(0, pilihan.findIndex((p) => p.id === nilai)))
    setTerbuka(true)
  }

  useEffect(() => { if (terbuka) daftar.current?.focus() }, [terbuka])

  const pilih = (p) => { saatPilih(p.id); tutup() }

  const saatKetik = (e) => {
    const geser = { ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (geser) { e.preventDefault(); setSorot((s) => (s + geser + pilihan.length) % pilihan.length) }
    else if (e.key === 'Home') { e.preventDefault(); setSorot(0) }
    else if (e.key === 'End') { e.preventDefault(); setSorot(pilihan.length - 1) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pilih(pilihan[sorot]) }
    else if (e.key === 'Tab') setTerbuka(false)
  }

  return (
    <>
      <button
        ref={tombol} type="button" id={`${id}-tombol`}
        className={`${rupa === 'filter' ? 'filter' : 'isian isian--pilih'} ${aktif ? 'filter--aktif' : ''} ${terbuka ? 'terbuka' : ''} ${kosong ? 'isian--kosong' : ''}`}
        aria-haspopup="listbox" aria-expanded={terbuka} aria-label={`${label}: ${tampil}`}
        onClick={() => (terbuka ? tutup() : buka())}
        onKeyDown={(e) => { if (e.key === 'ArrowDown' && !terbuka) { e.preventDefault(); buka() } }}
      >
        <span>{rupa === 'filter' ? `${label}: ${tampil}` : tampil}</span>
        <ChevronDown aria-hidden />
      </button>
      {terbuka && (
        <Melayang jangkar={tombol} saatTutup={tutup} selebarJangkar={rupa === 'isian'} className="menu">
          <ul ref={daftar} role="listbox" tabIndex={-1} aria-label={label} aria-activedescendant={`${id}-${sorot}`} onKeyDown={saatKetik}>
            {pilihan.map((p, i) => (
              <li
                key={String(p.id)} id={`${id}-${i}`} role="option" aria-selected={p.id === nilai}
                className={`menu__item ${p.id === nilai ? 'menu__item--terpilih' : ''} ${i === sorot ? 'menu__item--sorot' : ''}`}
                onPointerEnter={() => setSorot(i)} onClick={() => pilih(p)}
              >
                <span>{p.label}</span>
                {p.id === nilai && <Check aria-hidden />}
              </li>
            ))}
          </ul>
        </Melayang>
      )}
    </>
  )
}
