import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';

export type EstadoTarea = 'pendiente' | 'en_progreso' | 'bloqueado' | 'hecho';
export type PrioridadTarea = 'baja' | 'media' | 'alta' | 'urgente';

export interface TareaFila {
  id: string;
  codigo: string;
  titulo: string;
  descripcion: string;
  comiteId: string | null;
  comiteNombre: string;
  responsableId: string | null;
  responsableNombre: string;
  responsables: Array<{ id: string; nombre: string }>;
  prioridad: PrioridadTarea;
  estado: EstadoTarea;
  fechaLimite: string | null;
  etiquetas: string[];
  orden: number;
  sesionOrigenId: string | null;
  creadoEn: string;
  comentarios: number;
}

export interface ComentarioTarea {
  id: string;
  autorNombre: string;
  contenido: string;
  creadoEn: string;
}

export interface HistorialTarea {
  id: string;
  campo: string;
  valorAnterior: string;
  valorNuevo: string;
  actorNombre: string;
  creadoEn: string;
}

type Fila = Record<string, unknown>;

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined ? porDefecto : String(valor);
}

function estadoTarea(valor: unknown): EstadoTarea {
  const permitidos: EstadoTarea[] = ['pendiente', 'en_progreso', 'bloqueado', 'hecho'];
  return permitidos.includes(valor as EstadoTarea) ? (valor as EstadoTarea) : 'pendiente';
}

function prioridadTarea(valor: unknown): PrioridadTarea {
  return valor === 'baja' || valor === 'alta' || valor === 'urgente' ? valor : 'media';
}

type RespuestaConsulta = { data: unknown[] | null; error: { message: string } | null };

/** Lee una consulta auxiliar sin romper la carga principal si falla. */
async function leerSeguro(consulta: PromiseLike<RespuestaConsulta>, etiqueta: string): Promise<Fila[]> {
  try {
    const { data, error } = await consulta;
    if (error) {
      console.warn(`No se pudo leer ${etiqueta}: ${error.message}`);
      return [];
    }
    return (data ?? []) as Fila[];
  } catch (fallo) {
    console.warn(`No se pudo leer ${etiqueta}`, fallo);
    return [];
  }
}

function vacio(): Promise<RespuestaConsulta> {
  return Promise.resolve({ data: [] as Fila[], error: null });
}

export async function listarTareas(): Promise<TareaFila[]> {
  const { data, error } = await supabase.from('tareas').select('*').order('orden', { ascending: true });
  if (error) throw new Error(error.message);

  const filas = (data ?? []) as Fila[];
  const ids = filas.map((fila) => texto(fila.id));

  const comiteIds = Array.from(new Set(filas.map((fila) => texto(fila.comite_id)).filter(Boolean)));

  const [comites, vinculos, comentarios] = await Promise.all([
    comiteIds.length ? leerSeguro(supabase.from('comites').select('id, nombre').in('id', comiteIds), 'comités') : vacio(),
    ids.length
      ? leerSeguro(supabase.from('tarea_responsables').select('tarea_id, perfil_id').in('tarea_id', ids), 'responsables')
      : vacio(),
    ids.length ? leerSeguro(supabase.from('comentarios_tarea').select('id, tarea_id').in('tarea_id', ids), 'comentarios') : vacio(),
  ]);

  // Responsables por tarea: la tabla de vínculos manda y el campo antiguo sirve de respaldo.
  const responsablesPorTarea = new Map<string, string[]>();
  vinculos.forEach((fila) => {
    const tareaId = texto(fila.tarea_id);
    const perfilId = texto(fila.perfil_id);
    if (!tareaId || !perfilId) return;
    const lista = responsablesPorTarea.get(tareaId) ?? [];
    if (!lista.includes(perfilId)) lista.push(perfilId);
    responsablesPorTarea.set(tareaId, lista);
  });
  filas.forEach((fila) => {
    const tareaId = texto(fila.id);
    const respaldo = texto(fila.responsable_id);
    const lista = responsablesPorTarea.get(tareaId) ?? [];
    if (lista.length === 0 && respaldo) responsablesPorTarea.set(tareaId, [respaldo]);
  });

  const perfilIds = Array.from(new Set(Array.from(responsablesPorTarea.values()).flat()));
  const nombres = new Map<string, string>();
  if (perfilIds.length > 0) {
    const perfiles = await leerSeguro(supabase.from('perfiles').select('id, nombre_completo').in('id', perfilIds), 'perfiles');
    perfiles.forEach((perfil) => nombres.set(texto(perfil.id), texto(perfil.nombre_completo)));
  }

  const nombreComite = new Map(comites.map((fila) => [texto(fila.id), texto(fila.nombre)]));
  const conteoComentarios = new Map<string, number>();
  comentarios.forEach((fila) => {
    const id = texto(fila.tarea_id);
    conteoComentarios.set(id, (conteoComentarios.get(id) ?? 0) + 1);
  });

  return filas.map((fila) => {
    const id = texto(fila.id);
    const responsables = (responsablesPorTarea.get(id) ?? []).map((perfilId) => ({
      id: perfilId,
      nombre: nombres.get(perfilId) ?? 'Sin asignar',
    }));
    return {
      id,
      codigo: texto(fila.codigo),
      titulo: texto(fila.titulo),
      descripcion: texto(fila.descripcion),
      comiteId: (fila.comite_id as string | null) ?? null,
      comiteNombre: nombreComite.get(texto(fila.comite_id)) ?? 'Sin comité',
      responsableId: responsables[0]?.id ?? null,
      responsableNombre: responsables.length > 0 ? responsables.map((persona) => persona.nombre).join(', ') : 'Sin asignar',
      responsables,
      prioridad: prioridadTarea(fila.prioridad),
      estado: estadoTarea(fila.estado),
      fechaLimite: (fila.fecha_limite as string | null) ?? null,
      etiquetas: Array.isArray(fila.etiquetas) ? (fila.etiquetas as string[]) : [],
      orden: aNumero(fila.orden),
      sesionOrigenId: (fila.sesion_origen_id as string | null) ?? null,
      creadoEn: texto(fila.created_at),
      comentarios: conteoComentarios.get(id) ?? 0,
    };
  });
}

