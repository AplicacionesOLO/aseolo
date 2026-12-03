import { formatFechaCorta } from '@/lib/format';
import type { MovimientoPuntos } from '@/services/puntosService';

const iconos: Record<string, { icono: string; tono: string }> = {
  bienvenida: { icono: 'ri-gift-line', tono: 'bg-primary-100 text-primary-700' },
  ruleta: { icono: 'ri-refresh-line', tono: 'bg-accent-100 text-accent-800' },
  visita: { icono: 'ri-map-pin-line', tono: 'bg-secondary-100 text-secondary-800' },
  canje: { icono: 'ri-shopping-bag-3-line', tono: 'bg-background-200 text-foreground-700' },
  ajuste: { icono: 'ri-arrow-go-back-line', tono: 'bg-accent-100 text-accent-800' },
  recompensa: { icono: 'ri-award-line', tono: 'bg-primary-100 text-primary-700' },
};

export default function MovimientosLista({ movimientos }: { movimientos: MovimientoPuntos[] }) {
  return (
    <div className="flex h-full flex-col rounded-card border border-foreground-950/10 bg-background-50 p-5 shadow-soft md:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="label-caps text-[10px] text-accent-700">Actividad</p>
          <h2 className="mt-1 font-heading text-xl font-extrabold text-foreground-950">Movimientos de puntos</h2>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-100 text-accent-800">
          <i className="ri-history-line text-lg" aria-hidden="true" />
        </span>
      </div>

      {movimientos.length === 0 ? (
        <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-foreground-950/10 px-4 py-10 text-center">
          <i className="ri-coin-line text-2xl text-foreground-300" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-foreground-700">Sin movimientos todavía</p>
        </div>
      ) : (
        <ul className="mt-4 flex-1 divide-y divide-foreground-950/5">
          {movimientos.map((movimiento) => {
            const icono = iconos[movimiento.tipo] ?? iconos.recompensa;
            const positivo = movimiento.puntos > 0;
            return (
              <li key={movimiento.id} className="flex items-center gap-3 py-2.5">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${icono.tono}`}>
                  <i className={`${icono.icono} text-sm`} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-foreground-800">{movimiento.descripcion}</p>
                  <p className="text-[10px] text-foreground-500">{formatFechaCorta(movimiento.fecha)}</p>
                </div>
                <span
                  className={`shrink-0 font-heading text-sm font-extrabold ${
                    positivo ? 'text-accent-700' : 'text-secondary-700'
                  }`}
                >
                  {positivo ? '+' : ''}
                  {movimiento.puntos}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}