import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '@/components/base/Modal';
import { formatFechaLarga } from '@/lib/format';
import { detalleError } from '@/lib/texto';
import { REUNION_FIJA } from '@/lib/reunionVirtual';
import { listarComites, type ComiteFila } from '@/services/adminOrganizacionService';
import {
  actualizarEstadoSesion,
  cargarAsistentesJunta,
  guardarSesion,
  listarMiembrosJunta,
  listarSesiones,
  quorumSugerido,
  type EntradaSesion,
  type EstadoSesion,
  type SesionFila,
  type TipoSesion,
} from '@/services/adminSesionesService';
import {
  AreaTexto,
  AvisoError,
  BotonPrimario,
  BotonSecundario,
  Campo,
  Cargando,
  EncabezadoPagina,
  Entrada,
  EstadoVacio,
  EtiquetaEstado,
  Selector,
} from '@/pages/admin/components/ui';
import CopiarSesionModal from '@/pages/admin/sesiones/components/CopiarSesionModal';
import ReprogramarSesionModal from '@/pages/admin/sesiones/components/ReprogramarSesionModal';

const formularioVacio: EntradaSesion = {
  titulo: '',
  tipo: 'junta_directiva',
  comiteId: null,
  fecha: new Date().toISOString().slice(0, 10),
  horaInicio: '09:00',
  horaFin: '11:00',
  lugar: '',
  enlaceVirtual: REUNION_FIJA.enlace,
  estado: 'programada',
  quorumRequerido: 5,
  resumen: '',
};

const flujo: EstadoSesion[] = ['programada', 'en_curso', 'cerrada', 'aprobada'];

