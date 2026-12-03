const formatoMoneda = new Intl.NumberFormat('es-CR', {
  style: 'currency',
  currency: 'CRC',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatoMonedaEntera = new Intl.NumberFormat('es-CR', {
  style: 'currency',
  currency: 'CRC',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const formatoNumero = new Intl.NumberFormat('es-CR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const formatoFecha = new Intl.DateTimeFormat('es-CR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const formatoFechaCorta = new Intl.DateTimeFormat('es-CR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/** ₡1.234.567,89 */
export function formatCRC(valor: number): string {
  if (!Number.isFinite(valor)) return '₡0,00';
  return formatoMoneda.format(valor);
}

/** ₡1.234.568 (sin decimales, para controles deslizantes) */
export function formatCRCEnta(valor: number): string {
  if (!Number.isFinite(valor)) return '₡0';
  return formatoMonedaEntera.format(valor);
}

export function formatNumero(valor: number): string {
  if (!Number.isFinite(valor)) return '0';
  return formatoNumero.format(valor);
}

/** 12 de febrero de 2026 */
export function formatFechaLarga(fecha: string | null | undefined): string {
  if (!fecha) return 'Sin fecha';
  const fechaObjeto = new Date(fecha.length <= 10 ? `${fecha}T12:00:00` : fecha);
  if (Number.isNaN(fechaObjeto.getTime())) return 'Sin fecha';
  return formatoFecha.format(fechaObjeto);
}

/** 12/02/2026 */
export function formatFechaCorta(fecha: string | null | undefined): string {
  if (!fecha) return '—';
  const fechaObjeto = new Date(fecha.length <= 10 ? `${fecha}T12:00:00` : fecha);
  if (Number.isNaN(fechaObjeto.getTime())) return '—';
  return formatoFechaCorta.format(fechaObjeto);
}

export function formatPorcentaje(valor: number, decimales = 1): string {
  if (!Number.isFinite(valor)) return '0 %';
  return `${valor.toFixed(decimales).replace('.', ',')} %`;
}

/** Meses completos transcurridos desde una fecha ISO. */
export function antiguedadEnMeses(fechaISO: string | null | undefined): number {
  if (!fechaISO) return 0;
  const inicio = new Date(fechaISO.length <= 10 ? `${fechaISO}T12:00:00` : fechaISO);
  if (Number.isNaN(inicio.getTime())) return 0;
  const hoy = new Date();
  let meses = (hoy.getFullYear() - inicio.getFullYear()) * 12 + (hoy.getMonth() - inicio.getMonth());
  if (hoy.getDate() < inicio.getDate()) meses -= 1;
  return Math.max(0, meses);
}

export function inicialesDe(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'AS';
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
}

/** Convierte un valor numérico de la base (que puede llegar como texto) a número. */
export function aNumero(valor: unknown, porDefecto = 0): number {
  const numero = typeof valor === 'string' ? Number(valor.replace(',', '.')) : Number(valor);
  return Number.isFinite(numero) ? numero : porDefecto;
}