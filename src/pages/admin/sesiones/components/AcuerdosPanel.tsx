import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Modal from '@/components/base/Modal';
import type { PerfilAdmin } from '@/services/adminOrganizacionService';
import type { ComiteFila } from '@/services/adminOrganizacionService';
import {
  convertirAcuerdoEnTarea,
  eliminarAcuerdo,
  guardarAcuerdo,
  type AcuerdoFila,
  type EstadoDecision,
  type PuntoAgenda,
} from '@/services/adminSesionesService';
import {
  AreaTexto,
  AvisoError,
  BotonPrimario,
  BotonSecundario,
  Campo,
  Confirmacion,
  Entrada,
  EstadoVacio,
  EtiquetaEstado,
  Selector,
} from '@/pages/admin/components/ui';
import SelectorResponsables from '@/pages/admin/components/SelectorResponsables';

const formularioVacio = {
  puntoAgendaId: '',
  texto: '',
  estadoDecision: 'pendiente' as EstadoDecision,
  votosAFavor: 0,
  votosEnContra: 0,
  abstenciones: 0,
};

/** Un acuerdo tiene votación cuando se decidió o cuando registra al menos un voto. */
function tieneVotacionRegistrada(acuerdo: {
  estadoDecision: EstadoDecision;
  votosAFavor: number;
  votosEnContra: number;
  abstenciones: number;
}): boolean {
  return (
    acuerdo.estadoDecision !== 'pendiente' ||
    acuerdo.votosAFavor + acuerdo.votosEnContra + acuerdo.abstenciones > 0
  );
}

const tareaVacia = {
  titulo: '',
  descripcion: '',
  comiteId: '',
  responsableIds: [] as string[],
  fechaLimite: '',
  prioridad: 'media',
};

