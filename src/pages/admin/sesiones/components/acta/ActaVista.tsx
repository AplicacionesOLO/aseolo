import type { ActaAsistente, ActaEstructura } from '@/services/adminActasService';

export default function ActaVista({
  estructura,
  asistentes,
}: {
  estructura: ActaEstructura;
  asistentes: ActaAsistente[];
}) {
  const presentes = asistentes.filter((persona) => persona.presente);
  const directivos = presentes.filter((persona) => persona.tipo !== 'invitado');
  const invitados = presentes.filter((persona) => persona.tipo === 'invitado');

  return (
    <article className="mx-auto w-full max-w-3xl rounded-xl border border-foreground-950/10 bg-background-50 px-5 py-8 shadow-soft sm:px-8 md:px-12">
      <header className="text-center">
        <p className="font-heading text-base font-extrabold uppercase tracking-[0.04em] text-foreground-950 md:text-lg">
          Acta No. {estructura.numero || '—'}
        </p>
        <p className="mt-1 text-sm font-bold uppercase tracking-[0.04em] text-foreground-800">{estructura.tipoReunion}</p>
        <p className="mt-1 text-sm font-bold uppercase tracking-[0.04em] text-foreground-800">Asociación Solidarista de ASEOLO</p>
      </header>

      {estructura.encabezado ? (
        <p className="mt-5 text-justify text-sm leading-relaxed text-foreground-800">{estructura.encabezado}</p>
      ) : null}

      {directivos.length > 0 ? (
        <section className="mt-5">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-foreground-700">Lista de asistencia</h3>
          <ul className="mt-1.5 space-y-0.5">
            {directivos.map((persona, indice) => (
              <li key={`${persona.nombre}-${indice}`} className="text-sm leading-relaxed text-foreground-800">
                {persona.nombre}
                {persona.cargo ? <span className="text-foreground-500"> — {persona.cargo}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {invitados.length > 0 ? (
        <section className="mt-4">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-foreground-700">{invitados.length === 1 ? 'Invitada' : 'Invitados'}</h3>
          <ul className="mt-1.5 space-y-0.5">
            {invitados.map((persona, indice) => (
              <li key={`${persona.nombre}-inv-${indice}`} className="text-sm leading-relaxed text-foreground-800">
                {persona.nombre}
                {persona.cargo ? <span className="text-foreground-500"> — {persona.cargo}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-5">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-foreground-700">Orden del día</h3>

        {estructura.ordenDia.length === 0 ? (
          <p className="mt-2 text-sm italic text-foreground-500">La sesión no tiene puntos de agenda registrados.</p>
        ) : (
          <ol className="mt-2 space-y-4">
            {estructura.ordenDia.map((punto, indice) => (
              <li key={`${punto.titulo}-${indice}`}>
                <p className="text-sm font-bold text-foreground-950">
                  {indice + 1}. {punto.titulo}
                </p>
                {punto.desarrollo ? (
                  <p className="mt-1 text-justify text-sm leading-relaxed text-foreground-800">{punto.desarrollo}</p>
                ) : null}
                {punto.acuerdo ? (
                  <p className="mt-1 text-justify text-sm leading-relaxed text-foreground-800">
                    <span className="font-bold text-foreground-950">Acuerdo: </span>
                    {punto.acuerdo.replace(/^acuerdo\s*:?\s*/i, '')}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>

      {estructura.cierre ? (
        <p className="mt-5 text-justify text-sm leading-relaxed text-foreground-800">{estructura.cierre}</p>
      ) : null}

      <section className="mt-6">
        <p className="text-sm text-foreground-800">En constancia de lo anterior, firman:</p>
        <div className="mt-6 grid gap-8 sm:grid-cols-2">
          {estructura.firmas.map((firma, indice) => (
            <div key={`${firma.cargo}-${indice}`} className="text-center">
              <p className="text-sm text-foreground-600">______________________________</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.06em] text-foreground-900">{firma.cargo || 'Firma'}</p>
              <p className="text-xs text-foreground-700">{firma.nombre || '—'}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}