import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';

export type TipoSesion = 'junta_directiva' | 'asamblea' | 'comite';
export type EstadoSesion = 'programada' | 'en_curso' | 'cerrada' | 'aprobada' | 'no_realizada';
export type EstadoDecision = 'pendiente' | 'aprobado' | 'rechazado';
export type TipoVoto = 'a_favor' | 'en_contra' | 'abstencion';

export interface SesionFila {
  id: string;
  titulo: string;
  tipo: TipoSesion;
  comiteId: string | null;
  comiteNombre: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  lugar: string;
  enlaceVirtual: string;
  estado: EstadoSesion;
  quorumRequerido: number;
  resumen: string;
  cerradaEn: string | null;
  aprobadaEn: string | null;
  puntos: number;
  asistentes: number;
  presentes: number;
}

export interface PuntoAgenda {
  id: string;
  sesionId: string;
  orden: number;
  titulo: string;
  descripcion: string;
  notas: string;
  ponente: string;
  estadoDecision: EstadoDecision;
}

export interface AsistenteFila {
  id: string;
  sesionId: string;
  perfilId: string | null;
  nombre: string;
  cargo: string;
  tipo: string;
  presente: boolean;
  justificacion: string;
}

export interface AcuerdoTareaResumen {
  id: string;
  titulo: string;
  estado: string;
}

export interface AcuerdoFila {
  id: string;
  sesionId: string;
  puntoAgendaId: string | null;
  texto: string;
  estadoDecision: EstadoDecision;
  votosAFavor: number;
  votosEnContra: number;
  abstenciones: number;
  tareaId: string | null;
  tareasVinculadas: AcuerdoTareaResumen[];
  responsableId: string | null;
}

export interface MinutaFila {
  id: string;
  contenido: string;
  version: number;
  aprobada: boolean;
  aprobadaEn: string | null;
}

export interface SesionDetalle {
  sesion: SesionFila;
  puntos: PuntoAgenda[];
  asistentes: AsistenteFila[];
  acuerdos: AcuerdoFila[];
  minuta: MinutaFila | null;
}

type Fila = Record<string, unknown>;

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined ? porDefecto : String(valor);
}

/** Vista previa de una línea de la minuta, sin saltos de línea ni espacios repetidos. */
function extractoMinuta(contenido: string): string {
  const plano = contenido.replace(/\s+/g, ' ').trim();
  return plano.length > 140 ? `${plano.slice(0, 140)}…` : plano;
}

function tipoSesion(valor: unknown): TipoSesion {
  return valor === 'asamblea' || valor === 'comite' ? valor : 'junta_directiva';
}

function estadoSesion(valor: unknown): EstadoSesion {
  const permitidos: EstadoSesion[] = ['programada', 'en_curso', 'cerrada', 'aprobada', 'no_realizada'];
  return permitidos.includes(valor as EstadoSesion) ? (valor as EstadoSesion) : 'programada';
}

function estadoDecision(valor: unknown): EstadoDecision {
  return valor === 'aprobado' || valor === 'rechazado' ? valor : 'pendiente';
}

export async function listarSesiones(): Promise<SesionFila[]> {
  const { data, error } = await supabase.from('sesiones').select('*').order('fecha', { ascending: false });
  if (error) throw new Error(error.message);

  const filas = (data ?? []) as Fila[];
  const ids = filas.map((fila) => texto(fila.id));
  const comiteIds = Array.from(new Set(filas.map((fila) => texto(fila.comite_id)).filter(Boolean)));

  const [{ data: comites }, puntos, asistentes] = await Promise.all([
    comiteIds.length ? supabase.from('comites').select('id, nombre').in('id', comiteIds) : Promise.resolve({ data: [] as Fila[] }),
    ids.length ? supabase.from('puntos_agenda').select('id, sesion_id').in('sesion_id', ids) : Promise.resolve({ data: [] as Fila[] }),
    ids.length ? supabase.from('asistentes').select('sesion_id, presente').in('sesion_id', ids) : Promise.resolve({ data: [] as Fila[] }),
  ]);

  const nombreComite = new Map(((comites ?? []) as Fila[]).map((fila) => [texto(fila.id), texto(fila.nombre)]));
  const contarPuntos = new Map<string, number>();
  ((puntos.data ?? []) as Fila[]).forEach((fila) => {
    const id = texto(fila.sesion_id);
    contarPuntos.set(id, (contarPuntos.get(id) ?? 0) + 1);
  });
  const contarAsistentes = new Map<string, { total: number; presentes: number }>();
  ((asistentes.data ?? []) as Fila[]).forEach((fila) => {
    const id = texto(fila.sesion_id);
    const actual = contarAsistentes.get(id) ?? { total: 0, presentes: 0 };
    actual.total += 1;
    if (fila.presente) actual.presentes += 1;
    contarAsistentes.set(id, actual);
  });

  return filas.map((fila) => {
    const id = texto(fila.id);
    const conteo = contarAsistentes.get(id) ?? { total: 0, presentes: 0 };
    return {
      id,
      titulo: texto(fila.titulo),
      tipo: tipoSesion(fila.tipo),
      comiteId: (fila.comite_id as string | null) ?? null,
      comiteNombre: nombreComite.get(texto(fila.comite_id)) ?? '',
      fecha: texto(fila.fecha),
      horaInicio: texto(fila.hora_inicio),
      horaFin: texto(fila.hora_fin),
      lugar: texto(fila.lugar),
      enlaceVirtual: texto(fila.enlace_virtual),
      estado: estadoSesion(fila.estado),
      quorumRequerido: aNumero(fila.quorum_requerido),
      resumen: texto(fila.resumen),
      cerradaEn: (fila.cerrada_en as string | null) ?? null,
      aprobadaEn: (fila.aprobada_en as string | null) ?? null,
      puntos: contarPuntos.get(id) ?? 0,
      asistentes: conteo.total,
      presentes: conteo.presentes,
    };
  });
}

