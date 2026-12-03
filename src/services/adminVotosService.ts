import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';

export const VOTOS_JUNTA_REQUERIDOS = 3;

export type DecisionVoto = 'a_favor' | 'en_contra' | 'abstencion';

export interface MiembroJunta {
  id: string;
  perfilId: string | null;
  nombre: string;
  cargo: string;
  cedula: string;
  activo: boolean;
  orden: number;
}

export interface VotoJunta {
  id: string;
  solicitudId: string;
  juntaId: string;
  miembroNombre: string;
  cargo: string;
  decision: DecisionVoto;
  comentario: string;
  creadoEn: string;
}

export interface ResumenVotos {
  total: number;
  aFavor: number;
  enContra: number;
  abstenciones: number;
  presidenteVoto: VotoJunta | null;
  cerrada: boolean;
  resultado: 'aprobada' | 'rechazada' | 'sin_decision';
}

type Fila = Record<string, unknown>;

const COMENTARIO_CIERRE = 'Cerrado por votación de la junta directiva.';

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined ? porDefecto : String(valor);
}

export function normalizarCedula(valor: string): string {
  return (valor ?? '').replace(/\D/g, '');
}

export function validarUltimosCuatro(cedula: string, ingresado: string): boolean {
  const digitos = normalizarCedula(cedula);
  const intento = normalizarCedula(ingresado);
  if (intento.length !== 4 || digitos.length < 4) return false;
  return digitos.slice(-4) === intento;
}

export function esCargoPresidente(cargo: string): boolean {
  const limpio = (cargo ?? '').trim().toLowerCase();
  return limpio === 'presidente' || limpio === 'presidenta';
}

function decisionVoto(valor: unknown): DecisionVoto {
  return valor === 'en_contra' || valor === 'abstencion' ? valor : 'a_favor';
}

export async function listarJuntaDirectiva(): Promise<MiembroJunta[]> {
  const { data, error } = await supabase
    .from('junta_directiva')
    .select('id, perfil_id, nombre, cargo, cedula, activo, orden')
    .eq('activo', true)
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);

  const filas = (data ?? []) as Fila[];
  const perfilIds = filas.map((fila) => texto(fila.perfil_id)).filter(Boolean);
  const cedulas = new Map<string, string>();

  if (perfilIds.length > 0) {
    const { data: perfiles } = await supabase.from('perfiles').select('id, cedula').in('id', perfilIds);
    ((perfiles ?? []) as Fila[]).forEach((perfil) => {
      cedulas.set(texto(perfil.id), texto(perfil.cedula));
    });
  }

  return filas.map((fila) => {
    const perfilId = texto(fila.perfil_id);
    return {
      id: texto(fila.id),
      perfilId: perfilId || null,
      nombre: texto(fila.nombre, 'Miembro de la junta'),
      cargo: texto(fila.cargo),
      cedula: texto(fila.cedula) || cedulas.get(perfilId) || '',
      activo: fila.activo === undefined ? true : Boolean(fila.activo),
      orden: aNumero(fila.orden),
    };
  });
}

export async function listarVotosJunta(solicitudId: string): Promise<VotoJunta[]> {
  const { data, error } = await supabase
    .from('votos_credito')
    .select('*')
    .eq('solicitud_id', solicitudId)
    .order('creado_en', { ascending: true });

  if (error) throw new Error(error.message);

  return ((data ?? []) as Fila[]).map((fila) => ({
    id: texto(fila.id),
    solicitudId: texto(fila.solicitud_id),
    juntaId: texto(fila.junta_id),
    miembroNombre: texto(fila.miembro_nombre, 'Miembro'),
    cargo: texto(fila.cargo),
    decision: decisionVoto(fila.decision),
    comentario: texto(fila.comentario),
    creadoEn: texto(fila.creado_en),
  }));
}

export function resumirVotos(votos: VotoJunta[]): ResumenVotos {
  const aFavor = votos.filter((voto) => voto.decision === 'a_favor').length;
  const enContra = votos.filter((voto) => voto.decision === 'en_contra').length;
  const abstenciones = votos.filter((voto) => voto.decision === 'abstencion').length;
  const presidenteVoto = votos.find((voto) => esCargoPresidente(voto.cargo)) ?? null;
  const cerrada = votos.length >= VOTOS_JUNTA_REQUERIDOS && presidenteVoto !== null;

  let resultado: ResumenVotos['resultado'] = 'sin_decision';
  if (cerrada) {
    if (aFavor >= 2) resultado = 'aprobada';
    else if (enContra >= 2) resultado = 'rechazada';
  }

  return { total: votos.length, aFavor, enContra, abstenciones, presidenteVoto, cerrada, resultado };
}

