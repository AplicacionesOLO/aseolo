import type { TextosSeguros } from '@/services/segurosService';

interface Props {
  textos: TextosSeguros;
}

const datosInstitucionales = (textos: TextosSeguros) => [
  { icono: 'ri-building-2-line', etiqueta: 'Intermediario', valor: textos.corredor },
  { icono: 'ri-hospital-line', etiqueta: 'Aseguradora', valor: textos.aseguradora },
  { icono: 'ri-calendar-check-line', etiqueta: 'Vigencia de la póliza', valor: textos.vigencia },
];

export default function ComunicadoSeguros({ textos }: Props) {
  const parrafos = textos.introduccion
    .split(/\n{2,}/)
    .map((parrafo) => parrafo.trim())
    .filter(Boolean);

  return (
    <section id="comunicado" className="w-full bg-background-100 py-14 md:py-20">
      <div className="mx-auto w-full max-w-shell px-4 md:px-6">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-10">
          <article className="rounded-card border border-foreground-950/10 bg-background-50 p-6 shadow-soft md:p-8">
            <p className="label-caps text-[10px] text-accent-700">Comunicado informativo</p>
            <h2 className="mt-2 font-heading text-2xl font-extrabold leading-tight text-foreground-950 md:text-3xl">
              Lo que tu afiliación pone a tu disposición
            </h2>
            <p className="mt-4 text-sm font-bold text-foreground-900">{textos.saludo}</p>

            <div className="mt-3 space-y-4">
              {parrafos.map((parrafo, indice) => (
                <p key={`parrafo-${indice}`} className="text-sm leading-relaxed text-foreground-700">
                  {parrafo}
                </p>
              ))}
            </div>

            <p className="mt-6 border-t border-foreground-950/10 pt-5 text-sm font-bold text-primary-800">
              {textos.firma}
            </p>
          </article>

          <aside className="flex flex-col gap-3">
            {datosInstitucionales(textos).map((dato) => (
              <div
                key={dato.etiqueta}
                className="flex items-start gap-3.5 rounded-card border border-foreground-950/10 bg-background-50 p-5 shadow-soft"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                  <i className={`${dato.icono} text-lg`} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-foreground-500">{dato.etiqueta}</p>
                  <p className="mt-1 text-sm font-semibold leading-snug text-foreground-900">{dato.valor}</p>
                </div>
              </div>
            ))}

            <div className="rounded-card bg-secondary-500 p-5 text-background-50">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-background-50/80">
                <i className="ri-information-line text-sm" aria-hidden="true" />
                Recordá
              </p>
              <p className="mt-2 text-sm leading-relaxed text-background-50/90">
                La información de esta página es un resumen general. Las coberturas y asistencias se rigen por las
                pólizas contratadas.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}