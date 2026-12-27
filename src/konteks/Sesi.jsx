import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const KonteksSesi = createContext(null)
export const useSesi = () => useContext(KonteksSesi)

function adaSisaLogin() {
  try {
    return Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k))
  } catch {
    return false
  }
}

// Status login. sesi: undefined = masih dicek, null = belum masuk.
export function PenyediaSesi({ children }) {
  const [sesi, setSesi] = useState(undefined)
  const [sesiHabis, setSesiHabis] = useState(false)
  const [sengajaKeluar, setSengajaKeluar] = useState(false)
  const keluarSendiri = useRef(false)
  // Ada sisa login di browser ini, jadi kalau ternyata tidak berlaku berarti sesinya habis
  const pernahMasuk = useRef(adaSisaLogin())

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((kejadian, baru) => {
      if (baru) {
        pernahMasuk.current = true
        setSesiHabis(false)
        setSengajaKeluar(false)
      } else if (kejadian === 'SIGNED_OUT' && pernahMasuk.current && !keluarSendiri.current) {
        setSesiHabis(true)
      }
      setSesi(baru)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const nilai = useMemo(
    () => ({
      sesi,
      sesiHabis,
      sengajaKeluar,
      async keluar() {
        keluarSendiri.current = true
        setSengajaKeluar(true)
        await supabase.auth.signOut({ scope: 'local' })
        setSesi(null)
        keluarSendiri.current = false
      },
      async tandaiSesiHabis() {
        await supabase.auth.signOut({ scope: 'local' })
        setSesiHabis(true)
        setSesi(null)
      },
    }),
    [sesi, sesiHabis, sengajaKeluar],
  )

  return <KonteksSesi.Provider value={nilai}>{children}</KonteksSesi.Provider>
}
