import { useEffect, useMemo, useState } from 'react';
import Modal from '@/components/base/Modal';
import { useAuth } from '@/hooks/useAuth';
import { formatFechaLarga } from '@/lib/format';
import {
  actualizarMensaje,
  eliminarMensaje,
  listarMensajes,
  type EstadoMensaje,
  type MensajeContacto,
} from '@/services/adminMensajesService';
import {
  AreaTexto,
  AvisoError,
  BotonPrimario,
  BotonSecundario,
  Campo,
  Cargando,
  Confirmacion,
  EncabezadoPagina,
  EstadoVacio,
  EtiquetaEstado,
  Selector,
} from '@/pages/admin/components/ui';

const opcionesEstado: Array<{ id: 'todos' | EstadoMensaje; etiqueta: string }> = [
  { id: 'todos', etiqueta: 'Todos' },
  { id: 'nuevo', etiqueta: 'Nuevos' },
  { id: 'en_proceso', etiqueta: 'En proceso' },
  { id: 'resuelto', etiqueta: 'Resueltos' },
];

export default function AdminMensajes() {
  const { perfil } = useAuth();
  const [filas, setFilas] = useState<MensajeContacto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState<'todos' | EstadoMensaje>('todos');
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState<MensajeContacto | null>(null);

  const [estado, setEstado] = useState<EstadoMensaje>('nuevo');
  const [notas, setNotas] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errorDetalle, setErrorDetalle] = useState('');
  const [paraEliminar, setParaEliminar] = useState<MensajeContacto | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      setFilas(await listarMensajes());
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar la bandeja de mensajes.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    void cargar();
  }, []);

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return filas.filter((fila) => {
      const coincideEstado = filtro === 'todos' || fila.estado === filtro;
      const coincideTexto =
        texto === '' ||
        fila.nombre.toLowerCase().includes(texto) ||
        fila.email.toLowerCase().includes(texto) ||
        fila.asunto.toLowerCase().includes(texto) ||
        fila.mensaje.toLowerCase().includes(texto);
      return coincideEstado && coincideTexto;
    });
  }, [filas, filtro, busqueda]);

  const abrirDetalle = (fila: MensajeContacto) => {
    setSeleccionado(fila);
    setEstado(fila.estado);
    setNotas(fila.notasInternas);
    setErrorDetalle('');
  };

  const guardarDetalle = async () => {
    if (!seleccionado) return;
    setGuardando(true);
    setErrorDetalle('');
    try {
      await actualizarMensaje(seleccionado.id, { estado, notasInternas: notas, respondido: estado === 'resuelto' });
      setSeleccionado(null);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setErrorDetalle('No pudimos guardar los cambios del mensaje.');
    } finally {
      setGuardando(false);
    }
  };

  const asignarme = async () => {
    if (!seleccionado || !perfil) return;
    setGuardando(true);
    setErrorDetalle('');
    try {
      await actualizarMensaje(seleccionado.id, { asignadoA: perfil.id, estado: 'en_proceso' });
      setSeleccionado(null);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setErrorDetalle('No pudimos asignar el mensaje.');
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminar = async () => {
    if (!paraEliminar) return;
    setEliminando(true);
    try {
      await eliminarMensaje(paraEliminar.id);
      setParaEliminar(null);
      setSeleccionado(null);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos eliminar el mensaje.');
    } finally {
      setEliminando(false);
    }
  };

  const conteo = (estadoMensaje: EstadoMensaje) => filas.filter((fila) => fila.estado === estadoMensaje).length;

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Bandeja de mensajes"
        descripcion="Consultas recibidas desde el formulario público. Marcá el avance y dejá notas internas para el equipo."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {opcionesEstado.map((opcion) => (
            <button
              key={opcion.id}
              type="button"
              onClick={() => setFiltro(opcion.id)}
              className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                filtro === opcion.id ? 'bg-foreground-950 text-background-50' : 'bg-background-50 text-foreground-600 hover:bg-background-200'
              }`}
            >
              {opcion.etiqueta}
              {opcion.id !== 'todos' ? (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${filtro === opcion.id ? 'bg-background-50/20' : 'bg-background-200'}`}>
                  {conteo(opcion.id)}
                </span>
              ) : null}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <i className="ri-search-line pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground-400" aria-hidden="true" />
          <input
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Buscar por nombre, correo o asunto…"
            className="w-full box-border rounded-full border-2 border-foreground-950/10 bg-background-50 py-2.5 pl-9 pr-3 text-sm text-foreground-900 outline-none focus:border-primary-500"
          />
        </div>
      </div>

      {error ? <AvisoError mensaje={error} /> : null}

      {cargando ? (
        <Cargando texto="Cargando mensajes…" />
      ) : visibles.length === 0 ? (
        <EstadoVacio titulo="No hay mensajes en esta vista" mensaje="Los mensajes enviados desde el formulario de contacto aparecen acá." icono="ri-mail-line" />
      ) : (
        <div className="space-y-2.5">
          {visibles.map((fila) => (
            <button
              key={fila.id}
              type="button"
              onClick={() => abrirDetalle(fila)}
              className="flex w-full cursor-pointer flex-col gap-2 rounded-card border border-foreground-950/10 bg-background-50 p-4 text-left shadow-soft transition-colors hover:border-primary-300 sm:flex-row sm:items-center sm:gap-4"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-extrabold text-primary-800">
                {fila.nombre.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-foreground-950">{fila.nombre}</p>
                  <EtiquetaEstado estado={fila.estado} />
                  {fila.asignadoNombre ? (
                    <span className="rounded-full bg-background-200 px-2 py-0.5 text-[10px] font-semibold text-foreground-600">Asignado a {fila.asignadoNombre}</span>
                  ) : null}
                </div>
                <p className="mt-0.5 truncate text-xs font-semibold text-foreground-700">{fila.asunto || 'Sin asunto'}</p>
                <p className="mt-0.5 line-clamp-1 text-xs text-foreground-500">{fila.mensaje}</p>
              </div>
              <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                <span className="text-[11px] text-foreground-500">{formatFechaLarga(fila.creadoEn)}</span>
                <i className="ri-arrow-right-line text-base text-foreground-400" aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal
        open={seleccionado !== null}
        onClose={() => setSeleccionado(null)}
        title={seleccionado?.asunto || 'Mensaje de contacto'}
        description={seleccionado ? `${seleccionado.nombre} · ${formatFechaLarga(seleccionado.creadoEn)}` : undefined}
        wide
      >
        {seleccionado ? (
          <div className="space-y-4">
            {errorDetalle ? <AvisoError mensaje={errorDetalle} /> : null}

            <div className="grid gap-2 rounded-xl bg-background-100 p-4 text-xs sm:grid-cols-2">
              <p className="flex items-center gap-1.5 text-foreground-700">
                <i className="ri-mail-line text-sm text-primary-600" aria-hidden="true" />
                <a href={`mailto:${seleccionado.email}`} className="cursor-pointer truncate font-semibold text-foreground-900 hover:text-primary-700">{seleccionado.email}</a>
              </p>
              <p className="flex items-center gap-1.5 text-foreground-700">
                <i className="ri-phone-line text-sm text-primary-600" aria-hidden="true" />
                <span className="font-semibold text-foreground-900">{seleccionado.telefono || 'Sin teléfono'}</span>
              </p>
            </div>

            <div className="rounded-xl border border-foreground-950/10 p-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground-500">Mensaje</p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground-800">{seleccionado.mensaje}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Estado del mensaje">
                <Selector value={estado} onChange={(evento) => setEstado(evento.target.value as EstadoMensaje)}>
                  <option value="nuevo">Nuevo</option>
                  <option value="en_proceso">En proceso</option>
                  <option value="resuelto">Resuelto</option>
                </Selector>
              </Campo>
              <div className="flex items-end">
                <BotonSecundario type="button" icono="ri-user-add-line" onClick={() => void asignarme()} disabled={guardando || !perfil} className="w-full">
                  Asignármelo
                </BotonSecundario>
              </div>
            </div>

            <Campo etiqueta="Notas internas" ayuda="Solo visibles para el equipo administrativo.">
              <AreaTexto rows={3} value={notas} onChange={(evento) => setNotas(evento.target.value)} placeholder="Seguimiento, respuesta enviada, pendientes…" />
            </Campo>

            {seleccionado.respondidoEn ? (
              <p className="text-[11px] font-semibold text-accent-800">Respondido el {formatFechaLarga(seleccionado.respondidoEn)}</p>
            ) : null}

            <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => setParaEliminar(seleccionado)}
                className="flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold text-secondary-700 hover:bg-secondary-50"
              >
                <i className="ri-delete-bin-line text-sm" aria-hidden="true" />
                Eliminar mensaje
              </button>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <BotonSecundario type="button" onClick={() => setSeleccionado(null)} disabled={guardando}>Cerrar</BotonSecundario>
                <BotonPrimario type="button" onClick={() => void guardarDetalle()} disabled={guardando} icono={guardando ? 'ri-loader-4-line' : 'ri-save-3-line'}>
                  {guardando ? 'Guardando…' : 'Guardar cambios'}
                </BotonPrimario>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>

      <Confirmacion
        abierto={paraEliminar !== null}
        titulo="Eliminar mensaje"
        mensaje="¿Confirmás que querés eliminar este mensaje de la bandeja? Esta acción no se puede deshacer."
        cargando={eliminando}
        onConfirmar={() => void confirmarEliminar()}
        onCancelar={() => setParaEliminar(null)}
      />
    </div>
  );
}