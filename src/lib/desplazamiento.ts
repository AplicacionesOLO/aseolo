/**
 * Desplazamiento confiable hacia una sección de la portada.
 *
 * Se usa scrollIntoView porque funciona con cualquier contenedor de scroll y
 * respeta el scroll-margin-top definido en el CSS para que el encabezado fijo
 * no tape el título. El comportamiento es "instant" a propósito: el sitio tiene
 * scroll-behavior: smooth, y las correcciones sucesivas reiniciaban la animación
 * una y otra vez, por lo que el salto nunca se completaba.
 */

export const ALTURA_CABECERA = 104;
export const MARGEN_SECCION = 24;
export const DESFASE_SECCION = ALTURA_CABECERA + MARGEN_SECCION;

const CORRECCIONES = [0, 90, 220, 420, 700, 1050];

export function posicionDeSeccion(id: string): number | null {
  const elemento = document.getElementById(id);
  if (!elemento) return null;
  return elemento.getBoundingClientRect().top;
}

function llevarAlObjetivo(elemento: HTMLElement) {
  const html = document.documentElement;
  const previo = html.style.scrollBehavior;
  // Se desactiva por un instante el scroll suave del CSS para que el salto sea exacto.
  html.style.scrollBehavior = 'auto';
  const destino = elemento.getBoundingClientRect().top + window.scrollY - DESFASE_SECCION;
  window.scrollTo(0, Math.max(0, destino));
  html.style.scrollBehavior = previo;
}

/**
 * Lleva la vista hasta la sección indicada y recalibra mientras carga el
 * contenido. Devuelve una función para cancelar las correcciones pendientes.
 */
export default function desplazarASeccion(id: string): () => void {
  let cancelado = false;
  const temporizadores: number[] = [];

  const ubicar = (forzar: boolean) => {
    if (cancelado) return;
    const elemento = document.getElementById(id);
    if (!elemento) return;

    const distancia = elemento.getBoundingClientRect().top;
    const fueraDeLugar = Math.abs(distancia - DESFASE_SECCION) > 32;

    // Después de la primera vez solo se corrige si el contenido cargado movió
    // la sección, para no pelear con un desplazamiento manual del usuario.
    if (forzar || fueraDeLugar) llevarAlObjetivo(elemento);
  };

  CORRECCIONES.forEach((espera) => {
    const idTemporizador = window.setTimeout(() => ubicar(espera === 0), espera);
    temporizadores.push(idTemporizador);
  });

  return () => {
    cancelado = true;
    temporizadores.forEach((idTemporizador) => window.clearTimeout(idTemporizador));
  };
}

export function normalizarSeccion(destino: string): string {
  return destino.replace(/^#/, '').trim();
}