export interface EntradaSesion {
  id?: string;
  titulo: string;
  tipo: TipoSesion;
  comiteId: string | null;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  lugar: string;
  enlaceVirtual: string;
  estado: EstadoSesion;
  quorumRequerido: number;
  resumen: string;
}

export async function guardarSesion(entrada: EntradaSesion): Promise<string> {
  const cuerpo = {
    titulo: entrada.titulo.trim(),
    tipo: entrada.tipo,
    comite_id: entrada.comiteId,
    fecha: entrada.fecha,
    hora_inicio: entrada.horaInicio || null,
    hora_fin: entrada.horaFin || null,
    lugar: entrada.lugar.trim() || null,
    enlace_virtual: entrada.enlaceVirtual.trim() || null,
    estado: entrada.estado,
    quorum_requerido: entrada.quorumRequerido,
    resumen: entrada.resumen.trim() || null,
  };

  if (entrada.id) {
    const { error } = await supabase.from('sesiones').update(cuerpo).eq('id', entrada.id);
    if (error) throw new Error(error.message);
    return entrada.id;
  }

  const { data, error } = await supabase.from('sesiones').insert(cuerpo).select('id').maybeSingle();
  if (error) throw new Error(error.message);
  return texto((data as Fila | null)?.id);
}

export async function actualizarEstadoSesion(id: string, estado: EstadoSesion): Promise<void> {
  const { error } = await supabase
    .from('sesiones')
    .update({
      estado,
      cerrada_en: estado === 'cerrada' || estado === 'no_realizada' ? new Date().toISOString() : null,
      aprobada_en: estado === 'aprobada' ? new Date().toISOString() : null,
    })
    .eq('id', id);
  if (error) throw new Error(error.message);
}

/** Marca la sesión como no realizada y deja registrado el motivo al inicio del resumen. */
export async function marcarSesionNoRealizada(sesionId: string, nota: string): Promise<void> {
  const { data, error } = await supabase.from('sesiones').select('resumen').eq('id', sesionId).maybeSingle();
  if (error) throw new Error(error.message);

  const resumenPrevio = texto((data as Fila | null)?.resumen).trim();
  const resumen = [nota.trim(), resumenPrevio].filter(Boolean).join('\n\n');

  const { error: errorUpdate } = await supabase
    .from('sesiones')
    .update({ estado: 'no_realizada', cerrada_en: new Date().toISOString(), resumen: resumen || null })
    .eq('id', sesionId);
  if (errorUpdate) throw new Error(errorUpdate.message);
}

