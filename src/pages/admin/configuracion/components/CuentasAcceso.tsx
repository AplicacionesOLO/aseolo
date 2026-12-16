import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { AvisoError, AvisoExito, BotonPrimario } from '@/pages/admin/components/ui';

interface RespuestaCuentas {
  procesados: number;
  creados: number;
  enlazados: number;
  errores: string[];
  restantes: number;
}

const DOMINIO = 'aseolo.cr';
const LOTE = 25;
const MAX_VUELTAS = 40;

export default function CuentasAcceso() {
  const [pendientes, setPendientes] = useState<number | null>(null);
  const [corriendo, setCorriendo] = useState(false);
  const [creados, setCreados] = useState(0);
  const [errores, setErrores] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [terminado, setTerminado] = useState(false);

  const contarPendientes = useCallback(async () => {
    const { count, error: errorConsulta } = await supabase
      .from('perfiles')
      .select('id', { count: 'exact', head: true })
      .is('auth_user_id', null);

    if (errorConsulta) {
      setError('No pudimos contar los accesos pendientes.');
      return;
    }
    setPendientes(count ?? 0);
  }, []);

  useEffect(() => {
    void contarPendientes();
  }, [contarPendientes]);

  const ejecutar = async () => {
    setCorriendo(true);
    setError('');
    setTerminado(false);
    setErrores([]);
    setCreados(0);

    let totalCreados = 0;
    const erroresAcumulados: string[] = [];

    try {
      for (let vuelta = 0; vuelta < MAX_VUELTAS; vuelta += 1) {
        const { data, error: errorInvocacion } = await supabase.functions.invoke<RespuestaCuentas>('crear-accesos', {
          body: { limite: LOTE },
        });

        if (errorInvocacion) throw new Error(errorInvocacion.message);

        let respuesta: RespuestaCuentas | null = null;
        if (data) {
          respuesta = typeof data === 'string' ? (JSON.parse(data) as RespuestaCuentas) : data;
        }

        if (!respuesta) throw new Error('La respuesta del servidor vino vacía.');
        if (typeof (respuesta as { error?: string }).error === 'string') {
          throw new Error((respuesta as { error?: string }).error);
        }

        totalCreados += respuesta.creados ?? 0;
        erroresAcumulados.push(...(respuesta.errores ?? []));

        setCreados(totalCreados);
        setErrores([...erroresAcumulados]);
        setPendientes(respuesta.restantes ?? 0);

        if (!respuesta.procesados || !respuesta.restantes) break;
      }

      setTerminado(true);
    } catch (capturado) {
      console.error('[ASEOLO] Error al crear accesos:', capturado);
      setError(capturado instanceof Error ? capturado.message : 'No pudimos crear los accesos.');
    } finally {
      setCorriendo(false);
      void contarPendientes();
    }
  };

  const sinPendientes = pendientes === 0;

  return (
    <section className="rounded-card border border-foreground-950/10 bg-background-50 p-5 shadow-soft md:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 font-heading text-base font-extrabold text-foreground-950">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
              <i className="ri-key-2-line text-base" aria-hidden="true" />
            </span>
            Accesos al sistema
          </h2>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-foreground-600">
            Cada asociado ingresa con su <span className="font-semibold text-foreground-800">número de ficha</span> como
            usuario y los <span className="font-semibold text-foreground-800">últimos 5 dígitos de su cédula</span> como
            contraseña inicial. El sistema crea la cuenta, confirma el correo y la vincula al perfil automáticamente.
          </p>
        </div>

        <div className="shrink-0 text-center sm:text-right">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground-500">Pendientes</p>
          <p className="font-heading text-3xl font-extrabold leading-none text-foreground-950">
            {pendientes === null ? '—' : pendientes}
          </p>
        </div>
      </div>

      {error ? (
        <div className="mt-4">
          <AvisoError mensaje={error} />
        </div>
      ) : null}

      {terminado && !error ? (
        <div className="mt-4">
          <AvisoExito
            mensaje={`Proceso terminado. Se crearon ${creados} cuentas${
              sinPendientes ? ' y ya no quedan accesos pendientes.' : '. Podés ejecutarlo otra vez para continuar.'
            }`}
          />
        </div>
      ) : null}

      {errores.length > 0 ? (
        <div className="mt-4 rounded-xl border border-secondary-300 bg-secondary-50 p-3.5">
          <p className="text-xs font-bold text-secondary-950">
            {errores.length} {errores.length === 1 ? 'cuenta no se pudo crear' : 'cuentas no se pudieron crear'}
          </p>
          <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-[11px] leading-relaxed text-secondary-900">
            {errores.map((detalle, indice) => (
              <li key={`${detalle}-${indice}`} className="break-words">
                <i className="ri-arrow-right-s-line mr-1" aria-hidden="true" />
                {detalle}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 border-t border-foreground-950/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-relaxed text-foreground-500">
          Dominio de las cuentas: <span className="font-semibold text-foreground-700">ficha@{DOMINIO}</span>. La
          contraseña se completa con un cero a la izquierda si los 5 dígitos no llegan al mínimo de 6 caracteres.
        </p>
        <BotonPrimario
          type="button"
          icono={corriendo ? 'ri-loader-4-line animate-spin' : 'ri-user-add-line'}
          onClick={() => void ejecutar()}
          disabled={corriendo || sinPendientes}
        >
          {corriendo ? `Creando accesos… (${creados})` : sinPendientes ? 'Todo enlazado' : 'Crear accesos pendientes'}
        </BotonPrimario>
      </div>
    </section>
  );
}