import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';

export type EstadoPerfil = 'activo' | 'inactivo' | 'suspendido';

export interface PerfilAdmin {
  id: string;
  nombreCompleto: string;
  email: string;
  telefono: string;
  cedula: string;
  codigoAsociado: string;
  direccion: string;
  estado: EstadoPerfil;
  ahorroAcumulado: number;
  salarioMensual: number;
  roles: string[];
  rolIds: string[];
  comites: string[];
  comiteIds: string[];
  creadoEn: string;
}

export interface RolFila {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string;
  esInterno: boolean;
  orden: number;
}

export interface ComiteFila {
  id: string;
  nombre: string;
  descripcion: string;
  correo: string;
  color: string;
  activo: boolean;
  orden: number;
}

type Fila = Record<string, unknown>;

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined ? porDefecto : String(valor);
}

function estadoValido(valor: unknown): EstadoPerfil {
  return valor === 'inactivo' || valor === 'suspendido' ? valor : 'activo';
}

export async function listarRoles(): Promise<RolFila[]> {
  const { data, error } = await supabase.from('roles').select('*').order('orden', { ascending: true });
  if (error) throw new Error(error.message);
  return ((data ?? []) as Fila[]).map((fila) => ({
    id: texto(fila.id),
    codigo: texto(fila.codigo),
    nombre: texto(fila.nombre),
    descripcion: texto(fila.descripcion),
    esInterno: Boolean(fila.es_interno),
    orden: aNumero(fila.orden),
  }));
}

export async function listarComites(): Promise<ComiteFila[]> {
  const { data, error } = await supabase.from('comites').select('*').order('orden', { ascending: true });
  if (error) throw new Error(error.message);
  return ((data ?? []) as Fila[]).map((fila) => ({
    id: texto(fila.id),
    nombre: texto(fila.nombre),
    descripcion: texto(fila.descripcion),
    correo: texto(fila.correo),
    color: texto(fila.color, '#0f6b5c'),
    activo: fila.activo === undefined ? true : Boolean(fila.activo),
    orden: aNumero(fila.orden),
  }));
}

export async function listarPerfilesAdmin(): Promise<PerfilAdmin[]> {
  const { data, error } = await supabase
    .from('perfiles')
    .select('id, nombre_completo, email, telefono, cedula, codigo_asociado, direccion, estado, ahorro_acumulado, salario_mensual, created_at')
    .order('nombre_completo', { ascending: true });

  if (error) throw new Error(error.message);

  const perfiles = (data ?? []) as Fila[];
  const ids = perfiles.map((fila) => texto(fila.id));

  const rolesPorPerfil = new Map<string, string[]>();
  const rolIdsPorPerfil = new Map<string, string[]>();
  const comitesPorPerfil = new Map<string, string[]>();
  const comiteIdsPorPerfil = new Map<string, string[]>();

  if (ids.length > 0) {
    const [{ data: asignaciones }, { data: asignacionesComite }] = await Promise.all([
      supabase.from('perfil_roles').select('perfil_id, rol_id').in('perfil_id', ids),
      supabase.from('perfil_comites').select('perfil_id, comite_id').in('perfil_id', ids),
    ]);

    const [roles, comites] = await Promise.all([listarRoles(), listarComites()]);
    const nombreRol = new Map(roles.map((rol) => [rol.id, rol.nombre]));
    const nombreComite = new Map(comites.map((comite) => [comite.id, comite.nombre]));

    ((asignaciones ?? []) as Fila[]).forEach((fila) => {
      const perfilId = texto(fila.perfil_id);
      const rolId = texto(fila.rol_id);
      rolIdsPorPerfil.set(perfilId, [...(rolIdsPorPerfil.get(perfilId) ?? []), rolId]);
      rolesPorPerfil.set(perfilId, [...(rolesPorPerfil.get(perfilId) ?? []), nombreRol.get(rolId) ?? rolId]);
    });

    ((asignacionesComite ?? []) as Fila[]).forEach((fila) => {
      const perfilId = texto(fila.perfil_id);
      const comiteId = texto(fila.comite_id);
      comiteIdsPorPerfil.set(perfilId, [...(comiteIdsPorPerfil.get(perfilId) ?? []), comiteId]);
      comitesPorPerfil.set(perfilId, [...(comitesPorPerfil.get(perfilId) ?? []), nombreComite.get(comiteId) ?? comiteId]);
    });
  }

  return perfiles.map((fila) => {
    const id = texto(fila.id);
    return {
      id,
      nombreCompleto: texto(fila.nombre_completo),
      email: texto(fila.email),
      telefono: texto(fila.telefono),
      cedula: texto(fila.cedula),
      codigoAsociado: texto(fila.codigo_asociado),
      direccion: texto(fila.direccion),
      estado: estadoValido(fila.estado),
      ahorroAcumulado: aNumero(fila.ahorro_acumulado),
      salarioMensual: aNumero(fila.salario_mensual),
      roles: rolesPorPerfil.get(id) ?? [],
      rolIds: rolIdsPorPerfil.get(id) ?? [],
      comites: comitesPorPerfil.get(id) ?? [],
      comiteIds: comiteIdsPorPerfil.get(id) ?? [],
      creadoEn: texto(fila.created_at),
    };
  });
}