export async function obtenerSesionDetalle(id: string): Promise<SesionDetalle | null> {
  const sesiones = await listarSesiones();
  const sesion = sesiones.find((fila) => fila.id === id);
  if (!sesion) return null;

  const [{ data: puntos }, { data: asistentes }, { data: acuerdos }, { data: minuta }] = await Promise.all([
    supabase.from('puntos_agenda').select('*').eq('sesion_id', id).order('orden', { ascending: true }),
    supabase.from('asistentes').select('*').eq('sesion_id', id).order('created_at', { ascending: true }),
    supabase.from('acuerdos').select('*').eq('sesion_id', id).order('created_at', { ascending: true }),
    supabase.from('minutas').select('*').eq('sesion_id', id).maybeSingle(),
  ]);

  const asistentesFilas = (asistentes ?? []) as Fila[];
  const nombres = new Map<string, string>();
  const perfilIds = asistentesFilas.map((fila) => texto(fila.perfil_id)).filter(Boolean);
  if (perfilIds.length > 0) {
    const { data: perfiles } = await supabase.from('perfiles').select('id, nombre_completo').in('id', perfilIds);
    ((perfiles ?? []) as Fila[]).forEach((perfil) => nombres.set(texto(perfil.id), texto(perfil.nombre_completo)));
  }

  const acuerdosFilas = (acuerdos ?? []) as Fila[];
  const acuerdosIds = acuerdosFilas.map((fila) => texto(fila.id)).filter(Boolean);
  const tareasPorAcuerdo = new Map<string, AcuerdoTareaResumen[]>();
  const agregarTarea = (acuerdoId: string, tarea: AcuerdoTareaResumen) => {
    const acumulado = tareasPorAcuerdo.get(acuerdoId) ?? [];
    if (acumulado.some((item) => item.id === tarea.id)) return;
    acumulado.push(tarea);
    tareasPorAcuerdo.set(acuerdoId, acumulado);
  };

  if (acuerdosIds.length > 0) {
    const { data: vinculadas } = await supabase
      .from('tareas')
      .select('id, titulo, estado, acuerdo_origen_id')
      .in('acuerdo_origen_id', acuerdosIds)
      .order('created_at', { ascending: true });

    const filasVinculadas = (vinculadas ?? []) as Fila[];
    const idsConOrigen = new Set(filasVinculadas.map((fila) => texto(fila.id)));
    filasVinculadas.forEach((fila) => {
      agregarTarea(texto(fila.acuerdo_origen_id), {
        id: texto(fila.id),
        titulo: texto(fila.titulo, 'Tarea sin título'),
        estado: texto(fila.estado, 'pendiente'),
      });
    });

    // Tareas antiguas cuyo único vínculo es el campo tarea_id del acuerdo.
    const idsAntiguos = acuerdosFilas
      .map((fila) => texto(fila.tarea_id))
      .filter((tareaId) => tareaId !== '' && !idsConOrigen.has(tareaId));
    if (idsAntiguos.length > 0) {
      const { data: antiguas } = await supabase.from('tareas').select('id, titulo, estado').in('id', idsAntiguos);
      ((antiguas ?? []) as Fila[]).forEach((fila) => {
        const acuerdoFila = acuerdosFilas.find((item) => texto(item.tarea_id) === texto(fila.id));
        if (!acuerdoFila) return;
        agregarTarea(texto(acuerdoFila.id), {
          id: texto(fila.id),
          titulo: texto(fila.titulo, 'Tarea sin título'),
          estado: texto(fila.estado, 'pendiente'),
        });
      });
    }
  }

  return {
    sesion,
    puntos: ((puntos ?? []) as Fila[]).map((fila) => ({
      id: texto(fila.id),
      sesionId: texto(fila.sesion_id),
      orden: aNumero(fila.orden),
      titulo: texto(fila.titulo),
      descripcion: texto(fila.descripcion),
      notas: texto(fila.notas),
      ponente: texto(fila.ponente),
      estadoDecision: estadoDecision(fila.estado_decision),
    })),
    asistentes: asistentesFilas.map((fila) => ({
      id: texto(fila.id),
      sesionId: texto(fila.sesion_id),
      perfilId: (fila.perfil_id as string | null) ?? null,
      nombre: nombres.get(texto(fila.perfil_id)) || texto(fila.nombre_externo, 'Sin nombre'),
      cargo: texto(fila.cargo),
      tipo: texto(fila.tipo, 'asociado'),
      presente: Boolean(fila.presente),
      justificacion: texto(fila.justificacion),
    })),
    acuerdos: acuerdosFilas.map((fila) => ({
      id: texto(fila.id),
      sesionId: texto(fila.sesion_id),
      puntoAgendaId: (fila.punto_agenda_id as string | null) ?? null,
      texto: texto(fila.texto),
      estadoDecision: estadoDecision(fila.estado_decision),
      votosAFavor: aNumero(fila.votos_a_favor),
      votosEnContra: aNumero(fila.votos_en_contra),
      abstenciones: aNumero(fila.abstenciones),
      tareaId: (fila.tarea_id as string | null) ?? null,
      tareasVinculadas: tareasPorAcuerdo.get(texto(fila.id)) ?? [],
      responsableId: (fila.responsable_id as string | null) ?? null,
    })),
    minuta: minuta
      ? {
          id: texto((minuta as Fila).id),
          contenido: texto((minuta as Fila).contenido),
          version: aNumero((minuta as Fila).version, 1),
          aprobada: Boolean((minuta as Fila).aprobada),
          aprobadaEn: ((minuta as Fila).aprobada_en as string | null) ?? null,
        }
      : null,
  };
}

export interface MinutaListado {
  sesion: SesionFila;
  version: number;
  aprobada: boolean;
  aprobadaEn: string | null;
  extracto: string;
  acuerdosTotal: number;
  acuerdosConTarea: number;
}

