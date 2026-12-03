import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';
import type { MetodoCalculo } from '@/lib/finance';

export type EstadoSolicitud = 'pendiente' | 'en_revision' | 'aprobada' | 'rechazada' | 'desembolsada';
export type EstadoAprobacion = 'pendiente' | 'aprobada' | 'rechazada';

export interface AprobacionFila {
  id: string;
  orden: number;
  rolRequerido: string;
  aprobadorNombre: string;
  estado: EstadoAprobacion;
  comentario: string;
  decididoEn: string | null;
}

export interface SolicitudAdmin {
  id: string;
  codigo: string;
  perfilId: string;
  asociadoNombre: string;
  asociadoEmail: string;
  tipoCreditoId: string;
  tipoCredito: string;
  monto: number;
  plazoMeses: number;
  tasaAnual: number;
  cuotaEstimada: number;
  proposito: string;
  estado: EstadoSolicitud;
  aprobacionesRequeridas: number;
  aprobacionesCompletadas: number;
  comentarioDecision: string;
  creadaEn: string;
  resueltoEn: string | null;
  aprobaciones: AprobacionFila[];
}

export interface TipoCreditoAdmin {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  tasaAnual: number;
  metodoCalculo: MetodoCalculo;
  plazoMinMeses: number;
  plazoMaxMeses: number;
  montoMin: number;
  montoMax: number;
  aprobacionesRequeridas: number;
  activo: boolean;
  orden: number;
}

export interface ReglaAdmin {
  id: string;
  tipoCreditoId: string | null;
  tipoCreditoNombre: string;
  clave: string;
  nombre: string;
  descripcion: string;
  tipoValor: string;
  valor: number;
  unidad: string;
  mensajeIncumplimiento: string;
  activo: boolean;
  orden: number;
}

export interface BitacoraFila {
  id: string;
  entidadTipo: string;
  entidadId: string;
  accion: string;
  campo: string;
  valorAnterior: string;
  valorNuevo: string;
  comentario: string;
  actorEmail: string;
  creadoEn: string;
}

type Fila = Record<string, unknown>;

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined ? porDefecto : String(valor);
}

function estadoSolicitud(valor: unknown): EstadoSolicitud {
  const permitidos: EstadoSolicitud[] = ['pendiente', 'en_revision', 'aprobada', 'rechazada', 'desembolsada'];
  return permitidos.includes(valor as EstadoSolicitud) ? (valor as EstadoSolicitud) : 'pendiente';
}

function estadoAprobacion(valor: unknown): EstadoAprobacion {
  return valor === 'aprobada' || valor === 'rechazada' ? valor : 'pendiente';
}

function valorTexto(valor: unknown): string {
  if (valor === null || valor === undefined) return '';
  if (typeof valor === 'string') return valor;
  return JSON.stringify(valor);
}

export async function listarSolicitudesAdmin(): Promise<SolicitudAdmin[]> {
  const { data, error } = await supabase
    .from('solicitudes_credito')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  const filas = (data ?? []) as Fila[];
  const ids = filas.map((fila) => texto(fila.id));
  const perfilIds = Array.from(new Set(filas.map((fila) => texto(fila.perfil_id)).filter(Boolean)));

  const [tipos, perfiles, aprobaciones] = await Promise.all([
    listarTiposCreditoAdmin(),
    perfilIds.length
      ? supabase.from('perfiles').select('id, nombre_completo, email').in('id', perfilIds)
      : Promise.resolve({ data: [] as Fila[] }),
    ids.length
      ? supabase.from('aprobaciones').select('*').in('solicitud_id', ids).order('orden', { ascending: true })
      : Promise.resolve({ data: [] as Fila[] }),
  ]);

  const nombreTipo = new Map(tipos.map((tipo) => [tipo.id, tipo.nombre]));
  const datosPerfil = new Map(
    ((perfiles.data ?? []) as Fila[]).map((perfil) => [
      texto(perfil.id),
      { nombre: texto(perfil.nombre_completo), email: texto(perfil.email) },
    ]),
  );

  const aprobacionesPorSolicitud = new Map<string, AprobacionFila[]>();
  ((aprobaciones.data ?? []) as Fila[]).forEach((fila) => {
    const solicitudId = texto(fila.solicitud_id);
    const lista = aprobacionesPorSolicitud.get(solicitudId) ?? [];
    lista.push({
      id: texto(fila.id),
      orden: aNumero(fila.orden, 1),
      rolRequerido: texto(fila.rol_requerido),
      aprobadorNombre: '',
      estado: estadoAprobacion(fila.estado),
      comentario: texto(fila.comentario),
      decididoEn: (fila.decidido_en as string | null) ?? null,
    });
    aprobacionesPorSolicitud.set(solicitudId, lista);
  });

  return filas.map((fila) => {
    const id = texto(fila.id);
    const perfil = datosPerfil.get(texto(fila.perfil_id));
    return {
      id,
      codigo: texto(fila.codigo),
      perfilId: texto(fila.perfil_id),
      asociadoNombre: perfil?.nombre ?? 'Asociado',
      asociadoEmail: perfil?.email ?? '',
      tipoCreditoId: texto(fila.tipo_credito_id),
      tipoCredito: nombreTipo.get(texto(fila.tipo_credito_id)) ?? 'Crédito',
      monto: aNumero(fila.monto),
      plazoMeses: aNumero(fila.plazo_meses),
      tasaAnual: aNumero(fila.tasa_anual),
      cuotaEstimada: aNumero(fila.cuota_estimada),
      proposito: texto(fila.proposito),
      estado: estadoSolicitud(fila.estado),
      aprobacionesRequeridas: aNumero(fila.aprobaciones_requeridas, 1),
      aprobacionesCompletadas: aNumero(fila.aprobaciones_completadas),
      comentarioDecision: texto(fila.comentario_decision),
      creadaEn: texto(fila.created_at),
      resueltoEn: (fila.resuelto_en as string | null) ?? null,
      aprobaciones: aprobacionesPorSolicitud.get(id) ?? [],
    };
  });
}

