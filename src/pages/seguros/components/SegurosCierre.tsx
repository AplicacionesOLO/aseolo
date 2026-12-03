import { Link } from 'react-router-dom';
import type { TextosSeguros } from '@/services/segurosService';

interface Props {
  textos: TextosSeguros;
}

export default function SegurosCierre({ textos }: Props) {
  return (
    <section className="w-full bg-background-100 py-14 md:py-20">
      <div className="mx-auto w-full max-w-shell px-4 md:px-6">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-card bg-foreground-950 p-7 text-background-50 md:p-9">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-accent-300">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-400 text-foreground-950">
                <i className="ri-hand-heart-line text-[11px]" aria-hidden="true" />
              </span>
              Nuestro compromiso
            </p>
            <h2 className="mt-3 font-heading text-2xl font-extrabold leading-tight text-balance md:text-[2.1rem]">
              Acompañamiento real cuando lo necesitás
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-background-50/85">{textos.compromiso}</p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                to="/#contacto"
                className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent-500 px-6 py-3 text-sm font-bold text-foreground-950 transition-transform hover:-translate-y-0.5"
              >
                Consultar coberturas
                <i className="ri-arrow-right-line text-base" aria-hidden="true" />
              </Link>
              <Link
                to="/mi/beneficios"
                className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-background-50/35 px-6 py-3 text-sm font-bold text-background-50 transition-colors hover:bg-background-50/10"
              >
                Mis beneficios
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-card border border-foreground-950/10 bg-background-50 p-6 shadow-soft">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-100 text-secondary-700">
                <i className="ri-error-warning-line text-lg" aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-heading text-lg font-bold text-foreground-950">Importante</h3>
              <p className="mt-2 text-xs leading-relaxed text-foreground-600">{textos.aviso}</p>
            </div>

            <div className="rounded-card border border-foreground-950/10 bg-background-50 p-6 shadow-soft">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <i className="ri-customer-service-2-line text-lg" aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-heading text-lg font-bold text-foreground-950">Central de asistencia</h3>
              <p className="mt-2 text-xs leading-relaxed text-foreground-600">
                Las asistencias deben coordinarse mediante la Central de Asistencia de la aseguradora, según las
                condiciones y límites de utilización de cada servicio.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}