/** Lista las minutas de las reuniones de Junta Directiva con su estado y avance de tareas. */
export async function listarMinutasJunta(): Promise<MinutaListado[]> {
  const sesiones = (await listarSesiones()).filter((fila) => fila.tipo === 'junta_directiva');
  if (sesiones.length === 0) return [];

  const ids = sesiones.map((fila) => fila.id);

  const [{ data: minutas, error: errorMinutas }, { data: acuerdos, error: errorAcuerdos }] = await Promise.all([
    supabase.from('minutas').select('id, sesion_id, contenido, version, aprobada, aprobada_en').in('sesion_id', ids),
    supabase.from('acuerdos').select('id, sesion_id, tarea_id').in('sesion_id', ids),
  ]);

  if (errorMinutas) throw new Error(errorMinutas.message);
  if (errorAcuerdos) throw new Error(errorAcuerdos.message);

  const minutaPorSesion = new Map<string, Fila>();
  ((minutas ?? []) as Fila[]).forEach((fila) => minutaPorSesion.set(texto(fila.sesion_id), fila));

  const acuerdosTotal = new Map<string, number>();
  const acuerdosConTarea = new Map<string, number>();
  ((acuerdos ?? []) as Fila[]).forEach((fila) => {
    const id = texto(fila.sesion_id);
    acuerdosTotal.set(id, (acuerdosTotal.get(id) ?? 0) + 1);
    if (fila.tarea_id) acuerdosConTarea.set(id, (acuerdosConTarea.get(id) ?? 0) + 1);
  });

  return sesiones.map((sesion) => {
    const minuta = minutaPorSesion.get(sesion.id);
    const contenido = texto(minuta?.contenido).replace(/\s+/g, ' ').trim();
    return {
      sesion,
      version: aNumero(minuta?.version, 1),
      aprobada: Boolean(minuta?.aprobada),
      aprobadaEn: (minuta?.aprobada_en as string | null) ?? null,
      extracto: extractoMinuta(contenido),
      acuerdosTotal: acuerdosTotal.get(sesion.id) ?? 0,
      acuerdosConTarea: acuerdosConTarea.get(sesion.id) ?? 0,
    };
  });
}

export interface EntradaPunto {
  id?: string;
  sesionId: string;
  orden: number;
  titulo: string;
  descripcion: string;
  ponente: string;
  estadoDecision: EstadoDecision;
}

export async function guardarPunto(entrada: EntradaPunto): Promise<void> {
  const cuerpo = {
    sesion_id: entrada.sesionId,
    orden: entrada.orden,
    titulo: entrada.titulo.trim(),
    descripcion: entrada.descripcion.trim() || null,
    ponente: entrada.ponente.trim() || null,
    estado_decision: entrada.estadoDecision,
  };

  const { error } = entrada.id
    ? await supabase.from('puntos_agenda').update(cuerpo).eq('id', entrada.id)
    : await supabase.from('puntos_agenda').insert(cuerpo);

  if (error) throw new Error(error.message);
}

