import { useEffect, useState } from 'react';
import Modal from '@/components/base/Modal';
import type { ComiteFila, PerfilAdmin } from '@/services/adminOrganizacionService';
import {
  guardarTarea,
  type EstadoTarea,
  type PrioridadTarea,
  type TareaFila,
} from '@/services/adminTareasService';
import {
  AreaTexto,
  AvisoError,
  BotonPrimario,
  BotonSecundario,
  Campo,
  Entrada,
  Selector,
} from '@/pages/admin/components/ui';
import SelectorResponsables from '@/pages/admin/components/SelectorResponsables';

interface Formulario {
  titulo: string;
  descripcion: string;
  comiteId: string;
  responsableIds: string[];
  prioridad: PrioridadTarea;
  estado: EstadoTarea;
  fechaLimite: string;
  etiquetas: string;
}

const vacio: Formulario = {
  titulo: '',
  descripcion: '',
  comiteId: '',
  responsableIds: [],
  prioridad: 'media',
  estado: 'pendiente',
  fechaLimite: '',
  etiquetas: '',
};

export default function TareaFormulario({
  abierto,
  tarea,
  comites,
  perfiles,
  estadoInicial,
  onClose,
  onGuardado,
}: {
  abierto: boolean;
  tarea: TareaFila | null;
  comites: ComiteFila[];
  perfiles: PerfilAdmin[];
  estadoInicial: EstadoTarea;
  onClose: () => void;
  onGuardado: () => Promise<void>;
}) {
  const [formulario, setFormulario] = useState<Formulario>(vacio);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!abierto) return;
    if (tarea) {
      setFormulario({
        titulo: tarea.titulo,
        descripcion: tarea.descripcion,
        comiteId: tarea.comiteId ?? '',
        responsableIds: tarea.responsables.length > 0
          ? tarea.responsables.map((persona) => persona.id)
          : tarea.responsableId
            ? [tarea.responsableId]
            : [],
        prioridad: tarea.prioridad,
        estado: tarea.estado,
        fechaLimite: tarea.fechaLimite ?? '',
        etiquetas: tarea.etiquetas.join(', '),
      });
    } else {
      setFormulario({ ...vacio, estado: estadoInicial });
    }
    setError('');
  }, [abierto, tarea, estadoInicial]);

  const guardar = async () => {
    if (!formulario.titulo.trim()) {
      setError('El título de la tarea es obligatorio.');
      return;
    }
    setGuardando(true);
    setError('');
    try {
      await guardarTarea({
        id: tarea?.id,
        titulo: formulario.titulo,
        descripcion: formulario.descripcion,
        comiteId: formulario.comiteId || null,
        responsableIds: formulario.responsableIds,
        prioridad: formulario.prioridad,
        estado: formulario.estado,
        fechaLimite: formulario.fechaLimite || null,
        etiquetas: formulario.etiquetas
          .split(',')
          .map((etiqueta) => etiqueta.trim())
          .filter(Boolean),
        orden: tarea?.orden ?? Date.now() % 100000,
      });
      onClose();
      await onGuardado();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos guardar la tarea.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal open={abierto} onClose={onClose} title={tarea ? 'Editar tarea' : 'Nueva tarea'} description="Las tareas se organizan por estado en el tablero." wide>
      <div className="space-y-4">
        {error ? <AvisoError mensaje={error} /> : null}
        <Campo etiqueta="Título">
          <Entrada value={formulario.titulo} onChange={(evento) => setFormulario({ ...formulario, titulo: evento.target.value })} placeholder="Actualizar reglamento de crédito" />
        </Campo>
        <Campo etiqueta="Descripción">
          <AreaTexto rows={3} value={formulario.descripcion} onChange={(evento) => setFormulario({ ...formulario, descripcion: evento.target.value })} />
        </Campo>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Comité">
            <Selector value={formulario.comiteId} onChange={(evento) => setFormulario({ ...formulario, comiteId: evento.target.value })}>
              <option value="">Sin comité</option>
              {comites.map((comite) => (
                <option key={comite.id} value={comite.id}>{comite.nombre}</option>
              ))}
            </Selector>
          </Campo>
          <div className="sm:col-span-2">
            <Campo etiqueta="Responsables" ayuda="Podés asignar varias personas a la misma tarea.">
              <SelectorResponsables
                valor={formulario.responsableIds}
                opciones={perfiles.map((perfil) => ({ id: perfil.id, nombreCompleto: perfil.nombreCompleto }))}
                onChange={(seleccionados) => setFormulario({ ...formulario, responsableIds: seleccionados })}
              />
            </Campo>
          </div>
          <Campo etiqueta="Prioridad">
            <Selector value={formulario.prioridad} onChange={(evento) => setFormulario({ ...formulario, prioridad: evento.target.value as PrioridadTarea })}>
              <option value="baja">Baja</option>
              <option value="media">Media</option>
              <option value="alta">Alta</option>
              <option value="urgente">Urgente</option>
            </Selector>
          </Campo>
          <Campo etiqueta="Estado" ayuda="Define la columna del tablero. También se puede cambiar desde el detalle de la tarea.">
            <Selector value={formulario.estado} onChange={(evento) => setFormulario({ ...formulario, estado: evento.target.value as EstadoTarea })}>
              <option value="pendiente">Pendiente</option>
              <option value="en_progreso">En progreso</option>
              <option value="bloqueado">Bloqueado</option>
              <option value="hecho">Hecho</option>
            </Selector>
          </Campo>
          <Campo etiqueta="Fecha límite">
            <Entrada type="date" value={formulario.fechaLimite} onChange={(evento) => setFormulario({ ...formulario, fechaLimite: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Etiquetas" ayuda="Separadas por coma.">
            <Entrada value={formulario.etiquetas} onChange={(evento) => setFormulario({ ...formulario, etiquetas: evento.target.value })} placeholder="crédito, reglamento" />
          </Campo>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
          <BotonSecundario type="button" onClick={onClose} disabled={guardando}>Cancelar</BotonSecundario>
          <BotonPrimario type="button" onClick={() => void guardar()} disabled={guardando} icono={guardando ? 'ri-loader-4-line' : 'ri-save-3-line'}>
            {guardando ? 'Guardando…' : 'Guardar tarea'}
          </BotonPrimario>
        </div>
      </div>
    </Modal>
  );
}