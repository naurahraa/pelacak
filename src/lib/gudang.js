// Tempat data disimpan. Ada dua, dengan isi fungsi yang sama:
// - gudangOnline: data asli di Supabase, terkunci per akun
// - gudangContoh: data contoh di memori browser, hilang saat halaman ditutup
import { supabase } from './supabase.js'
import { lamaranContoh } from './dataContoh.js'

const KOLOM =
  'id, perusahaan, posisi, status, link_lowongan, tanggal_kirim, uang_saku, sistem_kerja, hari_masuk, durasi_bulan, tanggal_follow_up, jumlah_follow_up, catatan, dibuat_pada'

export class SesiHabis extends Error {}

async function jalankan(permintaan) {
  const { data, error, status } = await permintaan
  if (error) {
    if (status === 401 || error.code === 'PGRST301' || error.code === 'PGRST303') throw new SesiHabis(error.message)
    throw new Error(error.message)
  }
  return data
}

export function gudangOnline() {
  return {
    async muat() {
      const [profil, lamaran] = await Promise.all([
        jalankan(supabase.from('profil').select('hari_kuliah').maybeSingle()),
        jalankan(supabase.from('lamaran').select(KOLOM)),
      ])
      // Belum ada profil berarti belum memilih hari kuliah
      return { hariKuliah: profil ? profil.hari_kuliah : null, lamaran }
    },
    tambah: (isi) => jalankan(supabase.from('lamaran').insert(isi).select(KOLOM).single()),
    ubah: (id, isi) => jalankan(supabase.from('lamaran').update(isi).eq('id', id).select(KOLOM).single()),
    hapus: (id) => jalankan(supabase.from('lamaran').delete().eq('id', id)),
    simpanHariKuliah: (hari) => jalankan(supabase.from('profil').upsert({ hari_kuliah: hari }, { onConflict: 'user_id' })),
    hapusAkun: () => jalankan(supabase.rpc('hapus_akun')),
  }
}

export function gudangContoh() {
  let isiGudang = null
  return {
    async muat() {
      isiGudang ??= { hariKuliah: [2, 4], lamaran: lamaranContoh() }
      return isiGudang
    },
    async tambah(isi) {
      return { jumlah_follow_up: 0, ...isi, id: crypto.randomUUID(), dibuat_pada: new Date().toISOString() }
    },
    async ubah(id, isi, sekarang) {
      return { ...sekarang, ...isi }
    },
    async hapus() {},
    async simpanHariKuliah() {},
  }
}