export async function eliminarPunto(id: string): Promise<void> {
  const { error } = await supabase.from('puntos_agenda').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function guardarAsistente(entrada: {
  id?: string;
  sesionId: string;
  perfilId: string | null;
  nombreExterno: string;
  cargo: string;
  tipo: string;
  presente: boolean;
}): Promise<void> {
  const cuerpo = {
    sesion_id: entrada.sesionId,
    perfil_id: entrada.perfilId,
    nombre_externo: entrada.nombreExterno.trim() || null,
    cargo: entrada.cargo.trim() || null,
    tipo: entrada.tipo,
    presente: entrada.presente,
  };

  const { error } = entrada.id
    ? await supabase.from('asistentes').update(cuerpo).eq('id', entrada.id)
    : await supabase.from('asistentes').insert(cuerpo);

  if (error) throw new Error(error.message);
}

export async function eliminarAsistente(id: string): Promise<void> {
  const { error } = await supabase.from('asistentes').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export interface MiembroJunta {
  id: string;
  perfilId: string | null;
  nombre: string;
  cargo: string;
  orden: number;
}

/** Integrantes activos de la Junta Directiva, ordenados por cargo. */
export async function listarMiembrosJunta(): Promise<MiembroJunta[]> {
  const { data, error } = await supabase
    .from('junta_directiva')
    .select('id, perfil_id, nombre, cargo, orden')
    .eq('activo', true)
    .order('orden', { ascending: true });

  if (error) throw new Error(error.message);

  return ((data ?? []) as Fila[]).map((fila) => ({
    id: texto(fila.id),
    perfilId: (fila.perfil_id as string | null) ?? null,
    nombre: texto(fila.nombre, 'Miembro de la junta'),
    cargo: texto(fila.cargo),
    orden: aNumero(fila.orden),
  }));
}

/** Quórum sugerido: mayoría simple de los integrantes convocados. */
export function quorumSugerido(total: number): number {
  return total > 0 ? Math.floor(total / 2) + 1 : 0;
}

function normalizarNombre(valor: string): string {
  return valor
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Carga como asistentes a todos los integrantes activos de la Junta que todavía no
 * estén registrados en la sesión. Devuelve cuántos se agregaron.
 */
export async function cargarAsistentesJunta(
  sesionId: string,
  opciones: { presente?: boolean } = {},
): Promise<number> {
  const miembros = await listarMiembrosJunta();
  if (miembros.length === 0) return 0;

  const { data, error } = await supabase
    .from('asistentes')
    .select('perfil_id, nombre_externo')
    .eq('sesion_id', sesionId);
  if (error) throw new Error(error.message);

  const filas = (data ?? []) as Fila[];
  const perfilesPresentes = new Set(filas.map((fila) => texto(fila.perfil_id)).filter(Boolean));
  const nombresPresentes = new Set(filas.map((fila) => normalizarNombre(texto(fila.nombre_externo))).filter(Boolean));

  const faltantes = miembros.filter((miembro) => {
    if (miembro.perfilId && perfilesPresentes.has(miembro.perfilId)) return false;
    return !nombresPresentes.has(normalizarNombre(miembro.nombre));
  });
  if (faltantes.length === 0) return 0;

  const { error: errorInsert } = await supabase.from('asistentes').insert(
    faltantes.map((miembro) => ({
      sesion_id: sesionId,
      perfil_id: miembro.perfilId,
      nombre_externo: miembro.perfilId ? null : miembro.nombre,
      cargo: miembro.cargo || null,
      tipo: 'directivo',
      presente: opciones.presente ?? false,
    })),
  );
  if (errorInsert) throw new Error(errorInsert.message);

  return faltantes.length;
}

/** Marca a todos los asistentes registrados como presentes o ausentes de una sola vez. */
export async function marcarPresenciaMasiva(sesionId: string, presente: boolean): Promise<void> {
  const { error } = await supabase.from('asistentes').update({ presente }).eq('sesion_id', sesionId);
  if (error) throw new Error(error.message);
}

export async function guardarMinuta(sesionId: string, contenido: string, perfilId: string | null): Promise<void> {
  const { data, error } = await supabase.from('minutas').select('id, version').eq('sesion_id', sesionId).maybeSingle();
  if (error) throw new Error(error.message);

  if (data) {
    const { error: errorUpdate } = await supabase
      .from('minutas')
      .update({ contenido, version: aNumero((data as Fila).version, 1) + 1, editada_por: perfilId })
      .eq('id', texto((data as Fila).id));
    if (errorUpdate) throw new Error(errorUpdate.message);
    return;
  }

  const { error: errorInsert } = await supabase
    .from('minutas')
    .insert({ sesion_id: sesionId, contenido, editada_por: perfilId });
  if (errorInsert) throw new Error(errorInsert.message);
}

export async function aprobarMinuta(sesionId: string, perfilId: string | null): Promise<void> {
  const { error } = await supabase
    .from('minutas')
    .update({ aprobada: true, aprobada_por: perfilId, aprobada_en: new Date().toISOString() })
    .eq('sesion_id', sesionId);
  if (error) throw new Error(error.message);
}

export async function guardarAcuerdo(entrada: {
  id?: string;
  sesionId: string;
  puntoAgendaId: string | null;
  texto: string;
  estadoDecision: EstadoDecision;
  votosAFavor: number;
  votosEnContra: number;
  abstenciones: number;
}): Promise<void> {
  const cuerpo = {
    sesion_id: entrada.sesionId,
    punto_agenda_id: entrada.puntoAgendaId,
    texto: entrada.texto.trim(),
    estado_decision: entrada.estadoDecision,
    votos_a_favor: entrada.votosAFavor,
    votos_en_contra: entrada.votosEnContra,
    abstenciones: entrada.abstenciones,
  };

  const { error } = entrada.id
    ? await supabase.from('acuerdos').update(cuerpo).eq('id', entrada.id)
    : await supabase.from('acuerdos').insert(cuerpo);

  if (error) throw new Error(error.message);
}

export async function eliminarAcuerdo(id: string): Promise<void> {
  const { error } = await supabase.from('acuerdos').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function convertirAcuerdoEnTarea(
  acuerdoId: string,
  datos: { titulo: string; descripcion: string; comiteId: string | null; fechaLimite: string | null; prioridad: string; responsableIds: string[] },
): Promise<string> {
  const { data: acuerdo, error: errorAcuerdo } = await supabase
    .from('acuerdos')
    .select('id, sesion_id, tarea_id')
    .eq('id', acuerdoId)
    .maybeSingle();

  if (errorAcuerdo) throw new Error(errorAcuerdo.message);
  if (!acuerdo) throw new Error('El acuerdo no existe.');

  const fila = acuerdo as Fila;

  const { data: tarea, error: errorTarea } = await supabase
    .from('tareas')
    .insert({
      codigo: `T-${Date.now().toString().slice(-6)}`,
      titulo: datos.titulo.trim(),
      descripcion: datos.descripcion.trim() || null,
      comite_id: datos.comiteId,
      responsable_id: datos.responsableIds[0] ?? null,
      prioridad: datos.prioridad,
      estado: 'pendiente',
      fecha_limite: datos.fechaLimite || null,
      sesion_origen_id: texto(fila.sesion_id),
      acuerdo_origen_id: acuerdoId,
    })
    .select('id')
    .maybeSingle();

  if (errorTarea) throw new Error(errorTarea.message);

  const tareaId = texto((tarea as Fila | null)?.id);
  if (!tareaId) return '';

  // Un acuerdo puede generar varias tareas: tarea_id solo guarda la referencia principal.
  if (!fila.tarea_id) {
    const { error: errorVinculo } = await supabase.from('acuerdos').update({ tarea_id: tareaId }).eq('id', acuerdoId);
    if (errorVinculo) throw new Error(errorVinculo.message);
  }

  const responsables = Array.from(new Set(datos.responsableIds.filter(Boolean)));
  if (responsables.length > 0) {
    const { error: errorResponsables } = await supabase
      .from('tarea_responsables')
      .insert(responsables.map((perfilId) => ({ tarea_id: tareaId, perfil_id: perfilId })));
    if (errorResponsables) throw new Error(errorResponsables.message);
  }

  return tareaId;
}

export type ModoSesionCopia = 'copiar' | 'mover';

export interface ContenidoSesion {
  puntos: number;
  asistentes: number;
  acuerdos: number;
  tareas: number;
}

export interface OpcionesCopiaSesion {
  puntos: boolean;
  asistentes: boolean;
  acuerdos: boolean;
  tareas: boolean;
  modo: ModoSesionCopia;
}

export interface ResultadoCopiaSesion {
  destinoId: string;
  modo: ModoSesionCopia;
  puntos: number;
  asistentes: number;
  acuerdos: number;
  tareas: number;
}

/** Cuenta cuánto contenido tiene una sesión, para mostrar el detalle antes de copiarlo. */
export async function contarContenidoSesion(sesionId: string): Promise<ContenidoSesion> {
  const [puntos, asistentes, acuerdos, tareas] = await Promise.all([
    supabase.from('puntos_agenda').select('id', { count: 'exact', head: true }).eq('sesion_id', sesionId),
    supabase.from('asistentes').select('id', { count: 'exact', head: true }).eq('sesion_id', sesionId),
    supabase.from('acuerdos').select('id', { count: 'exact', head: true }).eq('sesion_id', sesionId),
    supabase.from('tareas').select('id', { count: 'exact', head: true }).eq('sesion_origen_id', sesionId),
  ]);

  return {
    puntos: puntos.count ?? 0,
    asistentes: asistentes.count ?? 0,
    acuerdos: acuerdos.count ?? 0,
    tareas: tareas.count ?? 0,
  };
}

/**
 * Pasa el contenido de una sesión a otra, ya sea copiándolo (la sesión original queda
 * intacta) o moviéndolo (el contenido se traslada y la original queda sin él).
 * Los acuerdos copiados vuelven a quedar pendientes y sin votos.
 */
export async function copiarContenidoSesion(
  origenId: string,
  destinoId: string,
  opciones: OpcionesCopiaSesion,
): Promise<ResultadoCopiaSesion> {
  if (!origenId || !destinoId) throw new Error('Falta indicar la sesión de origen y la de destino.');
  if (origenId === destinoId) throw new Error('La sesión de destino tiene que ser distinta de la de origen.');

  const mover = opciones.modo === 'mover';
  const resultado: ResultadoCopiaSesion = {
    destinoId,
    modo: opciones.modo,
    puntos: 0,
    asistentes: 0,
    acuerdos: 0,
    tareas: 0,
  };

  // 1. Puntos del orden del día (se guarda el mapa de ids para reenganchar los acuerdos).
  const mapaPuntos = new Map<string, string>();
  if (opciones.puntos) {
    const { data: origenPuntos, error: errorPuntos } = await supabase
      .from('puntos_agenda')
      .select('id, titulo, descripcion, ponente')
      .eq('sesion_id', origenId)
      .order('orden', { ascending: true });
    if (errorPuntos) throw new Error(errorPuntos.message);

    const { data: ultimoPunto, error: errorOrden } = await supabase
      .from('puntos_agenda')
      .select('orden')
      .eq('sesion_id', destinoId)
      .order('orden', { ascending: false })
      .limit(1);
    if (errorOrden) throw new Error(errorOrden.message);

    let orden = aNumero(((ultimoPunto ?? []) as Fila[])[0]?.orden, 0);

    for (const punto of (origenPuntos ?? []) as Fila[]) {
      orden += 1;
      const puntoId = texto(punto.id);

      if (mover) {
        const { error } = await supabase
          .from('puntos_agenda')
          .update({ sesion_id: destinoId, orden })
          .eq('id', puntoId);
        if (error) throw new Error(error.message);
        mapaPuntos.set(puntoId, puntoId);
      } else {
        const { data: creado, error } = await supabase
          .from('puntos_agenda')
          .insert({
            sesion_id: destinoId,
            orden,
            titulo: texto(punto.titulo),
            descripcion: texto(punto.descripcion) || null,
            ponente: texto(punto.ponente) || null,
            estado_decision: 'pendiente',
          })
          .select('id')
          .maybeSingle();
        if (error) throw new Error(error.message);
        const nuevoId = texto((creado as Fila | null)?.id);
        if (nuevoId) mapaPuntos.set(puntoId, nuevoId);
      }
      resultado.puntos += 1;
    }
  }

  // 2. Convocados: siempre se agregan a la sesión de destino con la asistencia en blanco.
  if (opciones.asistentes) {
    const { data: origenAsistentes, error: errorAsistentes } = await supabase
      .from('asistentes')
      .select('perfil_id, nombre_externo, cargo, tipo')
      .eq('sesion_id', origenId);
    if (errorAsistentes) throw new Error(errorAsistentes.message);

    const { data: destinoAsistentes, error: errorDestino } = await supabase
      .from('asistentes')
      .select('perfil_id, nombre_externo')
      .eq('sesion_id', destinoId);
    if (errorDestino) throw new Error(errorDestino.message);

    const filasDestino = (destinoAsistentes ?? []) as Fila[];
    const perfilesDestino = new Set(filasDestino.map((fila) => texto(fila.perfil_id)).filter(Boolean));
    const nombresDestino = new Set(
      filasDestino.map((fila) => normalizarNombre(texto(fila.nombre_externo))).filter(Boolean),
    );

    const faltantes = ((origenAsistentes ?? []) as Fila[]).filter((fila) => {
      const perfilId = texto(fila.perfil_id);
      if (perfilId) return !perfilesDestino.has(perfilId);
      const nombre = normalizarNombre(texto(fila.nombre_externo));
      return nombre !== '' && !nombresDestino.has(nombre);
    });

    if (faltantes.length > 0) {
      const { error } = await supabase.from('asistentes').insert(
        faltantes.map((fila) => ({
          sesion_id: destinoId,
          perfil_id: (fila.perfil_id as string | null) ?? null,
          nombre_externo: texto(fila.nombre_externo) || null,
          cargo: texto(fila.cargo) || null,
          tipo: texto(fila.tipo, 'asociado'),
          presente: false,
        })),
      );
      if (error) throw new Error(error.message);
      resultado.asistentes = faltantes.length;
    }
  }

  // 3. Acuerdos (se guarda el mapa de ids para reenganchar las tareas).
  const mapaAcuerdos = new Map<string, string>();
  if (opciones.acuerdos) {
    const { data: origenAcuerdos, error: errorAcuerdos } = await supabase
      .from('acuerdos')
      .select('id, punto_agenda_id, texto, responsable_id, fecha_limite')
      .eq('sesion_id', origenId)
      .order('created_at', { ascending: true });
    if (errorAcuerdos) throw new Error(errorAcuerdos.message);

    for (const acuerdo of (origenAcuerdos ?? []) as Fila[]) {
      const acuerdoId = texto(acuerdo.id);
      const puntoOrigen = texto(acuerdo.punto_agenda_id);
      const puntoDestino = puntoOrigen ? mapaPuntos.get(puntoOrigen) ?? null : null;

      if (mover) {
        const { error } = await supabase
          .from('acuerdos')
          .update({ sesion_id: destinoId, punto_agenda_id: puntoDestino })
          .eq('id', acuerdoId);
        if (error) throw new Error(error.message);
        mapaAcuerdos.set(acuerdoId, acuerdoId);
      } else {
        const { data: creado, error } = await supabase
          .from('acuerdos')
          .insert({
            sesion_id: destinoId,
            punto_agenda_id: puntoDestino,
            texto: texto(acuerdo.texto),
            estado_decision: 'pendiente',
            votos_a_favor: 0,
            votos_en_contra: 0,
            abstenciones: 0,
            responsable_id: (acuerdo.responsable_id as string | null) ?? null,
            fecha_limite: (acuerdo.fecha_limite as string | null) ?? null,
          })
          .select('id')
          .maybeSingle();
        if (error) throw new Error(error.message);
        const nuevoId = texto((creado as Fila | null)?.id);
        if (nuevoId) mapaAcuerdos.set(acuerdoId, nuevoId);
      }
      resultado.acuerdos += 1;
    }
  }

  // 4. Tareas nacidas en esta sesión, con sus responsables.
  if (opciones.tareas) {
    const { data: origenTareas, error: errorTareas } = await supabase
      .from('tareas')
      .select('id, titulo, descripcion, comite_id, responsable_id, prioridad, estado, fecha_limite, acuerdo_origen_id, etiquetas, orden')
      .eq('sesion_origen_id', origenId)
      .order('created_at', { ascending: true });
    if (errorTareas) throw new Error(errorTareas.message);

    const tareasFilas = (origenTareas ?? []) as Fila[];

    if (mover) {
      const ids = tareasFilas.map((fila) => texto(fila.id)).filter(Boolean);
      if (ids.length > 0) {
        const { error } = await supabase.from('tareas').update({ sesion_origen_id: destinoId }).in('id', ids);
        if (error) throw new Error(error.message);
        resultado.tareas = ids.length;
      }
    } else {
      const semilla = Date.now().toString().slice(-6);

      for (let indice = 0; indice < tareasFilas.length; indice += 1) {
        const fila = tareasFilas[indice];
        const acuerdoOrigen = texto(fila.acuerdo_origen_id);

        const { data: creada, error } = await supabase
          .from('tareas')
          .insert({
            codigo: `T-${semilla}${indice + 1}`,
            titulo: texto(fila.titulo),
            descripcion: texto(fila.descripcion) || null,
            comite_id: (fila.comite_id as string | null) ?? null,
            responsable_id: (fila.responsable_id as string | null) ?? null,
            prioridad: texto(fila.prioridad, 'media'),
            estado: texto(fila.estado, 'pendiente'),
            fecha_limite: (fila.fecha_limite as string | null) ?? null,
            etiquetas: (Array.isArray(fila.etiquetas) ? fila.etiquetas : []) as string[],
            orden: aNumero(fila.orden),
            sesion_origen_id: destinoId,
            acuerdo_origen_id: acuerdoOrigen ? mapaAcuerdos.get(acuerdoOrigen) ?? null : null,
          })
          .select('id')
          .maybeSingle();
        if (error) throw new Error(error.message);

        const nuevaTareaId = texto((creada as Fila | null)?.id);
        resultado.tareas += 1;

        if (!nuevaTareaId) continue;

        const { data: responsables, error: errorResponsables } = await supabase
          .from('tarea_responsables')
          .select('perfil_id')
          .eq('tarea_id', texto(fila.id));
        if (errorResponsables) throw new Error(errorResponsables.message);

        const perfilesIds = ((responsables ?? []) as Fila[]).map((item) => texto(item.perfil_id)).filter(Boolean);
        if (perfilesIds.length > 0) {
          const { error: errorInsert } = await supabase
            .from('tarea_responsables')
            .insert(perfilesIds.map((perfilId) => ({ tarea_id: nuevaTareaId, perfil_id: perfilId })));
          if (errorInsert) throw new Error(errorInsert.message);
        }
      }
    }
  }

  return resultado;
}

export interface EntradaReprogramacion {
  titulo: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
}

export interface ResultadoReprogramacion extends ResultadoCopiaSesion {
  origenId: string;
}

/**
 * Reprograma una sesión en un solo paso: crea la nueva con la misma agenda, los
 * convocados, los acuerdos y las tareas, y deja la original marcada como no
 * realizada por falta de quórum.
 */
export async function reprogramarSesion(
  origen: SesionFila,
  entrada: EntradaReprogramacion,
): Promise<ResultadoReprogramacion> {
  const destinoId = await guardarSesion({
    titulo: entrada.titulo.trim(),
    tipo: origen.tipo,
    comiteId: origen.comiteId,
    fecha: entrada.fecha,
    horaInicio: entrada.horaInicio,
    horaFin: entrada.horaFin,
    lugar: origen.lugar,
    enlaceVirtual: origen.enlaceVirtual,
    estado: 'programada',
    quorumRequerido: origen.quorumRequerido,
    resumen: '',
  });

  if (!destinoId) throw new Error('No pudimos crear la sesión reprogramada.');

  let copia: ResultadoCopiaSesion;
  try {
    copia = await copiarContenidoSesion(origen.id, destinoId, {
      puntos: true,
      asistentes: true,
      acuerdos: true,
      tareas: true,
      modo: 'copiar',
    });
  } catch (errorCapturado) {
    const detalle = errorCapturado instanceof Error ? errorCapturado.message : 'Error desconocido.';
    throw new Error(`Creamos la sesión reprogramada, pero no se pudo pasar el contenido. ${detalle}`);
  }

  const hora = entrada.horaInicio ? ` a las ${entrada.horaInicio.slice(0, 5)}` : '';
  await marcarSesionNoRealizada(
    origen.id,
    `No realizada por falta de quórum. Reprogramada para el ${entrada.fecha}${hora}.`,
  );

  return { ...copia, origenId: origen.id };
}