async function listarPerfilesJunta(): Promise<Array<{ id: string; nombre: string; cargo: string; perfilId: string }>> {
  const junta = await listarJuntaDirectiva();
  return junta.map((miembro) => ({
    id: miembro.id,
    nombre: miembro.nombre,
    cargo: miembro.cargo,
    perfilId: miembro.perfilId ?? '',
  }));
}

async function contarAprobadas(solicitudId: string): Promise<number> {
  const { data } = await supabase.from('aprobaciones').select('id, estado').eq('solicitud_id', solicitudId);
  return ((data ?? []) as Fila[]).filter((fila) => fila.estado === 'aprobada').length;
}

async function sincronizarCierre(
  solicitudId: string,
  actorId: string | null,
  actorEmail: string,
): Promise<void> {
  const votos = await listarVotosJunta(solicitudId);
  const resumen = resumirVotos(votos);
  if (!resumen.cerrada || resumen.resultado === 'sin_decision') return;

  const { data: actual } = await supabase
    .from('solicitudes_credito')
    .select('estado')
    .eq('id', solicitudId)
    .maybeSingle();

  const estadoActual = texto((actual as Fila | null)?.estado);
  if (estadoActual === 'desembolsada' || estadoActual === resumen.resultado) return;

  const ahora = new Date().toISOString();
  const { error: errorSolicitud } = await supabase
    .from('solicitudes_credito')
    .update({
      estado: resumen.resultado,
      aprobaciones_completadas: resumen.aFavor,
      comentario_decision: `Votación de la junta directiva: ${resumen.aFavor} a favor, ${resumen.enContra} en contra, ${resumen.abstenciones} en abstención.`,
      resuelto_en: ahora,
    })
    .eq('id', solicitudId);

  if (errorSolicitud) throw new Error(errorSolicitud.message);

  await supabase
    .from('aprobaciones')
    .update({
      estado: resumen.resultado === 'aprobada' ? 'aprobada' : 'rechazada',
      decidido_en: ahora,
      comentario: COMENTARIO_CIERRE,
    })
    .eq('solicitud_id', solicitudId)
    .eq('estado', 'pendiente');

  const completadas = await contarAprobadas(solicitudId);
  await supabase.from('solicitudes_credito').update({ aprobaciones_completadas: completadas }).eq('id', solicitudId);

  await supabase.from('bitacora_auditoria').insert({
    entidad_tipo: 'solicitud_credito',
    entidad_id: solicitudId,
    accion: 'cierre_votacion_junta',
    campo: 'estado',
    valor_anterior: { estado: estadoActual },
    valor_nuevo: { estado: resumen.resultado, votos: votos.length },
    comentario: `La junta directiva resolvió ${resumen.resultado === 'aprobada' ? 'aprobar' : 'rechazar'} la solicitud con ${resumen.aFavor} votos a favor y ${resumen.enContra} en contra.`,
    actor_id: actorId,
    actor_email: actorEmail || null,
    actor_rol: 'junta_directiva',
  });
}

export interface EntradaVoto {
  solicitudId: string;
  miembro: MiembroJunta;
  decision: DecisionVoto;
  comentario: string;
  ultimosCuatro: string;
  actorId: string | null;
  actorEmail: string;
}

