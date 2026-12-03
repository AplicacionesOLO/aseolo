import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_PUBLIC_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY as string | undefined;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('[ASEOLO] Faltan las variables VITE_PUBLIC_SUPABASE_URL o VITE_PUBLIC_SUPABASE_ANON_KEY.');
}

/**
 * Cliente único de Supabase para todo el proyecto (patrón singleton).
 * Nunca se crean instancias adicionales en componentes.
 */
export const supabase = createClient(
  supabaseUrl ?? 'https://proyecto-no-configurado.supabase.co',
  supabaseAnonKey ?? 'clave-anonima-no-configurada',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);

export default supabase;