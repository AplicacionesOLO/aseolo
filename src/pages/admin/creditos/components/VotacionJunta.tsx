import { useCallback, useEffect, useMemo, useState } from 'react';
import { formatFechaLarga } from '@/lib/format';
import {
  actualizarCedulaMiembro,
  anularVotoJunta,
  esCargoPresidente,
  listarJuntaDirectiva,
  listarVotosJunta,
  registrarVotoJunta,
  resumirVotos,
  validarUltimosCuatro,
  VOTOS_JUNTA_REQUERIDOS,
  type DecisionVoto,
  type MiembroJunta,
  type VotoJunta,
} from '@/services/adminVotosService';
import {
  AreaTexto,
  AvisoError,
  AvisoExito,
  BotonPrimario,
  BotonSecundario,
  Campo,
  Entrada,
} from '@/pages/admin/components/ui';

const DECISIONES: Array<{ id: DecisionVoto; etiqueta: string; icono: string }> = [
  { id: 'a_favor', etiqueta: 'A favor', icono: 'ri-thumb-up-line' },
  { id: 'en_contra', etiqueta: 'En contra', icono: 'ri-thumb-down-line' },
  { id: 'abstencion', etiqueta: 'Abstención', icono: 'ri-pause-circle-line' },
];

const ETIQUETA_DECISION: Record<DecisionVoto, string> = {
  a_favor: 'A favor',
  en_contra: 'En contra',
  abstencion: 'Abstención',
};

const CLASE_DECISION: Record<DecisionVoto, string> = {
  a_favor: 'bg-accent-100 text-accent-900',
  en_contra: 'bg-secondary-200 text-secondary-950',
  abstencion: 'bg-background-200 text-foreground-700',
};

