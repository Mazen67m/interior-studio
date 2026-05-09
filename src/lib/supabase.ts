import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://zhippgplzqaxhxulovya.supabase.co';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_-v01T6deS4mpK5gwTac7ZA_C_O36KnM';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
