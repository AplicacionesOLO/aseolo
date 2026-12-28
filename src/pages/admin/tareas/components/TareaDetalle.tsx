import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '@/components/base/Modal';
import { formatFechaLarga } from '@/lib/format';
import {
  agregarComentario,
  listarComentarios,
  listarHistorial,
  type ComentarioTarea,
  type HistorialTarea,
  type TareaFila,
} from '@/services/adminTareasService';
import {
  AreaTexto,
  AvisoError,
  BotonPrimario,
  BotonSecundario,
  EtiquetaEstado,
} from '@/pages/admin/components/ui';

export default function TareaDetalle({
  tarea,
  perfilId,
  onClose,
  onEditar,
  onEliminar,
  onActualizado,
}: {
  tarea: TareaFila | null;
  perfilId: string | null;
  onClose: () => void;
  onEditar: (tarea: TareaFila) => void;
  onEliminar: (tarea: TareaFila) => void;
  onActualizado: () => Promise<void>;
}) {
  const [comentarios, setComentarios] = useState<ComentarioTarea[]>([]);
  const [historial, setHistorial] = useState<HistorialTarea[]>([]);
  const [nuevo, setNuevo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [vista, setVista] = useState<'comentarios' | 'historial'>('comentarios');

  useEffect(() => {
    if (!tarea) return;
    let vigente = true;
    (async () => {
      setCargando(true);
      setError('');
      try {
        const [listaComentarios, listaHistorial] = await Promise.all([listarComentarios(tarea.id), listarHistorial(tarea.id)]);
        if (!vigente) return;
        setComentarios(listaComentarios);
        setHistorial(listaHistorial);
      } catch (errorCapturado) {
        console.error(errorCapturado);
        if (vigente) setError('No pudimos cargar los comentarios e historial.');
      } finally {
        if (vigente) setCargando(false);
      }
    })();
    setVista('comentarios');
    setNuevo('');
    return () => {
      vigente = false;
    };
  }, [tarea]);

  const enviar = async () => {
    if (!tarea || !nuevo.trim()) return;
    setEnviando(true);
    setError('');
    try {
      await agregarComentario(tarea.id, perfilId, nuevo);
      setNuevo('');
      setComentarios(await listarComentarios(tarea.id));
      await onActualizado();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos publicar el comentario.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal open={tarea !== null} onClose={onClose} title={tarea?.titulo ?? 'Detalle de tarea'} description={tarea ? `${tarea.codigo} · ${tarea.comiteNombre}` : undefined} wide>
      {tarea ? (
        <div className="space-y-4">
          {error ? <AvisoError mensaje={error} /> : null}

          <div className="flex flex-wrap items-center gap-2">
            <EtiquetaEstado estado={tarea.estado} />
            <EtiquetaEstado estado={tarea.prioridad} />
            {tarea.fechaLimite ? (
              <span className="flex items-center gap-1 rounded-full bg-background-100 px-2.5 py-0.5 text-[10px] font-bold text-foreground-600">
                <i className="ri-calendar-line text-xs" aria-hidden="true" />
                {formatFechaLarga(tarea.fechaLimite)}
              </span>
            ) : null}
            <span className="flex items-center gap-1 rounded-full bg-background-100 px-2.5 py-0.5 text-[10px] font-bold text-foreground-600">
              <i className="ri-user-line text-xs" aria-hidden="true" />
              {tarea.responsables.length > 0 ? 'Responsables' : 'Sin asignar'}
            </span>
            {tarea.responsables.map((persona) => (
              <span key={persona.id} className="flex items-center gap-1 rounded-full bg-accent-100 px-2.5 py-0.5 text-[10px] font-bold text-accent-900">
                <i className="ri-user-star-line text-xs" aria-hidden="true" />
                {persona.nombre}
              </span>
            ))}
          </div>

          {tarea.descripcion ? <p className="whitespace-pre-line rounded-xl bg-background-100 p-4 text-sm leading-relaxed text-foreground-700">{tarea.descripcion}</p> : null}

          {tarea.sesionOrigenId ? (
            <Link
              to={`/admin/minutas?sesion=${tarea.sesionOrigenId}`}
              className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-primary-200 bg-primary-50 px-3.5 py-2.5 text-xs font-bold text-primary-800 transition-colors hover:border-primary-400 hover:bg-primary-100"
            >
              <span className="flex items-center gap-2">
                <i className="ri-book-open-line text-base" aria-hidden="true" />
                Esta tarea nace de un acuerdo de Junta Directiva
              </span>
              <span className="flex items-center gap-1 whitespace-nowrap">
                Ver minuta
                <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
              </span>
            </Link>
          ) : null}

          {tarea.etiquetas.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {tarea.etiquetas.map((etiqueta) => (
                <span key={etiqueta} className="rounded-full bg-primary-50 px-2.5 py-0.5 text-[11px] font-semibold text-primary-800">#{etiqueta}</span>
              ))}
            </div>
          ) : null}

          <div className="flex gap-1 rounded-full border border-foreground-950/10 bg-background-50 p-1">
            {(['comentarios', 'historial'] as const).map((opcion) => (
              <button
                key={opcion}
                type="button"
                onClick={() => setVista(opcion)}
                className={`flex-1 cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold capitalize transition-colors ${
                  vista === opcion ? 'bg-foreground-950 text-background-50' : 'text-foreground-600 hover:bg-background-100'
                }`}
              >
                {opcion} {opcion === 'comentarios' ? `(${comentarios.length})` : `(${historial.length})`}
              </button>
            ))}
          </div>

          {cargando ? (
            <p className="py-6 text-center text-sm text-foreground-500">Cargando…</p>
          ) : vista === 'comentarios' ? (
            <div className="space-y-3">
              {comentarios.length === 0 ? (
                <p className="rounded-xl border border-dashed border-foreground-950/15 px-4 py-6 text-center text-sm text-foreground-500">Todavía no hay comentarios.</p>
              ) : (
                <div className="space-y-2.5">
                  {comentarios.map((comentario) => (
                    <div key={comentario.id} className="rounded-xl bg-background-100 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-foreground-900">{comentario.autorNombre}</p>
                        <p className="text-[10px] text-foreground-500">{formatFechaLarga(comentario.creadoEn)}</p>
                      </div>
                      <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-foreground-700">{comentario.contenido}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-xl border border-foreground-950/10 p-3.5">
                <AreaTexto rows={3} value={nuevo} onChange={(evento) => setNuevo(evento.target.value)} placeholder="Escribí un comentario para el equipo…" />
                <div className="mt-2 flex justify-end">
                  <BotonPrimario type="button" onClick={() => void enviar()} disabled={enviando || !nuevo.trim()} icono={enviando ? 'ri-loader-4-line' : 'ri-send-plane-line'}>
                    {enviando ? 'Enviando…' : 'Comentar'}
                  </BotonPrimario>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {historial.length === 0 ? (
                <p className="rounded-xl border border-dashed border-foreground-950/15 px-4 py-6 text-center text-sm text-foreground-500">Sin cambios registrados.</p>
              ) : (
                historial.map((cambio) => (
                  <div key={cambio.id} className="flex items-start gap-2.5 rounded-xl bg-background-100 p-3">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700">
                      <i className="ri-history-line text-sm" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground-900">
                        {cambio.actorNombre} cambió <span className="text-primary-700">{cambio.campo}</span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-foreground-500">
                        {cambio.valorAnterior || '—'} → {cambio.valorNuevo || '—'} · {formatFechaLarga(cambio.creadoEn)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <button type="button" onClick={() => onEliminar(tarea)} className="flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold text-secondary-700 hover:bg-secondary-50">
              <i className="ri-delete-bin-line text-sm" aria-hidden="true" />
              Eliminar tarea
            </button>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <BotonSecundario type="button" onClick={onClose}>Cerrar</BotonSecundario>
              <BotonPrimario type="button" onClick={() => onEditar(tarea)} icono="ri-edit-line">
                Editar tarea
              </BotonPrimario>
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}