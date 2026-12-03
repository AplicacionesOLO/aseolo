import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import {
  calcularCredito,
  evaluarReglas,
  reglasAplicables,
  resumenElegibilidad,
  type ReglaCredito,
  type TipoCredito,
} from '@/lib/finance';
import { formatCRC, formatCRCEnta, formatNumero, formatPorcentaje } from '@/lib/format';
import {
  crearSolicitud,
  guardarSimulacion,
  listarReglasCredito,
  listarTiposCredito,
} from '@/services/creditoService';
import { AVISO_DATOS_EJEMPLO, obtenerSnapshotAsociado, type AsociadoSnapshot } from '@/services/financeService';

interface Aviso {
  tipo: 'ok' | 'error';
  texto: string;
}

export default function CalculadoraAsociado() {
  const { perfil } = useAuth();
  const [tipos, setTipos] = useState<TipoCredito[]>([]);
  const [reglas, setReglas] = useState<ReglaCredito[]>([]);
  const [snapshot, setSnapshot] = useState<AsociadoSnapshot | null>(null);
  const [tipoId, setTipoId] = useState<string>('');
  const [monto, setMonto] = useState(1000000);
  const [plazo, setPlazo] = useState(36);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [panelSolicitud, setPanelSolicitud] = useState(false);
  const [proposito, setProposito] = useState('');
  const [enviandoSolicitud, setEnviandoSolicitud] = useState(false);
  const [solicitudCreada, setSolicitudCreada] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);

    (async () => {
      try {
        const [tiposCargados, reglasCargadas] = await Promise.all([listarTiposCredito(), listarReglasCredito()]);
        if (!vigente) return;
        setTipos(tiposCargados);
        setReglas(reglasCargadas);

        if (tiposCargados.length > 0) {
          const primero = tiposCargados[0];
          setTipoId(primero.id);
          setMonto(Math.min(primero.monto_max, Math.max(primero.monto_min, 1500000)));
          setPlazo(Math.min(primero.plazo_max_meses, Math.max(primero.plazo_min_meses, 36)));
        }
      } catch {
        if (vigente) setError('No pudimos cargar los tipos de crédito ni las reglas vigentes.');
      } finally {
        if (vigente) setCargando(false);
      }
    })();

    return () => {
      vigente = false;
    };
  }, []);

  useEffect(() => {
    if (!perfil) return;
    let vigente = true;

    (async () => {
      const datos = await obtenerSnapshotAsociado(perfil.id, {
        ahorroAcumulado: perfil.ahorroAcumulado,
        salarioMensual: perfil.salarioMensual,
        fechaIngreso: perfil.fechaIngreso || null,
        externalId: perfil.externalId,
        estado: perfil.estado,
      });
      if (vigente) setSnapshot(datos);
    })();

    return () => {
      vigente = false;
    };
  }, [perfil]);

  const tipoSeleccionado = useMemo(() => tipos.find((tipo) => tipo.id === tipoId) ?? null, [tipos, tipoId]);

  const calculo = useMemo(() => {
    if (!tipoSeleccionado) return null;
    return calcularCredito({
      monto,
      plazoMeses: plazo,
      tasaAnual: tipoSeleccionado.tasa_anual,
      metodo: tipoSeleccionado.metodo_calculo,
    });
  }, [tipoSeleccionado, monto, plazo]);

  const reglasDelTipo = useMemo(
    () => reglasAplicables(reglas, tipoSeleccionado?.id ?? null),
    [reglas, tipoSeleccionado],
  );

  const resultados = useMemo(() => {
    if (!calculo || !snapshot) return [];
    return evaluarReglas(
      reglasDelTipo,
      {
        ahorroAcumulado: snapshot.ahorroAcumulado,
        salarioMensual: snapshot.salarioMensual,
        antiguedadMeses: snapshot.antiguedadMeses,
      },
      { monto, plazoMeses: plazo, cuotaEstimada: calculo.cuotaEstimada },
    );
  }, [reglasDelTipo, snapshot, monto, plazo, calculo]);

  const resumen = resumenElegibilidad(resultados);

  const cambiarTipo = (nuevoId: string) => {
    const tipo = tipos.find((item) => item.id === nuevoId);
    setTipoId(nuevoId);
    setAviso(null);
    setPanelSolicitud(false);
    setSolicitudCreada(null);
    if (!tipo) return;
    setMonto((valor) => Math.min(tipo.monto_max, Math.max(tipo.monto_min, valor)));
    setPlazo((valor) => Math.min(tipo.plazo_max_meses, Math.max(tipo.plazo_min_meses, valor)));
  };

  const guardar = async () => {
    if (!perfil || !tipoSeleccionado || !calculo) return;
    setGuardando(true);
    setAviso(null);

    try {
      await guardarSimulacion({
        perfilId: perfil.id,
        tipoCreditoId: tipoSeleccionado.id,
        monto,
        plazoMeses: plazo,
        tasaAnual: tipoSeleccionado.tasa_anual,
        metodo: tipoSeleccionado.metodo_calculo,
        cuotaEstimada: calculo.cuotaEstimada,
        totalIntereses: calculo.totalIntereses,
        totalPagar: calculo.totalPagar,
        cumpleReglas: resumen.elegible,
        resultadoReglas: resultados,
      });
      setAviso({ tipo: 'ok', texto: 'Simulación guardada. Podés convertirla en solicitud cuando quieras.' });
    } catch {
      setAviso({ tipo: 'error', texto: 'No pudimos guardar la simulación. Revisá tu conexión e intentá de nuevo.' });
    } finally {
      setGuardando(false);
    }
  };

  const enviarSolicitud = async () => {
    if (!perfil || !tipoSeleccionado || !calculo) return;
    if (proposito.trim().length < 10) {
      setAviso({ tipo: 'error', texto: 'Contanos el propósito del crédito con al menos 10 caracteres.' });
      return;
    }

    setEnviandoSolicitud(true);
    setAviso(null);

    try {
      const resultado = await crearSolicitud({
        perfilId: perfil.id,
        tipoCreditoId: tipoSeleccionado.id,
        monto,
        plazoMeses: plazo,
        tasaAnual: tipoSeleccionado.tasa_anual,
        metodo: tipoSeleccionado.metodo_calculo,
        cuotaEstimada: calculo.cuotaEstimada,
        proposito: proposito.trim(),
        aprobacionesRequeridas: tipoSeleccionado.aprobaciones_requeridas,
        externalId: perfil.externalId,
      });
      setSolicitudCreada(resultado.codigo);
      setPanelSolicitud(false);
      setProposito('');
    } catch {
      setAviso({
        tipo: 'error',
        texto: 'No pudimos registrar la solicitud. Revisá si cumplís las reglas y volvé a intentar.',
      });
    } finally {
      setEnviandoSolicitud(false);
    }
  };

  if (cargando) {
    return (
      <div className="mx-auto w-full max-w-6xl">
        <div className="h-8 w-64 animate-pulse rounded-full bg-background-200" />
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="h-96 animate-pulse rounded-card bg-background-200 lg:col-span-2" />
          <div className="h-96 animate-pulse rounded-card bg-background-200" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto w-full max-w-2xl rounded-card border-2 border-secondary-200 bg-secondary-50 p-8 text-center">
        <p className="text-sm font-semibold text-secondary-900">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-secondary-600 px-4 py-2 text-sm font-bold text-background-50"
        >
          <i className="ri-refresh-line text-base" aria-hidden="true" />
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <p className="label-caps text-secondary-700">Área de asociados</p>
      <h1 className="mt-1 font-heading text-3xl font-extrabold text-foreground-950 md:text-4xl">
        Calculadora de crédito
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-foreground-600">
        Simulá en segundos con las reglas vigentes aprobadas por la junta. Si una condición no se cumple, te
        explicamos exactamente qué ajustar.
      </p>

      <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="rounded-card border-2 border-foreground-950/10 bg-background-50 p-5 md:p-6 lg:col-span-2">
          <h2 className="font-heading text-lg font-bold text-foreground-950">1. Elegí la línea de crédito</h2>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {tipos.map((tipo) => (
              <button
                key={tipo.id}
                type="button"
                onClick={() => cambiarTipo(tipo.id)}
                aria-pressed={tipo.id === tipoId}
                className={`flex cursor-pointer flex-col items-start gap-1 rounded-xl border-2 px-4 py-3 text-left transition-all ${
                  tipo.id === tipoId
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-foreground-950/10 bg-background-50 hover:border-primary-300'
                }`}
              >
                <span className="font-heading text-sm font-bold text-foreground-950">{tipo.nombre}</span>
                <span className="text-[11px] font-semibold text-foreground-500">
                  {formatPorcentaje(tipo.tasa_anual)} · hasta {tipo.plazo_max_meses} meses
                </span>
              </button>
            ))}
          </div>

          {tipoSeleccionado ? (
            <>
              <div className="mt-7">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <label htmlFor="monto" className="font-heading text-lg font-bold text-foreground-950">
                    2. Monto solicitado
                  </label>
                  <span className="font-heading text-2xl font-extrabold text-primary-700">{formatCRCEnta(monto)}</span>
                </div>
                <input
                  id="monto"
                  name="monto"
                  type="range"
                  min={tipoSeleccionado.monto_min}
                  max={tipoSeleccionado.monto_max}
                  step={50000}
                  value={monto}
                  onChange={(evento) => setMonto(Number(evento.target.value))}
                  className="rango-colorido mt-4 w-full cursor-pointer"
                />
                <div className="mt-1 flex justify-between text-[11px] font-semibold text-foreground-500">
                  <span>{formatCRCEnta(tipoSeleccionado.monto_min)}</span>
                  <span>{formatCRCEnta(tipoSeleccionado.monto_max)}</span>
                </div>
              </div>

              <div className="mt-7">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <label htmlFor="plazo" className="font-heading text-lg font-bold text-foreground-950">
                    3. Plazo
                  </label>
                  <span className="font-heading text-2xl font-extrabold text-secondary-600">{plazo} meses</span>
                </div>
                <input
                  id="plazo"
                  name="plazo"
                  type="range"
                  min={tipoSeleccionado.plazo_min_meses}
                  max={tipoSeleccionado.plazo_max_meses}
                  step={1}
                  value={plazo}
                  onChange={(evento) => setPlazo(Number(evento.target.value))}
                  className="rango-colorido mt-4 w-full cursor-pointer"
                />
                <div className="mt-1 flex justify-between text-[11px] font-semibold text-foreground-500">
                  <span>{tipoSeleccionado.plazo_min_meses} meses</span>
                  <span>{tipoSeleccionado.plazo_max_meses} meses</span>
                </div>
              </div>

              {snapshot ? (
                <div className="mt-7 rounded-xl bg-background-100 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-foreground-600">
                      Datos que usamos para evaluar
                    </p>
                    {snapshot.fuente === 'ejemplo' ? (
                      <span className="rounded-full bg-secondary-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-secondary-800">
                        Datos de ejemplo
                      </span>
                    ) : (
                      <span className="rounded-full bg-accent-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-accent-800">
                        Datos de tu ficha
                      </span>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] text-foreground-500">Ahorro acumulado</p>
                      <p className="text-sm font-bold text-foreground-900">{formatCRC(snapshot.ahorroAcumulado)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-foreground-500">Salario mensual</p>
                      <p className="text-sm font-bold text-foreground-900">{formatCRC(snapshot.salarioMensual)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-foreground-500">Antigüedad</p>
                      <p className="text-sm font-bold text-foreground-900">{snapshot.antiguedadMeses} meses</p>
                    </div>
                  </div>
                  {snapshot.fuente === 'ejemplo' ? (
                    <p className="mt-3 text-[11px] leading-relaxed text-secondary-900/80">{AVISO_DATOS_EJEMPLO}</p>
                  ) : null}
                </div>
              ) : null}
            </>
          ) : (
            <p className="mt-6 rounded-lg bg-secondary-50 px-3 py-2 text-sm text-secondary-900">
              No hay líneas de crédito activas. Consultá con la administración.
            </p>
          )}
        </section>

        <aside className="flex flex-col gap-4">
          <div className="rounded-card border-2 border-foreground-950/10 bg-foreground-950 p-5 text-background-50">
            <p className="label-caps text-accent-300">Cuota estimada</p>
            <p className="mt-1 font-heading text-4xl font-extrabold tracking-tight">
              {calculo ? formatCRC(calculo.cuotaEstimada) : '—'}
            </p>
            <p className="mt-1 text-[11px] text-background-50/60">
              {tipoSeleccionado
                ? `${tipoSeleccionado.metodo_calculo === 'interes_simple' ? 'Interés simple' : 'Amortización francesa'} · ${formatPorcentaje(tipoSeleccionado.tasa_anual)} anual`
                : 'Seleccioná una línea de crédito'}
            </p>

            <dl className="mt-5 space-y-2.5 border-t border-background-50/15 pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-background-50/70">Total de intereses</dt>
                <dd className="font-bold">{calculo ? formatCRC(calculo.totalIntereses) : '—'}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-background-50/70">Total a pagar</dt>
                <dd className="font-bold">{calculo ? formatCRC(calculo.totalPagar) : '—'}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-background-50/70">Cuotas</dt>
                <dd className="font-bold">{formatNumero(plazo)}</dd>
              </div>
            </dl>

            <div className="mt-5 rounded-xl bg-background-50/10 p-3">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wide">
                <span className={resumen.elegible ? 'text-accent-300' : 'text-secondary-300'}>
                  {resumen.elegible ? 'Cumplís las reglas' : 'Revisá las condiciones'}
                </span>
                <span className="text-background-50/70">{resumen.porcentaje} %</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-background-50/15">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${resumen.porcentaje}%`,
                    background: resumen.elegible
                      ? 'oklch(var(--accent-400))'
                      : 'oklch(var(--secondary-400))',
                  }}
                />
              </div>
              <p className="mt-2 text-[11px] text-background-50/70">
                {resumen.cumplidas} de {resumen.total} condiciones cumplidas
              </p>
            </div>
          </div>

          <div className="rounded-card border-2 border-foreground-950/10 bg-background-50 p-5">
            <button
              type="button"
              onClick={() => {
                void guardar();
              }}
              disabled={guardando || !calculo}
              className="flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-primary-600 px-4 py-2.5 text-sm font-bold text-primary-700 transition-colors hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {guardando ? (
                <i className="ri-loader-4-line animate-spin text-base" aria-hidden="true" />
              ) : (
                <i className="ri-bookmark-3-line text-base" aria-hidden="true" />
              )}
              {guardando ? 'Guardando…' : 'Guardar simulación'}
            </button>

            <button
              type="button"
              onClick={() => {
                setPanelSolicitud((valor) => !valor);
                setSolicitudCreada(null);
                setAviso(null);
              }}
              disabled={!calculo || !resumen.elegible}
              className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-secondary-500 px-4 py-2.5 text-sm font-bold text-background-50 transition-colors hover:bg-secondary-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <i className="ri-send-plane-line text-base" aria-hidden="true" />
              Convertir en solicitud
            </button>

            {!resumen.elegible ? (
              <p className="mt-2.5 text-[11px] leading-relaxed text-foreground-500">
                Podés guardar la simulación, pero para solicitar el crédito necesitás cumplir todas las condiciones
                evaluables.
              </p>
            ) : null}

            {aviso ? (
              <p
                className={`mt-3 rounded-lg px-3 py-2 text-[11px] font-semibold leading-relaxed ${
                  aviso.tipo === 'ok'
                    ? 'bg-accent-50 text-accent-900 ring-1 ring-accent-200'
                    : 'bg-secondary-50 text-secondary-900 ring-1 ring-secondary-200'
                }`}
              >
                {aviso.texto}
              </p>
            ) : null}

            {solicitudCreada ? (
              <div className="mt-3 rounded-lg bg-accent-50 px-3 py-3 ring-1 ring-accent-200">
                <p className="text-xs font-bold text-accent-900">Solicitud {solicitudCreada} registrada.</p>
                <Link
                  to="/mi/solicitudes"
                  className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold text-primary-700 hover:underline"
                >
                  Ver el estado de mis solicitudes
                  <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
                </Link>
              </div>
            ) : null}

            {panelSolicitud ? (
              <div className="mt-4 border-t border-foreground-950/10 pt-4">
                <label htmlFor="proposito" className="text-xs font-semibold text-foreground-700">
                  ¿Para qué necesitás el crédito?
                </label>
                <textarea
                  id="proposito"
                  name="proposito"
                  rows={3}
                  maxLength={300}
                  value={proposito}
                  onChange={(evento) => setProposito(evento.target.value)}
                  placeholder="Ejemplo: remodelación de la cocina y compra de electrodomésticos."
                  className="mt-1.5 w-full box-border resize-none rounded-lg border border-foreground-950/15 bg-background-50 px-3 py-2.5 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-600"
                />
                <div className="mt-1 flex justify-between text-[10px] text-foreground-400">
                  <span>Mínimo 10 caracteres</span>
                  <span>{proposito.length}/300</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void enviarSolicitud();
                  }}
                  disabled={enviandoSolicitud}
                  className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-4 py-2.5 text-sm font-bold text-background-50 transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {enviandoSolicitud ? (
                    <i className="ri-loader-4-line animate-spin text-base" aria-hidden="true" />
                  ) : (
                    <i className="ri-check-double-line text-base" aria-hidden="true" />
                  )}
                  {enviandoSolicitud ? 'Enviando…' : 'Enviar solicitud formal'}
                </button>
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      <section className="mt-6 rounded-card border-2 border-foreground-950/10 bg-background-50 p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-bold text-foreground-950">Condiciones evaluadas</h2>
          <p className="text-[11px] font-semibold text-foreground-500">
            Leídas de la configuración que administra la junta directiva
          </p>
        </div>

        {resultados.length === 0 ? (
          <p className="mt-4 rounded-lg bg-background-100 px-3 py-3 text-sm text-foreground-600">
            Elegí una línea de crédito para ver las condiciones aplicables.
          </p>
        ) : (
          <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {resultados.map((resultado) => (
              <li
                key={resultado.clave}
                className={`rounded-xl border-2 p-4 ${
                  resultado.informativa
                    ? 'border-foreground-950/10 bg-background-50'
                    : resultado.cumple
                      ? 'border-accent-200 bg-accent-50'
                      : 'border-secondary-200 bg-secondary-50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      resultado.informativa
                        ? 'bg-foreground-100 text-foreground-600'
                        : resultado.cumple
                          ? 'bg-accent-500 text-background-50'
                          : 'bg-secondary-500 text-background-50'
                    }`}
                  >
                    <i
                      className={
                        resultado.informativa
                          ? 'ri-information-line text-sm'
                          : resultado.cumple
                            ? 'ri-check-line text-sm'
                            : 'ri-close-line text-sm'
                      }
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground-950">{resultado.nombre}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-foreground-600">{resultado.mensaje}</p>
                    <p className="mt-1.5 text-[10px] font-bold uppercase tracking-wide text-foreground-500">
                      {resultado.unidad === 'CRC'
                        ? `Tope ${formatCRC(resultado.limite)}`
                        : resultado.unidad === '%'
                          ? `Límite ${formatPorcentaje(resultado.limite)}`
                          : resultado.unidad === 'meses'
                            ? `Límite ${formatNumero(resultado.limite)} meses · actual ${formatNumero(resultado.valor)}`
                            : `Límite ${formatNumero(resultado.limite)}`}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}