import { useSyncExternalStore } from 'react'

// Di bawah 1024 px dipakai tampilan mobile: navbar atas dan menu garis tiga
const media = window.matchMedia('(max-width: 1023.98px)')
const pantau = (panggil) => {
  media.addEventListener('change', panggil)
  return () => media.removeEventListener('change', panggil)
}
export const useLayarKecil = () => useSyncExternalStore(pantau, () => media.matches)
