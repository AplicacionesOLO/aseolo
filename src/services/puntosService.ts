import { supabase } from '@/lib/supabase';
import { aNumero } from '@/lib/format';
import type { ProductoTienda } from '@/services/tiendaService';

type Fila = Record<string, unknown>;

export const BONO_BIENVENIDA = 800;
export const PUNTOS_VISITA = 10;
export const PREMIOS_RULETA = [20, 30, 40, 50, 70, 100];

export interface MovimientoPuntos {
  id: string;
  puntos: number;
  tipo: string;
  descripcion: string;
  fecha: string;
  creadoEn: string;
}

export interface CanjePropio {
  id: string;
  productoNombre: string;
  convenioNombre: string;
  puntosUsados: number;
  precio: number;
  codigo: string;
  estado: string;
  motivoAdmin: string | null;
  creadoEn: string;
  resueltoEn: string | null;
}

export interface CanjeAdmin extends CanjePropio {
  perfilId: string;
  perfilNombre: string;
  codigoAsociado: string;
}

export interface Nivel {
  clave: string;
  nombre: string;
  minimo: number;
  maximo: number | null;
  icono: string;
}

export interface Insignia {
  clave: string;
  nombre: string;
  descripcion: string;
  icono: string;
  actual: number;
  meta: number;
  obtenida: boolean;
}

export interface ResumenPuntos {
  saldo: number;
  totalGanado: number;
  totalCanjeado: number;
  nivel: Nivel;
  siguienteNivel: Nivel | null;
  progresoNivel: number;
  insignias: Insignia[];
  movimientos: MovimientoPuntos[];
  canjes: CanjePropio[];
  ruletaDisponible: boolean;
  ticketsSorteo: number;
  canjesAprobados: number;
  visitas: number;
}

const NIVELES: Nivel[] = [
  { clave: 'semilla', nombre: 'Semilla', minimo: 0, maximo: 499, icono: 'ri-seedling-line' },
  { clave: 'brote', nombre: 'Brote', minimo: 500, maximo: 1499, icono: 'ri-leaf-line' },
  { clave: 'cosecha', nombre: 'Cosecha', minimo: 1500, maximo: 2999, icono: 'ri-plant-line' },
  { clave: 'embajador', nombre: 'Embajador', minimo: 3000, maximo: null, icono: 'ri-award-line' },
];

function texto(valor: unknown, porDefecto = ''): string {
  return valor === null || valor === undefined ? porDefecto : String(valor);
}

function hoyISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function esMismoMes(fechaIso: string): boolean {
  if (!fechaIso) return false;
  const fecha = new Date(fechaIso);
  const hoy = new Date();
  return fecha.getFullYear() === hoy.getFullYear() && fecha.getMonth() === hoy.getMonth();
}

export function nivelPara(totalGanado: number): { nivel: Nivel; siguiente: Nivel | null; progreso: number } {
  let indice = 0;
  NIVELES.forEach((nivel, posicion) => {
    if (totalGanado >= nivel.minimo) indice = posicion;
  });
  const nivel = NIVELES[indice];
  const siguiente = NIVELES[indice + 1] ?? null;
  const progreso = siguiente
    ? Math.min(100, Math.round(((totalGanado - nivel.minimo) / (siguiente.minimo - nivel.minimo)) * 100))
    : 100;
  return { nivel, siguiente, progreso };
}

export async function asegurarBienvenida(perfilId: string): Promise<void> {
  const { count, error } = await supabase
    .from('movimientos_puntos')
    .select('id', { count: 'exact', head: true })
    .eq('perfil_id', perfilId)
    .eq('tipo', 'bienvenida');

  if (error) return;
  if ((count ?? 0) > 0) return;

  const { error: errorInsercion } = await supabase.from('movimientos_puntos').insert({
    perfil_id: perfilId,
    puntos: BONO_BIENVENIDA,
    tipo: 'bienvenida',
    descripcion: 'Bono de bienvenida al programa de puntos',
    fecha: hoyISO(),
  });

  if (errorInsercion && errorInsercion.code !== '23505') {
    throw new Error(errorInsercion.message);
  }
}

