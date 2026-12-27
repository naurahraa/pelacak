import { useEffect } from 'react'

export function useJudul(judul) {
  useEffect(() => { document.title = judul ? `${judul} | Pelacak` : 'Pelacak' }, [judul])
}
