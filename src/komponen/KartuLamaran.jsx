import { Link } from 'react-router'
import { hariBentrok, perluFollowUp, pertanyaanHR, ringkasanTanggal } from '../lib/aturan.js'
import { useData } from '../konteks/Data.jsx'
import { ChipStatus, Tanda } from './Tanda.jsx'

export function KartuLamaran({ lamaran: l, terpilih, ke }) {
  const { hariIni, hariKuliah } = useData()
  const perlu = perluFollowUp(l, hariIni)
  const bentrok = hariBentrok(l, hariKuliah)
  const belumJelas = l.status === 'tidak_lanjut' ? 0 : pertanyaanHR(l).length

  return (
    <Link to={ke} className="kartu" aria-current={terpilih ? 'true' : undefined}>
      <span className="kartu__atas">
        <span className="kartu__nama">
          <span className="judul-kecil">{l.perusahaan}</span>
          <span className="kartu__posisi">{l.posisi}</span>
        </span>
        <ChipStatus status={l.status} />
      </span>
      <span className="teks-kecil kartu__tanggal">{ringkasanTanggal(l)}</span>
      {(perlu || bentrok.length > 0 || belumJelas > 0) && (
        <span className="kartu__tanda">
          {perlu && <Tanda jenis="follow-up">Perlu follow-up</Tanda>}
          {bentrok.length > 0 && <Tanda jenis="bentrok">Bentrok {bentrok.map((h) => (bentrok.length > 2 ? h.pendek : h.nama)).join(', ')}</Tanda>}
          {belumJelas > 0 && <Tanda jenis="belum-jelas">{belumJelas} belum jelas</Tanda>}
        </span>
      )}
    </Link>
  )
}