export async function decidirAprobacion(
  solicitudId: string,
  aprobacionId: string,
  estado: 'aprobada' | 'rechazada',
  comentario: string,
  perfilId: string,
): Promise<void> {
  const { error } = await supabase
    .from('aprobaciones')
    .update({
      estado,
      comentario: comentario.trim() || null,
      aprobador_id: perfilId,
      decidido_en: new Date().toISOString(),
    })
    .eq('id', aprobacionId);

  if (error) throw new Error(error.message);

  const { data: aprobaciones, error: errorLista } = await supabase
    .from('aprobaciones')
    .select('id, estado')
    .eq('solicitud_id', solicitudId);

  if (errorLista) throw new Error(errorLista.message);

  const filas = (aprobaciones ?? []) as Fila[];
  const aprobadas = filas.filter((fila) => fila.estado === 'aprobada').length;
  const rechazadas = filas.filter((fila) => fila.estado === 'rechazada').length;

  const { data: solicitud } = await supabase
    .from('solicitudes_credito')
    .select('aprobaciones_requeridas')
    .eq('id', solicitudId)
    .maybeSingle();

  const requeridas = aNumero((solicitud as Fila | null)?.aprobaciones_requeridas, 1);

  let nuevoEstado: EstadoSolicitud = 'en_revision';
  if (rechazadas > 0) nuevoEstado = 'rechazada';
  else if (aprobadas >= requeridas) nuevoEstado = 'aprobada';

  const { error: errorSolicitud } = await supabase
    .from('solicitudes_credito')
    .update({
      estado: nuevoEstado,
      aprobaciones_completadas: aprobadas,
      comentario_decision: comentario.trim() || null,
      resuelto_en: nuevoEstado === 'aprobada' || nuevoEstado === 'rechazada' ? new Date().toISOString() : null,
    })
    .eq('id', solicitudId);

  if (errorSolicitud) throw new Error(errorSolicitud.message);

  await supabase.from('bitacora_auditoria').insert({
    entidad_tipo: 'solicitud_credito',
    entidad_id: solicitudId,
    accion: 'decision_aprobacion',
    campo: 'estado',
    valor_anterior: null,
    valor_nuevo: { estado },
    comentario: comentario.trim() || null,
    actor_id: perfilId,
  });
}

export async function actualizarEstadoSolicitud(
  solicitudId: string,
  estado: EstadoSolicitud,
  comentario: string,
  perfilId: string,
): Promise<void> {
  const { error } = await supabase
    .from('solicitudes_credito')
    .update({
      estado,
      comentario_decision: comentario.trim() || null,
      desembolsado_en: estado === 'desembolsada' ? new Date().toISOString() : null,
    })
    .eq('id', solicitudId);

  if (error) throw new Error(error.message);

  await supabase.from('bitacora_auditoria').insert({
    entidad_tipo: 'solicitud_credito',
    entidad_id: solicitudId,
    accion: 'cambio_estado',
    campo: 'estado',
    valor_anterior: null,
    valor_nuevo: { estado },
    comentario: comentario.trim() || null,
    actor_id: perfilId,
  });
}

export async function listarBitacora(entidadId?: string): Promise<BitacoraFila[]> {
  let consulta = supabase.from('bitacora_auditoria').select('*').order('created_at', { ascending: false }).limit(60);
  if (entidadId) consulta = consulta.eq('entidad_id', entidadId);

  const { data, error } = await consulta;
  if (error) throw new Error(error.message);

  return ((data ?? []) as Fila[]).map((fila) => ({
    id: texto(fila.id),
    entidadTipo: texto(fila.entidad_tipo),
    entidadId: texto(fila.entidad_id),
    accion: texto(fila.accion),
    campo: texto(fila.campo),
    valorAnterior: valorTexto(fila.valor_anterior),
    valorNuevo: valorTexto(fila.valor_nuevo),
    comentario: texto(fila.comentario),
    actorEmail: texto(fila.actor_email),
    creadoEn: texto(fila.created_at),
  }));
}