export default function AcuerdosPanel({
  sesionId,
  acuerdos,
  puntos,
  comites,
  perfiles,
  onRefresh,
}: {
  sesionId: string;
  acuerdos: AcuerdoFila[];
  puntos: PuntoAgenda[];
  comites: ComiteFila[];
  perfiles: PerfilAdmin[];
  onRefresh: () => Promise<void>;
}) {
  const ubicacion = useLocation();
  // Guardamos la ruta exacta (pestaña y acuerdo incluidos) para que la tarea sepa a dónde volver.
  const volverAlAcuerdo = (acuerdoId: string) =>
    encodeURIComponent(`${ubicacion.pathname}${ubicacion.search}#acuerdo-${acuerdoId}`);

  // Al volver desde una tarea, dejamos a la vista el acuerdo del que se salió.
  useEffect(() => {
    const destino = ubicacion.hash.replace('#', '');
    if (!destino) return;
    const elemento = document.getElementById(destino);
    if (elemento) elemento.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [ubicacion.hash]);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<AcuerdoFila | null>(null);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [conVotacion, setConVotacion] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [errorFormulario, setErrorFormulario] = useState('');
  const [paraEliminar, setParaEliminar] = useState<AcuerdoFila | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const [acuerdoATarea, setAcuerdoATarea] = useState<AcuerdoFila | null>(null);
  const [tarea, setTarea] = useState(tareaVacia);
  const [creandoTarea, setCreandoTarea] = useState(false);
  const [errorTarea, setErrorTarea] = useState('');
  const [tareasCreadas, setTareasCreadas] = useState(0);
  const [mensajeTarea, setMensajeTarea] = useState('');

  const abrirNuevo = () => {
    setEditando(null);
    setFormulario(formularioVacio);
    setConVotacion(false);
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const abrirEdicion = (acuerdo: AcuerdoFila) => {
    setEditando(acuerdo);
    setFormulario({
      puntoAgendaId: acuerdo.puntoAgendaId ?? '',
      texto: acuerdo.texto,
      estadoDecision: acuerdo.estadoDecision,
      votosAFavor: acuerdo.votosAFavor,
      votosEnContra: acuerdo.votosEnContra,
      abstenciones: acuerdo.abstenciones,
    });
    setConVotacion(tieneVotacionRegistrada(acuerdo));
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const guardar = async () => {
    if (!formulario.texto.trim()) {
      setErrorFormulario('El texto del acuerdo es obligatorio.');
      return;
    }
    setGuardando(true);
    setErrorFormulario('');
    try {
      await guardarAcuerdo({
        id: editando?.id,
        sesionId,
        puntoAgendaId: formulario.puntoAgendaId || null,
        texto: formulario.texto,
        estadoDecision: conVotacion ? formulario.estadoDecision : 'pendiente',
        votosAFavor: conVotacion ? formulario.votosAFavor : 0,
        votosEnContra: conVotacion ? formulario.votosEnContra : 0,
        abstenciones: conVotacion ? formulario.abstenciones : 0,
      });
      setModalAbierto(false);
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setErrorFormulario('No pudimos guardar el acuerdo.');
    } finally {
      setGuardando(false);
    }
  };

  const abrirTarea = (acuerdo: AcuerdoFila) => {
    setAcuerdoATarea(acuerdo);
    setTarea({ ...tareaVacia, titulo: acuerdo.texto.slice(0, 90), descripcion: acuerdo.texto });
    setErrorTarea('');
    setMensajeTarea('');
    setTareasCreadas(0);
  };

  const cerrarTarea = () => {
    setAcuerdoATarea(null);
    setTareasCreadas(0);
    setMensajeTarea('');
  };

  const crearTarea = async () => {
    if (!acuerdoATarea) return;
    if (!tarea.titulo.trim()) {
      setErrorTarea('El título de la tarea es obligatorio.');
      return;
    }
    setCreandoTarea(true);
    setErrorTarea('');
    try {
      await convertirAcuerdoEnTarea(acuerdoATarea.id, {
        titulo: tarea.titulo,
        descripcion: tarea.descripcion,
        comiteId: tarea.comiteId || null,
        responsableIds: tarea.responsableIds,
        fechaLimite: tarea.fechaLimite || null,
        prioridad: tarea.prioridad,
      });
      setTareasCreadas((previo) => previo + 1);
      setMensajeTarea('Tarea creada. Podés registrar otra tarea para este mismo acuerdo.');
      setTarea(tareaVacia);
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setErrorTarea(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos crear la tarea.');
    } finally {
      setCreandoTarea(false);
    }
  };

  const confirmarEliminar = async () => {
    if (!paraEliminar) return;
    setEliminando(true);
    try {
      await eliminarAcuerdo(paraEliminar.id);
      setParaEliminar(null);
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos eliminar el acuerdo.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-foreground-700">{acuerdos.length} acuerdos registrados</p>
        <BotonPrimario type="button" icono="ri-add-line" onClick={abrirNuevo}>
          Nuevo acuerdo
        </BotonPrimario>
      </div>

      {error ? <AvisoError mensaje={error} /> : null}

      {acuerdos.length === 0 ? (
        <EstadoVacio titulo="Sin acuerdos" mensaje="Registrá lo que se quedó de cada punto de la agenda: un acuerdo puede votarse o solo convertirse en tarea." icono="ri-file-text-line" />
      ) : (
        <div className="space-y-2.5">
          {acuerdos.map((acuerdo) => (
            <article key={acuerdo.id} id={`acuerdo-${acuerdo.id}`} className="scroll-mt-24 rounded-xl border border-foreground-950/10 bg-background-50 p-4">
              <div className="flex flex-wrap items-center gap-2">
                {tieneVotacionRegistrada(acuerdo) ? (
                  <EtiquetaEstado estado={acuerdo.estadoDecision} />
                ) : (
                  <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-background-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-700">
                    <i className="ri-arrow-right-line text-[10px]" aria-hidden="true" />
                    Sin votación
                  </span>
                )}
                {acuerdo.tareasVinculadas.length > 0 ? (
                  <span className="flex items-center gap-1 rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-primary-800">
                    <i className="ri-link text-[10px]" aria-hidden="true" />
                    {acuerdo.tareasVinculadas.length === 1 ? '1 tarea creada' : `${acuerdo.tareasVinculadas.length} tareas creadas`}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-foreground-800">{acuerdo.texto}</p>
              {acuerdo.tareasVinculadas.length > 0 ? (
                <ul className="mt-2.5 space-y-1 rounded-lg bg-background-100 p-2">
                  {acuerdo.tareasVinculadas.map((tareaVinculada) => (
                    <li key={tareaVinculada.id} className="flex items-start gap-1.5 text-[11px] text-foreground-700">
                      <i className="ri-todo-line mt-0.5 text-xs text-primary-700" aria-hidden="true" />
                      <Link
                        to={`/admin/tareas?tarea=${tareaVinculada.id}&volver=${volverAlAcuerdo(acuerdo.id)}`}
                        title="Abrir esta tarea"
                        className="group flex flex-1 cursor-pointer items-start gap-1 font-semibold leading-snug hover:text-primary-700 hover:underline"
                      >
                        <span className="flex-1">{tareaVinculada.titulo}</span>
                        <i className="ri-arrow-right-up-line mt-0.5 shrink-0 text-[11px] text-foreground-400 group-hover:text-primary-700" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              {tieneVotacionRegistrada(acuerdo) ? (
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="rounded-full bg-accent-100 px-2 py-0.5 text-accent-900">{acuerdo.votosAFavor} a favor</span>
                  <span className="rounded-full bg-secondary-100 px-2 py-0.5 text-secondary-900">{acuerdo.votosEnContra} en contra</span>
                  <span className="rounded-full bg-background-200 px-2 py-0.5 text-foreground-700">{acuerdo.abstenciones} abstenciones</span>
                </div>
              ) : (
                <p className="mt-2 text-[11px] font-semibold text-foreground-500">Acuerdo de ejecución directa, sin votación.</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-foreground-950/10 pt-2.5">
                {!acuerdo.tareaId ? (
                  <button
                    type="button"
                    onClick={() => abrirTarea(acuerdo)}
                    className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-primary-600 px-3 py-1.5 text-[11px] font-bold text-background-50 hover:bg-primary-700"
                  >
                    <i className="ri-todo-line text-sm" aria-hidden="true" />
                    Convertir en tarea
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => abrirTarea(acuerdo)}
                    className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-primary-600 px-3 py-1.5 text-[11px] font-bold text-background-50 hover:bg-primary-700"
                  >
                    <i className="ri-add-line text-sm" aria-hidden="true" />
                    Agregar otra tarea
                  </button>
                )}
                <button type="button" onClick={() => abrirEdicion(acuerdo)} className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-background-100 px-3 py-1.5 text-[11px] font-bold text-foreground-700 hover:bg-background-200">
                  <i className="ri-edit-line text-sm" aria-hidden="true" />
                  Editar
                </button>
                <button type="button" onClick={() => setParaEliminar(acuerdo)} className="ml-auto flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold text-secondary-700 hover:bg-secondary-50">
                  <i className="ri-delete-bin-line text-sm" aria-hidden="true" />
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={modalAbierto} onClose={() => setModalAbierto(false)} title={editando ? 'Editar acuerdo' : 'Nuevo acuerdo'} wide>
        <div className="space-y-4">
          {errorFormulario ? <AvisoError mensaje={errorFormulario} /> : null}
          <Campo etiqueta="Punto de agenda relacionado">
            <Selector value={formulario.puntoAgendaId} onChange={(evento) => setFormulario({ ...formulario, puntoAgendaId: evento.target.value })}>
              <option value="">Sin punto asociado</option>
              {puntos.map((punto) => (
                <option key={punto.id} value={punto.id}>{punto.orden}. {punto.titulo}</option>
              ))}
            </Selector>
          </Campo>
          <Campo etiqueta="Texto del acuerdo">
            <AreaTexto rows={4} value={formulario.texto} onChange={(evento) => setFormulario({ ...formulario, texto: evento.target.value })} />
          </Campo>
          <div className="rounded-xl border border-foreground-950/10 bg-background-100 p-3.5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground-800">¿Este acuerdo se sometió a votación?</p>
                <p className="mt-0.5 text-[11px] leading-snug text-foreground-500">
                  Si solo se ejecuta, dejalo sin votación: no se piden votos ni decisión.
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-full bg-background-50 p-1">
                <button
                  type="button"
                  onClick={() => setConVotacion(false)}
                  className={`flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                    !conVotacion ? 'bg-foreground-950 text-background-50' : 'text-foreground-600 hover:bg-background-200'
                  }`}
                >
                  <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
                  Sin votación
                </button>
                <button
                  type="button"
                  onClick={() => setConVotacion(true)}
                  className={`flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                    conVotacion ? 'bg-primary-600 text-background-50' : 'text-foreground-600 hover:bg-background-200'
                  }`}
                >
                  <i className="ri-checkbox-multiple-line text-sm" aria-hidden="true" />
                  Con votación
                </button>
              </div>
            </div>

            {conVotacion ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-4">
                <Campo etiqueta="Decisión">
                  <Selector value={formulario.estadoDecision} onChange={(evento) => setFormulario({ ...formulario, estadoDecision: evento.target.value as EstadoDecision })}>
                    <option value="pendiente">Pendiente</option>
                    <option value="aprobado">Aprobado</option>
                    <option value="rechazado">Rechazado</option>
                  </Selector>
                </Campo>
                <Campo etiqueta="A favor">
                  <Entrada type="number" min={0} value={formulario.votosAFavor} onChange={(evento) => setFormulario({ ...formulario, votosAFavor: Number(evento.target.value) })} />
                </Campo>
                <Campo etiqueta="En contra">
                  <Entrada type="number" min={0} value={formulario.votosEnContra} onChange={(evento) => setFormulario({ ...formulario, votosEnContra: Number(evento.target.value) })} />
                </Campo>
                <Campo etiqueta="Abstenciones">
                  <Entrada type="number" min={0} value={formulario.abstenciones} onChange={(evento) => setFormulario({ ...formulario, abstenciones: Number(evento.target.value) })} />
                </Campo>
              </div>
            ) : (
              <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-background-50 px-3 py-2 text-[11px] font-semibold leading-snug text-foreground-600">
                <i className="ri-information-line mt-0.5 text-sm text-primary-600" aria-hidden="true" />
                Queda como acuerdo de ejecución directa. Igual podés convertirlo en una o varias tareas.
              </p>
            )}
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalAbierto(false)} disabled={guardando}>Cancelar</BotonSecundario>
            <BotonPrimario type="button" onClick={() => void guardar()} disabled={guardando} icono="ri-save-3-line">
              {guardando ? 'Guardando…' : 'Guardar acuerdo'}
            </BotonPrimario>
          </div>
        </div>
      </Modal>

      <Modal open={acuerdoATarea !== null} onClose={cerrarTarea} title="Convertir acuerdo en tarea" description="Un acuerdo puede generar todas las tareas que necesites: cada una conserva el vínculo con la sesión y el acuerdo de origen." wide>
        <div className="space-y-4">
          {errorTarea ? <AvisoError mensaje={errorTarea} /> : null}
          {mensajeTarea ? (
            <p className="rounded-lg bg-primary-100 px-3 py-2 text-xs font-semibold text-primary-800">
              {tareasCreadas === 1 ? 'Tarea creada' : `${tareasCreadas} tareas creadas`}. {mensajeTarea}
            </p>
          ) : null}
          <Campo etiqueta="Título de la tarea">
            <Entrada value={tarea.titulo} onChange={(evento) => setTarea({ ...tarea, titulo: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Descripción">
            <AreaTexto rows={3} value={tarea.descripcion} onChange={(evento) => setTarea({ ...tarea, descripcion: evento.target.value })} />
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Comité">
              <Selector value={tarea.comiteId} onChange={(evento) => setTarea({ ...tarea, comiteId: evento.target.value })}>
                <option value="">Sin comité</option>
                {comites.map((comite) => (
                  <option key={comite.id} value={comite.id}>{comite.nombre}</option>
                ))}
              </Selector>
            </Campo>
            <div className="sm:col-span-2">
              <Campo etiqueta="Responsables" ayuda="Podés asignar varias personas a la misma tarea.">
                <SelectorResponsables
                  valor={tarea.responsableIds}
                  opciones={perfiles.map((perfil) => ({ id: perfil.id, nombreCompleto: perfil.nombreCompleto }))}
                  onChange={(responsables) => setTarea({ ...tarea, responsableIds: responsables })}
                />
              </Campo>
            </div>
            <Campo etiqueta="Prioridad">
              <Selector value={tarea.prioridad} onChange={(evento) => setTarea({ ...tarea, prioridad: evento.target.value })}>
                <option value="baja">Baja</option>
                <option value="media">Media</option>
                <option value="alta">Alta</option>
                <option value="urgente">Urgente</option>
              </Selector>
            </Campo>
            <Campo etiqueta="Fecha límite">
              <Entrada type="date" value={tarea.fechaLimite} onChange={(evento) => setTarea({ ...tarea, fechaLimite: evento.target.value })} />
            </Campo>
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={cerrarTarea} disabled={creandoTarea}>
              {tareasCreadas > 0 ? 'Cerrar' : 'Cancelar'}
            </BotonSecundario>
            <BotonPrimario type="button" onClick={() => void crearTarea()} disabled={creandoTarea} icono="ri-todo-line">
              {creandoTarea ? 'Creando…' : tareasCreadas > 0 ? 'Crear otra tarea' : 'Crear tarea'}
            </BotonPrimario>
          </div>
        </div>
      </Modal>

      <Confirmacion
        abierto={paraEliminar !== null}
        titulo="Eliminar acuerdo"
        mensaje="¿Confirmás que querés eliminar este acuerdo de la sesión?"
        cargando={eliminando}
        onConfirmar={() => void confirmarEliminar()}
        onCancelar={() => setParaEliminar(null)}
      />
    </div>
  );
}