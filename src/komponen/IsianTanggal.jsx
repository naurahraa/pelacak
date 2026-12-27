import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { mingguDalamBulan, namaBulan, tambahBulan, tambahHari, tanggalHariIni, tanggalLengkap, tanggalPanjang } from '../lib/tanggal.js'
import { Kolom } from './Isian.jsx'
import { Melayang } from './Melayang.jsx'
import { Tombol, TombolIkon } from './Tombol.jsx'

const NAMA_HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

// mulai: tanggal sebelum ini tidak bisa dipilih
export function IsianTanggal({ label, nilai, saatUbah, keterangan, salah, mulai }) {
  const [terbuka, setTerbuka] = useState(false)
  const tombol = useRef(null)
  const id = useId()
  const tutup = useCallback((fokus = true) => {
    setTerbuka(false)
    if (fokus) tombol.current?.focus()
  }, [])
  const pilih = (tanggal) => { saatUbah(tanggal); tutup() }

  return (
    <Kolom label={label} salah={salah} keterangan={keterangan} untuk={id} idKeterangan={`${id}-k`}>
      <button
        ref={tombol} id={id} type="button" className={`isian isian--pilih ${nilai ? '' : 'isian--kosong'} ${terbuka ? 'terbuka' : ''}`}
        aria-haspopup="dialog" aria-expanded={terbuka} data-salah={salah ? true : undefined} aria-describedby={salah || keterangan ? `${id}-k` : undefined}
        aria-label={`${label}: ${nilai ? tanggalLengkap(nilai) : 'Pilih tanggal'}`}
        onClick={() => setTerbuka(!terbuka)}
      >
        <span>{nilai ? tanggalLengkap(nilai) : 'Pilih tanggal'}</span>
        <CalendarDays aria-hidden />
      </button>
      {terbuka && (
        <Melayang jangkar={tombol} saatTutup={tutup} className="kalender" role="dialog" aria-label={label}>
          <Kalender nilai={nilai} saatPilih={pilih} mulai={mulai} />
        </Melayang>
      )}
    </Kolom>
  )
}

function Kalender({ nilai, saatPilih, mulai }) {
  const hariIni = tanggalHariIni()
  const terlaluAwal = (h) => Boolean(mulai) && h < mulai
  const [fokus, setFokus] = useState(nilai ?? (terlaluAwal(hariIni) ? mulai : hariIni))
  const [pindahFokus, setPindahFokus] = useState(true)
  const kotak = useRef(null)

  useEffect(() => {
    if (pindahFokus) kotak.current?.querySelector('[tabindex="0"]')?.focus()
  }, [fokus, pindahFokus])

  const gantiBulan = (n) => { setPindahFokus(false); setFokus(tambahBulan(fokus, n)) }
  const saatKetik = (e) => {
    const geser = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    const bulan = { PageUp: -1, PageDown: 1 }[e.key]
    if (!geser && !bulan) return
    e.preventDefault()
    setPindahFokus(true)
    setFokus(geser ? tambahHari(fokus, geser) : tambahBulan(fokus, bulan))
  }

  return (
    <>
      <div className="kalender__bulan">
        <TombolIkon ikon={ChevronLeft} label="Bulan sebelumnya" onClick={() => gantiBulan(-1)} />
        <p aria-live="polite">{namaBulan(fokus)}</p>
        <TombolIkon ikon={ChevronRight} label="Bulan berikutnya" onClick={() => gantiBulan(1)} />
      </div>
      <table ref={kotak} onKeyDown={saatKetik}>
        <thead><tr>{NAMA_HARI.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {mingguDalamBulan(fokus).map((minggu) => (
            <tr key={minggu[0]}>
              {minggu.map((h) => (
                <td key={h}>
                  <button
                    type="button" tabIndex={h === fokus ? 0 : -1} aria-label={tanggalPanjang(h)}
                    aria-pressed={h === nilai} aria-current={h === hariIni ? 'date' : undefined}
                    aria-disabled={terlaluAwal(h) || undefined}
                    className={h.slice(0, 7) === fokus.slice(0, 7) ? '' : 'luar'} onClick={() => { if (!terlaluAwal(h)) saatPilih(h) }}
                  >
                    {Number(h.slice(8))}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {nilai && <Tombol jenis="polos" lebar onClick={() => saatPilih(null)}>Kosongkan tanggal</Tombol>}
    </>
  )
}
