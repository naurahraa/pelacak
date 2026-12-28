import { useId, useState } from 'react'
import { Eye, EyeOff, Square, SquareCheck } from 'lucide-react'

// Bungkus label, isian, dan keterangan atau pesan salah di bawahnya
export function Kolom({ label, salah, keterangan, untuk, idKeterangan, children, className = '' }) {
  return (
    <div className={`kolom ${salah ? 'kolom--salah' : ''} ${className}`}>
      <label className="kolom__label" htmlFor={untuk}>{label}</label>
      {children}
      {(salah || keterangan) && <p className="kolom__keterangan" id={idKeterangan}>{salah || keterangan}</p>}
    </div>
  )
}

export function IsianTeks({ label, salah, keterangan, akhiran, className, tandai, ...sisa }) {
  const id = useId()
  return (
    <Kolom label={label} salah={typeof salah === 'string' ? salah : ''} keterangan={keterangan} untuk={id} idKeterangan={`${id}-k`} className={`${className ?? ''} ${tandai ? 'kolom--salah' : ''}`}>
      <div className="isian">
        <input id={id} aria-invalid={Boolean(salah || tandai) || undefined} aria-describedby={salah || keterangan ? `${id}-k` : undefined} {...sisa} />
        {akhiran}
      </div>
    </Kolom>
  )
}

export function IsianPassword(props) {
  const [terlihat, setTerlihat] = useState(false)
  const Ikon = terlihat ? EyeOff : Eye
  return (
    <IsianTeks
      {...props} type={terlihat ? 'text' : 'password'} autoCapitalize="none" spellCheck={false}
      akhiran={
        <button type="button" className="isian__ikon" aria-label={terlihat ? 'Sembunyikan password' : 'Tampilkan password'} onClick={() => setTerlihat(!terlihat)}>
          <Ikon aria-hidden />
        </button>
      }
    />
  )
}

export function AreaTeks({ label, keterangan, className, ...sisa }) {
  const id = useId()
  return (
    <Kolom label={label} keterangan={keterangan} untuk={id} idKeterangan={`${id}-k`} className={className}>
      <textarea id={id} className="isian isian--area" aria-describedby={keterangan ? `${id}-k` : undefined} {...sisa} />
    </Kolom>
  )
}

export function Centang({ label, dicentang, saatUbah }) {
  const Ikon = dicentang ? SquareCheck : Square
  return (
    <label className={`centang ${dicentang ? 'centang--aktif' : ''}`}>
      <input type="checkbox" checked={dicentang} onChange={(e) => saatUbah(e.target.checked)} />
      <Ikon aria-hidden />
      <span>{label}</span>
    </label>
  )
}

// Deretan pilihan berbentuk pil. Bisa pilih satu (banyak=false) atau beberapa.
export function PilihanPil({ label, sembunyikanLabel, pilihan, nilai, saatUbah, banyak = false, rata = false }) {
  const id = useId()
  const dipilih = (p) => (banyak ? nilai.includes(p.id) : nilai === p.id)
  const ubah = (p) => saatUbah(banyak ? (dipilih(p) ? nilai.filter((n) => n !== p.id) : [...nilai, p.id]) : p.id)
  return (
    <fieldset className="kolom">
      <legend className={sembunyikanLabel ? 'hanya-pembaca' : 'kolom__label'}>{label}</legend>
      <div className={`pil-deret ${rata ? 'pil-deret--rata' : ''}`}>
        {pilihan.map((p) => (
          <label key={p.id} className="pil">
            <input type={banyak ? 'checkbox' : 'radio'} name={id} checked={dipilih(p)} onChange={() => ubah(p)} aria-label={p.nama ?? p.label} />
            <span>{p.pendek ?? p.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
