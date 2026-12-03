export type MetodoCalculo = 'interes_simple' | 'amortizacion_francesa';

export interface TipoCredito {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  tasa_anual: number;
  metodo_calculo: MetodoCalculo;
  plazo_min_meses: number;
  plazo_max_meses: number;
  monto_min: number;
  monto_max: number;
  aprobaciones_requeridas: number;
  activo: boolean;
  orden: number;
}

export interface ReglaCredito {
  id: string;
  tipo_credito_id: string | null;
  clave: string;
  nombre: string;
  descripcion: string | null;
  tipo_valor: string;
  valor: number;
  unidad: string | null;
  mensaje_incumplimiento: string | null;
  activo: boolean;
  orden: number;
}

export interface ContextoAsociado {
  ahorroAcumulado: number;
  salarioMensual: number;
  antiguedadMeses: number;
}

export interface EntradaSimulacion {
  monto: number;
  plazoMeses: number;
  tasaAnual: number;
  metodo: MetodoCalculo;
}

export interface ResultadoCalculo {
  cuotaEstimada: number;
  totalIntereses: number;
  totalPagar: number;
  tasaAnual: number;
  metodo: MetodoCalculo;
}

export interface ResultadoRegla {
  clave: string;
  nombre: string;
  cumple: boolean;
  /** Valor medido en la simulación (porcentaje usado, monto, meses…) */
  valor: number;
  /** Límite permitido por la regla */
  limite: number;
  unidad: string;
  mensaje: string;
  informativa: boolean;
}

/**
 * Motor de cálculo. No conoce React ni Supabase: recibe números y devuelve números.
 * Interés simple (por defecto en ASEOLO) o amortización francesa.
 */
export function calcularCredito({ monto, plazoMeses, tasaAnual, metodo }: EntradaSimulacion): ResultadoCalculo {
  const montoSeguro = Math.max(0, monto);
  const plazo = Math.max(1, Math.round(plazoMeses));
  const tasa = Math.max(0, tasaAnual) / 100;

  if (metodo === 'amortizacion_francesa') {
    const tasaMensual = tasa / 12;
    const cuota =
      tasaMensual === 0
        ? montoSeguro / plazo
        : (montoSeguro * tasaMensual) / (1 - Math.pow(1 + tasaMensual, -plazo));
    const totalPagar = cuota * plazo;
    return {
      cuotaEstimada: cuota,
      totalIntereses: totalPagar - montoSeguro,
      totalPagar,
      tasaAnual,
      metodo,
    };
  }

  const totalIntereses = montoSeguro * tasa * (plazo / 12);
  const totalPagar = montoSeguro + totalIntereses;
  return {
    cuotaEstimada: totalPagar / plazo,
    totalIntereses,
    totalPagar,
    tasaAnual,
    metodo,
  };
}

/**
 * Resuelve las reglas aplicables a un tipo de crédito.
 * Una regla específica del tipo gana sobre la global con la misma clave.
 */
export function reglasAplicables(reglas: ReglaCredito[], tipoCreditoId: string | null): ReglaCredito[] {
  const porClave = new Map<string, ReglaCredito>();

  reglas
    .filter((regla) => regla.activo)
    .filter((regla) => regla.tipo_credito_id === null)
    .forEach((regla) => porClave.set(regla.clave, regla));

  if (tipoCreditoId) {
    reglas
      .filter((regla) => regla.activo)
      .filter((regla) => regla.tipo_credito_id === tipoCreditoId)
      .forEach((regla) => porClave.set(regla.clave, regla));
  }

  return Array.from(porClave.values()).sort((a, b) => a.orden - b.orden);
}

interface ContextoEvaluacion {
  monto: number;
  plazoMeses: number;
  cuotaEstimada: number;
}

const CLAVES_COMO_PORCENTAJE = new Set(['porcentaje_max_ahorro', 'relacion_cuota_ingreso_max']);

/**
 * Evalúa cada regla leída de la base contra la simulación y los datos del asociado.
 * Agregar una regla nueva = agregar una fila en reglas_credito + su caso aquí.
 */
