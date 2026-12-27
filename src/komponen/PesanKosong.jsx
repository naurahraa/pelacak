export function PesanKosong({ ikon: Ikon, judul, keterangan, besar = false, children }) {
  const Judul = besar ? 'h1' : 'h2'
  return (
    <div className={`kosong ${besar ? 'kosong--besar' : ''}`}>
      <span className="kosong__ikon"><Ikon aria-hidden /></span>
      <div className="kosong__teks">
        <Judul>{judul}</Judul>
        <p>{keterangan}</p>
      </div>
      {children}
    </div>
  )
}

const Balok = ({ l, t, r = 6 }) => <span className="balok" style={{ width: l, height: t, borderRadius: r }} />

// Judul Beranda baru diketahui setelah datanya ada, jadi selama memuat ditampilkan sebagai balok
export function SkeletonJudul() {
  return <div className="skeleton-judul"><Balok l={340} t={32} r={8} /><Balok l={220} t={18} /></div>
}

export function SkeletonBaris({ tinggi }) {
  return (
    <div className="skeleton-baris" style={{ minHeight: tinggi }}>
      <div><Balok l={120} t={18} /><Balok l={150} t={14} /></div>
      <Balok l={80} t={28} r={8} />
    </div>
  )
}

export function SkeletonKartu() {
  return (
    <div className="skeleton-kartu">
      <div className="skeleton-kartu__atas">
        <div><Balok l={140} t={20} /><Balok l={180} t={16} /></div>
        <Balok l={88} t={30} r={15} />
      </div>
      <Balok l={220} t={16} />
      <Balok l={130} t={28} r={8} />
    </div>
  )
}

export function SkeletonDetail() {
  return (
    <div className="skeleton-detail tunda">
      <div><Balok l={260} t={32} r={8} /><Balok l={200} t={18} /><Balok l={96} t={30} r={15} /></div>
      <Balok l="100%" t={78} r={16} />
      <div className="skeleton-detail__info">{[1, 2, 3, 4, 5].map((n) => <Balok key={n} l="100%" t={18} />)}</div>
    </div>
  )
}
