import { useEffect, useState } from 'react';
import Reveal from '@/components/base/Reveal';
import { fotoPredeterminadaJunta, juntaDirectivaRespaldo, type MiembroJuntaPublico } from '@/mocks/junta';
import { listarJuntaPublica } from '@/services/juntaPublicaService';

const TONOS_CARGO: Array<{ fondo: string; texto: string }> = [
  { fondo: 'bg-accent-500', texto: 'text-foreground-950' },
  { fondo: 'bg-primary-600', texto: 'text-background-50' },
  { fondo: 'bg-secondary-500', texto: 'text-background-50' },
];

function TarjetaMiembro({ miembro, indice }: { miembro: MiembroJuntaPublico; indice: number }) {
  const tono = TONOS_CARGO[indice % TONOS_CARGO.length];
  const esPresidencia = /president/i.test(miembro.cargo);

  return (
    <Reveal delay={(indice % 5) * 70}>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.4rem] border-2 border-foreground-950/10 bg-background-50 transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-400 hover:shadow-lift">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-background-200">
          <img
            src={miembro.fotoUrl || fotoPredeterminadaJunta}
            alt={`${miembro.nombre}, ${miembro.cargo} de la Junta Directiva de ASEOLO`}
            title={`${miembro.nombre} · ${miembro.cargo}`}
            className={`absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105 ${
              miembro.fotoUrl ? '' : 'opacity-90'
            }`}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-foreground-950/75 via-foreground-950/20 to-transparent"
            aria-hidden="true"
          />
          <span
            className={`absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em] shadow-soft ${tono.fondo} ${tono.texto}`}
          >
            {esPresidencia ? <i className="ri-star-fill text-[10px]" aria-hidden="true" /> : null}
            {miembro.cargo}
          </span>
          <p className="absolute inset-x-3 bottom-3 font-heading text-[13px] font-bold leading-tight text-background-50 text-balance">
            {miembro.nombre}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-foreground-500">Junta Directiva</span>
          <i className="ri-arrow-right-up-line text-sm text-primary-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </div>
      </article>
    </Reveal>
  );
}

export default function JuntaSection() {
  const [miembros, setMiembros] = useState<MiembroJuntaPublico[]>(juntaDirectivaRespaldo);

  useEffect(() => {
    let vigente = true;

    (async () => {
      const filas = await listarJuntaPublica();
      if (vigente) setMiembros(filas);
    })();

    return () => {
      vigente = false;
    };
  }, []);

  return (
    <section id="junta" className="relative w-full overflow-hidden bg-background-50 py-14 md:py-20">
      <div
        className="pointer-events-none absolute -right-24 top-6 h-72 w-72 rounded-full opacity-40 blur-3xl"
        style={{ background: 'oklch(var(--primary-100))' }}
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-shell px-4 md:px-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-secondary-600">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary-500 text-background-50">
                <i className="ri-government-line text-[11px]" aria-hidden="true" />
              </span>
              Gobierno solidarista
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-foreground-950 text-balance md:text-[2.4rem]">
              La Junta Directiva que <span className="text-primary-700">nos representa</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground-600 md:text-base">
              Personas asociadas elegidas para cuidar el ahorro de todos, aprobar las reglas de crédito y velar por
              que cada colón se use con transparencia.
            </p>
          </div>

          <div className="flex w-fit items-center gap-2.5 rounded-2xl border border-foreground-950/10 bg-background-100 px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-foreground-950 text-accent-400">
              <i className="ri-team-line text-base" aria-hidden="true" />
            </span>
            <div>
              <p className="font-heading text-sm font-extrabold leading-tight text-foreground-950">
                {miembros.length} integrantes
              </p>
              <p className="text-[11px] font-semibold text-foreground-500">Período 2026</p>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
          {miembros.map((miembro, indice) => (
            <TarjetaMiembro key={miembro.id} miembro={miembro} indice={indice} />
          ))}
        </div>

        <div className="mt-7 flex flex-col gap-3 rounded-2xl bg-background-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between md:px-5">
          <p className="flex items-start gap-2 text-[12px] leading-relaxed text-foreground-600">
            <i className="ri-file-text-line mt-0.5 text-sm text-primary-600" aria-hidden="true" />
            Cada sesión de la junta queda respaldada en un acta con sus acuerdos y firmas.
          </p>
          <a
            href="#contacto"
            className="flex w-fit cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-background-50 px-4 py-2 text-xs font-bold text-primary-800 ring-1 ring-foreground-950/10 transition-colors hover:bg-primary-50"
          >
            Escribir a la junta
            <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}