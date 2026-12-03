import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { formatCRC, formatFechaCorta, formatPorcentaje } from '@/lib/format';
import { listarMisSolicitudes, type SolicitudResumen } from '@/services/creditoService';

const ETIQUETAS_ESTADO: Record<string, { texto: string; clase: string; icono: string }> = {
  pendiente: { texto: 'Pendiente', clase: 'bg-secondary-100 text-secondary-900', icono: 'ri-time-line' },
  en_revision: { texto: 'En revisión', clase: 'bg-primary-100 text-primary-900', icono: 'ri-search-eye-line' },
  aprobada: { texto: 'Aprobada', clase: 'bg-accent-100 text-accent-900', icono: 'ri-check-double-line' },
  rechazada: { texto: 'Rechazada', clase: 'bg-foreground-100 text-foreground-700', icono: 'ri-close-circle-line' },
  desembolsada: { texto: 'Desembolsada', clase: 'bg-accent-500 text-background-50', icono: 'ri-wallet-3-line' },
};

export default function MisSolicitudes() {
  const { perfil } = useAuth();
  const [solicitudes, setSolicitudes] = useState<SolicitudResumen[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!perfil) return;
    let vigente = true;
    setCargando(true);
    setError(null);

    (async () => {
      try {
        const lista = await listarMisSolicitudes(perfil.id);
        if (vigente) setSolicitudes(lista);
      } catch {
        if (vigente) setError('No pudimos cargar tus solicitudes en este momento.');
      } finally {
        if (vigente) setCargando(false);
      }
    })();

    return () => {
      vigente = false;
    };
  }, [perfil, intento]);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="label-caps text-secondary-700">Área de asociados</p>
          <h1 className="mt-1 font-heading text-3xl font-extrabold text-foreground-950 md:text-4xl">
            Mis solicitudes de crédito
          </h1>
          <p className="mt-2 text-sm text-foreground-600">
            Acá ves el avance de cada solicitud y las observaciones de la junta, tesorería o administración.
          </p>
        </div>
        <Link
          to="/mi/calculadora"
          className="inline-flex cursor-pointer items-center justify-center gap-2 self-start whitespace-nowrap rounded-full bg-primary-600 px-4 py-2.5 text-sm font-bold text-background-50 transition-colors hover:bg-primary-700"
        >
          <i className="ri-calculator-line text-base" aria-hidden="true" />
          Nueva simulación
        </Link>
      </div>

      {cargando ? (
        <div className="mt-7 space-y-3">
          {[0, 1].map((indice) => (
            <div key={indice} className="h-32 animate-pulse rounded-card bg-background-200" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-7 rounded-card border-2 border-secondary-200 bg-secondary-50 p-6 text-center">
          <p className="text-sm font-semibold text-secondary-900">{error}</p>
          <button
            type="button"
            onClick={() => setIntento((valor) => valor + 1)}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-secondary-600 px-4 py-2 text-sm font-bold text-background-50"
          >
            <i className="ri-refresh-line text-base" aria-hidden="true" />
            Reintentar
          </button>
        </div>
      ) : solicitudes.length === 0 ? (
        <div className="mt-7 rounded-card border-2 border-dashed border-foreground-950/15 bg-background-50 p-10 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-50">
            <i className="ri-file-list-3-line text-2xl text-primary-600" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-heading text-lg font-bold text-foreground-950">Todavía no tenés solicitudes</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-foreground-600">
            Hacé una simulación en la calculadora y convertila en solicitud formal cuando cumplas las condiciones.
          </p>
          <Link
            to="/mi/calculadora"
            className="mt-5 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-2 border-primary-600 px-4 py-2 text-sm font-bold text-primary-700"
          >
            Ir a la calculadora
            <i className="ri-arrow-right-line text-base" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ul className="mt-7 space-y-3">
          {solicitudes.map((solicitud) => {
            const etiqueta = ETIQUETAS_ESTADO[solicitud.estado] ?? ETIQUETAS_ESTADO.pendiente;
            const avance =
              solicitud.aprobacionesRequeridas > 0
                ? Math.min(100, Math.round((solicitud.aprobacionesCompletadas / solicitud.aprobacionesRequeridas) * 100))
                : 0;

            return (
              <li
                key={solicitud.id}
                className="rounded-card border-2 border-foreground-950/10 bg-background-50 p-5 transition-all hover:border-primary-300"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-heading text-sm font-extrabold text-foreground-950">{solicitud.codigo}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${etiqueta.clase}`}
                      >
                        <i className={`${etiqueta.icono} text-xs`} aria-hidden="true" />
                        {etiqueta.texto}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-foreground-800">{solicitud.tipoCredito}</p>
                    {solicitud.proposito ? (
                      <p className="mt-1 max-w-xl text-xs leading-relaxed text-foreground-500">{solicitud.proposito}</p>
                    ) : null}
                  </div>
                  <div className="text-right">
                    <p className="font-heading text-xl font-extrabold text-foreground-950">
                      {formatCRC(solicitud.monto)}
                    </p>
                    <p className="text-[11px] font-semibold text-foreground-500">
                      {solicitud.plazoMeses} meses · {formatPorcentaje(solicitud.tasaAnual)}
                    </p>
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-foreground-950/10 pt-3 text-xs sm:grid-cols-4">
                  <div>
                    <dt className="text-foreground-500">Cuota estimada</dt>
                    <dd className="font-bold text-foreground-900">{formatCRC(solicitud.cuotaEstimada)}</dd>
                  </div>
                  <div>
                    <dt className="text-foreground-500">Fecha de solicitud</dt>
                    <dd className="font-bold text-foreground-900">{formatFechaCorta(solicitud.creadaEn)}</dd>
                  </div>
                  <div>
                    <dt className="text-foreground-500">Aprobaciones</dt>
                    <dd className="font-bold text-foreground-900">
                      {solicitud.aprobacionesCompletadas} de {solicitud.aprobacionesRequeridas}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-foreground-500">Avance</dt>
                    <dd className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-background-200">
                      <span
                        className="block h-full rounded-full bg-accent-500 transition-all duration-500"
                        style={{ width: `${avance}%` }}
                      />
                    </dd>
                  </div>
                </dl>

                {solicitud.comentarioDecision ? (
                  <p className="mt-3 rounded-lg bg-background-100 px-3 py-2 text-[11px] leading-relaxed text-foreground-600">
                    <span className="font-bold text-foreground-800">Observación: </span>
                    {solicitud.comentarioDecision}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}