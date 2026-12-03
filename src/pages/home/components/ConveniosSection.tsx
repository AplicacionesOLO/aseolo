import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '@/components/base/Modal';
import Reveal from '@/components/base/Reveal';
import { useContenidoPublico, type ConvenioVista } from '@/hooks/useContenidoPublico';
import { inicialesDe } from '@/lib/format';

type Convenio = ConvenioVista;

const colores = [
  'bg-primary-500',
  'bg-secondary-500',
  'bg-accent-500',
  'bg-foreground-900',
  'bg-primary-700',
];

export default function ConveniosSection() {
  const { convenios, cargando } = useContenidoPublico();
  const [seleccionado, setSeleccionado] = useState<Convenio | null>(null);
  const [categoria, setCategoria] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  const categorias = useMemo(
    () => ['Todos', ...Array.from(new Set(convenios.map((item) => item.categoria)))],
    [convenios],
  );

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return convenios.filter((item) => {
      const coincideCategoria = categoria === 'Todos' || item.categoria === categoria;
      const coincideTexto =
        texto === '' ||
        item.comercio.toLowerCase().includes(texto) ||
        item.descripcion.toLowerCase().includes(texto);
      return coincideCategoria && coincideTexto;
    });
  }, [convenios, categoria, busqueda]);

  return (
    <section id="convenios" className="w-full bg-background-50 py-14 md:py-20">
      <div className="mx-auto w-full max-w-shell px-4 md:px-6">
        <div className="flex flex-col gap-6 border-b border-foreground-950/10 pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-secondary-600">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary-500 text-background-50">
                <i className="ri-store-2-line text-[11px]" aria-hidden="true" />
              </span>
              Convenios
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-foreground-950 text-balance md:text-[2.6rem]">
              Comercios aliados con <span className="text-secondary-600">beneficios reales</span>
            </h2>
            <p className="mt-3 max-w-xl text-foreground-600 text-pretty">
              Presentá tu carné digital y accedé al beneficio. Buscá por nombre o filtrá por categoría.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 lg:w-80">
            <div className="relative w-full">
              <label htmlFor="buscar-convenio" className="sr-only">
                Buscar convenio
              </label>
              <i
                className="ri-search-line pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-foreground-400"
                aria-hidden="true"
              />
              <input
                id="buscar-convenio"
                type="search"
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
                placeholder="Buscar comercio..."
                className="w-full box-border rounded-full border-2 border-foreground-950/10 bg-background-100 py-2.5 pl-11 pr-4 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-500 focus:bg-background-50"
              />
            </div>
            <Link
              to="/tienda"
              className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-secondary-500 bg-secondary-500 px-4 py-2.5 text-sm font-bold text-background-50 transition-colors hover:border-secondary-600 hover:bg-secondary-600"
            >
              <i className="ri-trophy-line text-base" aria-hidden="true" />
              Canjear con puntos
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {categorias.map((item) => {
            const activa = item === categoria;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setCategoria(item)}
                aria-pressed={activa}
                className={`cursor-pointer whitespace-nowrap rounded-full border-2 px-4 py-1.5 text-xs font-bold transition-all ${
                  activa
                    ? 'border-secondary-500 bg-secondary-500 text-background-50'
                    : 'border-foreground-950/10 bg-background-50 text-foreground-600 hover:border-secondary-300 hover:text-secondary-700'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cargando
            ? [0, 1, 2, 3, 4, 5].map((marca) => (
                <div
                  key={`carga-${marca}`}
                  className="h-56 animate-pulse rounded-card border border-foreground-950/5 bg-background-100"
                  aria-hidden="true"
                />
              ))
            : null}
          {visibles.map((convenio, indice) => (
            <Reveal key={convenio.id} delay={indice * 60} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-foreground-950/5 bg-background-100 p-5 transition-all duration-300 hover:-translate-y-1.5 hover:bg-background-50 hover:shadow-lift">
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl font-heading text-base font-extrabold text-background-50 shadow-soft ${
                      colores[indice % colores.length]
                    }`}
                  >
                    {inicialesDe(convenio.comercio)}
                  </span>
                  <div className="text-right">
                    <p className="font-heading text-2xl font-extrabold leading-none text-secondary-600">
                      {convenio.descuento}
                    </p>
                    <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">
                      para asociados
                    </p>
                  </div>
                </div>
                <span className="mt-4 w-fit rounded-full bg-background-200 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-600">
                  {convenio.categoria}
                </span>
                <h3 className="mt-2.5 font-heading text-lg font-bold leading-snug text-foreground-950">
                  {convenio.comercio}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-foreground-600">{convenio.descripcion}</p>
                <div className="mt-4 flex items-center justify-between border-t border-foreground-950/10 pt-3">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground-500">
                    <i className="ri-calendar-check-line text-sm text-accent-700" aria-hidden="true" />
                    {convenio.vigenciaTexto}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSeleccionado(convenio)}
                    aria-label={`Ver condiciones de ${convenio.comercio}`}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-background-50 text-foreground-700 transition-all hover:bg-secondary-500 hover:text-background-50"
                  >
                    <i className="ri-arrow-right-line text-base" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {!cargando && visibles.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-card border-2 border-dashed border-foreground-950/10 bg-background-100 px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-background-200 text-foreground-500">
              <i className="ri-search-eye-line text-2xl" aria-hidden="true" />
            </span>
            <p className="mt-3 font-heading text-lg font-bold text-foreground-900">No encontramos convenios</p>
            <p className="mt-1 max-w-sm text-sm text-foreground-600">
              Probá con otro término o quitá el filtro de categoría.
            </p>
            <button
              type="button"
              onClick={() => {
                setBusqueda('');
                setCategoria('Todos');
              }}
              className="mt-4 cursor-pointer rounded-full bg-foreground-950 px-4 py-2 text-xs font-bold text-background-50"
            >
              Limpiar filtros
            </button>
          </div>
        ) : null}
      </div>

      <Modal
        open={seleccionado !== null}
        onClose={() => setSeleccionado(null)}
        title={seleccionado?.comercio ?? ''}
        description={
          seleccionado
            ? `Convenio de ${seleccionado.categoria.toLowerCase()} · ${seleccionado.descuento} para asociados`
            : undefined
        }
      >
        {seleccionado ? (
          <div className="space-y-5">
            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground-700">{seleccionado.descripcion}</p>
            <div className="rounded-2xl bg-background-100 p-4">
              <p className="label-caps text-[10px] text-foreground-500">Condiciones</p>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground-800">{seleccionado.condiciones}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-foreground-600">
              <i className="ri-calendar-check-line text-base text-primary-600" aria-hidden="true" />
              {seleccionado.vigenciaTexto}
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}