import type { PlanSeguro } from '@/services/segurosService';

interface Props {
  plan: PlanSeguro;
  indice: number;
}

export default function PlanSeguroBloque({ plan, indice }: Props) {
  const numero = String(indice + 1).padStart(2, '0');

  return (
    <article
      id={`plan-${plan.slug}`}
      className="scroll-mt-28 overflow-hidden rounded-card border border-foreground-950/10 bg-background-50 shadow-soft"
    >
      <header className="flex flex-col gap-4 border-b border-foreground-950/10 bg-background-100/60 p-5 md:flex-row md:items-start md:justify-between md:p-6">
        <div className="flex min-w-0 items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-700">
            <i className={`${plan.icono} text-2xl`} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-accent-700">Plan {numero}</p>
            <h3 className="mt-1 font-heading text-xl font-extrabold leading-snug text-foreground-950 md:text-2xl">
              {plan.nombre}
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground-600">{plan.resumen}</p>
          </div>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap rounded-full bg-background-50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-600 ring-1 ring-foreground-950/10">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-500" aria-hidden="true" />
          {plan.coberturas.length} coberturas
        </span>
      </header>

      {plan.coberturas.length > 0 ? (
        <dl className="grid gap-x-8 gap-y-4 p-5 md:grid-cols-2 md:p-6">
          {plan.coberturas.map((cobertura) => (
            <div key={cobertura.id} className="border-l-2 border-primary-200 pl-4">
              <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-foreground-500">
                {cobertura.etiqueta}
              </dt>
              <dd className="mt-1 text-sm leading-relaxed text-foreground-800">{cobertura.detalle}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {plan.nota ? (
        <div className="flex items-start gap-3 border-t border-foreground-950/10 bg-accent-50 p-5 md:p-6">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-200 text-accent-900">
            <i className="ri-lightbulb-line text-base" aria-hidden="true" />
          </span>
          <p className="text-xs leading-relaxed text-accent-950">{plan.nota}</p>
        </div>
      ) : null}
    </article>
  );
}