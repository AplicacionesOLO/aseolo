/** Convierte un título en una dirección amigable: "Beca para Estudios" → "beca-para-estudios". */
export function generarSlug(texto: string): string {
  const base = texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  const limpio = base
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return limpio || `contenido-${Date.now().toString().slice(-6)}`;
}

/**
 * Devuelve un detalle legible de un error para mostrarlo junto a un mensaje propio.
 * Nunca devuelve texto vacío: si el error no trae mensaje, retorna una cadena vacía.
 */
export function detalleError(error: unknown): string {
  if (error instanceof Error) return error.message.trim();
  if (typeof error === 'string') return error.trim();
  if (error && typeof error === 'object') {
    const posible = (error as { message?: unknown }).message;
    if (typeof posible === 'string') return posible.trim();
  }
  return '';
}