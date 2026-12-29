import { useState } from 'react';
import Modal from '@/components/base/Modal';
import type { PerfilAdmin } from '@/services/adminOrganizacionService';
import {
  eliminarPunto,
  guardarPunto,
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

const formularioVacio = {
  titulo: '',
  descripcion: '',
  ponente: '',
  estadoDecision: 'pendiente' as EstadoDecision,
};

export default function AgendaPanel({
  sesionId,
  puntos,
  perfiles,
  onRefresh,
}: {
  sesionId: string;
  puntos: PuntoAgenda[];
  perfiles: PerfilAdmin[];
  onRefresh: () => Promise<void>;
}) {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<PuntoAgenda | null>(null);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [errorFormulario, setErrorFormulario] = useState('');
  const [paraEliminar, setParaEliminar] = useState<PuntoAgenda | null>(null);
  const [eliminando, setEliminando] = useState(false);

  // Si el ponente guardado no está en la lista de personas, lo conservamos como opción propia.
  const ponenteFueraDeLista =
    formulario.ponente.trim() !== '' &&
    !perfiles.some((perfil) => perfil.nombreCompleto === formulario.ponente.trim());

  const abrirNuevo = () => {
    setEditando(null);
    setFormulario(formularioVacio);
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const abrirEdicion = (punto: PuntoAgenda) => {
    setEditando(punto);
    setFormulario({
      titulo: punto.titulo,
      descripcion: punto.descripcion,
      ponente: punto.ponente,
      estadoDecision: punto.estadoDecision,
    });
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const guardar = async () => {
    if (!formulario.titulo.trim()) {
      setErrorFormulario('El título del punto es obligatorio.');
      return;
    }
    setGuardando(true);
    setErrorFormulario('');
    try {
      await guardarPunto({
        id: editando?.id,
        sesionId,
        orden: editando?.orden ?? puntos.length + 1,
        titulo: formulario.titulo,
        descripcion: formulario.descripcion,
        ponente: formulario.ponente,
        estadoDecision: formulario.estadoDecision,
      });
      setModalAbierto(false);
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setErrorFormulario('No pudimos guardar el punto de agenda.');
    } finally {
      setGuardando(false);
    }
  };

  const mover = async (punto: PuntoAgenda, direccion: -1 | 1) => {
    const indice = puntos.findIndex((item) => item.id === punto.id);
    const destino = puntos[indice + direccion];
    if (!destino) return;
    try {
      await Promise.all([
        guardarPunto({ id: punto.id, sesionId, orden: destino.orden, titulo: punto.titulo, descripcion: punto.descripcion, ponente: punto.ponente, estadoDecision: punto.estadoDecision }),
        guardarPunto({ id: destino.id, sesionId, orden: punto.orden, titulo: destino.titulo, descripcion: destino.descripcion, ponente: destino.ponente, estadoDecision: destino.estadoDecision }),
      ]);
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos reordenar la agenda.');
    }
  };

  const confirmarEliminar = async () => {
    if (!paraEliminar) return;
    setEliminando(true);
    try {
      await eliminarPunto(paraEliminar.id);
      setParaEliminar(null);
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos eliminar el punto de agenda.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-foreground-700">{puntos.length} puntos en la agenda</p>
        <BotonPrimario type="button" icono="ri-add-line" onClick={abrirNuevo}>
          Agregar punto
        </BotonPrimario>
      </div>

      {error ? <AvisoError mensaje={error} /> : null}

      {puntos.length === 0 ? (
        <EstadoVacio titulo="Agenda vacía" mensaje="Agregá los puntos que se tratarán en la sesión." icono="ri-list-ordered" />
      ) : (
        <ol className="space-y-2">
          {puntos.map((punto, indice) => (
            <li key={punto.id} className="flex gap-3 rounded-xl border border-foreground-950/10 bg-background-50 p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground-950 text-xs font-extrabold text-background-50">
                {indice + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-foreground-950">{punto.titulo}</p>
                  <EtiquetaEstado estado={punto.estadoDecision} />
                </div>
                {punto.descripcion ? <p className="mt-1 text-xs leading-relaxed text-foreground-600">{punto.descripcion}</p> : null}
                {punto.ponente ? <p className="mt-1 text-[11px] text-foreground-500">Ponente: {punto.ponente}</p> : null}
              </div>
              <div className="flex shrink-0 flex-col items-center gap-0.5">
                <div className="flex">
                  <button type="button" onClick={() => void mover(punto, -1)} disabled={indice === 0} aria-label="Subir punto" className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-foreground-500 hover:bg-background-200 disabled:cursor-not-allowed disabled:opacity-30">
                    <i className="ri-arrow-up-s-line text-base" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => void mover(punto, 1)} disabled={indice === puntos.length - 1} aria-label="Bajar punto" className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-foreground-500 hover:bg-background-200 disabled:cursor-not-allowed disabled:opacity-30">
                    <i className="ri-arrow-down-s-line text-base" aria-hidden="true" />
                  </button>
                </div>
                <div className="flex">
                  <button type="button" onClick={() => abrirEdicion(punto)} aria-label="Editar punto" className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200">
                    <i className="ri-edit-line text-sm" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => setParaEliminar(punto)} aria-label="Eliminar punto" className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-secondary-700 hover:bg-secondary-50">
                    <i className="ri-delete-bin-line text-sm" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      <Modal open={modalAbierto} onClose={() => setModalAbierto(false)} title={editando ? 'Editar punto' : 'Nuevo punto de agenda'} wide>
        <div className="space-y-4">
          {errorFormulario ? <AvisoError mensaje={errorFormulario} /> : null}
          <Campo etiqueta="Título">
            <Entrada value={formulario.titulo} onChange={(evento) => setFormulario({ ...formulario, titulo: evento.target.value })} placeholder="Lectura y aprobación del acta anterior" />
          </Campo>
          <Campo etiqueta="Descripción">
            <AreaTexto rows={3} value={formulario.descripcion} onChange={(evento) => setFormulario({ ...formulario, descripcion: evento.target.value })} />
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Ponente" ayuda="Elegí a quién presenta el punto; la lista trae a las personas del área interna.">
              <Selector value={formulario.ponente} onChange={(evento) => setFormulario({ ...formulario, ponente: evento.target.value })}>
                <option value="">Sin ponente asignado</option>
                {ponenteFueraDeLista ? <option value={formulario.ponente}>{formulario.ponente} (externo)</option> : null}
                {perfiles.map((perfil) => (
                  <option key={perfil.id} value={perfil.nombreCompleto}>{perfil.nombreCompleto}</option>
                ))}
              </Selector>
            </Campo>
            <Campo etiqueta="Estado de la decisión">
              <Selector value={formulario.estadoDecision} onChange={(evento) => setFormulario({ ...formulario, estadoDecision: evento.target.value as EstadoDecision })}>
                <option value="pendiente">Pendiente</option>
                <option value="aprobado">Aprobado</option>
                <option value="rechazado">Rechazado</option>
              </Selector>
            </Campo>
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalAbierto(false)} disabled={guardando}>Cancelar</BotonSecundario>
            <BotonPrimario type="button" onClick={() => void guardar()} disabled={guardando} icono="ri-save-3-line">
              {guardando ? 'Guardando…' : 'Guardar punto'}
            </BotonPrimario>
          </div>
        </div>
      </Modal>

      <Confirmacion
        abierto={paraEliminar !== null}
        titulo="Eliminar punto"
        mensaje={`¿Confirmás que querés eliminar "${paraEliminar?.titulo ?? ''}" de la agenda?`}
        cargando={eliminando}
        onConfirmar={() => void confirmarEliminar()}
        onCancelar={() => setParaEliminar(null)}
      />
    </div>
  );
}