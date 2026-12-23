export interface ReunionVirtualFija {
  enlace: string;
  telefono: string;
  pin: string;
  masNumeros: string;
  zonaHoraria: string;
}

/** Datos de la videollamada fija de la Junta Directiva de ASEOLO. */
export const REUNION_FIJA: ReunionVirtualFija = {
  enlace: 'https://meet.google.com/eak-ofgs-awk',
  telefono: '+506 4010 2450',
  pin: '754 825 244 3028',
  masNumeros: 'https://tel.meet/eak-ofgs-awk?pin=7548252443028',
  zonaHoraria: 'Hora estándar central - Costa Rica',
};

/** Indica si el enlace corresponde a la videollamada fija de la Junta. */
export function esReunionFija(enlace: string): boolean {
  const limpio = enlace.trim().toLowerCase();
  if (!limpio) return false;
  return limpio.includes('eak-ofgs-awk');
}

/** Texto corto para mostrar bajo el enlace virtual. */
export function detalleLlamadaFija(): string {
  return `Marcar al ${REUNION_FIJA.telefono} · PIN ${REUNION_FIJA.pin}#`;
}