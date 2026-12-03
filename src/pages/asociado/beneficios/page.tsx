import { useEffect, useState } from 'react';
import { formatFechaLarga } from '@/lib/format';
import {
  listarBeneficiosVigentes,
  listarConveniosVigentes,
  type BeneficioVigente,
  type ConvenioVigente,
} from '@/services/contenidoService';

type Pestana = 'beneficios' | 'convenios';

export default function BeneficiosAsociado() {
  const [pestana, setPestana] = useState<Pestana>('beneficios');
  const [beneficios, setBeneficios] = useState<BeneficioVigente[]>([]);
  const [convenios, setConvenios] = useState<ConvenioVigente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);

    (async () => {
      try {
        const [listaBeneficios, listaConvenios] = await Promise.all([
          listarBeneficiosVigentes(),
          listarConveniosVigentes(),
        ]);
        if (!vigente) return;
        setBeneficios(listaBeneficios);
        setConvenios(listaConvenios);
      } catch {
        if (vigente) setError('No pudimos cargar los beneficios en este momento.');
      } finally {
        if (vigente) setCargando(false);
      }
    })();

    return () => {
      vigente = false;
    };
  }, [intento]);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <p className="label-caps text-secondary-700">Área de asociados</p>
      <h1 className="mt-1 font-heading text-3xl font-extrabold text-foreground-950 md:text-4xl">
        Beneficios y convenios vigentes
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-foreground-600">
        Todo lo que tenés disponible por ser parte de ASEOLO. Los convenios se actualizan cuando la junta aprueba
        nuevas alianzas.
      </p>

      <div className="mt-6 inline-flex items-center gap-1 rounded-full border border-foreground-950/10 bg-background-50 px-1 py-1">
        {(
          [
            { id: 'beneficios', etiqueta: `Beneficios (${beneficios.length})`, icono: 'ri-gift-line' },
            { id: 'convenios', etiqueta: `Convenios (${convenios.length})`, icono: 'ri-store-2-line' },
          ] as Array<{ id: Pestana; etiqueta: string; icono: string }>
        ).map((opcion) => (
          <button
            key={opcion.id}
            type="button"
            onClick={() => setPestana(opcion.id)}
            aria-pressed={pestana === opcion.id}
            className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition-colors ${
              pestana === opcion.id
                ? 'bg-primary-600 text-background-50'
                : 'text-foreground-600 hover:text-foreground-900'
            }`}
          >
            <i className={`${opcion.icono} text-base`} aria-hidden="true" />
            {opcion.etiqueta}
          </button>
        ))}
      </div>

      {cargando ? (
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((indice) => (
            <div key={indice} className="h-44 animate-pulse rounded-card bg-background-200" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-card border-2 border-secondary-200 bg-secondary-50 p-6 text-center">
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
      ) : pestana === 'beneficios' ? (
        beneficios.length === 0 ? (
          <div className="mt-8 rounded-card border-2 border-dashed border-foreground-950/15 bg-background-50 p-10 text-center">
            <i className="ri-inbox-line text-3xl text-foreground-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-foreground-700">Todavía no hay beneficios publicados.</p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {beneficios.map((beneficio) => (
              <article
                key={beneficio.id}
                className="group flex flex-col rounded-card border-2 border-foreground-950/10 bg-background-50 p-5 transition-all hover:-translate-y-1 hover:border-primary-400 hover:shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-100 text-accent-800">
                    <i className={`${beneficio.icono ?? 'ri-checkbox-circle-line'} text-xl`} aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-background-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-foreground-600">
                    {beneficio.categoria}
                  </span>
                </div>
                <h2 className="mt-4 font-heading text-lg font-bold leading-snug text-foreground-950">
                  {beneficio.titulo}
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground-600">{beneficio.resumen}</p>
                {beneficio.requisitos ? (
                  <p className="mt-3 rounded-lg bg-background-100 px-3 py-2 text-[11px] leading-relaxed text-foreground-600">
                    <span className="font-bold text-foreground-800">Requisitos: </span>
                    {beneficio.requisitos}
                  </p>
                ) : null}
                {beneficio.vigenciaHasta ? (
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-foreground-500">
                    <i className="ri-calendar-check-line text-sm text-accent-600" aria-hidden="true" />
                    Vigente hasta {formatFechaLarga(beneficio.vigenciaHasta)}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        )
      ) : convenios.length === 0 ? (
        <div className="mt-8 rounded-card border-2 border-dashed border-foreground-950/15 bg-background-50 p-10 text-center">
          <i className="ri-store-line text-3xl text-foreground-300" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-foreground-700">No hay convenios vigentes por ahora.</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {convenios.map((convenio) => (
            <article
              key={convenio.id}
              className="flex flex-col rounded-card border-2 border-foreground-950/10 bg-background-50 p-5 transition-all hover:border-secondary-300 hover:shadow-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-heading text-lg font-bold text-foreground-950">{convenio.comercio}</h2>
                  <p className="mt-0.5 text-[11px] font-bold uppercase tracking-wide text-foreground-500">
                    {convenio.categoria}
                  </p>
                </div>
                {convenio.descuento ? (
                  <span className="flex shrink-0 items-center rounded-full bg-secondary-500 px-3 py-1.5 font-heading text-sm font-extrabold text-background-50">
                    {convenio.descuento}
                  </span>
                ) : null}
              </div>
              {convenio.descripcion ? (
                <p className="mt-3 text-sm leading-relaxed text-foreground-600">{convenio.descripcion}</p>
              ) : null}
              {convenio.condiciones ? (
                <p className="mt-3 rounded-lg bg-background-100 px-3 py-2 text-[11px] leading-relaxed text-foreground-600">
                  <span className="font-bold text-foreground-800">Condiciones: </span>
                  {convenio.condiciones}
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-foreground-950/10 pt-3 text-[11px] text-foreground-500">
                {convenio.vigenciaHasta ? (
                  <span className="flex items-center gap-1.5">
                    <i className="ri-calendar-line text-sm" aria-hidden="true" />
                    Hasta {formatFechaLarga(convenio.vigenciaHasta)}
                  </span>
                ) : null}
                {convenio.contactoTelefono ? (
                  <a
                    href={`tel:${convenio.contactoTelefono.replace(/[^0-9]/g, '')}`}
                    className="flex cursor-pointer items-center gap-1.5 font-semibold text-primary-700 hover:underline"
                  >
                    <i className="ri-phone-line text-sm" aria-hidden="true" />
                    {convenio.contactoTelefono}
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}