/** Tareas vinculadas manualmente a cada punto de agenda de una sesión. */
export async function listarVinculosPuntoTareas(puntoIds: string[]): Promise<Record<string, string[]>> {
  if (puntoIds.length === 0) return {};
  const filas = await leerSeguro(
    supabase.from('punto_agenda_tareas').select('punto_id, tarea_id').in('punto_id', puntoIds),
    'tareas de la agenda',
  );
  const mapa: Record<string, string[]> = {};
  filas.forEach((fila) => {
    const puntoId = texto(fila.punto_id);
    const tareaId = texto(fila.tarea_id);
    if (!puntoId || !tareaId) return;
    const lista = mapa[puntoId] ?? [];
    if (!lista.includes(tareaId)) lista.push(tareaId);
    mapa[puntoId] = lista;
  });
  return mapa;
}

export async function vincularTareasAPunto(puntoId: string, tareaIds: string[]): Promise<void> {
  const unicos = Array.from(new Set(tareaIds.filter(Boolean)));
  if (unicos.length === 0) return;
  const { error } = await supabase
    .from('punto_agenda_tareas')
    .upsert(
      unicos.map((tareaId) => ({ punto_id: puntoId, tarea_id: tareaId })),
      { onConflict: 'punto_id,tarea_id', ignoreDuplicates: true },
    );
  if (error) throw new Error(error.message);
}

export async function desvincularTareaDePunto(puntoId: string, tareaId: string): Promise<void> {
  const { error } = await supabase
    .from('punto_agenda_tareas')
    .delete()
    .eq('punto_id', puntoId)
    .eq('tarea_id', tareaId);
  if (error) throw new Error(error.message);
}

export interface EntradaTarea {
  id?: string;
  titulo: string;
  descripcion: string;
  comiteId: string | null;
  responsableIds: string[];
  prioridad: PrioridadTarea;
  estado: EstadoTarea;
  fechaLimite: string | null;
  etiquetas: string[];
  orden: number;
}

/** Reemplaza los vínculos de responsables de una tarea. */
async function sincronizarResponsables(tareaId: string, perfilIds: string[]): Promise<void> {
  const { error: errorBorrado } = await supabase.from('tarea_responsables').delete().eq('tarea_id', tareaId);
  if (errorBorrado) throw new Error(errorBorrado.message);

  const unicos = Array.from(new Set(perfilIds.filter(Boolean)));
  if (unicos.length === 0) return;

  const { error: errorInsert } = await supabase
    .from('tarea_responsables')
    .insert(unicos.map((perfilId) => ({ tarea_id: tareaId, perfil_id: perfilId })));
  if (errorInsert) throw new Error(errorInsert.message);
}

