import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';

type Fila = Record<string, unknown>;

export interface ProductoTienda {
  id: string;
  convenioId: string;
  convenioNombre: string;
  categoria: string;
  descuento: string;
  nombre: string;
  descripcion: string;
  precio: number;
  puntos: number;
  imagenUrl: string | null;
  activo: boolean;
}

export interface ConvenioOpcion {
  id: string;
  comercio: string;
  estado: string;
  categoria: string;
}

export interface EntradaProducto {
  convenioId: string;
  nombre: string;
  descripcion: string;
  precio: number;
  puntos: number;
  imagenUrl: string;
  activo: boolean;
  orden: number;
}

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined ? porDefecto : String(valor);
}

async function mapaCategorias(): Promise<Map<string, string>> {
  const mapa = new Map<string, string>();
  try {
    const { data } = await supabase.from('categorias').select('id, nombre').eq('tipo', 'convenio');
    ((data ?? []) as Fila[]).forEach((fila) => mapa.set(texto(fila.id), texto(fila.nombre, 'General')));
  } catch {
    // Si falla la lectura de categorías se muestra "General".
  }
  return mapa;
}

function mapearProducto(
  fila: Fila,
  convenios: Map<string, Fila>,
  categorias: Map<string, string>,
): ProductoTienda {
  const convenioId = texto(fila.convenio_id);
  const convenio = convenios.get(convenioId);
  return {
    id: texto(fila.id),
    convenioId,
    convenioNombre: texto(convenio?.comercio, 'Comercio aliado'),
    categoria: categorias.get(texto(convenio?.categoria_id)) ?? 'General',
    descuento: texto(convenio?.descuento),
    nombre: texto(fila.nombre),
    descripcion: texto(fila.descripcion),
    precio: aNumero(fila.precio),
    puntos: aNumero(fila.puntos),
    imagenUrl: (fila.imagen_url as string | null) ?? null,
    activo: fila.activo === undefined ? true : Boolean(fila.activo),
  };
}

async function conveniosPublicados(): Promise<Fila[]> {
  const { data, error } = await supabase
    .from('convenios')
    .select('id, comercio, descuento, categoria_id')
    .eq('estado', 'publicado');

  if (error) throw new Error(error.message);
  return (data ?? []) as Fila[];
}

export async function listarCatalogoPublico(): Promise<ProductoTienda[]> {
  const convenios = await conveniosPublicados();
  if (convenios.length === 0) return [];

  const ids = convenios.map((fila) => texto(fila.id));
  const categorias = await mapaCategorias();

  const { data, error } = await supabase
    .from('productos_convenio')
    .select('id, convenio_id, nombre, descripcion, precio, puntos, imagen_url, activo, orden')
    .in('convenio_id', ids)
    .eq('activo', true)
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);

  const mapaConvenios = new Map<string, Fila>();
  convenios.forEach((fila) => mapaConvenios.set(texto(fila.id), fila));

  return ((data ?? []) as Fila[])
    .map((fila) => mapearProducto(fila, mapaConvenios, categorias))
    .sort((a, b) => a.convenioNombre.localeCompare(b.convenioNombre, 'es'));
}

export async function listarConveniosOpciones(): Promise<ConvenioOpcion[]> {
  const categorias = await mapaCategorias();
  const { data, error } = await supabase
    .from('convenios')
    .select('id, comercio, estado, categoria_id')
    .order('comercio', { ascending: true });

  if (error) throw new Error(error.message);

  return ((data ?? []) as Fila[]).map((fila) => ({
    id: texto(fila.id),
    comercio: texto(fila.comercio),
    estado: texto(fila.estado, 'borrador'),
    categoria: categorias.get(texto(fila.categoria_id)) ?? 'General',
  }));
}

export async function listarCatalogoAdmin(): Promise<ProductoTienda[]> {
  const [productosRes, conveniosRes] = await Promise.all([
    supabase
      .from('productos_convenio')
      .select('id, convenio_id, nombre, descripcion, precio, puntos, imagen_url, activo, orden')
      .order('orden', { ascending: true }),
    supabase.from('convenios').select('id, comercio, descuento, categoria_id, estado'),
  ]);

  if (productosRes.error) throw new Error(productosRes.error.message);
  if (conveniosRes.error) throw new Error(conveniosRes.error.message);

  const categorias = await mapaCategorias();
  const mapaConvenios = new Map<string, Fila>();
  ((conveniosRes.data ?? []) as Fila[]).forEach((fila) => mapaConvenios.set(texto(fila.id), fila));

  return ((productosRes.data ?? []) as Fila[]).map((fila) => mapearProducto(fila, mapaConvenios, categorias));
}

function cuerpoProducto(entrada: EntradaProducto) {
  return {
    convenio_id: entrada.convenioId,
    nombre: entrada.nombre.trim(),
    descripcion: entrada.descripcion.trim(),
    precio: Number.isFinite(entrada.precio) ? entrada.precio : 0,
    puntos: Number.isFinite(entrada.puntos) ? Math.max(0, Math.round(entrada.puntos)) : 0,
    imagen_url: entrada.imagenUrl.trim() || null,
    activo: entrada.activo,
    orden: Number.isFinite(entrada.orden) ? Math.round(entrada.orden) : 0,
    updated_at: new Date().toISOString(),
  };
}

export async function crearProducto(entrada: EntradaProducto): Promise<void> {
  if (!entrada.convenioId) throw new Error('Seleccioná el convenio al que pertenece el producto.');
  if (!entrada.nombre.trim()) throw new Error('El nombre del producto es obligatorio.');
  const { error } = await supabase.from('productos_convenio').insert(cuerpoProducto(entrada));
  if (error) throw new Error(error.message);
}

export async function actualizarProducto(id: string, entrada: EntradaProducto): Promise<void> {
  if (!entrada.convenioId) throw new Error('Seleccioná el convenio al que pertenece el producto.');
  if (!entrada.nombre.trim()) throw new Error('El nombre del producto es obligatorio.');
  const { error } = await supabase.from('productos_convenio').update(cuerpoProducto(entrada)).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function eliminarProducto(id: string): Promise<void> {
  const { error } = await supabase.from('productos_convenio').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function cambiarEstadoProducto(id: string, activo: boolean): Promise<void> {
  const { error } = await supabase
    .from('productos_convenio')
    .update({ activo, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw new Error(error.message);
}