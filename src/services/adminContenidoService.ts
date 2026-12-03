import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';
import { generarSlug } from '@/lib/texto';

export type EstadoPublicacion = 'borrador' | 'publicado' | 'archivado';

export interface CategoriaFila {
  id: string;
  tipo: 'beneficio' | 'convenio' | 'noticia';
  nombre: string;
  slug: string;
  orden: number;
}

export interface BeneficioAdmin {
  id: string;
  titulo: string;
  slug: string;
  resumen: string;
  descripcion: string;
  categoriaId: string | null;
  categoriaNombre: string;
  icono: string;
  requisitos: string;
  destacado: boolean;
  estado: EstadoPublicacion;
  orden: number;
  vigenciaDesde: string | null;
  vigenciaHasta: string | null;
  actualizadoEn: string;
}

export interface ConvenioAdmin {
  id: string;
  comercio: string;
  slug: string;
  categoriaId: string | null;
  categoriaNombre: string;
  descripcion: string;
  descuento: string;
  condiciones: string;
  vigenciaDesde: string | null;
  vigenciaHasta: string | null;
  contactoNombre: string;
  contactoTelefono: string;
  contactoEmail: string;
  sitioWeb: string;
  logoUrl: string;
  destacado: boolean;
  estado: EstadoPublicacion;
  orden: number;
  actualizadoEn: string;
}

export interface NoticiaAdmin {
  id: string;
  titulo: string;
  slug: string;
  extracto: string;
  contenido: string;
  categoriaId: string | null;
  categoriaNombre: string;
  imagenDestacadaUrl: string;
  fechaPublicacion: string | null;
  destacada: boolean;
  estado: EstadoPublicacion;
  visitas: number;
  actualizadoEn: string;
}

type Fila = Record<string, unknown>;

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined ? porDefecto : String(valor);
}

function estadoValido(valor: unknown): EstadoPublicacion {
  return valor === 'publicado' || valor === 'archivado' ? valor : 'borrador';
}

export async function listarCategorias(tipo: 'beneficio' | 'convenio' | 'noticia'): Promise<CategoriaFila[]> {
  const { data, error } = await supabase
    .from('categorias')
    .select('id, tipo, nombre, slug, orden')
    .eq('tipo', tipo)
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as Fila[]).map((fila) => ({
    id: texto(fila.id),
    tipo,
    nombre: texto(fila.nombre),
    slug: texto(fila.slug),
    orden: aNumero(fila.orden),
  }));
}

async function mapaCategorias(tipo: 'beneficio' | 'convenio' | 'noticia'): Promise<Map<string, string>> {
  const mapa = new Map<string, string>();
  try {
    const filas = await listarCategorias(tipo);
    filas.forEach((fila) => mapa.set(fila.id, fila.nombre));
  } catch {
    // Si no se pueden leer las categorías se muestra "General".
  }
  return mapa;
}

/* ------------------------------- BENEFICIOS ------------------------------- */

function mapearBeneficio(fila: Fila, categorias: Map<string, string>): BeneficioAdmin {
  return {
    id: texto(fila.id),
    titulo: texto(fila.titulo),
    slug: texto(fila.slug),
    resumen: texto(fila.resumen),
    descripcion: texto(fila.descripcion),
    categoriaId: (fila.categoria_id as string | null) ?? null,
    categoriaNombre: categorias.get(texto(fila.categoria_id)) ?? 'General',
    icono: texto(fila.icono, 'ri-checkbox-circle-line'),
    requisitos: texto(fila.requisitos),
    destacado: Boolean(fila.destacado),
    estado: estadoValido(fila.estado),
    orden: aNumero(fila.orden),
    vigenciaDesde: (fila.vigencia_desde as string | null) ?? null,
    vigenciaHasta: (fila.vigencia_hasta as string | null) ?? null,
    actualizadoEn: texto(fila.updated_at),
  };
}

export async function listarBeneficiosAdmin(): Promise<BeneficioAdmin[]> {
  const categorias = await mapaCategorias('beneficio');
  const { data, error } = await supabase
    .from('beneficios')
    .select('*')
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as Fila[]).map((fila) => mapearBeneficio(fila, categorias));
}

export interface EntradaBeneficio {
  titulo: string;
  slug?: string;
  resumen: string;
  descripcion: string;
  categoriaId: string | null;
  icono: string;
  requisitos: string;
  destacado: boolean;
  estado: EstadoPublicacion;
  orden: number;
  vigenciaDesde: string | null;
  vigenciaHasta: string | null;
}

