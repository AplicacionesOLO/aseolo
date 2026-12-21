import { useMemo, useState } from 'react';
import Reveal from '@/components/base/Reveal';
import { formatCRCEnta, formatPorcentaje } from '@/lib/format';
import { calculadoraAhorroConfig, metasAhorro } from '@/mocks/junta';

const config = calculadoraAhorroConfig;

function calcularAhorro(aporteMensual: number, meses: number) {
  const tasaMensual = config.tasaAnualReferencia / 100 / 12;
  let intereses = 0;

  for (let mes = 0; mes < meses; mes += 1) {
    const mesesGanando = meses - mes - 1;
    if (mesesGanando > 0) intereses += aporteMensual * tasaMensual * mesesGanando;
  }

  const aportes = aporteMensual * meses;
  return { aportes, intereses: Math.round(intereses), total: Math.round(aportes + intereses) };
}

export default function CalculadoraAhorroSection() {
  const [metaId, setMetaId] = useState(metasAhorro[0].id);
  const [meta, setMeta] = useState(metasAhorro[0].monto);
  const [aporte, setAporte] = useState(config.aporteInicial);
  const [meses, setMeses] = useState(config.mesesInicial);

  const calculo = useMemo(() => calcularAhorro(aporte, meses), [aporte, meses]);
  const avance = Math.min(Math.round((calculo.total / meta) * 100), 100);
  const falta = Math.max(meta - calculo.total, 0);
  const cumplioMeta = calculo.total >= meta;
  const metaElegida = metasAhorro.find((opcion) => opcion.id === metaId) ?? metasAhorro[0];

  const elegirMeta = (id: string, monto: number) => {
    setMetaId(id);
    setMeta(monto);
  };

  return (
    <section id="ahorro" className="relative w-full overflow-hidden bg-background-100 py-14 md:py-20">
      <div
        className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full opacity-50 blur-3xl"
        style={{ background: 'oklch(var(--accent-200))' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full opacity-40 blur-3xl"
        style={{ background: 'oklch(var(--secondary-200))' }}
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-shell px-4 md:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-secondary-600">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary-500 text-background-50">
                <i className="ri-wallet-3-line text-[11px]" aria-hidden="true" />
              </span>
              Calculadora de ahorro
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-foreground-950 text-balance md:text-[2.4rem]">
              Calculá cuánto vas a tener para <span className="text-secondary-600">tu meta</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-foreground-600 md:text-base">
              El ahorro no es solo para diciembre. Elegí el objetivo —Navidad, marchamo, un viaje, estudios o un fondo
              de emergencia—, cuánto podés guardar cada mes y por cuánto tiempo.
            </p>
          </div>
          <span className="flex w-fit items-center gap-2 rounded-full border border-foreground-950/10 bg-background-50 px-3 py-1.5 text-[11px] font-semibold text-foreground-600">
            <i className="ri-information-line text-sm text-secondary-500" aria-hidden="true" />
            Cálculo de referencia · condiciones de ASEOLO
          </span>
        </div>

        <Reveal>
          <div className="mt-8 grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
            <div className="rounded-[1.75rem] border-2 border-foreground-950/10 bg-background-50 p-5 md:p-7">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary-100 text-secondary-700">
                  <i className="ri-hand-coin-line text-base" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-heading text-sm font-extrabold leading-tight text-foreground-950">Armá tu plan</p>
                  <p className="text-[11px] text-foreground-500">Meta, aporte mensual y tiempo de ahorro</p>
                </div>
              </div>

              <div className="mt-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-foreground-500">¿Para qué estás ahorrando?</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {metasAhorro.map((opcion) => {
                    const activa = opcion.id === metaId;
                    return (
                      <button
                        key={opcion.id}
                        type="button"
                        onClick={() => elegirMeta(opcion.id, opcion.monto)}
                        aria-pressed={activa}
                        className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors ${
                          activa
                            ? 'border-secondary-500 bg-secondary-500 text-background-50'
                            : 'border-foreground-950/10 bg-background-100 text-foreground-700 hover:border-secondary-300 hover:text-secondary-700'
                        }`}
                      >
                        <i className={`${opcion.icono} text-[13px]`} aria-hidden="true" />
                        {opcion.etiqueta}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <label htmlFor="meta-ahorro" className="text-[11px] font-bold uppercase tracking-[0.12em] text-foreground-500">
                    Monto de la meta · {metaElegida.etiqueta}
                  </label>
                  <span className="font-heading text-2xl font-extrabold text-foreground-950">{formatCRCEnta(meta)}</span>
                </div>
                <input
                  id="meta-ahorro"
                  name="meta-ahorro"
                  type="range"
                  min={config.metaMin}
                  max={config.metaMax}
                  step={config.metaPaso}
                  value={meta}
                  onChange={(evento) => setMeta(Number(evento.target.value))}
                  className="rango-colorido mt-3 w-full cursor-pointer"
                />
                <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-foreground-400">
                  <span>{formatCRCEnta(config.metaMin)}</span>
                  <span>{formatCRCEnta(config.metaMax)}</span>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <label htmlFor="aporte-mensual" className="text-[11px] font-bold uppercase tracking-[0.12em] text-foreground-500">
                    Aporte mensual
                  </label>
                  <span className="font-heading text-2xl font-extrabold text-secondary-600">{formatCRCEnta(aporte)}</span>
                </div>
                <input
                  id="aporte-mensual"
                  name="aporte-mensual"
                  type="range"
                  min={config.aporteMin}
                  max={config.aporteMax}
                  step={config.aportePaso}
                  value={aporte}
                  onChange={(evento) => setAporte(Number(evento.target.value))}
                  className="rango-colorido mt-3 w-full cursor-pointer"
                />
                <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-foreground-400">
                  <span>{formatCRCEnta(config.aporteMin)}</span>
                  <span>{formatCRCEnta(config.aporteMax)}</span>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <label htmlFor="meses-ahorro" className="text-[11px] font-bold uppercase tracking-[0.12em] text-foreground-500">
                    Meses ahorrando
                  </label>
                  <span className="font-heading text-2xl font-extrabold text-primary-700">{meses} meses</span>
                </div>
                <input
                  id="meses-ahorro"
                  name="meses-ahorro"
                  type="range"
                  min={config.mesesMin}
                  max={config.mesesMax}
                  step={1}
                  value={meses}
                  onChange={(evento) => setMeses(Number(evento.target.value))}
                  className="rango-colorido mt-3 w-full cursor-pointer"
                />
                <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-foreground-400">
                  <span>{config.mesesMin} meses</span>
                  <span>{config.mesesMax} meses</span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-background-100 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Tasa de referencia</p>
                  <p className="mt-1 font-heading text-base font-extrabold text-primary-700">
                    {formatPorcentaje(config.tasaAnualReferencia)} anual
                  </p>
                </div>
                <div className="rounded-xl bg-background-100 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Aporte de arranque</p>
                  <p className="mt-1 font-heading text-base font-extrabold text-secondary-700">{formatCRCEnta(aporte)}</p>
                </div>
              </div>

              <ul className="mt-6 space-y-2.5">
                {[
                  'Definís la meta y la cuota que se deposita mes a mes.',
                  'Cada depósito empieza a generar intereses de inmediato.',
                  'Al terminar el plazo retirás los aportes más los intereses.',
                ].map((paso, indice) => (
                  <li key={paso} className="flex items-start gap-2.5 text-[12px] leading-snug text-foreground-700">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-100 text-[10px] font-extrabold text-accent-800">
                      {indice + 1}
                    </span>
                    {paso}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative flex flex-col overflow-hidden rounded-[1.75rem] bg-primary-600 p-5 text-background-50 md:p-7">
              <div
                className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-accent-400/35 blur-2xl"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute -bottom-14 -left-10 h-40 w-40 rounded-full bg-secondary-500/35 blur-2xl"
                aria-hidden="true"
              />

              <div className="relative flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-primary-100">
                  Total estimado al final del plazo
                </p>
                <span
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                    cumplioMeta ? 'bg-accent-400 text-foreground-950' : 'bg-background-50/15 text-background-50'
                  }`}
                >
                  <i className={cumplioMeta ? 'ri-checkbox-circle-fill text-[11px]' : 'ri-flag-line text-[11px]'} aria-hidden="true" />
                  {cumplioMeta ? 'Meta cumplida' : `Faltan ${formatCRCEnta(falta)}`}
                </span>
              </div>

              <p className="relative mt-2 font-heading text-[2.6rem] font-extrabold leading-none tracking-tight md:text-[3rem]">
                {formatCRCEnta(calculo.total)}
              </p>
              <p className="relative mt-1.5 text-xs text-primary-100">
                con {formatCRCEnta(aporte)} al mes durante {meses} meses
              </p>

              <div className="relative mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-background-50/10 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-primary-100">Tus aportes</p>
                  <p className="mt-1 font-heading text-lg font-extrabold">{formatCRCEnta(calculo.aportes)}</p>
                </div>
                <div className="rounded-xl bg-background-50/10 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-primary-100">Intereses ganados</p>
                  <p className="mt-1 font-heading text-lg font-extrabold text-accent-300">{formatCRCEnta(calculo.intereses)}</p>
                </div>
              </div>

              <div className="relative mt-5 rounded-xl bg-background-50/10 p-3.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="text-primary-100">Avance de la meta</span>
                  <span className="whitespace-nowrap text-background-50">{formatCRCEnta(meta)}</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-background-50/20">
                  <div
                    className="h-full rounded-full bg-accent-400 transition-all duration-500"
                    style={{ width: `${avance}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-primary-100">
                  {cumplioMeta
                    ? `Con este plan completás la meta de ${metaElegida.etiqueta.toLowerCase()} y hasta te sobra un poco.`
                    : `Vas un ${avance} % de tu meta de ${metaElegida.etiqueta.toLowerCase()}. Probá subir el aporte o sumar meses.`}
                </p>
              </div>

              <div className="relative mt-auto pt-6">
                <a
                  href="#contacto"
                  className="flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent-400 px-5 py-3 text-sm font-extrabold text-foreground-950 transition-transform hover:-translate-y-0.5"
                >
                  <i className="ri-coin-line text-base" aria-hidden="true" />
                  Quiero inscribirme
                </a>
                <p className="mt-2.5 text-[10px] leading-relaxed text-primary-100">
                  Cálculo informativo con interés estimado sobre cada depósito. La tasa vigente y las condiciones de
                  retiro las define la Junta Directiva.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}