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

export async function listarTareas(): Promise<TareaFila[]> {
  const { data, error } = await supabase.from('tareas').select('*').order('orden', { ascending: true });
  if (error) throw new Error(error.message);

  const filas = (data ?? []) as Fila[];
  const ids = filas.map((fila) => texto(fila.id));

  const comiteIds = Array.from(new Set(filas.map((fila) => texto(fila.comite_id)).filter(Boolean)));
  const responsableIds = Array.from(new Set(filas.map((fila) => texto(fila.responsable_id)).filter(Boolean)));

  const [comites, responsables, comentarios] = await Promise.all([
    comiteIds.length ? supabase.from('comites').select('id, nombre').in('id', comiteIds) : Promise.resolve({ data: [] as Fila[] }),
    responsableIds.length
      ? supabase.from('perfiles').select('id, nombre_completo').in('id', responsableIds)
      : Promise.resolve({ data: [] as Fila[] }),
    ids.length ? supabase.from('comentarios_tarea').select('id, tarea_id').in('tarea_id', ids) : Promise.resolve({ data: [] as Fila[] }),
  ]);

  const nombreComite = new Map(((comites.data ?? []) as Fila[]).map((fila) => [texto(fila.id), texto(fila.nombre)]));
  const nombreResponsable = new Map(
    ((responsables.data ?? []) as Fila[]).map((fila) => [texto(fila.id), texto(fila.nombre_completo)]),
  );
  const conteoComentarios = new Map<string, number>();
  ((comentarios.data ?? []) as Fila[]).forEach((fila) => {
    const id = texto(fila.tarea_id);
    conteoComentarios.set(id, (conteoComentarios.get(id) ?? 0) + 1);
  });

  return filas.map((fila) => {
    const id = texto(fila.id);
    return {
      id,
      codigo: texto(fila.codigo),
      titulo: texto(fila.titulo),
      descripcion: texto(fila.descripcion),
      comiteId: (fila.comite_id as string | null) ?? null,
      comiteNombre: nombreComite.get(texto(fila.comite_id)) ?? 'Sin comité',
      responsableId: (fila.responsable_id as string | null) ?? null,
      responsableNombre: nombreResponsable.get(texto(fila.responsable_id)) ?? 'Sin asignar',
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

export interface EntradaTarea {
  id?: string;
  titulo: string;
  descripcion: string;
  comiteId: string | null;
  responsableId: string | null;
  prioridad: PrioridadTarea;
  estado: EstadoTarea;
  fechaLimite: string | null;
  etiquetas: string[];
  orden: number;
}

export async function guardarTarea(entrada: EntradaTarea): Promise<void> {
  const cuerpo = {
    titulo: entrada.titulo.trim(),
    descripcion: entrada.descripcion.trim() || null,
    comite_id: entrada.comiteId,
    responsable_id: entrada.responsableId,
    prioridad: entrada.prioridad,
    estado: entrada.estado,
    fecha_limite: entrada.fechaLimite || null,
    etiquetas: entrada.etiquetas,
    orden: entrada.orden,
  };

  if (entrada.id) {
    const { error } = await supabase.from('tareas').update(cuerpo).eq('id', entrada.id);
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await supabase.from('tareas').insert({
    ...cuerpo,
    codigo: `T-${Date.now().toString().slice(-6)}`,
  });
  if (error) throw new Error(error.message);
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