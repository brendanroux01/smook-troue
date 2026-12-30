import { createClient } from '@supabase/supabase-js'

// Die publishable sleutel is veilig om publiek te wees; sekuriteit kom van die databasis se reëls (RLS)
const url = import.meta.env.VITE_SUPABASE_URL || 'https://xtiyvjdqjvoxicgtltpw.supabase.co'
const key = import.meta.env.VITE_SUPABASE_KEY || 'sb_publishable_OJCEFO4wv5nJXvhS-XF7vQ_RZI_nSjg'
export const DEMO = import.meta.env.VITE_DEMO === '1' || !url || !key
export const supabase = DEMO ? null : createClient(url, key)
export const BUCKET = 'gaste-fotos'
export const PLANNER_BUCKET = 'beplanner'
