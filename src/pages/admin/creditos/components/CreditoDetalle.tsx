import { useEffect, useState } from 'react';
import Modal from '@/components/base/Modal';
import { formatCRC, formatFechaLarga } from '@/lib/format';
import {
  actualizarEstadoSolicitud,
  decidirAprobacion,
  listarBitacora,
  type BitacoraFila,
  type EstadoSolicitud,
  type SolicitudAdmin,
} from '@/services/adminCreditosService';
import { AreaTexto, AvisoError, BotonSecundario, Campo, EtiquetaEstado, Selector } from '@/pages/admin/components/ui';
import VotacionJunta from '@/pages/admin/creditos/components/VotacionJunta';

const ETIQUETAS_ROL: Record<string, string> = {
  tesoreria: 'Tesorería',
  secretaria: 'Secretaría',
  junta_directiva: 'Junta directiva',
  administrador: 'Administración',
};

export default function CreditoDetalle({
  solicitud,
  perfilId,
  actorEmail,
  esAdministrador = false,
  onClose,
  onActualizado,
}: {
  solicitud: SolicitudAdmin | null;
  perfilId: string | null;
  actorEmail?: string;
  esAdministrador?: boolean;
  onClose: () => void;
  onActualizado: () => Promise<void>;
}) {
  const [bitacora, setBitacora] = useState<BitacoraFila[]>([]);
  const [comentario, setComentario] = useState('');
  const [estadoManual, setEstadoManual] = useState<EstadoSolicitud>('pendiente');
  const [procesando, setProcesando] = useState('');
  const [error, setError] = useState('');

  const identificadorAprobador = perfilId && perfilId.trim() !== '' ? perfilId : null;

  useEffect(() => {
    if (!solicitud) return;
    let vigente = true;
    setComentario('');
    setEstadoManual(solicitud.estado);
    (async () => {
      try {
        const filas = await listarBitacora(solicitud.id);
        if (vigente) setBitacora(filas);
      } catch (errorCapturado) {
        console.error(errorCapturado);
      }
    })();
    return () => {
      vigente = false;
    };
  }, [solicitud]);

  const decidir = async (aprobacionId: string, estado: 'aprobada' | 'rechazada') => {
    if (!solicitud) return;
    if (!identificadorAprobador) {
      setError('Tu sesión no está vinculada a un perfil del panel. Cerrá sesión y volvé a entrar.');
      return;
    }
    setProcesando(aprobacionId);
    setError('');
    try {
      await decidirAprobacion(solicitud.id, aprobacionId, estado, comentario, identificadorAprobador, actorEmail ?? null);
      setComentario('');
      await onActualizado();
      setBitacora(await listarBitacora(solicitud.id));
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos registrar la decisión.');
    } finally {
      setProcesando('');
    }
  };

  const cambiarEstado = async () => {
    if (!solicitud) return;
    if (!identificadorAprobador) {
      setError('Tu sesión no está vinculada a un perfil del panel. Cerrá sesión y volvé a entrar.');
      return;
    }
    setProcesando('estado');
    setError('');
    try {
      await actualizarEstadoSolicitud(solicitud.id, estadoManual, comentario, identificadorAprobador, actorEmail ?? null);
      setComentario('');
      await onActualizado();
      setBitacora(await listarBitacora(solicitud.id));
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos actualizar el estado de la solicitud.');
    } finally {
      setProcesando('');
    }
  };

  const pendientes = solicitud?.aprobaciones.filter((aprobacion) => aprobacion.estado === 'pendiente') ?? [];
  const decisionTomada = solicitud?.estado === 'aprobada' || solicitud?.estado === 'rechazada' || solicitud?.estado === 'desembolsada';

  return (
    <Modal open={solicitud !== null} onClose={onClose} title={solicitud ? `Solicitud ${solicitud.codigo}` : 'Solicitud'} description={solicitud ? `${solicitud.asociadoNombre} · ${solicitud.tipoCredito}` : undefined} wide>
      {solicitud ? (
        <div className="space-y-5">
          {error ? <AvisoError mensaje={error} /> : null}

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-background-100 p-4 sm:grid-cols-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Monto</p>
              <p className="mt-0.5 font-heading text-lg font-extrabold text-foreground-950">{formatCRC(solicitud.monto)}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Plazo</p>
              <p className="mt-0.5 text-sm font-bold text-foreground-900">{solicitud.plazoMeses} meses</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Cuota</p>
              <p className="mt-0.5 text-sm font-bold text-foreground-900">{formatCRC(solicitud.cuotaEstimada)}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Tasa</p>
              <p className="mt-0.5 text-sm font-bold text-foreground-900">{solicitud.tasaAnual}%</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <EtiquetaEstado estado={solicitud.estado} />
            <span className="text-xs text-foreground-500">Creada el {formatFechaLarga(solicitud.creadaEn)}</span>
            <span className="rounded-full bg-background-100 px-2.5 py-0.5 text-[10px] font-bold text-foreground-600">
              {solicitud.aprobacionesCompletadas} de {solicitud.aprobacionesRequeridas} aprobaciones
            </span>
            <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-[10px] font-bold text-primary-800">
              {solicitud.votosJunta} de {solicitud.votosJuntaRequeridos} votos de junta
            </span>
          </div>

          {solicitud.proposito ? (
            <div className="rounded-xl border border-foreground-950/10 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Propósito</p>
              <p className="mt-1 text-sm leading-relaxed text-foreground-700">{solicitud.proposito}</p>
            </div>
          ) : null}

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground-500">Cadena de aprobación</p>
            <div className="mt-2 space-y-2">
              {solicitud.aprobaciones.length === 0 ? (
                <p className="rounded-xl border border-dashed border-foreground-950/15 px-4 py-4 text-center text-xs text-foreground-500">Sin niveles de aprobación configurados.</p>
              ) : (
                solicitud.aprobaciones.map((aprobacion) => (
                  <div key={aprobacion.id} className="flex flex-col gap-2 rounded-xl border border-foreground-950/10 p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ${aprobacion.estado === 'aprobada' ? 'bg-accent-100 text-accent-900' : aprobacion.estado === 'rechazada' ? 'bg-secondary-200 text-secondary-950' : 'bg-background-200 text-foreground-600'}`}>
                        {aprobacion.orden}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-foreground-900">Nivel {aprobacion.orden} · {ETIQUETAS_ROL[aprobacion.rolRequerido] ?? aprobacion.rolRequerido}</p>
                        <p className="text-[11px] text-foreground-500">
                          {aprobacion.comentario || 'Sin comentario'}
                          {aprobacion.decididoEn ? ` · ${formatFechaLarga(aprobacion.decididoEn)}` : ''}
                        </p>
                      </div>
                    </div>
                    {aprobacion.estado === 'pendiente' && !decisionTomada ? (
                      <div className="flex gap-1.5">
                        <button type="button" onClick={() => void decidir(aprobacion.id, 'aprobada')} disabled={procesando === aprobacion.id} className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-accent-500 px-3 py-1.5 text-[11px] font-bold text-foreground-950 hover:bg-accent-600 disabled:opacity-60">
                          <i className={procesando === aprobacion.id ? 'ri-loader-4-line animate-spin text-sm' : 'ri-check-line text-sm'} aria-hidden="true" />
                          Aprobar
                        </button>
                        <button type="button" onClick={() => void decidir(aprobacion.id, 'rechazada')} disabled={procesando === aprobacion.id} className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-secondary-100 px-3 py-1.5 text-[11px] font-bold text-secondary-950 hover:bg-secondary-200 disabled:opacity-60">
                          <i className="ri-close-line text-sm" aria-hidden="true" />
                          Rechazar
                        </button>
                      </div>
                    ) : (
                      <EtiquetaEstado estado={aprobacion.estado} />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <VotacionJunta
            solicitudId={solicitud.id}
            perfilId={perfilId}
            actorEmail={actorEmail ?? ''}
            esAdministrador={esAdministrador}
            onActualizado={onActualizado}
          />

          <Campo etiqueta="Comentario de la decisión" ayuda="Se guarda en la bitácora de auditoría.">
            <AreaTexto rows={2} value={comentario} onChange={(evento) => setComentario(evento.target.value)} placeholder="Motivo de la aprobación o rechazo…" />
          </Campo>

          {solicitud.estado === 'aprobada' ? (
            <div className="flex flex-col gap-2 rounded-xl bg-primary-50 p-3.5 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Campo etiqueta="Cambiar estado">
                  <Selector value={estadoManual} onChange={(evento) => setEstadoManual(evento.target.value as EstadoSolicitud)}>
                    <option value="aprobada">Aprobada</option>
                    <option value="desembolsada">Desembolsada</option>
                  </Selector>
                </Campo>
              </div>
              <BotonSecundario type="button" onClick={() => void cambiarEstado()} disabled={procesando === 'estado'} icono="ri-refresh-line">
                {procesando === 'estado' ? 'Guardando…' : 'Actualizar estado'}
              </BotonSecundario>
            </div>
          ) : null}

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground-500">Bitácora de auditoría</p>
            {bitacora.length === 0 ? (
              <p className="mt-2 rounded-xl border border-dashed border-foreground-950/15 px-4 py-4 text-center text-xs text-foreground-500">Sin registros todavía.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {bitacora.map((fila) => (
                  <li key={fila.id} className="flex items-start gap-2 rounded-lg bg-background-100 px-3 py-2 text-[11px]">
                    <i className="ri-history-line mt-0.5 text-sm text-primary-600" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="font-bold text-foreground-900">{fila.accion.replace(/_/g, ' ')}</span>
                      {fila.comentario ? <span className="text-foreground-600"> · {fila.comentario}</span> : null}
                      <span className="block text-foreground-500">{fila.actorEmail || 'Sistema'} · {formatFechaLarga(fila.creadoEn)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end border-t border-foreground-950/10 pt-4">
            <BotonSecundario type="button" onClick={onClose}>Cerrar</BotonSecundario>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}