export async function obtenerSaldo(perfilId: string): Promise<number> {
  const { data, error } = await supabase.from('movimientos_puntos').select('puntos').eq('perfil_id', perfilId);
  if (error) throw new Error(error.message);
  return ((data ?? []) as Fila[]).reduce((total, fila) => total + aNumero(fila.puntos), 0);
}

function mapearMovimiento(fila: Fila): MovimientoPuntos {
  return {
    id: texto(fila.id),
    puntos: aNumero(fila.puntos),
    tipo: texto(fila.tipo),
    descripcion: texto(fila.descripcion),
    fecha: texto(fila.fecha),
    creadoEn: texto(fila.created_at),
  };
}

function mapearCanje(fila: Fila): CanjePropio {
  return {
    id: texto(fila.id),
    productoNombre: texto(fila.producto_nombre),
    convenioNombre: texto(fila.convenio_nombre),
    puntosUsados: aNumero(fila.puntos_usados),
    precio: aNumero(fila.precio),
    codigo: texto(fila.codigo),
    estado: texto(fila.estado, 'pendiente'),
    motivoAdmin: (fila.motivo_admin as string | null) ?? null,
    creadoEn: texto(fila.created_at),
    resueltoEn: (fila.resuelto_at as string | null) ?? null,
  };
}

function construirInsignias(
  canjesAprobados: number,
  comerciosDistintos: number,
  totalGanado: number,
  giros: number,
  visitas: number,
  tickets: number,
): Insignia[] {
  return [
    {
      clave: 'primer-canje',
      nombre: 'Primer paso',
      descripcion: 'Canjeá tu primer producto del catálogo.',
      icono: 'ri-footprint-line',
      actual: Math.min(canjesAprobados, 1),
      meta: 1,
      obtenida: canjesAprobados >= 1,
    },
    {
      clave: 'cinco-canjes',
      nombre: 'Cliente frecuente',
      descripcion: 'Completá cinco canjes aprobados.',
      icono: 'ri-shopping-bag-3-line',
      actual: Math.min(canjesAprobados, 5),
      meta: 5,
      obtenida: canjesAprobados >= 5,
    },
    {
      clave: 'explorador',
      nombre: 'Explorador de aliados',
      descripcion: 'Canjeá en tres comercios distintos.',
      icono: 'ri-compass-3-line',
      actual: Math.min(comerciosDistintos, 3),
      meta: 3,
      obtenida: comerciosDistintos >= 3,
    },
    {
      clave: 'brote',
      nombre: 'Nivel Brote',
      descripcion: 'Acumulá 500 puntos ganados.',
      icono: 'ri-leaf-line',
      actual: Math.min(totalGanado, 500),
      meta: 500,
      obtenida: totalGanado >= 500,
    },
    {
      clave: 'constante',
      nombre: 'Constante',
      descripcion: 'Girá la ruleta cinco veces.',
      icono: 'ri-refresh-line',
      actual: Math.min(giros, 5),
      meta: 5,
      obtenida: giros >= 5,
    },
    {
      clave: 'curioso',
      nombre: 'Curioso',
      descripcion: 'Visitá tres convenios desde la tienda.',
      icono: 'ri-store-2-line',
      actual: Math.min(visitas, 3),
      meta: 3,
      obtenida: visitas >= 3,
    },
    {
      clave: 'sorteo',
      nombre: 'Boleto de sorteo',
      descripcion: 'Tené un boleto activo para el sorteo del mes.',
      icono: 'ri-ticket-2-line',
      actual: Math.min(tickets, 1),
      meta: 1,
      obtenida: tickets >= 1,
    },
  ];
}

