import { formatFechaLarga } from '@/lib/format';
import type { CanjePropio } from '@/services/puntosService';

const estilos: Record<string, { clase: string; texto: string; icono: string }> = {
  pendiente: { clase: 'bg-background-200 text-foreground-700', texto: 'Pendiente', icono: 'ri-time-line' },
  aprobado: { clase: 'bg-accent-100 text-accent-900', texto: 'Aprobado', icono: 'ri-checkbox-circle-line' },
  entregado: { clase: 'bg-primary-100 text-primary-800', texto: 'Entregado', icono: 'ri-shopping-bag-3-line' },
  rechazado: { clase: 'bg-secondary-200 text-secondary-950', texto: 'Rechazado', icono: 'ri-close-circle-line' },
};

export default function CanjesLista({ canjes }: { canjes: CanjePropio[] }) {
  return (
    <div className="flex h-full flex-col rounded-card border border-foreground-950/10 bg-background-50 p-5 shadow-soft md:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="label-caps text-[10px] text-secondary-700">Historial</p>
          <h2 className="mt-1 font-heading text-xl font-extrabold text-foreground-950">Mis canjes</h2>
        </div>
        <span className="rounded-full bg-background-100 px-2.5 py-1 text-xs font-bold text-foreground-600">
          {canjes.length}
        </span>
      </div>

      {canjes.length === 0 ? (
        <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-foreground-950/10 px-4 py-10 text-center">
          <i className="ri-gift-line text-2xl text-foreground-300" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-foreground-700">Todavía no hiciste canjes</p>
          <p className="mt-1 text-xs text-foreground-500">Cuando canjees un producto va a aparecer acá con su código.</p>
        </div>
      ) : (
        <ul className="mt-4 flex-1 space-y-2.5">
          {canjes.map((canje) => {
            const estilo = estilos[canje.estado] ?? estilos.pendiente;
            return (
              <li key={canje.id} className="rounded-2xl border border-foreground-950/10 bg-background-100 p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-sm font-bold text-foreground-950">
                      {canje.productoNombre}
                    </p>
                    <p className="truncate text-[11px] font-semibold text-secondary-600">{canje.convenioNombre}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] ${estilo.clase}`}
                  >
                    <i className={`${estilo.icono} text-xs`} aria-hidden="true" />
                    {estilo.texto}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-foreground-500">
                  <span className="flex items-center gap-1 font-semibold text-primary-700">
                    <i className="ri-coin-line text-xs" aria-hidden="true" />
                    {canje.puntosUsados} pts
                  </span>
                  <span className="font-mono text-[10px] font-bold text-foreground-700">{canje.codigo}</span>
                  <span>{formatFechaLarga(canje.creadoEn)}</span>
                </div>
                {canje.motivoAdmin ? (
                  <p className="mt-2 rounded-lg bg-background-50 px-2.5 py-1.5 text-[11px] text-foreground-600">
                    <span className="font-bold">Nota: </span>
                    {canje.motivoAdmin}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}