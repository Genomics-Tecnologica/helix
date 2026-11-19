import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Uma única instância; persistência e renovação pertencem ao SDK oficial.
export const supabase = url && key ? createClient(url, key) : null