export async function cargarResumen(perfilId: string): Promise<ResumenPuntos> {
  await asegurarBienvenida(perfilId);

  const [movimientosRes, canjesRes] = await Promise.all([
    supabase
      .from('movimientos_puntos')
      .select('id, puntos, tipo, descripcion, fecha, created_at')
      .eq('perfil_id', perfilId)
      .order('created_at', { ascending: false })
      .limit(120),
    supabase
      .from('canjes')
      .select('id, producto_nombre, convenio_nombre, puntos_usados, precio, codigo, estado, motivo_admin, created_at, resuelto_at')
      .eq('perfil_id', perfilId)
      .order('created_at', { ascending: false })
      .limit(60),
  ]);

  if (movimientosRes.error) throw new Error(movimientosRes.error.message);
  if (canjesRes.error) throw new Error(canjesRes.error.message);

  const movimientos = ((movimientosRes.data ?? []) as Fila[]).map(mapearMovimiento);
  const canjes = ((canjesRes.data ?? []) as Fila[]).map(mapearCanje);

  const saldo = movimientos.reduce((total, mov) => total + mov.puntos, 0);
  const totalGanado = movimientos.filter((mov) => mov.puntos > 0).reduce((total, mov) => total + mov.puntos, 0);
  const totalCanjeado = Math.abs(movimientos.filter((mov) => mov.puntos < 0).reduce((total, mov) => total + mov.puntos, 0));

  const aprobados = canjes.filter((canje) => canje.estado === 'aprobado' || canje.estado === 'entregado');
  const tickets = aprobados.filter((canje) => esMismoMes(canje.creadoEn)).length;
  const canjesAprobados = aprobados.length;
  const comerciosDistintos = new Set(aprobados.map((canje) => canje.convenioNombre)).size;
  const giros = movimientos.filter((mov) => mov.tipo === 'ruleta').length;
  const visitas = movimientos.filter((mov) => mov.tipo === 'visita').length;
  const ruletaDisponible = !movimientos.some((mov) => mov.tipo === 'ruleta' && mov.fecha.slice(0, 10) === hoyISO());

  const { nivel, siguiente, progreso } = nivelPara(totalGanado);

  return {
    saldo,
    totalGanado,
    totalCanjeado,
    nivel,
    siguienteNivel: siguiente,
    progresoNivel: progreso,
    insignias: construirInsignias(canjesAprobados, comerciosDistintos, totalGanado, giros, visitas, tickets),
    movimientos,
    canjes,
    ruletaDisponible,
    ticketsSorteo: tickets,
    canjesAprobados,
    visitas,
  };
}

export async function girarRuleta(perfilId: string): Promise<number> {
  const premio = PREMIOS_RULETA[Math.floor(Math.random() * PREMIOS_RULETA.length)];
  const { error } = await supabase.from('movimientos_puntos').insert({
    perfil_id: perfilId,
    puntos: premio,
    tipo: 'ruleta',
    descripcion: 'Premio de la ruleta diaria',
    fecha: hoyISO(),
  });

  if (error) {
    if (error.code === '23505') throw new Error('Ya giraste la ruleta hoy. Volvé mañana.');
    throw new Error(error.message);
  }
  return premio;
}

export async function registrarVisita(perfilId: string, convenioId: string, convenioNombre: string): Promise<boolean> {
  const { error } = await supabase.from('movimientos_puntos').insert({
    perfil_id: perfilId,
    puntos: PUNTOS_VISITA,
    tipo: 'visita',
    descripcion: `Visita al convenio ${convenioNombre}`,
    referencia_id: convenioId,
    fecha: hoyISO(),
  });

  if (error) {
    if (error.code === '23505') return false;
    throw new Error(error.message);
  }
  return true;
}

