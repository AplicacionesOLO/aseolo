import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';
import { generarSlug } from '@/lib/texto';
import type { CoberturaSeguro, PlanSeguro, TextosSeguros } from '@/services/segurosService';
import { construirTextosSeguros } from '@/services/segurosService';

type Fila = Record<string, unknown>;

export interface PlanSeguroAdmin extends PlanSeguro {
  activo: boolean;
}

export interface EntradaPlanSeguro {
  nombre: string;
  slug?: string;
  resumen: string;
  icono: string;
  nota: string;
  orden: number;
  activo: boolean;
}

export interface EntradaCobertura {
  id?: string;
  etiqueta: string;
  detalle: string;
  orden: number;
}

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined || valor === '' ? porDefecto : String(valor);
}

export async function listarPlanesSegurosAdmin(): Promise<PlanSeguroAdmin[]> {
  const [planes, coberturas] = await Promise.all([
    supabase
      .from('seguros_planes')
      .select('id, slug, nombre, resumen, icono, nota, orden, activo')
      .order('orden', { ascending: true }),
    supabase
      .from('seguros_coberturas')
      .select('id, plan_id, etiqueta, detalle, orden')
      .order('orden', { ascending: true }),
  ]);

  if (planes.error) throw new Error(planes.error.message);
  if (coberturas.error) throw new Error(coberturas.error.message);

  const mapa = new Map<string, CoberturaSeguro[]>();
  ((coberturas.data ?? []) as Fila[]).forEach((fila) => {
    const planId = texto(fila.plan_id);
    const lista = mapa.get(planId) ?? [];
    lista.push({ id: texto(fila.id), etiqueta: texto(fila.etiqueta), detalle: texto(fila.detalle) });
    mapa.set(planId, lista);
  });

  return ((planes.data ?? []) as Fila[]).map((fila) => ({
    id: texto(fila.id),
    slug: texto(fila.slug),
    nombre: texto(fila.nombre),
    resumen: texto(fila.resumen),
    icono: texto(fila.icono, 'ri-shield-check-line'),
    nota: texto(fila.nota),
    orden: aNumero(fila.orden),
    activo: Boolean(fila.activo),
    coberturas: mapa.get(texto(fila.id)) ?? [],
  }));
}

function cuerpoPlan(entrada: EntradaPlanSeguro) {
  return {
    nombre: entrada.nombre.trim(),
    slug: (entrada.slug && entrada.slug.trim()) || generarSlug(entrada.nombre),
    resumen: entrada.resumen.trim(),
    icono: entrada.icono.trim() || 'ri-shield-check-line',
    nota: entrada.nota.trim(),
    orden: entrada.orden,
    activo: entrada.activo,
  };
}

export async function crearPlanSeguro(entrada: EntradaPlanSeguro): Promise<string> {
  const { data, error } = await supabase.from('seguros_planes').insert(cuerpoPlan(entrada)).select('id').maybeSingle();
  if (error) throw new Error(error.message);
  return texto(data?.id);
}

export async function actualizarPlanSeguro(id: string, entrada: EntradaPlanSeguro): Promise<void> {
  const { error } = await supabase.from('seguros_planes').update(cuerpoPlan(entrada)).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function eliminarPlanSeguro(id: string): Promise<void> {
  const { error } = await supabase.from('seguros_planes').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function guardarCoberturas(planId: string, lista: EntradaCobertura[]): Promise<void> {
  const { data: existentes, error: errorLectura } = await supabase
    .from('seguros_coberturas')
    .select('id')
    .eq('plan_id', planId);

  if (errorLectura) throw new Error(errorLectura.message);

  const idsExistentes = ((existentes ?? []) as Fila[]).map((fila) => texto(fila.id));
  const idsConservados = lista.map((item) => item.id).filter((valor): valor is string => Boolean(valor));
  const idsEliminar = idsExistentes.filter((id) => !idsConservados.includes(id));

  if (idsEliminar.length > 0) {
    const { error } = await supabase.from('seguros_coberturas').delete().in('id', idsEliminar);
    if (error) throw new Error(error.message);
  }

  for (const item of lista) {
    const cuerpo = {
      plan_id: planId,
      etiqueta: item.etiqueta.trim(),
      detalle: item.detalle.trim(),
      orden: item.orden,
    };

    if (item.id) {
      const { error } = await supabase.from('seguros_coberturas').update(cuerpo).eq('id', item.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await supabase.from('seguros_coberturas').insert(cuerpo);
      if (error) throw new Error(error.message);
    }
  }
}

export async function obtenerTextosSegurosAdmin(): Promise<TextosSeguros> {
  const { data, error } = await supabase
    .from('configuracion_sitio')
    .select('valor')
    .eq('clave', 'seguros')
    .maybeSingle();

  if (error) throw new Error(error.message);
  return construirTextosSeguros((data?.valor as Record<string, unknown> | undefined) ?? undefined);
}

export async function guardarTextosSeguros(valor: TextosSeguros): Promise<void> {
  const { data, error } = await supabase
    .from('configuracion_sitio')
    .update({ valor })
    .eq('clave', 'seguros')
    .select('id');

  if (error) throw new Error(error.message);

  if (!data || data.length === 0) {
    const { error: errorInsercion } = await supabase.from('configuracion_sitio').insert({
      clave: 'seguros',
      valor,
      descripcion: 'Textos del comunicado de seguros que se muestran en la página de seguros del sitio.',
      es_publica: true,
    });
    if (errorInsercion) throw new Error(errorInsercion.message);
  }
}