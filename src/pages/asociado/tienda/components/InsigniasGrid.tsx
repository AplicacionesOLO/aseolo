import type { Insignia } from '@/services/puntosService';

export default function InsigniasGrid({ insignias }: { insignias: Insignia[] }) {
  const obtenidas = insignias.filter((insignia) => insignia.obtenida).length;

  return (
    <div className="flex h-full flex-col rounded-card border border-foreground-950/10 bg-background-50 p-5 shadow-soft md:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label-caps text-[10px] text-primary-700">Logros</p>
          <h2 className="mt-1 font-heading text-xl font-extrabold text-foreground-950">Insignias</h2>
          <p className="mt-1 text-sm text-foreground-600">
            Conseguiste {obtenidas} de {insignias.length}.
          </p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-800">
          <i className="ri-medal-line text-lg" aria-hidden="true" />
        </span>
      </div>

      <ul className="mt-5 grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
        {insignias.map((insignia) => {
          const progreso = Math.min(100, Math.round((insignia.actual / insignia.meta) * 100));
          return (
            <li
              key={insignia.clave}
              className={`rounded-2xl border p-3.5 transition-colors ${
                insignia.obtenida
                  ? 'border-accent-300 bg-accent-50'
                  : 'border-foreground-950/10 bg-background-100'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    insignia.obtenida
                      ? 'bg-accent-500 text-background-50'
                      : 'bg-background-200 text-foreground-500'
                  }`}
                >
                  <i className={`${insignia.icono} text-base`} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1 truncate font-heading text-sm font-bold text-foreground-950">
                    {insignia.nombre}
                    {insignia.obtenida ? (
                      <i className="ri-checkbox-circle-fill text-sm text-accent-600" aria-hidden="true" />
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-foreground-600">{insignia.descripcion}</p>
                </div>
              </div>
              <div className="mt-2.5">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-background-200">
                  <div
                    className={`h-full rounded-full ${insignia.obtenida ? 'bg-accent-500' : 'bg-primary-400'}`}
                    style={{ width: `${progreso}%` }}
                  />
                </div>
                <p className="mt-1 text-right text-[10px] font-semibold text-foreground-500">
                  {Math.min(insignia.actual, insignia.meta)} / {insignia.meta}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}