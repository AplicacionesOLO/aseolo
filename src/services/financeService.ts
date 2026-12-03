import { supabase } from '@/lib/supabase';
import { antiguedadEnMeses, aNumero } from '@/lib/format';

/**
 * Datos financieros del asociado.
 *
 * Hoy se leen de `perfiles` (espejo del sistema de ahorro). Mañana deben venir
 * de la API externa a través de una Edge Function `finance-bridge`.
 * Ningún componente React consulta el sistema externo directamente.
 */
export interface AsociadoSnapshot {
  perfilId: string;
  externalId: string | null;
  ahorroAcumulado: number;
  salarioMensual: number;
  antiguedadMeses: number;
  fechaIngreso: string | null;
  estado: string;
  fuente: 'perfil_local' | 'ejemplo';
}

const DATOS_EJEMPLO = {
  ahorroAcumulado: 2450000,
  salarioMensual: 780000,
  antiguedadMeses: 64,
};

export const AVISO_DATOS_EJEMPLO =
  'Datos de ejemplo: se conectarán con el sistema de ahorro cuando la integración esté disponible.';

// TODO(integracion): sustituir por httpFinanceProvider -> Edge Function finance-bridge
export async function obtenerSnapshotAsociado(
  perfilId: string,
  datosConocidos?: { ahorroAcumulado: number; salarioMensual: number; fechaIngreso: string | null; externalId: string | null; estado: string },
): Promise<AsociadoSnapshot> {
  try {
    if (datosConocidos) {
      const antiguedad = antiguedadEnMeses(datosConocidos.fechaIngreso);
      const ahorro = aNumero(datosConocidos.ahorroAcumulado);
      const salario = aNumero(datosConocidos.salarioMensual);
      if (ahorro > 0 || salario > 0) {
        return {
          perfilId,
          externalId: datosConocidos.externalId,
          ahorroAcumulado: ahorro,
          salarioMensual: salario,
          antiguedadMeses: antiguedad,
          fechaIngreso: datosConocidos.fechaIngreso,
          estado: datosConocidos.estado,
          fuente: 'perfil_local',
        };
      }
    }

    const { data, error } = await supabase
      .from('perfiles')
      .select('id, external_id, ahorro_acumulado, salario_mensual, fecha_ingreso, estado')
      .eq('id', perfilId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!data) throw new Error('Perfil no encontrado');

    const fila = data as Record<string, unknown>;
    const ahorro = aNumero(fila.ahorro_acumulado);
    const salario = aNumero(fila.salario_mensual);
    const fechaIngreso = (fila.fecha_ingreso as string | null) ?? null;

    if (ahorro <= 0 && salario <= 0) {
      return {
        perfilId,
        externalId: (fila.external_id as string | null) ?? null,
        fechaIngreso,
        estado: String(fila.estado ?? 'activo'),
        fuente: 'ejemplo',
        ...DATOS_EJEMPLO,
      };
    }

    return {
      perfilId,
      externalId: (fila.external_id as string | null) ?? null,
      ahorroAcumulado: ahorro,
      salarioMensual: salario,
      antiguedadMeses: antiguedadEnMeses(fechaIngreso),
      fechaIngreso,
      estado: String(fila.estado ?? 'activo'),
      fuente: 'perfil_local',
    };
  } catch {
    return {
      perfilId,
      externalId: null,
      fechaIngreso: null,
      estado: 'activo',
      fuente: 'ejemplo',
      ...DATOS_EJEMPLO,
    };
  }
}