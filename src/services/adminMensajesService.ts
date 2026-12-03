import { supabase } from '@/lib/supabase';

export type EstadoMensaje = 'nuevo' | 'en_proceso' | 'resuelto';

export interface MensajeContacto {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  asunto: string;
  mensaje: string;
  estado: EstadoMensaje;
  asignadoA: string | null;
  asignadoNombre: string;
  notasInternas: string;
  respondidoEn: string | null;
  creadoEn: string;
}

type Fila = Record<string, unknown>;

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined ? porDefecto : String(valor);
}

function estadoValido(valor: unknown): EstadoMensaje {
  return valor === 'en_proceso' || valor === 'resuelto' ? valor : 'nuevo';
}

export async function listarMensajes(): Promise<MensajeContacto[]> {
  const { data, error } = await supabase
    .from('mensajes_contacto')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  const filas = (data ?? []) as Fila[];
  const idsAsignados = Array.from(
    new Set(filas.map((fila) => fila.asignado_a).filter((valor): valor is string => Boolean(valor))),
  );

  const nombres = new Map<string, string>();
  if (idsAsignados.length > 0) {
    const { data: perfiles } = await supabase
      .from('perfiles')
      .select('id, nombre_completo')
      .in('id', idsAsignados);
    ((perfiles ?? []) as Fila[]).forEach((perfil) => nombres.set(texto(perfil.id), texto(perfil.nombre_completo)));
  }

  return filas.map((fila) => ({
    id: texto(fila.id),
    nombre: texto(fila.nombre),
    email: texto(fila.email),
    telefono: texto(fila.telefono),
    asunto: texto(fila.asunto),
    mensaje: texto(fila.mensaje),
    estado: estadoValido(fila.estado),
    asignadoA: (fila.asignado_a as string | null) ?? null,
    asignadoNombre: nombres.get(texto(fila.asignado_a)) ?? '',
    notasInternas: texto(fila.notas_internas),
    respondidoEn: (fila.respondido_en as string | null) ?? null,
    creadoEn: texto(fila.created_at),
  }));
}

export async function actualizarMensaje(
  id: string,
  cambios: { estado?: EstadoMensaje; notasInternas?: string; asignadoA?: string | null; respondido?: boolean },
): Promise<void> {
  const cuerpo: Record<string, unknown> = {};
  if (cambios.estado) cuerpo.estado = cambios.estado;
  if (cambios.notasInternas !== undefined) cuerpo.notas_internas = cambios.notasInternas;
  if (cambios.asignadoA !== undefined) cuerpo.asignado_a = cambios.asignadoA;
  if (cambios.respondido !== undefined) cuerpo.respondido_en = cambios.respondido ? new Date().toISOString() : null;

  const { error } = await supabase.from('mensajes_contacto').update(cuerpo).eq('id', id);
  if (error) throw new Error(error.message);
}

export async function eliminarMensaje(id: string): Promise<void> {
  const { error } = await supabase.from('mensajes_contacto').delete().eq('id', id);
  if (error) throw new Error(error.message);
}