export function evaluarReglas(
  reglas: ReglaCredito[],
  contexto: ContextoAsociado,
  entrada: ContextoEvaluacion,
): ResultadoRegla[] {
  return reglas.map((regla) => {
    const limite = regla.valor;
    const unidadBase = (regla.unidad ?? '').toLowerCase();
    const informativa = false;

    const construir = (valor: number, cumple: boolean, unidad: string, mensajeCumple: string, mensajeFalla: string): ResultadoRegla => ({
      clave: regla.clave,
      nombre: regla.nombre,
      cumple,
      valor,
      limite,
      unidad,
      mensaje: cumple ? mensajeCumple : regla.mensaje_incumplimiento || mensajeFalla,
      informativa,
    });

    switch (regla.clave) {
      case 'antiguedad_minima_meses': {
        const cumple = contexto.antiguedadMeses >= limite;
        return construir(
          contexto.antiguedadMeses,
          cumple,
          'meses',
          `Tenés ${contexto.antiguedadMeses} meses de asociación; el mínimo es ${limite}.`,
          `Necesitás al menos ${limite} meses de asociación.`,
        );
      }

      case 'porcentaje_max_ahorro': {
        const porcentajeUsado = contexto.ahorroAcumulado > 0 ? (entrada.monto / contexto.ahorroAcumulado) * 100 : 100;
        const cumple = contexto.ahorroAcumulado > 0 && porcentajeUsado <= limite;
        return construir(
          porcentajeUsado,
          cumple,
          '%',
          `El monto representa ${porcentajeUsado.toFixed(1)} % de tu ahorro (máximo ${limite} %).`,
          `El monto supera el ${limite} % de tu ahorro acumulado.`,
        );
      }

      case 'relacion_cuota_ingreso_max': {
        const porcentajeCuota =
          contexto.salarioMensual > 0 ? (entrada.cuotaEstimada / contexto.salarioMensual) * 100 : 100;
        const cumple = contexto.salarioMensual > 0 && porcentajeCuota <= limite;
        return construir(
          porcentajeCuota,
          cumple,
          '%',
          `La cuota equivale al ${porcentajeCuota.toFixed(1)} % de tu salario (máximo ${limite} %).`,
          `La cuota supera el ${limite} % de tu salario mensual.`,
        );
      }

      case 'plazo_max_meses': {
        const cumple = entrada.plazoMeses <= limite;
        return construir(
          entrada.plazoMeses,
          cumple,
          'meses',
          `El plazo de ${entrada.plazoMeses} meses está dentro del máximo de ${limite}.`,
          `El plazo máximo permitido es de ${limite} meses.`,
        );
      }

      case 'monto_maximo': {
        const cumple = entrada.monto <= limite;
        return construir(
          entrada.monto,
          cumple,
          'CRC',
          `El monto no excede el tope de la línea.`,
          `El monto máximo permitido es de ₡${limite.toLocaleString('es-CR')}.`,
        );
      }

      case 'requiere_aval': {
        const exigeAval = limite > 0;
        return {
          clave: regla.clave,
          nombre: regla.nombre,
          cumple: true,
          valor: entrada.monto,
          limite,
          unidad: 'CRC',
          mensaje: exigeAval
            ? 'Esta línea requiere aval o documentación adicional al formalizar la solicitud.'
            : 'Esta línea no requiere aval.',
          informativa: true,
        };
      }

      default: {
        const cumple = entrada.monto <= limite;
        return {
          clave: regla.clave,
          nombre: regla.nombre,
          cumple,
          valor: entrada.monto,
          limite,
          unidad: unidadBase || 'CRC',
          mensaje: cumple
            ? CLAVES_COMO_PORCENTAJE.has(regla.clave)
              ? 'Cumplís esta condición.'
              : 'Cumplís esta condición.'
            : regla.mensaje_incumplimiento || 'No cumplís esta condición.',
          informativa: true,
        };
      }
    }
  });
}

export function resumenElegibilidad(resultados: ResultadoRegla[]) {
  const evaluables = resultados.filter((resultado) => !resultado.informativa);
  const cumplidas = evaluables.filter((resultado) => resultado.cumple).length;
  return {
    total: evaluables.length,
    cumplidas,
    porcentaje: evaluables.length === 0 ? 100 : Math.round((cumplidas / evaluables.length) * 100),
    elegible: evaluables.every((resultado) => resultado.cumple),
  };
}