import { supabase } from '@/lib/supabase';

type FilaGenerica = Record<string, unknown>;

export interface BeneficioVigente {
  id: string;
  titulo: string;
  resumen: string;
  descripcion: string | null;
  requisitos: string | null;
  icono: string | null;
  imagenUrl: string | null;
  categoria: string;
  destacado: boolean;
  vigenciaHasta: string | null;
}

export interface ConvenioVigente {
  id: string;
  comercio: string;
  descripcion: string | null;
  descuento: string | null;
  condiciones: string | null;
  categoria: string;
  contactoNombre: string | null;
  contactoTelefono: string | null;
  vigenciaHasta: string | null;
  logoUrl: string | null;
}

export interface NoticiaPublicada {
  id: string;
  titulo: string;
  categoria: string;
  fecha: string | null;
  extracto: string;
  contenido: string;
  imagen: string | null;
  destacada: boolean;
}

export type ConfiguracionPublica = Record<string, Record<string, unknown>>;

function hoyISO(): string {
  return new Date().toISOString().slice(0, 10);
}

async function mapaCategorias(tipo: 'beneficio' | 'convenio'): Promise<Map<string, string>> {
  const mapa = new Map<string, string>();
  try {
    const { data } = await supabase.from('categorias').select('id, nombre').eq('tipo', tipo);
    ((data ?? []) as FilaGenerica[]).forEach((fila) => mapa.set(String(fila.id), String(fila.nombre ?? '')));
  } catch {
    // Si la categoría no se puede leer, se muestra "General"
  }
  return mapa;
}

export async function listarBeneficiosVigentes(): Promise<BeneficioVigente[]> {
  const categorias = await mapaCategorias('beneficio');
  const { data, error } = await supabase
    .from('beneficios')
    .select('id, titulo, resumen, descripcion, requisitos, icono, imagen_url, categoria_id, destacado, vigencia_hasta, orden')
    .eq('estado', 'publicado')
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);

  return ((data ?? []) as FilaGenerica[]).map((fila) => ({
    id: String(fila.id),
    titulo: String(fila.titulo ?? ''),
    resumen: String(fila.resumen ?? ''),
    descripcion: (fila.descripcion as string | null) ?? null,
    requisitos: (fila.requisitos as string | null) ?? null,
    icono: (fila.icono as string | null) ?? 'ri-checkbox-circle-line',
    imagenUrl: (fila.imagen_url as string | null) ?? null,
    categoria: categorias.get(String(fila.categoria_id ?? '')) ?? 'General',
    destacado: Boolean(fila.destacado),
    vigenciaHasta: (fila.vigencia_hasta as string | null) ?? null,
  }));
}

export async function listarConveniosVigentes(): Promise<ConvenioVigente[]> {
  const categorias = await mapaCategorias('convenio');
  const { data, error } = await supabase
    .from('convenios')
    .select('id, comercio, descripcion, descuento, condiciones, categoria_id, contacto_nombre, contacto_telefono, vigencia_hasta, logo_url, orden')
    .eq('estado', 'publicado')
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);

  const hoy = hoyISO();

  return ((data ?? []) as FilaGenerica[])
    .filter((fila) => {
      const vigencia = (fila.vigencia_hasta as string | null) ?? null;
      return !vigencia || vigencia >= hoy;
    })
    .map((fila) => ({
      id: String(fila.id),
      comercio: String(fila.comercio ?? ''),
      descripcion: (fila.descripcion as string | null) ?? null,
      descuento: (fila.descuento as string | null) ?? null,
      condiciones: (fila.condiciones as string | null) ?? null,
      categoria: categorias.get(String(fila.categoria_id ?? '')) ?? 'General',
      contactoNombre: (fila.contacto_nombre as string | null) ?? null,
      contactoTelefono: (fila.contacto_telefono as string | null) ?? null,
      vigenciaHasta: (fila.vigencia_hasta as string | null) ?? null,
      logoUrl: (fila.logo_url as string | null) ?? null,
    }));
}

export async function listarNoticiasPublicadas(): Promise<NoticiaPublicada[]> {
  const categorias = await mapaCategorias('noticia');
  const { data, error } = await supabase
    .from('noticias')
    .select('id, titulo, extracto, contenido, categoria_id, imagen_destacada_url, fecha_publicacion, destacada')
    .eq('estado', 'publicado')
    .order('fecha_publicacion', { ascending: false })
    .limit(12);

  if (error) throw new Error(error.message);

  return ((data ?? []) as FilaGenerica[]).map((fila) => ({
    id: String(fila.id),
    titulo: String(fila.titulo ?? ''),
    categoria: categorias.get(String(fila.categoria_id ?? '')) ?? 'General',
    fecha: (fila.fecha_publicacion as string | null) ?? null,
    extracto: String(fila.extracto ?? ''),
    contenido: String(fila.contenido ?? ''),
    imagen: (fila.imagen_destacada_url as string | null) ?? null,
    destacada: Boolean(fila.destacada),
  }));
}

export async function obtenerConfiguracionPublica(): Promise<ConfiguracionPublica> {
  const { data, error } = await supabase
    .from('configuracion_sitio')
    .select('clave, valor')
    .eq('es_publica', true);

  if (error) throw new Error(error.message);

  const resultado: ConfiguracionPublica = {};
  ((data ?? []) as FilaGenerica[]).forEach((fila) => {
    const clave = String(fila.clave ?? '');
    if (!clave) return;
    resultado[clave] = ((fila.valor as Record<string, unknown> | null) ?? {}) as Record<string, unknown>;
  });
  return resultado;
}