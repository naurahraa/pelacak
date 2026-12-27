import { Bookmark, CalendarDays, CalendarX, Check, CircleQuestionMark, Clock, MessagesSquare, Send, X } from 'lucide-react'
import { labelStatus } from '../lib/aturan.js'

const IKON_STATUS = { disimpan: Bookmark, dikirim: Send, interview: MessagesSquare, diterima: Check, tidak_lanjut: X }

export function ChipStatus({ status }) {
  const Ikon = IKON_STATUS[status]
  return (
    <span className={`chip-status chip-status--${status}`}>
      <Ikon aria-hidden absoluteStrokeWidth />
      {labelStatus(status)}
    </span>
  )
}

const IKON_TANDA = { 'follow-up': Clock, bentrok: CalendarX, 'belum-jelas': CircleQuestionMark, jadwal: CalendarDays }

export function Tanda({ jenis, children }) {
  const Ikon = IKON_TANDA[jenis]
  return (
    <span className={`tanda tanda--${jenis}`}>
      <Ikon aria-hidden absoluteStrokeWidth />
      {children}
    </span>
  )
}

// rupa: biasa | bahaya | peringatan | berhasil
export function Banner({ rupa = 'biasa', ikon: Ikon, judul, children, ...sisa }) {
  return (
    <div className={`banner banner--${rupa}`} {...sisa}>
      <Ikon aria-hidden />
      <div>
        <p className="banner__judul">{judul}</p>
        <p className="banner__teks">{children}</p>
      </div>
    </div>
  )
}