export async function guardarTarea(entrada: EntradaTarea): Promise<void> {
  const responsables = Array.from(new Set(entrada.responsableIds.filter(Boolean)));
  const cuerpo = {
    titulo: entrada.titulo.trim(),
    descripcion: entrada.descripcion.trim() || null,
    comite_id: entrada.comiteId,
    responsable_id: responsables[0] ?? null,
    prioridad: entrada.prioridad,
    estado: entrada.estado,
    fecha_limite: entrada.fechaLimite || null,
    etiquetas: entrada.etiquetas,
    orden: entrada.orden,
  };

  if (entrada.id) {
    const { error } = await supabase.from('tareas').update(cuerpo).eq('id', entrada.id);
    if (error) throw new Error(error.message);
    await sincronizarResponsables(entrada.id, responsables);
    return;
  }

  const { data, error } = await supabase
    .from('tareas')
    .insert({
      ...cuerpo,
      codigo: `T-${Date.now().toString().slice(-6)}`,
    })
    .select('id')
    .maybeSingle();
  if (error) throw new Error(error.message);

  const tareaId = texto((data as Fila | null)?.id);
  if (tareaId) await sincronizarResponsables(tareaId, responsables);
}

export async function moverTarea(id: string, estado: EstadoTarea, orden: number): Promise<void> {
  const { error } = await supabase.from('tareas').update({ estado, orden }).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function eliminarTarea(id: string): Promise<void> {
  const { error } = await supabase.from('tareas').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function listarComentarios(tareaId: string): Promise<ComentarioTarea[]> {
  const { data, error } = await supabase
    .from('comentarios_tarea')
    .select('id, autor_id, contenido, created_at')
    .eq('tarea_id', tareaId)
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);

  const filas = (data ?? []) as Fila[];
  const autorIds = Array.from(new Set(filas.map((fila) => texto(fila.autor_id)).filter(Boolean)));
  const nombres = new Map<string, string>();
  if (autorIds.length > 0) {
    const { data: perfiles } = await supabase.from('perfiles').select('id, nombre_completo').in('id', autorIds);
    ((perfiles ?? []) as Fila[]).forEach((perfil) => nombres.set(texto(perfil.id), texto(perfil.nombre_completo)));
  }

  return filas.map((fila) => ({
    id: texto(fila.id),
    autorNombre: nombres.get(texto(fila.autor_id)) ?? 'Equipo',
    contenido: texto(fila.contenido),
    creadoEn: texto(fila.created_at),
  }));
}

export async function agregarComentario(tareaId: string, autorId: string | null, contenido: string): Promise<void> {
  const { error } = await supabase
    .from('comentarios_tarea')
    .insert({ tarea_id: tareaId, autor_id: autorId, contenido: contenido.trim() });
  if (error) throw new Error(error.message);
}

export async function listarHistorial(tareaId: string): Promise<HistorialTarea[]> {
  const { data, error } = await supabase
    .from('historial_tarea')
    .select('id, campo, valor_anterior, valor_nuevo, cambiado_por, created_at')
    .eq('tarea_id', tareaId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  const filas = (data ?? []) as Fila[];
  const actorIds = Array.from(new Set(filas.map((fila) => texto(fila.cambiado_por)).filter(Boolean)));
  const nombres = new Map<string, string>();
  if (actorIds.length > 0) {
    const { data: perfiles } = await supabase.from('perfiles').select('id, nombre_completo').in('id', actorIds);
    ((perfiles ?? []) as Fila[]).forEach((perfil) => nombres.set(texto(perfil.id), texto(perfil.nombre_completo)));
  }

  return filas.map((fila) => ({
    id: texto(fila.id),
    campo: texto(fila.campo),
    valorAnterior: texto(fila.valor_anterior),
    valorNuevo: texto(fila.valor_nuevo),
    actorNombre: nombres.get(texto(fila.cambiado_por)) ?? 'Sistema',
    creadoEn: texto(fila.created_at),
  }));
}