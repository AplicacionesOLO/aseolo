import { useState } from 'react';
import Modal from '@/components/base/Modal';
import Reveal from '@/components/base/Reveal';
import { useContenidoPublico, type NoticiaVista } from '@/hooks/useContenidoPublico';

type Noticia = NoticiaVista;

export default function NoticiasSection() {
  const { noticias } = useContenidoPublico();
  const [seleccionada, setSeleccionada] = useState<Noticia | null>(null);
  const [destacada, ...resto] = noticias;

  if (!destacada) {
    return (
      <section id="noticias" className="w-full bg-background-100 py-14 md:py-20">
        <div className="mx-auto w-full max-w-shell px-4 md:px-6">
          <div className="flex flex-col items-center justify-center rounded-card border-2 border-dashed border-foreground-950/10 bg-background-50 px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-background-200 text-foreground-500">
              <i className="ri-newspaper-line text-2xl" aria-hidden="true" />
            </span>
            <p className="mt-3 font-heading text-lg font-bold text-foreground-900">Todavía no hay noticias publicadas</p>
            <p className="mt-1 max-w-sm text-sm text-foreground-600">
              Cuando la administración publique un comunicado, aparecerá en esta sección.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="noticias" className="w-full bg-background-100 py-14 md:py-20">
      <div className="mx-auto w-full max-w-shell px-4 md:px-6">
        <div className="flex flex-col gap-5 border-b border-foreground-950/10 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-primary-600">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 text-background-50">
                <i className="ri-newspaper-line text-[11px]" aria-hidden="true" />
              </span>
              Noticias
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-foreground-950 text-balance md:text-[2.6rem]">
              Lo último de la asociación
            </h2>
          </div>
          <p className="max-w-sm text-sm text-foreground-600">
            Comunicados, convocatorias e información financiera publicada por la Junta Directiva.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <article className="group h-full">
              <button type="button" onClick={() => setSeleccionada(destacada)} className="w-full cursor-pointer text-left">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-card bg-background-200">
                  <img
                    src={destacada.imagen}
                    alt={destacada.titulo}
                    title={`${destacada.titulo} · noticias ASEOLO`}
                    className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground-950/70 via-foreground-950/10 to-transparent" aria-hidden="true" />
                  <span className="absolute left-4 top-4 rounded-full bg-accent-400 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-foreground-950">
                    {destacada.categoria}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-[11px] font-semibold text-background-50/80">{destacada.fechaTexto}</p>
                    <h3 className="mt-1 font-heading text-2xl font-extrabold leading-snug text-background-50">
                      {destacada.titulo}
                    </h3>
                  </div>
                </div>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-foreground-600">{destacada.extracto}</p>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-primary-700 transition-all group-hover:gap-3">
                  Leer noticia completa
                  <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
                </span>
              </button>
            </article>
          </Reveal>

          <div className="flex flex-col gap-4 lg:col-span-5">
            {resto.map((noticia, indice) => (
              <Reveal key={noticia.id} delay={120 + indice * 90} className="h-full">
                <article className="group flex h-full flex-col rounded-card border-l-4 border-primary-400 bg-background-50 p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-accent-500 hover:shadow-lift">
                  <button type="button" onClick={() => setSeleccionada(noticia)} className="w-full cursor-pointer text-left">
                    <div className="flex items-center justify-between gap-3">
                      <span className="rounded-full bg-primary-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-primary-800">
                        {noticia.categoria}
                      </span>
                      <span className="whitespace-nowrap text-[11px] font-semibold text-foreground-500">
                        {noticia.fechaTexto}
                      </span>
                    </div>
                    <h3 className="mt-3 font-heading text-lg font-bold leading-snug text-foreground-950 transition-colors group-hover:text-primary-700">
                      {noticia.titulo}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground-600">{noticia.extracto}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-primary-700">
                      Leer noticia
                      <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
                    </span>
                  </button>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      <Modal
        open={seleccionada !== null}
        onClose={() => setSeleccionada(null)}
        title={seleccionada?.titulo ?? ''}
        description={seleccionada ? `${seleccionada.categoria} · ${seleccionada.fechaTexto}` : undefined}
        wide
      >
        {seleccionada ? (
          <div>
            <div className="relative mb-5 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-background-200">
              <img
                src={seleccionada.imagen}
                alt={seleccionada.titulo}
                title={`${seleccionada.titulo} · noticias ASEOLO`}
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            </div>
            {seleccionada.contenido.split('\n\n').map((parrafo) => (
              <p key={parrafo.slice(0, 40)} className="mb-3 text-sm leading-relaxed text-foreground-700 last:mb-0">
                {parrafo}
              </p>
            ))}
          </div>
        ) : null}
      </Modal>
    </section>
  );
}