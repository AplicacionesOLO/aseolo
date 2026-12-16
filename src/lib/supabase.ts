import { createClient } from '@supabase/supabase-js';

/**
 * Valores públicos del proyecto (la clave publicable está diseñada para viajar
 * en el navegador, igual que el resto de proyectos de Supabase).
 * Se usan como respaldo cuando el proveedor de hosting no expone las variables
 * de entorno en tiempo de compilación.
 */
const URL_PUBLICA_RESPALDO = 'https://skiptreblotctmogrigi.supabase.co';
const CLAVE_PUBLICA_RESPALDO = 'sb_publishable_G1Jr6i5OPCXT5eI8hw82uw_BwDETGzf';

function esUrlValida(valor: string | undefined): boolean {
  return typeof valor === 'string' && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(valor.trim());
}

function esClavePublicaValida(valor: string | undefined): boolean {
  if (typeof valor !== 'string') return false;
  const limpia = valor.trim();
  return limpia.startsWith('sb_publishable_') || limpia.startsWith('eyJ');
}

const urlConfigurada = (import.meta.env.VITE_PUBLIC_SUPABASE_URL as string | undefined)?.trim();
const claveConfigurada = (import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY as string | undefined)?.trim();

const supabaseUrl = esUrlValida(urlConfigurada) ? (urlConfigurada as string) : URL_PUBLICA_RESPALDO;
const supabaseAnonKey = esClavePublicaValida(claveConfigurada) ? (claveConfigurada as string) : CLAVE_PUBLICA_RESPALDO;

if (supabaseUrl !== urlConfigurada || supabaseAnonKey !== claveConfigurada) {
  console.warn(
    '[ASEOLO] No se detectaron credenciales válidas de Supabase en el entorno de compilación. Se usan los valores públicos del proyecto.',
  );
}

/**
 * Cliente único de Supabase para todo el proyecto (patrón singleton).
 * Nunca se crean instancias adicionales en componentes.
 */
export const supabase = createClient(supabaseUrl.replace(/\/$/, ''), supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export default supabase;