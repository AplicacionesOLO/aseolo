import { useEffect, useState } from 'react';
import Reveal from '@/components/base/Reveal';
import { testimonios } from '@/mocks/home';

export default function TestimoniosSection() {
  const [activo, setActivo] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (pausado) return undefined;
    const temporizador = setInterval(() => {
      setActivo((valor) => (valor + 1) % testimonios.length);
    }, 6500);
    return () => clearInterval(temporizador);
  }, [pausado]);

  const actual = testimonios[activo];

  return (
    <section className="relative w-full overflow-hidden bg-background-50 py-14 md:py-20">
      <div
        className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full opacity-40 blur-3xl"
        style={{ background: 'oklch(var(--accent-200))' }}
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-shell px-4 md:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-accent-700">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-foreground-950">
                <i className="ri-chat-quote-line text-[11px]" aria-hidden="true" />
              </span>
              Testimonios
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-foreground-950 text-balance md:text-[2.6rem]">
              Voces de nuestra <span className="text-primary-600">comunidad</span>
            </h2>
            <p className="mt-4 max-w-md text-foreground-600 text-pretty">
              Personas de distintos comités cuentan cómo el ahorro y los convenios cambiaron su día a día.
            </p>

            <div className="mt-7 flex items-center gap-2">
              {testimonios.map((testimonio, indice) => (
                <button
                  key={testimonio.id}
                  type="button"
                  onClick={() => setActivo(indice)}
                  aria-label={`Ver testimonio de ${testimonio.nombre}`}
                  aria-pressed={indice === activo}
                  className={`h-2.5 cursor-pointer rounded-full transition-all ${
                    indice === activo ? 'w-8 bg-primary-600' : 'w-2.5 bg-background-300 hover:bg-primary-300'
                  }`}
                />
              ))}
              <button
                type="button"
                onClick={() => setPausado((valor) => !valor)}
                aria-label={pausado ? 'Reanudar rotación automática' : 'Pausar rotación automática'}
                className="ml-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-foreground-950/10 text-foreground-600 transition-colors hover:border-primary-500 hover:text-primary-700"
              >
                <i className={pausado ? 'ri-play-line text-sm' : 'ri-pause-line text-sm'} aria-hidden="true" />
              </button>
            </div>
          </div>

          <Reveal>
            <div
              onMouseEnter={() => setPausado(true)}
              onMouseLeave={() => setPausado(false)}
              className="relative rounded-[1.75rem] bg-foreground-950 p-7 text-background-50 shadow-lift md:p-9"
            >
              <span className="absolute -top-5 left-7 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-500 text-foreground-950 shadow-soft">
                <i className="ri-double-quotes-l text-xl" aria-hidden="true" />
              </span>
              <div key={actual.id} className="animate-fade-in">
                <p className="mt-3 font-heading text-xl font-bold leading-relaxed text-background-50 md:text-2xl">
                  “{actual.testimonio}”
                </p>
                <div className="mt-7 flex items-center gap-3 border-t border-background-50/15 pt-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-500 font-heading text-sm font-extrabold text-background-50">
                    {actual.iniciales}
                  </span>
                  <div>
                    <p className="text-sm font-bold">{actual.nombre}</p>
                    <p className="text-[11px] text-background-50/60">{actual.cargo}</p>
                  </div>
                  <div className="ml-auto flex gap-0.5" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((estrella) => (
                      <i key={estrella} className="ri-star-fill text-xs text-accent-400" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}