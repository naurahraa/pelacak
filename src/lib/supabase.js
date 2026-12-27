import { createClient } from '@supabase/supabase-js'
import { arahkanLinkEmail } from './linkEmail.js'

arahkanLinkEmail()

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)