export async function registrarVotoJunta(entrada: EntradaVoto): Promise<void> {
  const { miembro } = entrada;

  if (!miembro.cedula) {
    throw new Error('El miembro no tiene cédula registrada. Cargala antes de registrar el voto.');
  }

  if (!validarUltimosCuatro(miembro.cedula, entrada.ultimosCuatro)) {
    throw new Error('Los últimos 4 dígitos no coinciden con la cédula registrada del miembro.');
  }

  const { data: existente, error: errorExistente } = await supabase
    .from('votos_credito')
    .select('id')
    .eq('solicitud_id', entrada.solicitudId)
    .eq('junta_id', miembro.id)
    .maybeSingle();

  if (errorExistente) throw new Error(errorExistente.message);
  if (existente) throw new Error('Ese miembro ya registró su voto en esta solicitud.');

  const { error } = await supabase.from('votos_credito').insert({
    solicitud_id: entrada.solicitudId,
    junta_id: miembro.id,
    miembro_nombre: miembro.nombre,
    cargo: miembro.cargo,
    decision: entrada.decision,
    comentario: entrada.comentario.trim() || null,
  });

  if (error) throw new Error(error.message);

  await supabase.from('bitacora_auditoria').insert({
    entidad_tipo: 'solicitud_credito',
    entidad_id: entrada.solicitudId,
    accion: 'voto_junta',
    campo: 'decision',
    valor_anterior: null,
    valor_nuevo: { decision: entrada.decision, miembro: miembro.nombre, cargo: miembro.cargo },
    comentario: entrada.comentario.trim() || null,
    actor_id: entrada.actorId,
    actor_email: entrada.actorEmail || null,
    actor_rol: 'junta_directiva',
  });

  await sincronizarCierre(entrada.solicitudId, entrada.actorId, entrada.actorEmail);
}

export async function anularVotoJunta(entrada: {
  voto: VotoJunta;
  motivo: string;
  actorId: string | null;
  actorEmail: string;
}): Promise<void> {
  if (!entrada.motivo.trim()) {
    throw new Error('Indicá el motivo de la anulación del voto.');
  }

  const { error } = await supabase.from('votos_credito').delete().eq('id', entrada.voto.id);
  if (error) throw new Error(error.message);

  await supabase.from('bitacora_auditoria').insert({
    entidad_tipo: 'solicitud_credito',
    entidad_id: entrada.voto.solicitudId,
    accion: 'anulacion_voto_junta',
    campo: 'decision',
    valor_anterior: { decision: entrada.voto.decision, miembro: entrada.voto.miembroNombre },
    valor_nuevo: null,
    comentario: entrada.motivo.trim(),
    actor_id: entrada.actorId,
    actor_email: entrada.actorEmail || null,
    actor_rol: 'administrador',
  });

  const votos = await listarVotosJunta(entrada.voto.solicitudId);
  if (votos.length >= VOTOS_JUNTA_REQUERIDOS) return;

  const { data: actual } = await supabase
    .from('solicitudes_credito')
    .select('estado')
    .eq('id', entrada.voto.solicitudId)
    .maybeSingle();

  const estadoActual = texto((actual as Fila | null)?.estado);
  if (estadoActual !== 'aprobada' && estadoActual !== 'rechazada') return;

  await supabase
    .from('solicitudes_credito')
    .update({ estado: 'en_revision', resuelto_en: null })
    .eq('id', entrada.voto.solicitudId);

  await supabase
    .from('aprobaciones')
    .update({ estado: 'pendiente', decidido_en: null, comentario: null })
    .eq('solicitud_id', entrada.voto.solicitudId)
    .eq('comentario', COMENTARIO_CIERRE);

  const completadas = await contarAprobadas(entrada.voto.solicitudId);
  await supabase
    .from('solicitudes_credito')
    .update({ aprobaciones_completadas: completadas })
    .eq('id', entrada.voto.solicitudId);
}

export async function actualizarCedulaMiembro(juntaId: string, cedula: string): Promise<void> {
  const digitos = normalizarCedula(cedula);
  if (digitos.length < 6) throw new Error('Ingresá una cédula válida (al menos 6 dígitos).');

  const { error } = await supabase.from('junta_directiva').update({ cedula: cedula.trim() }).eq('id', juntaId);
  if (error) throw new Error(error.message);
}

export async function obtenerVotosPorSolicitud(ids: string[]): Promise<Map<string, number>> {
  const mapa = new Map<string, number>();
  if (ids.length === 0) return mapa;

  const { data, error } = await supabase.from('votos_credito').select('solicitud_id').in('solicitud_id', ids);
  if (error) throw new Error(error.message);

  ((data ?? []) as Fila[]).forEach((fila) => {
    const id = texto(fila.solicitud_id);
    mapa.set(id, (mapa.get(id) ?? 0) + 1);
  });

  return mapa;
}

export async function listarMiembrosParaVoto(): Promise<Array<{ id: string; nombre: string; cargo: string; perfilId: string }>> {
  return listarPerfilesJunta();
}