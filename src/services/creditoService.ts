import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';
import type { MetodoCalculo, ReglaCredito, ResultadoRegla, TipoCredito } from '@/lib/finance';

type FilaGenerica = Record<string, unknown>;

function mapearTipoCredito(fila: FilaGenerica): TipoCredito {
  return {
    id: String(fila.id),
    codigo: String(fila.codigo ?? ''),
    nombre: String(fila.nombre ?? ''),
    descripcion: (fila.descripcion as string | null) ?? null,
    tasa_anual: aNumero(fila.tasa_anual),
    metodo_calculo: ((fila.metodo_calculo as MetodoCalculo) ?? 'interes_simple') as MetodoCalculo,
    plazo_min_meses: aNumero(fila.plazo_min_meses, 6),
    plazo_max_meses: aNumero(fila.plazo_max_meses, 60),
    monto_min: aNumero(fila.monto_min),
    monto_max: aNumero(fila.monto_max),
    aprobaciones_requeridas: aNumero(fila.aprobaciones_requeridas, 1),
    activo: Boolean(fila.activo),
    orden: aNumero(fila.orden),
  };
}

function mapearRegla(fila: FilaGenerica): ReglaCredito {
  return {
    id: String(fila.id),
    tipo_credito_id: (fila.tipo_credito_id as string | null) ?? null,
    clave: String(fila.clave ?? ''),
    nombre: String(fila.nombre ?? ''),
    descripcion: (fila.descripcion as string | null) ?? null,
    tipo_valor: String(fila.tipo_valor ?? 'numero'),
    valor: aNumero(fila.valor),
    unidad: (fila.unidad as string | null) ?? null,
    mensaje_incumplimiento: (fila.mensaje_incumplimiento as string | null) ?? null,
    activo: fila.activo === undefined ? true : Boolean(fila.activo),
    orden: aNumero(fila.orden),
  };
}

export async function listarTiposCredito(): Promise<TipoCredito[]> {
  const { data, error } = await supabase
    .from('tipos_credito')
    .select('*')
    .eq('activo', true)
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as FilaGenerica[]).map(mapearTipoCredito);
}

export async function listarReglasCredito(): Promise<ReglaCredito[]> {
  const { data, error } = await supabase
    .from('reglas_credito')
    .select('*')
    .eq('activo', true)
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);
  return ((data ?? []) as FilaGenerica[]).map(mapearRegla);
}

export interface NuevaSimulacion {
  perfilId: string;
  tipoCreditoId: string;
  monto: number;
  plazoMeses: number;
  tasaAnual: number;
  metodo: MetodoCalculo;
  cuotaEstimada: number;
  totalIntereses: number;
  totalPagar: number;
  cumpleReglas: boolean;
  resultadoReglas: ResultadoRegla[];
}

export async function guardarSimulacion(simulacion: NuevaSimulacion): Promise<string> {
  const { data, error } = await supabase
    .from('simulaciones')
    .insert({
      perfil_id: simulacion.perfilId,
      tipo_credito_id: simulacion.tipoCreditoId,
      monto: simulacion.monto,
      plazo_meses: simulacion.plazoMeses,
      tasa_anual: simulacion.tasaAnual,
      metodo_calculo: simulacion.metodo,
      cuota_estimada: simulacion.cuotaEstimada,
      total_intereses: simulacion.totalIntereses,
      total_pagar: simulacion.totalPagar,
      cumple_reglas: simulacion.cumpleReglas,
      resultado_reglas: simulacion.resultadoReglas,
    })
    .select('id')
    .maybeSingle();

  if (error) throw new Error(error.message);
  return String((data as FilaGenerica | null)?.id ?? '');
}

function generarCodigoSolicitud(): string {
  const anio = new Date().getFullYear();
  const sufijo = Date.now().toString().slice(-6);
  return `CR-${anio}-${sufijo}`;
}

export interface NuevaSolicitud {
  perfilId: string;
  tipoCreditoId: string;
  simulacionId?: string | null;
  monto: number;
  plazoMeses: number;
  tasaAnual: number;
  metodo: MetodoCalculo;
  cuotaEstimada: number;
  proposito: string;
  aprobacionesRequeridas: number;
  externalId: string | null;
}

export async function crearSolicitud(solicitud: NuevaSolicitud): Promise<{ id: string; codigo: string }> {
  const codigo = generarCodigoSolicitud();

  const { data, error } = await supabase
    .from('solicitudes_credito')
    .insert({
      codigo,
      perfil_id: solicitud.perfilId,
      tipo_credito_id: solicitud.tipoCreditoId,
      simulacion_id: solicitud.simulacionId ?? null,
      monto: solicitud.monto,
      plazo_meses: solicitud.plazoMeses,
      tasa_anual: solicitud.tasaAnual,
      metodo_calculo: solicitud.metodo,
      cuota_estimada: solicitud.cuotaEstimada,
      proposito: solicitud.proposito,
      estado: 'pendiente',
      aprobaciones_requeridas: Math.max(1, solicitud.aprobacionesRequeridas),
      aprobaciones_completadas: 0,
      external_id: solicitud.externalId,
    })
    .select('id, codigo')
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) throw new Error('No se pudo registrar la solicitud.');
  return { id: String((data as FilaGenerica).id), codigo: String((data as FilaGenerica).codigo) };
}

export interface SolicitudResumen {
  id: string;
  codigo: string;
  monto: number;
  plazoMeses: number;
  cuotaEstimada: number;
  tasaAnual: number;
  proposito: string | null;
  estado: string;
  aprobacionesRequeridas: number;
  aprobacionesCompletadas: number;
  comentarioDecision: string | null;
  creadaEn: string;
  tipoCredito: string;
}

export async function listarMisSolicitudes(perfilId: string): Promise<SolicitudResumen[]> {
  const { data, error } = await supabase
    .from('solicitudes_credito')
    .select('id, codigo, tipo_credito_id, monto, plazo_meses, cuota_estimada, tasa_anual, proposito, estado, aprobaciones_requeridas, aprobaciones_completadas, comentario_decision, created_at')
    .eq('perfil_id', perfilId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  const filas = (data ?? []) as FilaGenerica[];
  const nombresPorTipo = new Map<string, string>();

  try {
    const tipos = await listarTiposCredito();
    tipos.forEach((tipo) => nombresPorTipo.set(tipo.id, tipo.nombre));
  } catch {
    // Si los tipos no se pueden leer, se muestra un nombre genérico
  }

  return filas.map((fila) => ({
    id: String(fila.id),
    codigo: String(fila.codigo ?? ''),
    monto: aNumero(fila.monto),
    plazoMeses: aNumero(fila.plazo_meses),
    cuotaEstimada: aNumero(fila.cuota_estimada),
    tasaAnual: aNumero(fila.tasa_anual),
    proposito: (fila.proposito as string | null) ?? null,
    estado: String(fila.estado ?? 'pendiente'),
    aprobacionesRequeridas: aNumero(fila.aprobaciones_requeridas, 1),
    aprobacionesCompletadas: aNumero(fila.aprobaciones_completadas, 0),
    comentarioDecision: (fila.comentario_decision as string | null) ?? null,
    creadaEn: String(fila.created_at ?? ''),
    tipoCredito: nombresPorTipo.get(String(fila.tipo_credito_id ?? '')) ?? 'Crédito',
  }));
}