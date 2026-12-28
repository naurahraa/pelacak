import { Bookmark, CalendarX, Check, CircleCheck, CircleQuestionMark, Clock, MessageSquareText, Pencil } from 'lucide-react'
import {
  hariBentrok, hariKalimat, hariRingkas, labelSistemKerja, masihMenunggu, perluFollowUp, pertanyaanHR, rupiah, sebutkan, tanggalFollowUp,
  tawarkanTidakLanjut, teksTelat,
} from '../lib/aturan.js'
import { useLayarKecil } from '../lib/layar.js'
import { adaPesan } from '../lib/pesan.js'
import { tanggalLengkap, tanggalPendek } from '../lib/tanggal.js'
import { useData } from '../konteks/Data.jsx'
import { Banner, ChipStatus } from './Tanda.jsx'
import { Tombol } from './Tombol.jsx'

function BannerDetail({ lamaran: l }) {
  const { hariIni, hariKuliah } = useData()
  const bentrok = hariBentrok(l, hariKuliah)
  const telat = perluFollowUp(l, hariIni) && teksTelat(l, hariIni)

  return (
    <>
      {l.status === 'disimpan' && (
        <Banner ikon={Bookmark} judul="Belum dikirim">Kalau sudah dikirim, ubah statusnya biar jadwal follow-up jalan otomatis.</Banner>
      )}
      {l.status === 'diterima' && (
        <Banner rupa="berhasil" ikon={CircleCheck} judul="Kamu diterima!">Lamaran ini nggak muncul lagi di Perlu follow-up.</Banner>
      )}
      {tawarkanTidakLanjut(l, hariIni) ? (
        <Banner ikon={Clock} judul={`Sudah ${l.jumlah_follow_up} kali follow-up`}>
          Belum ada kabar juga? Tandai Tidak lanjut biar nggak muncul lagi di Beranda.
        </Banner>
      ) : telat && (
        <Banner ikon={Clock} judul={telat === 'Hari ini' ? 'Perlu follow-up hari ini' : `Perlu follow-up, ${telat.toLowerCase()}`}>
          {l.tanggal_kirim && `Dikirim ${tanggalPendek(l.tanggal_kirim)}, jadwal`}{!l.tanggal_kirim && 'Jadwal'} follow-up {tanggalPendek(tanggalFollowUp(l))}.
        </Banner>
      )}
      {bentrok.length > 0 && (
        <Banner rupa="peringatan" ikon={CalendarX} judul={`Bentrok ${sebutkan(bentrok.map((h) => h.nama))}`}>
          Magang masuk {hariKalimat(l.hari_masuk)}, kuliah kamu {hariKalimat(hariKuliah)}.
        </Banner>
      )}
    </>
  )
}

const Baris = ({ label, children }) => <div className="baris-info"><dt>{label}</dt><dd>{children}</dd></div>

export function DetailLamaran({ lamaran: l, saatUbah, saatPesan }) {
  const { hariIni, terkunci, sudahFollowUp, tandaiTidakLanjut } = useData()
  const kecil = useLayarKecil()
  const perlu = perluFollowUp(l, hariIni)
  const tawarkan = tawarkanTidakLanjut(l, hariIni)
  const pertanyaan = pertanyaanHR(l)
  const followUp = tanggalFollowUp(l)

  const tombolUbah = <Tombol jenis="muda" ikon={Pencil} onClick={saatUbah}>Ubah</Tombol>
  const tombolTidakLanjut = tawarkan && <Tombol jenis="muda" aria-disabled={terkunci || undefined} onClick={() => tandaiTidakLanjut(l)}>Tidak lanjut</Tombol>
  const tombolFollowUp = masihMenunggu(l) && (
    <Tombol jenis={perlu ? 'utama' : 'muda'} ikon={Check} aria-disabled={terkunci || undefined} onClick={() => sudahFollowUp(l)}>Sudah follow-up</Tombol>
  )
  const judul = (
    <div className="detail__judul">
      <h1 id="judul-detail">{l.perusahaan}</h1>
      <p>{l.posisi}</p>
      <ChipStatus status={l.status} />
    </div>
  )
  const info = (
    <section>
      <h2>Info magang</h2>
      <dl>
        <Baris label="Uang saku">{l.uang_saku === null ? 'Belum tahu' : rupiah(l.uang_saku)}</Baris>
        <Baris label="Durasi">{l.durasi_bulan === null ? 'Belum tahu' : `${l.durasi_bulan} bulan`}</Baris>
        <Baris label="Sistem kerja">{labelSistemKerja(l.sistem_kerja) ?? 'Belum tahu'}</Baris>
        <Baris label="Hari masuk">{l.hari_masuk.length ? hariRingkas(l.hari_masuk) : 'Belum diisi'}</Baris>
        <Baris label="Dikirim">{l.tanggal_kirim ? tanggalLengkap(l.tanggal_kirim) : l.status === 'disimpan' ? 'Belum dikirim' : 'Belum diisi'}</Baris>
        {l.status !== 'diterima' && (
          <Baris label="Follow-up">{l.status === 'tidak_lanjut' ? 'Nggak ada lagi' : followUp ? tanggalLengkap(followUp) : 'Belum ada'}</Baris>
        )}
        <Baris label="Lowongan">
          {l.link_lowongan ? <a href={l.link_lowongan} target="_blank" rel="noopener noreferrer">Buka link</a> : 'Belum diisi'}
        </Baris>
      </dl>
    </section>
  )
  const bisaPesan = adaPesan(l)
  const tanyaHR = (pertanyaan.length > 0 || bisaPesan) && (
    <section className="tanya-hr">
      <h2>{pertanyaan.length > 0 ? 'Tanyakan ke HR' : 'Hubungi HR'}</h2>
      {pertanyaan.length > 0 ? (
        <ul className="pertanyaan">
          {pertanyaan.map((p) => <li key={p}><CircleQuestionMark aria-hidden /><span>{p}</span></li>)}
        </ul>
      ) : (
        <p>{l.status === 'disimpan' ? 'Tanya dulu apakah lowongannya masih dibuka.' : 'Infonya sudah lengkap, tinggal tanya perkembangannya.'}</p>
      )}
      {bisaPesan && <Tombol jenis="muda" ikon={MessageSquareText} onClick={saatPesan}>Buat pesan</Tombol>}
    </section>
  )
  const catatan = (
    <section>
      <h2>Catatan</h2>
      <p className="catatan">{l.catatan ?? 'Belum ada catatan.'}</p>
    </section>
  )

  if (kecil) {
    return (
      <article className="detail" aria-labelledby="judul-detail">
        {judul}
        <BannerDetail lamaran={l} />
        <div className="detail__tombol">{tombolFollowUp}{tombolTidakLanjut}{tombolUbah}</div>
        {tanyaHR}
        {info}
        {catatan}
      </article>
    )
  }
  return (
    <article className="detail" aria-labelledby="judul-detail">
      <header className="detail__kepala">
        {judul}
        <div className="detail__tombol">{tombolUbah}{tombolTidakLanjut}{tombolFollowUp}</div>
      </header>
      <BannerDetail lamaran={l} />
      <div className="detail__kolom">
        {info}
        <div className="detail__lanjutan">{tanyaHR}{catatan}</div>
      </div>
    </article>
  )
}
