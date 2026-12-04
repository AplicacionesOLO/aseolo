import { useEffect, useMemo, useState } from 'react';
import Reveal from '@/components/base/Reveal';
import { perfilSimulacion, tiposCreditoSimulador } from '@/mocks/home';

const formatoColones = new Intl.NumberFormat('es-CR', {
  style: 'currency',
  currency: 'CRC',
  maximumFractionDigits: 0,
});

export default function SimuladorSection() {
  const [tipoId, setTipoId] = useState(tiposCreditoSimulador[0].id);
  const [monto, setMonto] = useState(1500000);
  const [plazo, setPlazo] = useState(36);
  const [guardado, setGuardado] = useState(false);

  const tipo = tiposCreditoSimulador.find((item) => item.id === tipoId) ?? tiposCreditoSimulador[0];

  useEffect(() => {
    setMonto((valor) => Math.min(Math.max(valor, tipo.montoMin), tipo.montoMax));
    setPlazo((valor) => Math.min(valor, tipo.plazoMax));
  }, [tipo]);

  useEffect(() => {
    if (!guardado) return undefined;
    const temporizador = setTimeout(() => setGuardado(false), 4000);
    return () => clearTimeout(temporizador);
  }, [guardado]);

  const calculo = useMemo(() => {
    const interesTotal = monto * (tipo.tasa / 100) * (plazo / 12);
    const total = monto + interesTotal;
    const cuota = total / plazo;
    return { interesTotal, total, cuota };
  }, [monto, plazo, tipo.tasa]);

  const reglas = useMemo(() => {
    const cuotaIngreso = calculo.cuota / perfilSimulacion.salarioMensual;
    return [
      {
        texto: `Monto dentro del máximo de ${formatoColones.format(tipo.montoMax)}`,
        cumple: monto <= tipo.montoMax,
      },
      {
        texto: `Plazo máximo de ${tipo.plazoMax} meses`,
        cumple: plazo <= tipo.plazoMax,
      },
      {
        texto: `Hasta ${perfilSimulacion.porcentajeAhorroMaximo} veces tu ahorro (${formatoColones.format(
          perfilSimulacion.ahorroAcumulado,
        )})`,
        cumple: monto <= perfilSimulacion.ahorroAcumulado * perfilSimulacion.porcentajeAhorroMaximo,
      },
      {
        texto: `Cuota no mayor al ${Math.round(perfilSimulacion.cuotaIngresoMaxima * 100)}% de tu salario`,
        cumple: cuotaIngreso <= perfilSimulacion.cuotaIngresoMaxima,
      },
    ];
  }, [calculo.cuota, monto, plazo, tipo]);

  const cumpleTodo = reglas.every((regla) => regla.cumple);
  const cumplidas = reglas.filter((regla) => regla.cumple).length;

  return (
    <section id="simulador" className="relative w-full overflow-hidden bg-foreground-950 py-14 text-background-50 md:py-20">
      <div
        className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full opacity-25 blur-3xl"
        style={{ background: 'oklch(var(--accent-500))' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full opacity-25 blur-3xl"
        style={{ background: 'oklch(var(--primary-500))' }}
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-shell px-4 md:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-accent-400">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-400 text-foreground-950">
                <i className="ri-flashlight-line text-[11px]" aria-hidden="true" />
              </span>
              Calculadora financiera
            </p>
            <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-balance md:text-[2.6rem]">
              ¿Cuánto sería <span className="text-accent-400">tu cuota</span>?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-background-50/70 md:text-base">
              Movés el monto y el plazo, y el sistema aplica las reglas vigentes de crédito. Sin compromisos ni
              papeleo.
            </p>
          </div>
          <span className="flex w-fit items-center gap-2 rounded-full border border-background-50/20 px-3 py-1.5 text-[11px] font-semibold text-background-50/70">
            <i className="ri-information-line text-sm text-accent-400" aria-hidden="true" />
            Datos de ejemplo · reglas administradas por ASEOLO
          </span>
        </div>

        <Reveal>
          <div className="mt-9 grid gap-6 rounded-[1.75rem] border border-background-50/10 bg-background-50/5 p-4 backdrop-blur md:p-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-background-50/50">Tipo de crédito</p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {tiposCreditoSimulador.map((item) => {
                  const activo = item.id === tipo.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTipoId(item.id)}
                      className={`cursor-pointer rounded-xl border-2 px-3 py-3 text-left transition-all ${
                        activo
                          ? 'border-accent-400 bg-accent-400/15'
                          : 'border-background-50/15 hover:border-background-50/40'
                      }`}
                    >
                      <span className={`block text-[13px] font-bold ${activo ? 'text-accent-300' : 'text-background-50'}`}>
                        {item.nombre}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-background-50/60">{item.tasa}% anual</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-7">
                <div className="flex items-end justify-between gap-3">
                  <label htmlFor="monto" className="text-[11px] font-bold uppercase tracking-[0.12em] text-background-50/50">
                    Monto solicitado
                  </label>
                  <span className="font-heading text-xl font-extrabold text-accent-300">
                    {formatoColones.format(monto)}
                  </span>
                </div>
                <input
                  id="monto"
                  type="range"
                  min={tipo.montoMin}
                  max={tipo.montoMax}
                  step={50000}
                  value={monto}
                  onChange={(evento) => setMonto(Number(evento.target.value))}
                  className="rango-colorido mt-3 w-full cursor-pointer"
                />
                <div className="mt-1.5 flex justify-between text-[10px] text-background-50/45">
                  <span>{formatoColones.format(tipo.montoMin)}</span>
                  <span>{formatoColones.format(tipo.montoMax)}</span>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-end justify-between gap-3">
                  <label htmlFor="plazo" className="text-[11px] font-bold uppercase tracking-[0.12em] text-background-50/50">
                    Plazo
                  </label>
                  <span className="font-heading text-xl font-extrabold text-primary-300">{plazo} meses</span>
                </div>
                <input
                  id="plazo"
                  type="range"
                  min={6}
                  max={tipo.plazoMax}
                  step={6}
                  value={plazo}
                  onChange={(evento) => setPlazo(Number(evento.target.value))}
                  className="rango-colorido mt-3 w-full cursor-pointer"
                />
                <div className="mt-1.5 flex justify-between text-[10px] text-background-50/45">
                  <span>6 meses</span>
                  <span>{tipo.plazoMax} meses</span>
                </div>
              </div>

              <div className="mt-7 rounded-xl bg-background-50/10 p-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-background-50/50">
                  Tus datos de referencia
                </p>
                <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-background-50/55 text-[11px]">Ahorro acumulado</p>
                    <p className="font-bold">{formatoColones.format(perfilSimulacion.ahorroAcumulado)}</p>
                  </div>
                  <div>
                    <p className="text-background-50/55 text-[11px]">Salario mensual</p>
                    <p className="font-bold">{formatoColones.format(perfilSimulacion.salarioMensual)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col rounded-[1.25rem] bg-background-50 p-5 text-foreground-950 md:p-6">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-foreground-500">Cuota estimada</p>
                <span
                  className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    cumpleTodo ? 'bg-accent-100 text-accent-900' : 'bg-secondary-100 text-secondary-900'
                  }`}
                >
                  <i className={cumpleTodo ? 'ri-checkbox-circle-fill text-xs' : 'ri-error-warning-fill text-xs'} aria-hidden="true" />
                  {cumpleTodo ? 'Cumple las reglas' : 'Revisá las reglas'}
                </span>
              </div>
              <p className="mt-2 font-heading text-[2.6rem] font-extrabold leading-none tracking-tight text-foreground-950 md:text-[3rem]">
                {formatoColones.format(calculo.cuota)}
              </p>
              <p className="mt-1 text-xs text-foreground-500">por mes durante {plazo} meses</p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-background-100 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Tasa anual</p>
                  <p className="mt-1 font-heading text-lg font-extrabold text-primary-700">{tipo.tasa}%</p>
                </div>
                <div className="rounded-xl bg-background-100 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Total a pagar</p>
                  <p className="mt-1 font-heading text-lg font-extrabold text-secondary-600">
                    {formatoColones.format(calculo.total)}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-foreground-500">
                Intereses calculados con interés simple sobre el monto solicitado: {formatoColones.format(calculo.interesTotal)}.
              </p>

              <ul className="mt-5 space-y-2">
                {reglas.map((regla) => (
                  <li key={regla.texto} className="flex items-start gap-2 text-[12px] leading-snug">
                    <i
                      className={`mt-0.5 text-sm ${
                        regla.cumple ? 'ri-check-double-line text-accent-700' : 'ri-close-circle-line text-secondary-600'
                      }`}
                      aria-hidden="true"
                    />
                    <span className={regla.cumple ? 'text-foreground-700' : 'text-foreground-500'}>
                      {regla.texto}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-foreground-950/10 pt-4">
                <span className="text-[11px] font-semibold text-foreground-500">
                  {cumplidas} de {reglas.length} reglas cumplidas
                </span>
                <div className="flex h-2 w-24 overflow-hidden rounded-full bg-background-200">
                  <div
                    className="h-full rounded-full bg-accent-500 transition-all duration-500"
                    style={{ width: `${(cumplidas / reglas.length) * 100}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setGuardado(true)}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-3 text-sm font-bold text-background-50 transition-all hover:-translate-y-0.5 hover:bg-primary-700"
              >
                <i className="ri-bookmark-3-line text-base" aria-hidden="true" />
                Guardar esta simulación
              </button>
              {guardado ? (
                <p
                  role="status"
                  className="mt-3 flex items-start gap-2 rounded-xl bg-accent-50 px-3 py-2.5 text-[11px] font-semibold leading-relaxed text-accent-900 animate-pop-in"
                >
                  <i className="ri-checkbox-circle-fill mt-0.5 text-sm text-accent-600" aria-hidden="true" />
                  Simulación guardada. En el área de asociados se convierte en solicitud formal.
                </p>
              ) : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}