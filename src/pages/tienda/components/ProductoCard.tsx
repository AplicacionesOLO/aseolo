import { formatCRCEnta, inicialesDe } from '@/lib/format';
import type { ProductoTienda } from '@/services/tiendaService';

const tonos = ['bg-primary-500', 'bg-secondary-500', 'bg-accent-500', 'bg-foreground-900', 'bg-primary-700'];

export default function ProductoCard({
  producto,
  indice,
  onVer,
}: {
  producto: ProductoTienda;
  indice: number;
  onVer: (producto: ProductoTienda) => void;
}) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-foreground-950/5 bg-background-100 p-5 transition-all duration-300 hover:-translate-y-1.5 hover:bg-background-50 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <span
          className={`flex h-12 w-12 items-center justify-center rounded-2xl font-heading text-base font-extrabold text-background-50 shadow-soft ${
            tonos[indice % tonos.length]
          }`}
          aria-hidden="true"
        >
          {inicialesDe(producto.convenioNombre)}
        </span>
        <span className="flex items-center gap-1 rounded-full bg-primary-100 px-2.5 py-1 text-[11px] font-extrabold text-primary-800">
          <i className="ri-coin-line text-sm" aria-hidden="true" />
          {producto.puntos} pts
        </span>
      </div>

      <span className="mt-4 w-fit rounded-full bg-background-200 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-600">
        {producto.categoria}
      </span>

      <h3 className="mt-2.5 font-heading text-lg font-bold leading-snug text-foreground-950">{producto.nombre}</h3>
      <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.08em] text-secondary-600">
        {producto.convenioNombre}
      </p>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground-600">{producto.descripcion}</p>

      <div className="mt-4 flex items-end justify-between border-t border-foreground-950/10 pt-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Precio referencial</p>
          <p className="font-heading text-base font-extrabold text-foreground-900">{formatCRCEnta(producto.precio)}</p>
        </div>
        <button
          type="button"
          onClick={() => onVer(producto)}
          aria-label={`Ver ${producto.nombre} de ${producto.convenioNombre}`}
          className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-foreground-950 px-3.5 py-2 text-xs font-bold text-background-50 transition-colors hover:bg-primary-700"
        >
          Ver y canjear
          <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}