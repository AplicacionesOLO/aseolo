import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '@/components/base/Reveal';
import { planesSegurosRespaldo } from '@/mocks/seguros';
import { listarPlanesSeguros, type PlanSeguro } from '@/services/segurosService';

export default function SegurosSection() {
  const [planes, setPlanes] = useState<PlanSeguro[]>(planesSegurosRespaldo);

  useEffect(() => {
    let vigente = true;

    (async () => {
      try {
        const planesDb = await listarPlanesSeguros();
        if (vigente && planesDb.length > 0) setPlanes(planesDb);
      } catch (errorCapturado) {
        console.error(errorCapturado);
      }
    })();

    return () => {
      vigente = false;
    };
  }, []);

  return (
    <section id="seguros" className="w-full bg-background-50 py-14 md:py-20">
      <div className="mx-auto w-full max-w-shell px-4 md:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-primary-700">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-background-50">
                <i className="ri-shield-check-line text-[11px]" aria-hidden="true" />
              </span>
              Seguros y bienestar
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-foreground-950 text-balance md:text-[2.6rem]">
              Protección para vos y tu <span className="text-primary-600">familia</span>
            </h2>
            <p className="mt-3 max-w-xl text-foreground-600 text-pretty">
              Pólizas colectivas de Gastos Médicos, Vida, asistencias y un nuevo Plan Dental, administradas con el
              acompañamiento de nuestro corredor de seguros.
            </p>
          </div>
          <Link
            to="/seguros"
            className="flex cursor-pointer items-center gap-2 self-start whitespace-nowrap rounded-full bg-foreground-950 px-5 py-3 text-sm font-bold text-background-50 transition-transform hover:-translate-y-0.5 lg:self-end"
          >
            Ver todas las coberturas
            <i className="ri-arrow-right-line text-base" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {planes.slice(0, 4).map((plan, indice) => (
            <Reveal key={plan.id} delay={indice * 70} className="h-full">
              <article className="group flex h-full flex-col rounded-card border border-foreground-950/10 bg-background-100 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary-300 hover:shadow-lift md:p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-background-50 text-primary-700 ring-1 ring-foreground-950/5 transition-transform duration-300 group-hover:-rotate-6">
                    <i className={`${plan.icono} text-xl`} aria-hidden="true" />
                  </span>
                  <span className="font-heading text-2xl font-extrabold text-foreground-950/10">
                    {String(indice + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-4 font-heading text-lg font-bold leading-snug text-foreground-950">{plan.nombre}</h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-foreground-600">{plan.resumen}</p>
                <ul className="mt-4 space-y-1.5">
                  {plan.coberturas.slice(0, 3).map((cobertura) => (
                    <li key={cobertura.id} className="flex items-start gap-2 text-xs text-foreground-700">
                      <i className="ri-check-line mt-0.5 text-sm text-accent-600" aria-hidden="true" />
                      <span className="min-w-0">
                        <span className="font-semibold text-foreground-900">{cobertura.etiqueta}:</span>{' '}
                        <span className="text-foreground-600">{cobertura.detalle}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  to="/seguros"
                  className="mt-4 flex cursor-pointer items-center gap-1.5 self-start whitespace-nowrap text-sm font-bold text-primary-700 transition-all hover:gap-2.5"
                >
                  Ver detalle del plan
                  <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}