function cuerpoBeneficio(entrada: EntradaBeneficio) {
  return {
    titulo: entrada.titulo.trim(),
    slug: (entrada.slug && entrada.slug.trim()) || generarSlug(entrada.titulo),
    resumen: entrada.resumen.trim(),
    descripcion: entrada.descripcion.trim(),
    categoria_id: entrada.categoriaId,
    icono: entrada.icono.trim() || 'ri-checkbox-circle-line',
    requisitos: entrada.requisitos.trim(),
    destacado: entrada.destacado,
    estado: entrada.estado,
    orden: entrada.orden,
    vigencia_desde: entrada.vigenciaDesde || null,
    vigencia_hasta: entrada.vigenciaHasta || null,
  };
}

export async function crearBeneficio(entrada: EntradaBeneficio): Promise<void> {
  const { error } = await supabase.from('beneficios').insert(cuerpoBeneficio(entrada));
  if (error) throw new Error(error.message);
}

export async function actualizarBeneficio(id: string, entrada: EntradaBeneficio): Promise<void> {
  const { error } = await supabase.from('beneficios').update(cuerpoBeneficio(entrada)).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function eliminarBeneficio(id: string): Promise<void> {
  const { error } = await supabase.from('beneficios').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

/* ------------------------------- CONVENIOS -------------------------------- */

function mapearConvenio(fila: Fila, categorias: Map<string, string>): ConvenioAdmin {
  return {
    id: texto(fila.id),
    comercio: texto(fila.comercio),
    slug: texto(fila.slug),
    categoriaId: (fila.categoria_id as string | null) ?? null,
    categoriaNombre: categorias.get(texto(fila.categoria_id)) ?? 'General',
    descripcion: texto(fila.descripcion),
    descuento: texto(fila.descuento),
    condiciones: texto(fila.condiciones),
    vigenciaDesde: (fila.vigencia_desde as string | null) ?? null,
    vigenciaHasta: (fila.vigencia_hasta as string | null) ?? null,
    contactoNombre: texto(fila.contacto_nombre),
    contactoTelefono: texto(fila.contacto_telefono),
    contactoEmail: texto(fila.contacto_email),
    sitioWeb: texto(fila.sitio_web),
    logoUrl: texto(fila.logo_url),
    destacado: Boolean(fila.destacado),
    estado: estadoValido(fila.estado),
    orden: aNumero(fila.orden),
    actualizadoEn: texto(fila.updated_at),
  };
}

export async function listarConveniosAdmin(): Promise<ConvenioAdmin[]> {
  const categorias = await mapaCategorias('convenio');
  const { data, error } = await supabase
    .from('convenios')
    .select('*')
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as Fila[]).map((fila) => mapearConvenio(fila, categorias));
}

export interface EntradaConvenio {
  comercio: string;
  slug?: string;
  categoriaId: string | null;
  descripcion: string;
  descuento: string;
  condiciones: string;
  vigenciaDesde: string | null;
  vigenciaHasta: string | null;
  contactoNombre: string;
  contactoTelefono: string;
  contactoEmail: string;
  sitioWeb: string;
  logoUrl: string;
  destacado: boolean;
  estado: EstadoPublicacion;
  orden: number;
}

function cuerpoConvenio(entrada: EntradaConvenio) {
  return {
    comercio: entrada.comercio.trim(),
    slug: (entrada.slug && entrada.slug.trim()) || generarSlug(entrada.comercio),
    categoria_id: entrada.categoriaId,
    descripcion: entrada.descripcion.trim(),
    descuento: entrada.descuento.trim(),
    condiciones: entrada.condiciones.trim(),
    vigencia_desde: entrada.vigenciaDesde || null,
    vigencia_hasta: entrada.vigenciaHasta || null,
    contacto_nombre: entrada.contactoNombre.trim(),
    contacto_telefono: entrada.contactoTelefono.trim(),
    contacto_email: entrada.contactoEmail.trim(),
    sitio_web: entrada.sitioWeb.trim(),
    logo_url: entrada.logoUrl.trim(),
    destacado: entrada.destacado,
    estado: entrada.estado,
    orden: entrada.orden,
  };
}

export async function crearConvenio(entrada: EntradaConvenio): Promise<void> {
  const { error } = await supabase.from('convenios').insert(cuerpoConvenio(entrada));
  if (error) throw new Error(error.message);
}

export async function actualizarConvenio(id: string, entrada: EntradaConvenio): Promise<void> {
  const { error } = await supabase.from('convenios').update(cuerpoConvenio(entrada)).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function eliminarConvenio(id: string): Promise<void> {
  const { error } = await supabase.from('convenios').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

/* -------------------------------- NOTICIAS -------------------------------- */

function mapearNoticia(fila: Fila, categorias: Map<string, string>): NoticiaAdmin {
  return {
    id: texto(fila.id),
    titulo: texto(fila.titulo),
    slug: texto(fila.slug),
    extracto: texto(fila.extracto),
    contenido: texto(fila.contenido),
    categoriaId: (fila.categoria_id as string | null) ?? null,
    categoriaNombre: categorias.get(texto(fila.categoria_id)) ?? 'General',
    imagenDestacadaUrl: texto(fila.imagen_destacada_url),
    fechaPublicacion: (fila.fecha_publicacion as string | null) ?? null,
    destacada: Boolean(fila.destacada),
    estado: estadoValido(fila.estado),
    visitas: aNumero(fila.visitas),
    actualizadoEn: texto(fila.updated_at),
  };
}

export async function listarNoticiasAdmin(): Promise<NoticiaAdmin[]> {
  const categorias = await mapaCategorias('noticia');
  const { data, error } = await supabase
    .from('noticias')
    .select('*')
    .order('fecha_publicacion', { ascending: false });

  if (error) throw new Error(error.message);
  return ((data ?? []) as Fila[]).map((fila) => mapearNoticia(fila, categorias));
}

export interface EntradaNoticia {
  titulo: string;
  slug?: string;
  extracto: string;
  contenido: string;
  categoriaId: string | null;
  imagenDestacadaUrl: string;
  fechaPublicacion: string | null;
  destacada: boolean;
  estado: EstadoPublicacion;
}

function cuerpoNoticia(entrada: EntradaNoticia) {
  return {
    titulo: entrada.titulo.trim(),
    slug: (entrada.slug && entrada.slug.trim()) || generarSlug(entrada.titulo),
    extracto: entrada.extracto.trim(),
    contenido: entrada.contenido.trim(),
    categoria_id: entrada.categoriaId,
    imagen_destacada_url: entrada.imagenDestacadaUrl.trim() || null,
    fecha_publicacion: entrada.fechaPublicacion || null,
    destacada: entrada.destacada,
    estado: entrada.estado,
  };
}

export async function crearNoticia(entrada: EntradaNoticia): Promise<void> {
  const { error } = await supabase.from('noticias').insert(cuerpoNoticia(entrada));
  if (error) throw new Error(error.message);
}

export async function actualizarNoticia(id: string, entrada: EntradaNoticia): Promise<void> {
  const { error } = await supabase.from('noticias').update(cuerpoNoticia(entrada)).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function eliminarNoticia(id: string): Promise<void> {
  const { error } = await supabase.from('noticias').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

/* ---------------------------- CONFIGURACIÓN SITIO -------------------------- */

export interface ConfiguracionFila {
  id: string;
  clave: string;
  valor: Record<string, unknown>;
  descripcion: string;
  esPublica: boolean;
  actualizadoEn: string;
}

export async function listarConfiguracion(): Promise<ConfiguracionFila[]> {
  const { data, error } = await supabase
    .from('configuracion_sitio')
    .select('id, clave, valor, descripcion, es_publica, updated_at')
    .order('clave', { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as Fila[]).map((fila) => ({
    id: texto(fila.id),
    clave: texto(fila.clave),
    valor: (fila.valor as Record<string, unknown>) ?? {},
    descripcion: texto(fila.descripcion),
    esPublica: Boolean(fila.es_publica),
    actualizadoEn: texto(fila.updated_at),
  }));
}

export async function guardarConfiguracion(
  clave: string,
  valor: Record<string, unknown>,
  descripcion?: string,
): Promise<void> {
  const { data, error } = await supabase
    .from('configuracion_sitio')
    .update({ valor, ...(descripcion ? { descripcion } : {}) })
    .eq('clave', clave)
    .select('id');

  if (error) throw new Error(error.message);

  if (!data || data.length === 0) {
    const { error: errorInsercion } = await supabase.from('configuracion_sitio').insert({
      clave,
      valor,
      descripcion: descripcion ?? null,
      es_publica: true,
    });
    if (errorInsercion) throw new Error(errorInsercion.message);
  }
}