export async function solicitarCanje(
  perfilId: string,
  producto: ProductoTienda,
  saldo: number,
): Promise<{ codigo: string }> {
  if (producto.puntos <= 0) throw new Error('Este producto no tiene puntos definidos.');
  if (saldo < producto.puntos) {
    throw new Error(`Te faltan ${producto.puntos - saldo} puntos para este canje.`);
  }

  const codigo = `ASE-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const { data, error } = await supabase
    .from('canjes')
    .insert({
      perfil_id: perfilId,
      producto_id: producto.id,
      convenio_id: producto.convenioId,
      producto_nombre: producto.nombre,
      convenio_nombre: producto.convenioNombre,
      puntos_usados: producto.puntos,
      precio: producto.precio,
      codigo,
      estado: 'pendiente',
    })
    .select('id')
    .single();

  if (error) throw new Error(error.message);
  const canjeId = texto((data as Fila | null)?.id);

  const { error: errorPuntos } = await supabase.from('movimientos_puntos').insert({
    perfil_id: perfilId,
    puntos: -producto.puntos,
    tipo: 'canje',
    descripcion: `Canje: ${producto.nombre}`,
    referencia_id: canjeId || null,
    fecha: hoyISO(),
  });

  if (errorPuntos) {
    await supabase.from('canjes').delete().eq('id', canjeId);
    throw new Error('No pudimos descontar los puntos. Intentá de nuevo.');
  }

  return { codigo };
}

export async function listarCanjesAdmin(): Promise<CanjeAdmin[]> {
  const { data, error } = await supabase
    .from('canjes')
    .select('id, perfil_id, producto_nombre, convenio_nombre, puntos_usados, precio, codigo, estado, motivo_admin, created_at, resuelto_at')
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) throw new Error(error.message);

  const filas = (data ?? []) as Fila[];
  const ids = Array.from(new Set(filas.map((fila) => texto(fila.perfil_id)).filter(Boolean)));

  const nombres = new Map<string, { nombre: string; codigo: string }>();
  if (ids.length > 0) {
    const { data: perfiles } = await supabase
      .from('perfiles')
      .select('id, nombre_completo, codigo_asociado')
      .in('id', ids);
    ((perfiles ?? []) as Fila[]).forEach((fila) => {
      nombres.set(texto(fila.id), {
        nombre: texto(fila.nombre_completo, 'Asociado'),
        codigo: texto(fila.codigo_asociado),
      });
    });
  }

  return filas.map((fila) => {
    const perfilId = texto(fila.perfil_id);
    const perfil = nombres.get(perfilId);
    return {
      ...mapearCanje(fila),
      perfilId,
      perfilNombre: perfil?.nombre ?? 'Asociado',
      codigoAsociado: perfil?.codigo ?? '',
    };
  });
}

export async function resolverCanje(
  canje: CanjeAdmin,
  estado: 'aprobado' | 'rechazado',
  perfilResolutor: string,
  motivo: string,
): Promise<void> {
  const { error } = await supabase
    .from('canjes')
    .update({
      estado,
      motivo_admin: motivo.trim() || null,
      resuelto_at: new Date().toISOString(),
      resuelto_por: perfilResolutor || null,
    })
    .eq('id', canje.id);

  if (error) throw new Error(error.message);

  if (estado === 'rechazado' && canje.estado === 'pendiente' && canje.perfilId) {
    const { error: errorDevolucion } = await supabase.from('movimientos_puntos').insert({
      perfil_id: canje.perfilId,
      puntos: canje.puntosUsados,
      tipo: 'ajuste',
      descripcion: `Devolución por canje rechazado: ${canje.productoNombre}`,
      referencia_id: canje.id,
      fecha: hoyISO(),
    });
    if (errorDevolucion) throw new Error(errorDevolucion.message);
  }
}

export async function marcarCanjeEntregado(canje: CanjeAdmin): Promise<void> {
  const { error } = await supabase.from('canjes').update({ estado: 'entregado' }).eq('id', canje.id);
  if (error) throw new Error(error.message);
}