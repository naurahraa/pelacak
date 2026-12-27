// Link "ganti password" dari email membawa tandanya di alamat, misalnya #access_token=...&type=recovery.
// Harus dibaca sebelum Supabase dinyalakan, karena Supabase langsung menghapusnya dari alamat.
const KUNCI = 'pelacak-ganti-password'

export function bacaLinkEmail({ hash, search }) {
  const isi = new URLSearchParams(hash.replace(/^#/, ''))
  const cari = new URLSearchParams(search)
  if (isi.get('type') === 'recovery' && isi.get('access_token')) return 'ganti'
  if (isi.get('error_code') || cari.get('error_code')) return 'kedaluwarsa'
  return null
}

// Dititipkan di tab ini, supaya halaman password baru tetap bisa dipakai setelah dimuat ulang
export const sedangGantiPassword = () => {
  try { return sessionStorage.getItem(KUNCI) === 'ya' } catch { return false }
}
export const tandaiGantiPassword = (ya) => {
  try {
    if (ya) sessionStorage.setItem(KUNCI, 'ya')
    else sessionStorage.removeItem(KUNCI)
  } catch { /* penyimpanan browser dimatikan */ }
}

// Ke mana pun link-nya mendarat, bukanya selalu di halaman password baru
export function arahkanLinkEmail() {
  const jenis = bacaLinkEmail(window.location)
  if (!jenis) return
  tandaiGantiPassword(jenis === 'ganti')
  history.replaceState(null, '', `/password-baru${jenis === 'ganti' ? window.location.hash : ''}`)
}