export interface EntradaPerfil {
  id?: string;
  nombreCompleto: string;
  email: string;
  telefono: string;
  cedula: string;
  codigoAsociado: string;
  direccion: string;
  estado: EstadoPerfil;
  salarioMensual: number;
  ahorroAcumulado: number;
  rolIds: string[];
  comiteIds: string[];
}

export async function guardarPerfil(entrada: EntradaPerfil): Promise<string> {
  const cuerpo = {
    nombre_completo: entrada.nombreCompleto.trim(),
    email: entrada.email.trim().toLowerCase(),
    telefono: entrada.telefono.trim() || null,
    cedula: entrada.cedula.trim() || null,
    codigo_asociado: entrada.codigoAsociado.trim() || null,
    direccion: entrada.direccion.trim() || null,
    estado: entrada.estado,
    salario_mensual: entrada.salarioMensual,
    ahorro_acumulado: entrada.ahorroAcumulado,
  };

  let perfilId = entrada.id ?? '';

  if (perfilId) {
    const { error } = await supabase.from('perfiles').update(cuerpo).eq('id', perfilId);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase.from('perfiles').insert(cuerpo).select('id').maybeSingle();
    if (error) throw new Error(error.message);
    perfilId = String((data as Fila | null)?.id ?? '');
    if (!perfilId) throw new Error('No se pudo crear el perfil.');
  }

  await supabase.from('perfil_roles').delete().eq('perfil_id', perfilId);
  if (entrada.rolIds.length > 0) {
    const { error } = await supabase
      .from('perfil_roles')
      .insert(entrada.rolIds.map((rolId) => ({ perfil_id: perfilId, rol_id: rolId })));
    if (error) throw new Error(error.message);
  }

  await supabase.from('perfil_comites').delete().eq('perfil_id', perfilId);
  if (entrada.comiteIds.length > 0) {
    const { error } = await supabase
      .from('perfil_comites')
      .insert(entrada.comiteIds.map((comiteId) => ({ perfil_id: perfilId, comite_id: comiteId })));
    if (error) throw new Error(error.message);
  }

  return perfilId;
}

export async function cambiarEstadoPerfil(id: string, estado: EstadoPerfil): Promise<void> {
  const { error } = await supabase.from('perfiles').update({ estado }).eq('id', id);
  if (error) throw new Error(error.message);
}

export interface EntradaComite {
  id?: string;
  nombre: string;
  descripcion: string;
  correo: string;
  color: string;
  activo: boolean;
  orden: number;
}

export async function guardarComite(entrada: EntradaComite): Promise<void> {
  const cuerpo = {
    nombre: entrada.nombre.trim(),
    descripcion: entrada.descripcion.trim() || null,
    correo: entrada.correo.trim() || null,
    color: entrada.color,
    activo: entrada.activo,
    orden: entrada.orden,
  };

  if (entrada.id) {
    const { error } = await supabase.from('comites').update(cuerpo).eq('id', entrada.id);
    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await supabase.from('comites').insert(cuerpo);
  if (error) throw new Error(error.message);
}

export async function eliminarComite(id: string): Promise<void> {
  const { error } = await supabase.from('comites').delete().eq('id', id);
  if (error) throw new Error(error.message);
}