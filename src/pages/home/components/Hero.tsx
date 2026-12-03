import { cintilloAliados, indicadoresConfianza } from '@/mocks/home';
import { useContenidoPublico } from '@/hooks/useContenidoPublico';

export default function Hero() {
  const { textos, convenios } = useContenidoPublico();
  const aliados = convenios.length > 0 ? convenios.map((item) => item.comercio) : cintilloAliados;
  const convenioPortada = convenios[0];
  return (
    <section id="inicio" className="relative w-full overflow-hidden bg-background-50">
      <div
        className="pointer-events-none absolute -left-32 -top-24 h-[420px] w-[420px] rounded-full opacity-70 blur-3xl"
        style={{ background: 'oklch(var(--primary-200))' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-[-140px] top-24 h-[380px] w-[380px] rounded-full opacity-60 blur-3xl"
        style={{ background: 'oklch(var(--accent-200))' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-1/3 h-[260px] w-[260px] rounded-full opacity-40 blur-3xl"
        style={{ background: 'oklch(var(--secondary-200))' }}
        aria-hidden="true"
      />

      <div className="relative mx-auto grid w-full max-w-shell items-center gap-12 px-4 pb-12 pt-10 md:px-6 md:pb-16 md:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <div className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-foreground-950/10 bg-background-50 px-3.5 py-1.5 shadow-soft">
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-accent-500" />
              <span className="h-2 w-2 rounded-full bg-primary-500" />
              <span className="h-2 w-2 rounded-full bg-secondary-500" />
              <span className="h-2 w-2 rounded-full bg-foreground-900" />
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-foreground-700">
              Asociación solidarista
            </span>
          </div>

          <h1 className="mt-6 max-w-2xl font-heading text-[2.6rem] font-extrabold leading-[1.02] text-foreground-950 text-balance sm:text-5xl lg:text-[4rem]">
            Tu ahorro se convierte en{' '}
            <span className="relative inline-block">
              <span className="relative z-10 bg-gradient-to-r from-primary-600 via-primary-500 to-accent-500 bg-clip-text text-transparent">
                bienestar
              </span>
              <span
                className="absolute inset-x-0 bottom-1 z-0 h-3 rounded-full bg-accent-300/70"
                aria-hidden="true"
              />
            </span>{' '}
            para toda tu familia.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-foreground-600 text-pretty sm:text-lg">
            Ahorro con interés preferencial, crédito con reglas claras y {textos.convenios} convenios pensados para el día a
            día. En ASEOLO crecemos juntos desde hace más de una década.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#simulador"
              className="group flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-6 py-3.5 text-sm font-bold text-background-50 shadow-glow transition-all hover:-translate-y-0.5 hover:bg-primary-700"
            >
              <i className="ri-calculator-line text-base" aria-hidden="true" />
              Simular mi crédito
              <i className="ri-arrow-right-line text-base transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </a>
            <a
              href="#beneficios"
              className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-foreground-950/10 bg-background-50 px-6 py-3.5 text-sm font-bold text-foreground-800 transition-all hover:-translate-y-0.5 hover:border-accent-500 hover:text-accent-800"
            >
              Ver beneficios
            </a>
          </div>

          <ul className="mt-9 flex flex-wrap gap-2.5">
            {indicadoresConfianza.map((item, indice) => (
              <li
                key={item}
                className="flex items-center gap-2 rounded-full bg-background-100 px-3.5 py-1.5 text-xs font-semibold text-foreground-700"
              >
                <i
                  className={`ri-checkbox-circle-fill text-sm ${
                    ['text-accent-600', 'text-primary-500', 'text-secondary-500'][indice % 3]
                  }`}
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[430px] lg:max-w-none">
          <div
            className="absolute -inset-4 rounded-[2.5rem] border-2 border-dashed border-primary-200"
            aria-hidden="true"
          />
          <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-[2rem] border-4 border-background-50 bg-primary-100 shadow-lift">
            <img
              src="https://readdy.ai/api/search-image?query=Happy%20Latin%20American%20family%20of%20three%20smiling%20together%20outdoors%20in%20a%20sunny%20green%20park%2C%20warm%20natural%20daylight%2C%20joyful%20authentic%20expressions%2C%20colorful%20casual%20clothing%2C%20editorial%20lifestyle%20photography%20with%20soft%20bokeh%20background%2C%20vibrant%20and%20optimistic%20mood&width=1000&height=1150&seq=aseolo-hero-familia-2026&orientation=portrait"
              alt="Familia asociada a ASEOLO sonriendo al aire libre"
              title="ASEOLO · ahorro y bienestar para la familia"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
            <div
              className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-foreground-950/70 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl bg-background-50/95 p-3 backdrop-blur">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500 text-foreground-950">
                <i className="ri-group-line text-xl" aria-hidden="true" />
              </span>
              <div>
                <p className="font-heading text-sm font-bold leading-tight text-foreground-950">
                   {textos.asociados} personas ya son parte
                </p>
                <p className="text-[11px] text-foreground-600">Una comunidad que crece cada mes</p>
              </div>
            </div>
          </div>

          <div className="flotar absolute -left-4 top-10 hidden rounded-2xl border border-foreground-950/5 bg-background-50 p-4 shadow-lift sm:block">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary-100 text-secondary-600">
                <i className="ri-percent-line text-base" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-foreground-500">Convenio</p>
                <p className="font-heading text-base font-extrabold leading-tight text-foreground-950">
                  {convenioPortada?.descuento ?? 'Exclusivo'}
                </p>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-foreground-600">{convenioPortada?.comercio ?? 'Comercios aliados'}</p>
          </div>

          <div className="flotar-lento absolute -right-3 bottom-28 hidden rounded-2xl border border-foreground-950/5 bg-primary-600 p-4 text-background-50 shadow-lift sm:block">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary-100">Cuota estimada</p>
            <p className="mt-1 font-heading text-2xl font-extrabold leading-none">₡48.500</p>
            <p className="mt-1 text-[11px] text-primary-100">por mes · 48 meses</p>
          </div>

          <div className="absolute -right-2 top-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent-500 text-foreground-950 shadow-lift transition-transform duration-300 hover:scale-110">
            <div className="flex flex-col items-center leading-none">
              <span className="font-heading text-lg font-extrabold">+{textos.anios}</span>
              <span className="text-[8px] font-bold uppercase tracking-[0.08em]">años</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative w-full overflow-hidden border-y border-foreground-950/5 bg-foreground-950 py-3.5">
        <div className="flex w-max marquesina">
          {[0, 1].map((copia) => (
            <div key={copia} className="flex items-center">
              {aliados.map((aliado) => (
                <span
                  key={`${copia}-${aliado}`}
                  className="flex items-center gap-4 whitespace-nowrap px-6 text-sm font-semibold text-background-50/85"
                >
                  <i className="ri-star-fill text-[10px] text-accent-400" aria-hidden="true" />
                  {aliado}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}