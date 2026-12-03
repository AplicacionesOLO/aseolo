import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';
import { planesSegurosRespaldo, textosSegurosRespaldo } from '@/mocks/seguros';

type Fila = Record<string, unknown>;

export interface CoberturaSeguro {
  id: string;
  etiqueta: string;
  detalle: string;
}

export interface PlanSeguro {
  id: string;
  slug: string;
  nombre: string;
  resumen: string;
  icono: string;
  nota: string;
  orden: number;
  coberturas: CoberturaSeguro[];
}

export interface TextosSeguros {
  titulo: string;
  subtitulo: string;
  saludo: string;
  introduccion: string;
  corredor: string;
  aseguradora: string;
  vigencia: string;
  compromiso: string;
  aviso: string;
  firma: string;
}

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined || valor === '' ? porDefecto : String(valor);
}

export function construirTextosSeguros(valor: Record<string, unknown> | undefined): TextosSeguros {
  if (!valor) return { ...textosSegurosRespaldo };
  return {
    titulo: texto(valor.titulo, textosSegurosRespaldo.titulo),
    subtitulo: texto(valor.subtitulo, textosSegurosRespaldo.subtitulo),
    saludo: texto(valor.saludo, textosSegurosRespaldo.saludo),
    introduccion: texto(valor.introduccion, textosSegurosRespaldo.introduccion),
    corredor: texto(valor.corredor, textosSegurosRespaldo.corredor),
    aseguradora: texto(valor.aseguradora, textosSegurosRespaldo.aseguradora),
    vigencia: texto(valor.vigencia, textosSegurosRespaldo.vigencia),
    compromiso: texto(valor.compromiso, textosSegurosRespaldo.compromiso),
    aviso: texto(valor.aviso, textosSegurosRespaldo.aviso),
    firma: texto(valor.firma, textosSegurosRespaldo.firma),
  };
}

function mapearCobertura(fila: Fila): CoberturaSeguro {
  return {
    id: texto(fila.id),
    etiqueta: texto(fila.etiqueta),
    detalle: texto(fila.detalle),
  };
}

function mapearPlan(fila: Fila, coberturas: CoberturaSeguro[]): PlanSeguro {
  return {
    id: texto(fila.id),
    slug: texto(fila.slug),
    nombre: texto(fila.nombre),
    resumen: texto(fila.resumen),
    icono: texto(fila.icono, 'ri-shield-check-line'),
    nota: texto(fila.nota),
    orden: aNumero(fila.orden),
    coberturas,
  };
}

async function coberturasPorPlan(): Promise<Map<string, CoberturaSeguro[]>> {
  const mapa = new Map<string, CoberturaSeguro[]>();
  const { data, error } = await supabase
    .from('seguros_coberturas')
    .select('id, plan_id, etiqueta, detalle, orden')
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);

  ((data ?? []) as Fila[]).forEach((fila) => {
    const planId = texto(fila.plan_id);
    const lista = mapa.get(planId) ?? [];
    lista.push(mapearCobertura(fila));
    mapa.set(planId, lista);
  });

  return mapa;
}

export async function listarPlanesSeguros(): Promise<PlanSeguro[]> {
  const [planes, coberturas] = await Promise.all([
    supabase
      .from('seguros_planes')
      .select('id, slug, nombre, resumen, icono, nota, orden')
      .eq('activo', true)
      .order('orden', { ascending: true }),
    coberturasPorPlan(),
  ]);

  if (planes.error) throw new Error(planes.error.message);

  return ((planes.data ?? []) as Fila[]).map((fila) => mapearPlan(fila, coberturas.get(texto(fila.id)) ?? []));
}

export async function obtenerTextosSeguros(): Promise<TextosSeguros> {
  const { data, error } = await supabase
    .from('configuracion_sitio')
    .select('valor')
    .eq('clave', 'seguros')
    .eq('es_publica', true)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return construirTextosSeguros((data?.valor as Record<string, unknown> | undefined) ?? undefined);
}

export const segurosRespaldo: PlanSeguro[] = planesSegurosRespaldo;