import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { cargarResumen, girarRuleta, type ResumenPuntos } from '@/services/puntosService';
import RuletaPuntos from '@/pages/asociado/tienda/components/RuletaPuntos';
import InsigniasGrid from '@/pages/asociado/tienda/components/InsigniasGrid';
import CanjesLista from '@/pages/asociado/tienda/components/CanjesLista';
import MovimientosLista from '@/pages/asociado/tienda/components/MovimientosLista';

export default function TiendaAsociado() {
  const { perfil } = useAuth();
  const [resumen, setResumen] = useState<ResumenPuntos | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [girando, setGirando] = useState(false);

  useEffect(() => {
    let vigente = true;
    if (!perfil?.id) {
      setCargando(true);
      return () => {
        vigente = false;
      };
    }

    setCargando(true);
    setError(null);

    (async () => {
      try {
        const datos = await cargarResumen(perfil.id);
        if (vigente) setResumen(datos);
      } catch {
        if (vigente) setError('No pudimos cargar tu panel de puntos. Revisá tu conexión e intentá de nuevo.');
      } finally {
        if (vigente) setCargando(false);
      }
    })();

    return () => {
      vigente = false;
    };
  }, [perfil?.id, intento]);

  const girar = async (): Promise<number | null> => {
    if (!perfil) return null;
    setGirando(true);
    try {
      const valor = await girarRuleta(perfil.id);
      const datos = await cargarResumen(perfil.id);
      setResumen(datos);
      return valor;
    } finally {
      setGirando(false);
    }
  };

  if (cargando) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-4">
        <div className="h-10 w-72 animate-pulse rounded-xl bg-background-200" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((marca) => (
            <div key={marca} className="h-28 animate-pulse rounded-card bg-background-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="h-72 animate-pulse rounded-card bg-background-200" />
          <div className="h-72 animate-pulse rounded-card bg-background-200" />
        </div>
      </div>
    );
  }

  if (error || !resumen) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <div className="rounded-card border-2 border-secondary-200 bg-secondary-50 p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary-100 text-secondary-700">
            <i className="ri-error-warning-line text-2xl" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-semibold text-secondary-900">
            {error ?? 'No pudimos cargar tu panel de puntos.'}
          </p>
          <button
            type="button"
            onClick={() => setIntento((valor) => valor + 1)}
            className="mt-4 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-secondary-600 px-4 py-2 text-sm font-bold text-background-50"
          >
            <i className="ri-refresh-line text-base" aria-hidden="true" />
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  const faltanNivel = resumen.siguienteNivel ? Math.max(0, resumen.siguienteNivel.minimo - resumen.totalGanado) : 0;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="label-caps text-secondary-700">Área de asociados</p>
          <h1 className="mt-1 font-heading text-3xl font-extrabold text-foreground-950 md:text-4xl">
            Mis puntos y recompensas
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-foreground-600">
            Sumá puntos con la ruleta y tus visitas a convenios. Canjeá productos reales de los comercios aliados y subí
            de nivel.
          </p>
        </div>
        <Link
          to="/tienda"
          className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-background-50 transition-colors hover:bg-primary-700"
        >
          <i className="ri-store-2-line text-base" aria-hidden="true" />
          Ir a la tienda
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-card border border-primary-200 bg-primary-50 p-5 shadow-soft">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-600 text-background-50">
            <i className="ri-coin-line text-2xl" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-primary-700">Saldo disponible</p>
            <p className="mt-0.5 font-heading text-3xl font-extrabold leading-none text-primary-900">
              {resumen.saldo}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-primary-700/70">puntos</p>
          </div>
        </div>

        <div className="rounded-card border border-foreground-950/10 bg-background-50 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-foreground-500">Tu nivel</p>
            <i className={`${resumen.nivel.icono} text-lg text-accent-700`} aria-hidden="true" />
          </div>
          <p className="mt-1 font-heading text-xl font-extrabold text-foreground-950">{resumen.nivel.nombre}</p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-background-200">
            <div className="h-full rounded-full bg-accent-500" style={{ width: `${resumen.progresoNivel}%` }} />
          </div>
          <p className="mt-1.5 text-[11px] font-semibold text-foreground-500">
            {resumen.siguienteNivel
              ? `${faltanNivel} pts para ${resumen.siguienteNivel.nombre}`
              : '¡Alcanzaste el nivel máximo!'}
          </p>
        </div>

        <div className="rounded-card border border-foreground-950/10 bg-background-50 p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-foreground-500">Sorteo del mes</p>
            <i className="ri-ticket-2-line text-lg text-secondary-700" aria-hidden="true" />
          </div>
          <p className="mt-1 font-heading text-3xl font-extrabold leading-none text-foreground-950">
            {resumen.ticketsSorteo}
          </p>
          <p className="mt-1.5 text-[11px] font-semibold text-foreground-500">
            {resumen.ticketsSorteo === 1 ? 'boleto activo' : 'boletos activos'} por tus canjes aprobados
          </p>
          <p className="mt-1 text-[11px] text-foreground-500">
            Canjes aprobados: <span className="font-bold text-foreground-800">{resumen.canjesAprobados}</span>
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <RuletaPuntos disponible={resumen.ruletaDisponible} girando={girando} onGirar={girar} />
        <InsigniasGrid insignias={resumen.insignias} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CanjesLista canjes={resumen.canjes} />
        <MovimientosLista movimientos={resumen.movimientos} />
      </div>

      <div className="mt-4 rounded-card border border-foreground-950/10 bg-background-100 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background-50 text-primary-700">
              <i className="ri-information-line text-lg" aria-hidden="true" />
            </span>
            <div>
              <p className="font-heading text-sm font-bold text-foreground-950">Cómo se aprueban los canjes</p>
              <p className="mt-1 text-xs leading-relaxed text-foreground-600">
                Al canjear se descuentan tus puntos y el canje queda pendiente. La administración lo aprueba o lo
                rechaza; si se rechaza, los puntos vuelven a tu saldo automáticamente.
              </p>
            </div>
          </div>
          <Link
            to="/tienda"
            className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-foreground-950/10 px-4 py-2 text-xs font-bold text-foreground-700 transition-colors hover:border-primary-400 hover:text-primary-800"
          >
            Explorar catálogo
            <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}