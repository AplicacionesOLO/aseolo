import { createClient } from '@supabase/supabase-js';

/**
 * Credenciales del proyecto ASEOLO.
 *
 * La URL y la llave publicable de Supabase están diseñadas para viajar en el
 * navegador (son el equivalente a la antigua "anon key"), por lo que se fijan
 * aquí como fuente única de verdad.
 *
 * Motivo: al desplegar en Render, el entorno de compilación puede contener
 * variables VITE_PUBLIC_SUPABASE_* antiguas o de otro proyecto. Si se leen,
 * el sitio arranca contra el proyecto equivocado y Supabase responde
 * 401 "Invalid API key". Al dejar de depender de ellas, el despliegue es
 * determinista en cualquier hosting (Render, Vercel, Netlify, local).
 */
const SUPABASE_URL = 'https://skiptreblotctmogrigi.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_G1Jr6i5OPCXT5eI8hw82uw_BwDETGzf';

/**
 * Cliente único de Supabase para todo el proyecto (patrón singleton).
 * Nunca se crean instancias adicionales en componentes.
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export default supabase;