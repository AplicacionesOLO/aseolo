import { Link } from 'react-router-dom';
import Modal from '@/components/base/Modal';
import { formatCRCEnta, inicialesDe } from '@/lib/format';
import type { ProductoTienda } from '@/services/tiendaService';

export interface ResultadoCanje {
  tipo: 'exito' | 'error';
  mensaje: string;
  codigo?: string;
}

export default function ProductoModal({
  producto,
  onClose,
  autenticado,
  saldo,
  enviando,
  resultado,
  onCanjear,
  onVisitar,
  onLimpiarResultado,
}: {
  producto: ProductoTienda | null;
  onClose: () => void;
  autenticado: boolean;
  saldo: number | null;
  enviando: boolean;
  resultado: ResultadoCanje | null;
  onCanjear: (producto: ProductoTienda) => void;
  onVisitar: (producto: ProductoTienda) => void;
  onLimpiarResultado: () => void;
}) {
  if (!producto) return null;

  const faltan = saldo === null ? 0 : Math.max(0, producto.puntos - saldo);
  const alcanza = saldo !== null && saldo >= producto.puntos;

  return (
    <Modal
      open
      onClose={onClose}
      title={producto.nombre}
      description={`${producto.convenioNombre} · ${producto.categoria}`}
    >
      <div className="space-y-5">
        <div className="flex items-center gap-3 rounded-2xl bg-background-100 p-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary-500 font-heading text-base font-extrabold text-background-50">
            {inicialesDe(producto.convenioNombre)}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground-500">Comercio aliado</p>
            <p className="truncate font-heading text-base font-bold text-foreground-950">{producto.convenioNombre}</p>
          </div>
        </div>

        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground-700">{producto.descripcion}</p>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-foreground-950/10 bg-background-50 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Precio referencial</p>
            <p className="mt-1 font-heading text-lg font-extrabold text-foreground-900">{formatCRCEnta(producto.precio)}</p>
          </div>
          <div className="rounded-2xl border border-primary-200 bg-primary-50 p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-primary-700">Costo en puntos</p>
            <p className="mt-1 flex items-center gap-1 font-heading text-lg font-extrabold text-primary-800">
              <i className="ri-coin-line text-base" aria-hidden="true" />
              {producto.puntos} pts
            </p>
          </div>
        </div>

        {resultado ? (
          <div
            role={resultado.tipo === 'error' ? 'alert' : 'status'}
            className={`rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
              resultado.tipo === 'exito'
                ? 'border-accent-300 bg-accent-50 text-accent-950'
                : 'border-secondary-300 bg-secondary-50 text-secondary-950'
            }`}
          >
            <p className="flex items-start gap-2 font-semibold">
              <i
                className={`${resultado.tipo === 'exito' ? 'ri-checkbox-circle-line' : 'ri-error-warning-line'} mt-0.5 text-base`}
                aria-hidden="true"
              />
              <span>{resultado.mensaje}</span>
            </p>
            {resultado.codigo ? (
              <p className="mt-2 rounded-lg bg-background-50 px-3 py-2 font-mono text-xs font-bold text-foreground-900">
                Código: {resultado.codigo}
              </p>
            ) : null}
          </div>
        ) : null}

        {autenticado ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-background-100 px-4 py-3 text-sm">
              <span className="text-foreground-600">Tu saldo actual</span>
              <span className="font-heading text-base font-extrabold text-foreground-950">
                {saldo === null ? '—' : `${saldo} pts`}
              </span>
            </div>

            {!alcanza && saldo !== null ? (
              <p className="text-xs font-semibold text-secondary-700">
                Te faltan {faltan} puntos. Podés girar la ruleta diaria o visitar los convenios para sumar más.
              </p>
            ) : null}

            <button
              type="button"
              onClick={() => onCanjear(producto)}
              disabled={enviando || !alcanza}
              className="flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-3 text-sm font-bold text-background-50 transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {enviando ? <i className="ri-loader-4-line animate-spin text-base" aria-hidden="true" /> : <i className="ri-gift-line text-base" aria-hidden="true" />}
              Canjear por {producto.puntos} puntos
            </button>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => onVisitar(producto)}
                disabled={enviando}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-foreground-950/10 px-4 py-2.5 text-xs font-bold text-foreground-700 transition-colors hover:border-accent-400 hover:text-accent-800 disabled:opacity-60"
              >
                <i className="ri-map-pin-line text-base" aria-hidden="true" />
                Visité este convenio (+10 pts)
              </button>
              <Link
                to="/mi/tienda"
                onClick={onClose}
                className="flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-foreground-950/10 px-4 py-2.5 text-xs font-bold text-foreground-700 transition-colors hover:border-primary-400 hover:text-primary-800"
              >
                <i className="ri-trophy-line text-base" aria-hidden="true" />
                Mi panel de puntos
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-2xl border border-secondary-200 bg-secondary-50 px-4 py-3 text-sm leading-relaxed text-secondary-900">
              Podés ver todo el catálogo, pero el canje es exclusivo para personas asociadas.
            </div>
            <Link
              to="/acceso"
              onClick={() => onLimpiarResultado()}
              className="flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-3 text-sm font-bold text-background-50 transition-colors hover:bg-primary-700"
            >
              <i className="ri-login-box-line text-base" aria-hidden="true" />
              Ingresar para canjear
            </Link>
          </div>
        )}

        <p className="text-[11px] leading-relaxed text-foreground-500">
          Los canjes quedan pendientes hasta que la administración de ASEOLO los apruebe. Una vez aprobados, presentá
          tu código en el comercio aliado.
        </p>
      </div>
    </Modal>
  );
}