/* ----------------------------- TIPOS DE CRÉDITO --------------------------- */

export async function listarTiposCreditoAdmin(): Promise<TipoCreditoAdmin[]> {
  const { data, error } = await supabase.from('tipos_credito').select('*').order('orden', { ascending: true });
  if (error) throw new Error(error.message);

  return ((data ?? []) as Fila[]).map((fila) => ({
    id: texto(fila.id),
    codigo: texto(fila.codigo),
    nombre: texto(fila.nombre),
    descripcion: texto(fila.descripcion),
    tasaAnual: aNumero(fila.tasa_anual),
    metodoCalculo: (texto(fila.metodo_calculo, 'interes_simple') as MetodoCalculo),
    plazoMinMeses: aNumero(fila.plazo_min_meses, 1),
    plazoMaxMeses: aNumero(fila.plazo_max_meses, 60),
    montoMin: aNumero(fila.monto_min),
    montoMax: aNumero(fila.monto_max),
    aprobacionesRequeridas: aNumero(fila.aprobaciones_requeridas, 1),
    activo: fila.activo === undefined ? true : Boolean(fila.activo),
    orden: aNumero(fila.orden),
  }));
}

export interface EntradaTipoCredito {
  id?: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  tasaAnual: number;
  metodoCalculo: MetodoCalculo;
  plazoMinMeses: number;
  plazoMaxMeses: number;
  montoMin: number;
  montoMax: number;
  aprobacionesRequeridas: number;
  activo: boolean;
  orden: number;
}

export async function guardarTipoCredito(entrada: EntradaTipoCredito): Promise<void> {
  const cuerpo = {
    codigo: entrada.codigo.trim(),
    nombre: entrada.nombre.trim(),
    descripcion: entrada.descripcion.trim() || null,
    tasa_anual: entrada.tasaAnual,
    metodo_calculo: entrada.metodoCalculo,
    plazo_min_meses: entrada.plazoMinMeses,
    plazo_max_meses: entrada.plazoMaxMeses,
    monto_min: entrada.montoMin,
    monto_max: entrada.montoMax,
    aprobaciones_requeridas: entrada.aprobacionesRequeridas,
    activo: entrada.activo,
    orden: entrada.orden,
  };

  const { error } = entrada.id
    ? await supabase.from('tipos_credito').update(cuerpo).eq('id', entrada.id)
    : await supabase.from('tipos_credito').insert(cuerpo);

  if (error) throw new Error(error.message);
}

/* ------------------------------ REGLAS CRÉDITO ---------------------------- */

export async function listarReglasAdmin(): Promise<ReglaAdmin[]> {
  const [reglas, tipos] = await Promise.all([
    supabase.from('reglas_credito').select('*').order('orden', { ascending: true }),
    listarTiposCreditoAdmin(),
  ]);

  if (reglas.error) throw new Error(reglas.error.message);
  const nombreTipo = new Map(tipos.map((tipo) => [tipo.id, tipo.nombre]));

  return ((reglas.data ?? []) as Fila[]).map((fila) => ({
    id: texto(fila.id),
    tipoCreditoId: (fila.tipo_credito_id as string | null) ?? null,
    tipoCreditoNombre: fila.tipo_credito_id ? nombreTipo.get(texto(fila.tipo_credito_id)) ?? 'Producto' : 'Global',
    clave: texto(fila.clave),
    nombre: texto(fila.nombre),
    descripcion: texto(fila.descripcion),
    tipoValor: texto(fila.tipo_valor, 'numero'),
    valor: aNumero(fila.valor),
    unidad: texto(fila.unidad),
    mensajeIncumplimiento: texto(fila.mensaje_incumplimiento),
    activo: fila.activo === undefined ? true : Boolean(fila.activo),
    orden: aNumero(fila.orden),
  }));
}

export interface EntradaRegla {
  id?: string;
  tipoCreditoId: string | null;
  clave: string;
  nombre: string;
  descripcion: string;
  tipoValor: string;
  valor: number;
  unidad: string;
  mensajeIncumplimiento: string;
  activo: boolean;
  orden: number;
}

export async function guardarRegla(entrada: EntradaRegla): Promise<void> {
  const cuerpo = {
    tipo_credito_id: entrada.tipoCreditoId,
    clave: entrada.clave.trim(),
    nombre: entrada.nombre.trim(),
    descripcion: entrada.descripcion.trim() || null,
    tipo_valor: entrada.tipoValor,
    valor: entrada.valor,
    unidad: entrada.unidad.trim() || null,
    mensaje_incumplimiento: entrada.mensajeIncumplimiento.trim() || null,
    activo: entrada.activo,
    orden: entrada.orden,
  };

  const { error } = entrada.id
    ? await supabase.from('reglas_credito').update(cuerpo).eq('id', entrada.id)
    : await supabase.from('reglas_credito').insert(cuerpo);

  if (error) throw new Error(error.message);
}

export async function eliminarRegla(id: string): Promise<void> {
  const { error } = await supabase.from('reglas_credito').delete().eq('id', id);
  if (error) throw new Error(error.message);
}