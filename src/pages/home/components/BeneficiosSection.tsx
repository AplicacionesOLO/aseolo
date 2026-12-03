import { useMemo, useState } from 'react';
import Modal from '@/components/base/Modal';
import Reveal from '@/components/base/Reveal';
import { useContenidoPublico, type BeneficioVista } from '@/hooks/useContenidoPublico';

type Beneficio = BeneficioVista;

const tonos: Record<string, { icono: string; chip: string; borde: string; boton: string }> = {
  Salud: {
    icono: 'bg-primary-100 text-primary-700',
    chip: 'bg-primary-100 text-primary-800',
    borde: 'hover:border-primary-400',
    boton: 'text-primary-700',
  },
  Educación: {
    icono: 'bg-accent-100 text-accent-800',
    chip: 'bg-accent-100 text-accent-900',
    borde: 'hover:border-accent-400',
    boton: 'text-accent-800',
  },
  Financiero: {
    icono: 'bg-secondary-100 text-secondary-700',
    chip: 'bg-secondary-100 text-secondary-900',
    borde: 'hover:border-secondary-400',
    boton: 'text-secondary-700',
  },
  Recreación: {
    icono: 'bg-foreground-100 text-foreground-800',
    chip: 'bg-foreground-100 text-foreground-900',
    borde: 'hover:border-foreground-400',
    boton: 'text-foreground-800',
  },
};

const tonoBase = tonos.Salud;

export default function BeneficiosSection() {
  const { beneficios } = useContenidoPublico();
  const [categoria, setCategoria] = useState('Todos');
  const [seleccionado, setSeleccionado] = useState<Beneficio | null>(null);

  const categorias = useMemo(
    () => ['Todos', ...Array.from(new Set(beneficios.map((item) => item.categoria)))],
    [beneficios],
  );

  const visibles = useMemo(
    () => (categoria === 'Todos' ? beneficios : beneficios.filter((item) => item.categoria === categoria)),
    [beneficios, categoria],
  );

  return (
    <section id="beneficios" className="w-full bg-background-100 py-14 md:py-20">
      <div className="mx-auto w-full max-w-shell px-4 md:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-accent-700">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-foreground-950">
                <i className="ri-gift-line text-[11px]" aria-hidden="true" />
              </span>
              Beneficios
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-foreground-950 text-balance md:text-[2.6rem]">
              Apoyos que se sienten en el <span className="text-primary-600">día a día</span>
            </h2>
            <p className="mt-3 max-w-xl text-foreground-600 text-pretty">
              Salud, educación, recreación y herramientas financieras. Elegí una categoría y mirá lo que tenés
              disponible con tu afiliación al día.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar beneficios por categoría">
            {categorias.map((item) => {
              const activa = item === categoria;
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={activa}
                  onClick={() => setCategoria(item)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition-all ${
                    activa
                      ? 'bg-foreground-950 text-background-50 shadow-soft'
                      : 'bg-background-50 text-foreground-600 hover:bg-background-200 hover:text-foreground-900'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibles.map((beneficio, indice) => {
            const tono = tonos[beneficio.categoria] ?? tonoBase;
            return (
              <Reveal key={beneficio.id} delay={indice * 70} className="h-full">
                <article
                  className={`group flex h-full flex-col rounded-card border-2 border-transparent bg-background-50 p-5 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift md:p-6 ${tono.borde}`}
                >
                  <div className="flex items-start justify-between">
                    {beneficio.imagenUrl ? (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-background-100 ring-1 ring-foreground-950/5 transition-transform duration-300 group-hover:scale-110">
                        <img
                          src={beneficio.imagenUrl}
                          alt={`Logo de ${beneficio.titulo}`}
                          title={`${beneficio.titulo} · beneficio para asociados ASEOLO`}
                          className="h-full w-full object-contain"
                        />
                      </span>
                    ) : (
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${tono.icono}`}
                      >
                        <i className={`${beneficio.icono} text-2xl`} aria-hidden="true" />
                      </span>
                    )}
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${tono.chip}`}>
                      {beneficio.categoria}
                    </span>
                  </div>
                  <h3 className="mt-5 font-heading text-xl font-bold leading-snug text-foreground-950">
                    {beneficio.titulo}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground-600">{beneficio.resumen}</p>
                  <button
                    type="button"
                    onClick={() => setSeleccionado(beneficio)}
                    className={`mt-5 flex cursor-pointer items-center gap-1.5 self-start whitespace-nowrap text-sm font-bold ${tono.boton} transition-all hover:gap-2.5`}
                  >
                    Conocer más
                    <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
                  </button>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal>
          <div className="degradado-calido mt-8 flex flex-col items-start gap-5 overflow-hidden rounded-card p-6 sm:flex-row sm:items-center sm:justify-between md:p-7">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-background-50/25 text-background-50">
                <i className="ri-calculator-line text-2xl" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-heading text-xl font-extrabold text-background-50">Simulá tu crédito en 30 segundos</h3>
                <p className="mt-1 max-w-xl text-sm text-background-50/90">
                  Movés dos controles y ves la cuota estimada con las reglas de elegibilidad vigentes.
                </p>
              </div>
            </div>
            <a
              href="#simulador"
              className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-foreground-950 px-5 py-3 text-sm font-bold text-background-50 transition-transform hover:-translate-y-0.5"
            >
              Abrir simulador
              <i className="ri-arrow-right-line text-base" aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      </div>

      <Modal
        open={seleccionado !== null}
        onClose={() => setSeleccionado(null)}
        title={seleccionado?.titulo ?? ''}
        description={seleccionado ? `Beneficio · ${seleccionado.categoria}` : undefined}
      >
        {seleccionado ? (
          <div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground-700">{seleccionado.descripcion}</p>
            <div className="mt-5 rounded-2xl bg-background-100 p-4">
              <p className="label-caps text-[10px] text-foreground-500">Requisitos</p>
              <p className="mt-1.5 text-sm text-foreground-800">{seleccionado.requisitos}</p>
            </div>
            <a
              href="#contacto"
              onClick={() => setSeleccionado(null)}
              className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary-600 px-5 py-3 text-sm font-bold text-background-50 transition-colors hover:bg-primary-700"
            >
              Consultar por este beneficio
            </a>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}