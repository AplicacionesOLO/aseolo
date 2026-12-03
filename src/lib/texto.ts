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