export default function AdminSesiones() {
  const [filas, setFilas] = useState<SesionFila[]>([]);
  const [comites, setComites] = useState<ComiteFila[]>([]);
  const [totalJunta, setTotalJunta] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState<'todas' | EstadoSesion>('todas');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<SesionFila | null>(null);
  const [formulario, setFormulario] = useState<EntradaSesion>(formularioVacio);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [copiando, setCopiando] = useState<SesionFila | null>(null);
  const [reprogramando, setReprogramando] = useState<SesionFila | null>(null);

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      const [sesiones, listaComites, miembrosJunta] = await Promise.all([listarSesiones(), listarComites(), listarMiembrosJunta()]);
      setFilas(sesiones);
      setComites(listaComites);
      setTotalJunta(miembrosJunta.length);
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar las sesiones.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    void cargar();
  }, []);

  const visibles = useMemo(
    () => (filtro === 'todas' ? filas : filas.filter((fila) => fila.estado === filtro)),
    [filas, filtro],
  );

  const abrirNuevo = () => {
    setEditando(null);
    setFormulario({
      ...formularioVacio,
      comiteId: comites[0]?.id ?? null,
      quorumRequerido: quorumSugerido(totalJunta) || formularioVacio.quorumRequerido,
    });
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const abrirEdicion = (fila: SesionFila) => {
    setEditando(fila);
    setFormulario({
      titulo: fila.titulo,
      tipo: fila.tipo,
      comiteId: fila.comiteId,
      fecha: fila.fecha,
      horaInicio: fila.horaInicio.slice(0, 5),
      horaFin: fila.horaFin.slice(0, 5),
      lugar: fila.lugar,
      enlaceVirtual: fila.enlaceVirtual,
      estado: fila.estado,
      quorumRequerido: fila.quorumRequerido,
      resumen: fila.resumen,
    });
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const guardar = async () => {
    if (!formulario.titulo.trim() || !formulario.fecha) {
      setErrorFormulario('El título y la fecha son obligatorios.');
      return;
    }
    setGuardando(true);
    setErrorFormulario('');
    try {
      const sesionId = await guardarSesion({ ...formulario, id: editando?.id });
      // En sesiones de Junta Directiva la asistencia arranca con todos sus integrantes.
      if (!editando && formulario.tipo === 'junta_directiva' && sesionId) {
        await cargarAsistentesJunta(sesionId);
      }
      setModalAbierto(false);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setErrorFormulario(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos guardar la sesión.');
    } finally {
      setGuardando(false);
    }
  };

  const avanzarEstado = async (fila: SesionFila) => {
    if (fila.estado === 'no_realizada') return;
    const indice = flujo.indexOf(fila.estado);
    const siguiente = flujo[Math.min(indice + 1, flujo.length - 1)];
    if (siguiente === fila.estado) return;
    try {
      await actualizarEstadoSesion(fila.id, siguiente);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(`No pudimos actualizar el estado de la sesión. ${detalleError(errorCapturado)}`.trim());
    }
  };

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Sesiones y minutas"
        descripcion="Programá juntas y asambleas, ordená la agenda, registrá asistencia, redactá la minuta y gestioná votaciones."
        acciones={
          <BotonPrimario type="button" icono="ri-add-line" onClick={abrirNuevo}>
            Nueva sesión
          </BotonPrimario>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {([
          { id: 'todas', etiqueta: `Todas (${filas.length})` },
          { id: 'programada', etiqueta: `Programadas (${filas.filter((f) => f.estado === 'programada').length})` },
          { id: 'en_curso', etiqueta: `En curso (${filas.filter((f) => f.estado === 'en_curso').length})` },
          { id: 'cerrada', etiqueta: `Cerradas (${filas.filter((f) => f.estado === 'cerrada').length})` },
          { id: 'no_realizada', etiqueta: `No realizadas (${filas.filter((f) => f.estado === 'no_realizada').length})` },
          { id: 'aprobada', etiqueta: `Aprobadas (${filas.filter((f) => f.estado === 'aprobada').length})` },
        ] as Array<{ id: 'todas' | EstadoSesion; etiqueta: string }>).map((opcion) => (
          <button
            key={opcion.id}
            type="button"
            onClick={() => setFiltro(opcion.id)}
            className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
              filtro === opcion.id ? 'bg-foreground-950 text-background-50' : 'bg-background-50 text-foreground-600 hover:bg-background-200'
            }`}
          >
            {opcion.etiqueta}
          </button>
        ))}
      </div>

      {error ? <AvisoError mensaje={error} /> : null}

      {cargando ? (
        <Cargando texto="Cargando sesiones…" />
      ) : visibles.length === 0 ? (
        <EstadoVacio titulo="Sin sesiones registradas" mensaje="Creá la primera sesión para comenzar a llevar la agenda y las minutas." icono="ri-calendar-event-line" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visibles.map((fila) => (
            <article key={fila.id} className="flex flex-col rounded-card border border-foreground-950/10 bg-background-50 p-4 shadow-soft">
              <div className="flex items-start justify-between gap-2">
                <EtiquetaEstado estado={fila.estado} />
                <span className="rounded-full bg-background-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-600">
                  {fila.tipo === 'asamblea' ? 'Asamblea' : fila.tipo === 'comite' ? 'Comité' : 'Junta directiva'}
                </span>
              </div>
              <h2 className="mt-2 font-heading text-base font-bold leading-snug text-foreground-950">{fila.titulo}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-foreground-600">
                <i className="ri-calendar-line text-sm text-primary-600" aria-hidden="true" />
                {formatFechaLarga(fila.fecha)}
                {fila.horaInicio ? ` · ${fila.horaInicio.slice(0, 5)}` : ''}
              </p>
              {fila.lugar ? <p className="mt-0.5 flex items-center gap-1.5 text-xs text-foreground-500"><i className="ri-map-pin-line text-sm" aria-hidden="true" />{fila.lugar}</p> : null}

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-background-100 p-2.5 text-center">
                <div>
                  <p className="font-heading text-lg font-extrabold text-foreground-950">{fila.puntos}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground-500">Puntos</p>
                </div>
                <div>
                  <p className="font-heading text-lg font-extrabold text-foreground-950">{fila.presentes}/{fila.asistentes}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground-500">Quórum</p>
                </div>
                <div>
                  <p className={`font-heading text-lg font-extrabold ${fila.presentes >= fila.quorumRequerido && fila.quorumRequerido > 0 ? 'text-accent-700' : 'text-secondary-700'}`}>
                    {fila.quorumRequerido > 0 && fila.presentes >= fila.quorumRequerido ? 'Sí' : 'No'}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground-500">Alcanzado</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-foreground-950/10 pt-3">
                <Link
                  to={`/admin/sesiones/${fila.id}`}
                  className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-primary-600 px-3 py-1.5 text-[11px] font-bold text-background-50 hover:bg-primary-700"
                >
                  <i className="ri-book-open-line text-sm" aria-hidden="true" />
                  Abrir sesión
                </Link>
                {fila.estado !== 'aprobada' && fila.estado !== 'no_realizada' ? (
                  <button
                    type="button"
                    onClick={() => void avanzarEstado(fila)}
                    className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-background-100 px-3 py-1.5 text-[11px] font-bold text-foreground-700 hover:bg-background-200"
                  >
                    <i className="ri-arrow-right-circle-line text-sm" aria-hidden="true" />
                    Pasar a {flujo[Math.min(flujo.indexOf(fila.estado) + 1, flujo.length - 1)] === 'en_curso' ? 'en curso' : flujo[Math.min(flujo.indexOf(fila.estado) + 1, flujo.length - 1)]}
                  </button>
                ) : null}
                {fila.estado !== 'aprobada' && fila.estado !== 'no_realizada' ? (
                  <button
                    type="button"
                    onClick={() => setReprogramando(fila)}
                    className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-primary-100 px-3 py-1.5 text-[11px] font-bold text-primary-800 hover:bg-primary-200"
                    title="Crear la sesión nueva y marcar esta como no realizada por falta de quórum"
                  >
                    <i className="ri-calendar-check-line text-sm" aria-hidden="true" />
                    Reprogramar
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setCopiando(fila)}
                  className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-accent-100 px-3 py-1.5 text-[11px] font-bold text-accent-900 hover:bg-accent-200"
                  title="Pasar la agenda, los acuerdos y las tareas a otra sesión"
                >
                  <i className="ri-file-copy-line text-sm" aria-hidden="true" />
                  Copiar
                </button>
                <button
                  type="button"
                  onClick={() => abrirEdicion(fila)}
                  className="ml-auto flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200"
                  aria-label={`Editar ${fila.titulo}`}
                >
                  <i className="ri-edit-line text-sm" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        title={editando ? 'Editar sesión' : 'Nueva sesión'}
        description="Definí los datos generales. La agenda, asistencia y minuta se trabajan dentro de la sesión."
        wide
      >
        <div className="space-y-4">
          {errorFormulario ? <AvisoError mensaje={errorFormulario} /> : null}
          <Campo etiqueta="Título">
            <Entrada value={formulario.titulo} onChange={(evento) => setFormulario({ ...formulario, titulo: evento.target.value })} placeholder="Sesión ordinaria de Junta Directiva" />
          </Campo>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Tipo de sesión">
              <Selector value={formulario.tipo} onChange={(evento) => setFormulario({ ...formulario, tipo: evento.target.value as TipoSesion })}>
                <option value="junta_directiva">Junta directiva</option>
                <option value="asamblea">Asamblea</option>
                <option value="comite">Comité</option>
              </Selector>
            </Campo>
            <Campo etiqueta="Comité">
              <Selector value={formulario.comiteId ?? ''} onChange={(evento) => setFormulario({ ...formulario, comiteId: evento.target.value || null })}>
                <option value="">Sin comité</option>
                {comites.map((comite) => (
                  <option key={comite.id} value={comite.id}>{comite.nombre}</option>
                ))}
              </Selector>
            </Campo>
            <Campo etiqueta="Fecha">
              <Entrada type="date" value={formulario.fecha} onChange={(evento) => setFormulario({ ...formulario, fecha: evento.target.value })} />
            </Campo>
            <Campo
              etiqueta="Quórum requerido"
              ayuda={totalJunta > 0 ? `Sugerido: ${quorumSugerido(totalJunta)} (mayoría de los ${totalJunta} integrantes de la Junta).` : 'Cantidad mínima de presentes para sesionar válidamente.'}
            >
              <Entrada type="number" min={0} value={formulario.quorumRequerido} onChange={(evento) => setFormulario({ ...formulario, quorumRequerido: Number(evento.target.value) })} />
            </Campo>
            <Campo etiqueta="Hora de inicio">
              <Entrada type="time" value={formulario.horaInicio} onChange={(evento) => setFormulario({ ...formulario, horaInicio: evento.target.value })} />
            </Campo>
            <Campo etiqueta="Hora de cierre">
              <Entrada type="time" value={formulario.horaFin} onChange={(evento) => setFormulario({ ...formulario, horaFin: evento.target.value })} />
            </Campo>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Lugar">
              <Entrada value={formulario.lugar} onChange={(evento) => setFormulario({ ...formulario, lugar: evento.target.value })} placeholder="Salón comunal, oficina central…" />
            </Campo>
            <Campo
              etiqueta="Enlace virtual"
              ayuda={`Se completa con el Meet fijo de la Junta (${REUNION_FIJA.telefono} · PIN ${REUNION_FIJA.pin}). Cambialo solo si la sesión usa otro enlace.`}
            >
              <Entrada value={formulario.enlaceVirtual} onChange={(evento) => setFormulario({ ...formulario, enlaceVirtual: evento.target.value })} placeholder="https://meet.google.com/..." />
            </Campo>
          </div>

          <Campo etiqueta="Resumen previo">
            <AreaTexto rows={2} value={formulario.resumen} onChange={(evento) => setFormulario({ ...formulario, resumen: evento.target.value })} />
          </Campo>

          <Campo etiqueta="Estado">
            <Selector value={formulario.estado} onChange={(evento) => setFormulario({ ...formulario, estado: evento.target.value as EstadoSesion })}>
              <option value="programada">Programada</option>
              <option value="en_curso">En curso</option>
              <option value="cerrada">Cerrada</option>
              <option value="aprobada">Aprobada</option>
            </Selector>
          </Campo>

          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalAbierto(false)} disabled={guardando}>Cancelar</BotonSecundario>
            <BotonPrimario type="button" onClick={() => void guardar()} disabled={guardando} icono={guardando ? 'ri-loader-4-line' : 'ri-save-3-line'}>
              {guardando ? 'Guardando…' : 'Guardar sesión'}
            </BotonPrimario>
          </div>
        </div>
      </Modal>

      <CopiarSesionModal
        abierto={copiando !== null}
        origen={copiando}
        onCerrar={() => setCopiando(null)}
        onTerminado={() => {
          void cargar();
        }}
      />

      <ReprogramarSesionModal
        abierto={reprogramando !== null}
        origen={reprogramando}
        onCerrar={() => setReprogramando(null)}
        onTerminado={() => {
          void cargar();
        }}
      />
    </div>
  );
}