export default function VotacionJunta({
  solicitudId,
  perfilId,
  actorEmail,
  esAdministrador,
  onActualizado,
}: {
  solicitudId: string;
  perfilId: string | null;
  actorEmail: string;
  esAdministrador: boolean;
  onActualizado: () => Promise<void>;
}) {
  const [junta, setJunta] = useState<MiembroJunta[]>([]);
  const [votos, setVotos] = useState<VotoJunta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [miembroId, setMiembroId] = useState('');
  const [decision, setDecision] = useState<DecisionVoto>('a_favor');
  const [comentario, setComentario] = useState('');
  const [ultimos4, setUltimos4] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [votoAnular, setVotoAnular] = useState<VotoJunta | null>(null);
  const [motivoAnulacion, setMotivoAnulacion] = useState('');
  const [cedulaNueva, setCedulaNueva] = useState('');
  const [guardandoCedula, setGuardandoCedula] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      const [miembros, registrados] = await Promise.all([listarJuntaDirectiva(), listarVotosJunta(solicitudId)]);
      setJunta(miembros);
      setVotos(registrados);
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar la votación de la junta.');
    } finally {
      setCargando(false);
    }
  }, [solicitudId]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  const miembroPropio = useMemo(
    () => junta.find((miembro) => miembro.perfilId && perfilId && miembro.perfilId === perfilId) ?? null,
    [junta, perfilId],
  );

  const votados = useMemo(() => new Set(votos.map((voto) => voto.juntaId)), [votos]);
  const disponibles = useMemo(() => junta.filter((miembro) => !votados.has(miembro.id)), [junta, votados]);

  const miembroSeleccionado = useMemo(() => {
    if (!esAdministrador) return miembroPropio;
    return junta.find((miembro) => miembro.id === miembroId) ?? null;
  }, [esAdministrador, junta, miembroId, miembroPropio]);

  const resumen = useMemo(() => resumirVotos(votos), [votos]);
  const yaVote = miembroPropio ? votados.has(miembroPropio.id) : false;
  const puedeVotar = esAdministrador ? disponibles.length > 0 : Boolean(miembroPropio) && !yaVote;
  const faltaPresidente = votos.length >= VOTOS_JUNTA_REQUERIDOS && !resumen.presidenteVoto;

  const registrar = async () => {
    if (!miembroSeleccionado) {
      setError('Seleccioná el miembro de la junta que emite el voto.');
      return;
    }
    if (!/^\d{4}$/.test(ultimos4.trim())) {
      setError('Ingresá los últimos 4 dígitos de la cédula del miembro.');
      return;
    }
    setProcesando(true);
    setError('');
    setExito('');
    try {
      await registrarVotoJunta({
        solicitudId,
        miembro: miembroSeleccionado,
        decision,
        comentario,
        ultimosCuatro: ultimos4.trim(),
        actorId: perfilId,
        actorEmail,
      });
      setComentario('');
      setUltimos4('');
      setMiembroId('');
      setExito(`Voto de ${miembroSeleccionado.nombre} registrado correctamente.`);
      await cargar();
      await onActualizado();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos registrar el voto.');
    } finally {
      setProcesando(false);
    }
  };

  const guardarCedula = async () => {
    if (!miembroSeleccionado) return;
    setGuardandoCedula(true);
    setError('');
    setExito('');
    try {
      await actualizarCedulaMiembro(miembroSeleccionado.id, cedulaNueva);
      setExito(`Cédula de ${miembroSeleccionado.nombre} actualizada. Ya puede votar.`);
      setCedulaNueva('');
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos guardar la cédula.');
    } finally {
      setGuardandoCedula(false);
    }
  };

  const anular = async () => {
    if (!votoAnular) return;
    setProcesando(true);
    setError('');
    setExito('');
    try {
      await anularVotoJunta({ voto: votoAnular, motivo: motivoAnulacion, actorId: perfilId, actorEmail });
      setExito('Voto anulado. La acción quedó registrada en la bitácora.');
      setVotoAnular(null);
      setMotivoAnulacion('');
      await cargar();
      await onActualizado();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos anular el voto.');
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="rounded-xl border border-foreground-950/10 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground-500">Votación de la junta</p>
          <p className="mt-1 text-xs text-foreground-600">
            Se requieren <strong>{VOTOS_JUNTA_REQUERIDOS} votos</strong> y el voto del presidente es obligatorio.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: VOTOS_JUNTA_REQUERIDOS }).map((_, indice) => (
            <span
              key={`voto-slot-${indice}`}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-extrabold ${
                indice < votos.length ? 'bg-primary-600 text-background-50' : 'bg-background-200 text-foreground-500'
              }`}
            >
              {indice < votos.length ? <i className="ri-check-line text-sm" aria-hidden="true" /> : indice + 1}
            </span>
          ))}
          <span className="ml-1 text-xs font-bold text-foreground-700">{votos.length}/{VOTOS_JUNTA_REQUERIDOS}</span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-background-100 p-2.5 text-center">
        <div>
          <p className="font-heading text-base font-extrabold text-accent-800">{resumen.aFavor}</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground-500">A favor</p>
        </div>
        <div>
          <p className="font-heading text-base font-extrabold text-secondary-800">{resumen.enContra}</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground-500">En contra</p>
        </div>
        <div>
          <p className="font-heading text-base font-extrabold text-foreground-800">{resumen.abstenciones}</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground-500">Abstención</p>
        </div>
      </div>

      {error ? <div className="mt-3"><AvisoError mensaje={error} /></div> : null}
      {exito ? <div className="mt-3"><AvisoExito mensaje={exito} /></div> : null}

      {faltaPresidente ? (
        <p className="mt-3 rounded-lg border border-secondary-300 bg-secondary-50 px-3 py-2 text-[11px] font-semibold leading-relaxed text-secondary-950">
          Los {VOTOS_JUNTA_REQUERIDOS} votos están registrados, pero falta el voto del presidente. La solicitud no se puede cerrar sin él.
        </p>
      ) : null}

      {cargando ? (
        <p className="mt-3 text-xs text-foreground-500">Cargando votos…</p>
      ) : (
        <div className="mt-3 space-y-1.5">
          {junta.length === 0 ? (
            <p className="rounded-lg border border-dashed border-foreground-950/15 px-3 py-3 text-center text-[11px] text-foreground-500">
              No hay miembros activos en la junta directiva.
            </p>
          ) : (
            junta.map((miembro) => {
              const voto = votos.find((fila) => fila.juntaId === miembro.id);
              const presidente = esCargoPresidente(miembro.cargo);
              return (
                <div key={miembro.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-background-100 px-3 py-2">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${voto ? CLASE_DECISION[voto.decision] : 'bg-background-200 text-foreground-600'}`}>
                    <i className={voto ? 'ri-check-line text-sm' : 'ri-time-line text-sm'} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-foreground-900">
                      {miembro.nombre}
                      {presidente ? <span className="ml-1.5 rounded-full bg-primary-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.06em] text-primary-800">Presidente</span> : null}
                    </p>
                    <p className="truncate text-[10px] text-foreground-500">
                      {miembro.cargo || 'Sin cargo'}
                      {miembro.cedula ? ` · cédula ••${miembro.cedula.replace(/\D/g, '').slice(-4)}` : ' · sin cédula registrada'}
                    </p>
                  </div>
                  {voto ? (
                    <div className="flex items-center gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] ${CLASE_DECISION[voto.decision]}`}>
                        {ETIQUETA_DECISION[voto.decision]}
                      </span>
                      {esAdministrador ? (
                        <button
                          type="button"
                          onClick={() => { setVotoAnular(voto); setMotivoAnulacion(''); setError(''); }}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-secondary-700 hover:bg-secondary-50"
                          aria-label={`Anular el voto de ${miembro.nombre}`}
                        >
                          <i className="ri-close-circle-line text-sm" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                  ) : (
                    <span className="rounded-full bg-background-50 px-2 py-0.5 text-[10px] font-bold text-foreground-500">Pendiente</span>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {votoAnular ? (
        <div className="mt-3 rounded-lg border border-secondary-300 bg-secondary-50 p-3">
          <p className="text-xs font-bold text-secondary-950">Anular el voto de {votoAnular.miembroNombre}</p>
          <p className="mt-1 text-[11px] leading-relaxed text-secondary-900">El motivo queda guardado en la bitácora de auditoría.</p>
          <div className="mt-2">
            <AreaTexto rows={2} value={motivoAnulacion} onChange={(evento) => setMotivoAnulacion(evento.target.value)} placeholder="Motivo de la anulación…" />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <BotonSecundario type="button" onClick={() => { setVotoAnular(null); setMotivoAnulacion(''); }} disabled={procesando}>Cancelar</BotonSecundario>
            <BotonPrimario type="button" onClick={() => void anular()} disabled={procesando || motivoAnulacion.trim() === ''} icono="ri-delete-bin-line">
              {procesando ? 'Anulando…' : 'Confirmar anulación'}
            </BotonPrimario>
          </div>
        </div>
      ) : null}

      {!cargando && puedeVotar ? (
        <div className="mt-4 rounded-lg border border-foreground-950/10 bg-background-50 p-3">
          <p className="text-xs font-bold text-foreground-900">
            {esAdministrador ? 'Registrar el voto de un miembro' : 'Mi voto'}
          </p>
          <p className="mt-0.5 text-[11px] text-foreground-500">
            Se valida con los últimos 4 dígitos de la cédula registrada del miembro.
          </p>

          <div className="mt-2 space-y-3">
            {esAdministrador ? (
              <Campo etiqueta="Miembro de la junta">
                <select
                  value={miembroId}
                  onChange={(evento) => setMiembroId(evento.target.value)}
                  className="w-full box-border cursor-pointer rounded-xl border-2 border-foreground-950/10 bg-background-100 px-3.5 py-2.5 text-sm text-foreground-900 outline-none focus:border-primary-500"
                >
                  <option value="">Seleccioná el miembro…</option>
                  {disponibles.map((miembro) => (
                    <option key={miembro.id} value={miembro.id}>
                      {miembro.nombre} · {miembro.cargo || 'Sin cargo'}
                    </option>
                  ))}
                </select>
              </Campo>
            ) : (
              <div className="rounded-lg bg-background-100 px-3 py-2">
                <p className="text-xs font-bold text-foreground-900">{miembroPropio?.nombre}</p>
                <p className="text-[11px] text-foreground-500">{miembroPropio?.cargo || 'Miembro de la junta'}</p>
              </div>
            )}

            <div>
              <p className="text-xs font-bold text-foreground-700">Decisión</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {DECISIONES.map((opcion) => (
                  <button
                    key={opcion.id}
                    type="button"
                    onClick={() => setDecision(opcion.id)}
                    aria-pressed={decision === opcion.id}
                    className={`flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors ${
                      decision === opcion.id
                        ? 'border-primary-600 bg-primary-100 text-primary-900'
                        : 'border-foreground-950/10 text-foreground-600 hover:bg-background-100'
                    }`}
                  >
                    <i className={`${opcion.icono} text-sm`} aria-hidden="true" />
                    {opcion.etiqueta}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Campo etiqueta="Últimos 4 dígitos de la cédula" ayuda="Obligatorio para validar la identidad del miembro.">
                <Entrada
                  value={ultimos4}
                  onChange={(evento) => setUltimos4(evento.target.value.replace(/\D/g, '').slice(0, 4))}
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="0000"
                />
              </Campo>
              <Campo etiqueta="Comentario (opcional)">
                <Entrada value={comentario} onChange={(evento) => setComentario(evento.target.value)} placeholder="Observación del voto…" />
              </Campo>
            </div>

            {miembroSeleccionado && !miembroSeleccionado.cedula ? (
              <div className="rounded-lg border border-secondary-300 bg-secondary-50 p-3">
                <p className="text-[11px] font-bold text-secondary-950">
                  {miembroSeleccionado.nombre} no tiene cédula registrada. Cargala para habilitar la validación.
                </p>
                {esAdministrador ? (
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-end">
                    <div className="flex-1">
                      <Entrada value={cedulaNueva} onChange={(evento) => setCedulaNueva(evento.target.value)} placeholder="1-0000-0000" />
                    </div>
                    <BotonSecundario type="button" onClick={() => void guardarCedula()} disabled={guardandoCedula} icono="ri-save-3-line">
                      {guardandoCedula ? 'Guardando…' : 'Guardar cédula'}
                    </BotonSecundario>
                  </div>
                ) : (
                  <p className="mt-1 text-[11px] leading-relaxed text-secondary-900">Pedile a la administración que registre tu cédula para poder votar.</p>
                )}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] text-foreground-500">
                {miembroSeleccionado?.cedula && ultimos4.length === 4
                  ? validarUltimosCuatro(miembroSeleccionado.cedula, ultimos4)
                    ? 'Cédula verificada.'
                    : 'Los dígitos no coinciden con la cédula registrada.'
                  : `Voto obligatorio del presidente: ${resumen.presidenteVoto ? 'registrado' : 'pendiente'}.`}
              </p>
              <BotonPrimario type="button" onClick={() => void registrar()} disabled={procesando} icono="ri-check-double-line">
                {procesando ? 'Registrando…' : 'Registrar voto'}
              </BotonPrimario>
            </div>
          </div>
        </div>
      ) : null}

      {!cargando && !esAdministrador && !miembroPropio ? (
        <p className="mt-3 rounded-lg bg-background-100 px-3 py-2 text-[11px] text-foreground-500">
          Solo los miembros de la junta directiva pueden emitir su voto.
        </p>
      ) : null}

      {!cargando && yaVote && !esAdministrador ? (
        <p className="mt-3 rounded-lg bg-accent-50 px-3 py-2 text-[11px] font-semibold text-accent-900">
          Tu voto ya está registrado. Si necesitás corregirlo, la administración debe anularlo y queda registrado en la bitácora.
        </p>
      ) : null}

      {votos.length > 0 ? (
        <p className="mt-3 text-[10px] text-foreground-500">
          Último voto registrado: {formatFechaLarga(votos[votos.length - 1].creadoEn)}
        </p>
      ) : null}
    </div>
  );
}