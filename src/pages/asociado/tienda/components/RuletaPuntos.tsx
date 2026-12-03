import { useRef, useState } from 'react';
import { PREMIOS_RULETA } from '@/services/puntosService';

const SEGMENTOS = [
  'oklch(var(--primary-500))',
  'oklch(var(--accent-500))',
  'oklch(var(--secondary-500))',
  'oklch(var(--primary-700))',
  'oklch(var(--foreground-900))',
  'oklch(var(--accent-700))',
];

export default function RuletaPuntos({
  disponible,
  girando,
  onGirar,
}: {
  disponible: boolean;
  girando: boolean;
  onGirar: () => Promise<number | null>;
}) {
  const [angulo, setAngulo] = useState(0);
  const [rotando, setRotando] = useState(false);
  const [premio, setPremio] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const temporizador = useRef<number | null>(null);

  const gradiente = `conic-gradient(${PREMIOS_RULETA.map(
    (valor, indice) =>
      `${SEGMENTOS[indice % SEGMENTOS.length]} ${indice * 60}deg ${(indice + 1) * 60}deg`,
  ).join(', ')})`;

  const girar = async () => {
    if (!disponible || rotando || girando) return;
    setRotando(true);
    setError(null);
    setPremio(null);
    try {
      const valor = await onGirar();
      if (valor === null) {
        setRotando(false);
        return;
      }
      const indice = PREMIOS_RULETA.indexOf(valor);
      const segmento = indice >= 0 ? indice : 0;
      const base = Math.ceil(angulo / 360) * 360;
      const destino = base + 1440 + (360 - (segmento * 60 + 30));
      setAngulo(destino);
      temporizador.current = window.setTimeout(() => {
        setRotando(false);
        setPremio(valor);
      }, 3600);
    } catch (excepcion) {
      setRotando(false);
      setError(excepcion instanceof Error ? excepcion.message : 'No pudimos girar la ruleta.');
    }
  };

  return (
    <div className="flex h-full flex-col rounded-card border border-foreground-950/10 bg-background-50 p-5 shadow-soft md:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label-caps text-[10px] text-secondary-700">Gamificación</p>
          <h2 className="mt-1 font-heading text-xl font-extrabold text-foreground-950">Ruleta diaria</h2>
          <p className="mt-1 text-sm text-foreground-600">Un giro por día. Sumá entre 20 y 100 puntos.</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-100 text-accent-800">
          <i className="ri-refresh-line text-lg" aria-hidden="true" />
        </span>
      </div>

      <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative h-44 w-44 shrink-0 md:h-48 md:w-48">
          <div
            className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1"
            aria-hidden="true"
          >
            <span className="block h-0 w-0 border-x-[9px] border-t-[15px] border-x-transparent border-t-foreground-950" />
          </div>
          <div className="absolute inset-0 rounded-full border-[6px] border-foreground-950 bg-foreground-950 p-1">
            <div
              className="relative h-full w-full rounded-full transition-transform duration-[3500ms] ease-out"
              style={{ background: gradiente, transform: `rotate(${angulo}deg)` }}
            >
              {PREMIOS_RULETA.map((valor, indice) => (
                <div
                  key={valor}
                  className="absolute inset-0"
                  style={{ transform: `rotate(${indice * 60 + 30}deg)` }}
                >
                  <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-background-50/90 px-1.5 py-0.5 text-[10px] font-extrabold text-foreground-950">
                    {valor}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 border-foreground-950 bg-background-50">
            <i className="ri-coin-line text-xl text-primary-700" aria-hidden="true" />
          </div>
        </div>

        <div className="w-full sm:max-w-[220px]">
          {premio !== null ? (
            <div className="rounded-2xl border border-accent-300 bg-accent-50 px-4 py-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-accent-800">¡Ganaste!</p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-accent-900">+{premio} puntos</p>
              <p className="mt-1 text-[11px] text-accent-800/80">Ya están sumados a tu saldo.</p>
            </div>
          ) : (
            <div className="rounded-2xl bg-background-100 px-4 py-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-foreground-500">Hoy</p>
              <p className="mt-1 text-sm font-semibold text-foreground-800">
                {disponible ? 'Tu giro está disponible' : 'Ya giraste hoy'}
              </p>
              <p className="mt-1 text-[11px] text-foreground-500">
                {disponible ? 'Probá tu suerte y sumá puntos.' : 'Volvé mañana para otro giro.'}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              void girar();
            }}
            disabled={!disponible || rotando || girando}
            className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-4 py-2.5 text-sm font-bold text-background-50 transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {rotando || girando ? (
              <>
                <i className="ri-loader-4-line animate-spin text-base" aria-hidden="true" />
                Girando...
              </>
            ) : (
              <>
                <i className="ri-play-circle-line text-base" aria-hidden="true" />
                {disponible ? 'Girar la ruleta' : 'Giro usado hoy'}
              </>
            )}
          </button>

          {error ? (
            <p role="alert" className="mt-2 text-center text-[11px] font-semibold text-secondary-700">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}