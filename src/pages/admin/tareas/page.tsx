import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { formatFechaCorta, inicialesDe } from '@/lib/format';
import { listarComites, listarPerfilesAdmin, type ComiteFila, type PerfilAdmin } from '@/services/adminOrganizacionService';
import { eliminarTarea, listarTareas, moverTarea, type EstadoTarea, type PrioridadTarea, type TareaFila } from '@/services/adminTareasService';
import {
  AvisoError,
  BotonPrimario,
  Cargando,
  Confirmacion,
  EncabezadoPagina,
  EtiquetaEstado,
  Selector,
} from '@/pages/admin/components/ui';
import TareaFormulario from '@/pages/admin/tareas/components/TareaFormulario';
import TareaDetalle from '@/pages/admin/tareas/components/TareaDetalle';

const columnas: Array<{ id: EstadoTarea; etiqueta: string; icono: string; color: string }> = [
  { id: 'pendiente', etiqueta: 'Pendiente', icono: 'ri-inbox-line', color: 'bg-background-200 text-foreground-700' },
  { id: 'en_progreso', etiqueta: 'En progreso', icono: 'ri-loader-4-line', color: 'bg-primary-100 text-primary-800' },
  { id: 'bloqueado', etiqueta: 'Bloqueado', icono: 'ri-forbid-line', color: 'bg-secondary-100 text-secondary-900' },
  { id: 'hecho', etiqueta: 'Hecho', icono: 'ri-checkbox-circle-line', color: 'bg-accent-100 text-accent-900' },
];

const prioridades: Array<{ id: 'todas' | PrioridadTarea; etiqueta: string }> = [
  { id: 'todas', etiqueta: 'Todas las prioridades' },
  { id: 'urgente', etiqueta: 'Urgente' },
  { id: 'alta', etiqueta: 'Alta' },
  { id: 'media', etiqueta: 'Media' },
  { id: 'baja', etiqueta: 'Baja' },
];

type FiltroVencimiento = 'todas' | 'vencidas' | 'vigentes' | 'sin_fecha';
type OrdenTareas = 'prioridad' | 'fecha_asc' | 'fecha_desc' | 'recientes';

const filtrosVencimiento: Array<{ id: FiltroVencimiento; etiqueta: string; icono: string }> = [
  { id: 'todas', etiqueta: 'Todas', icono: 'ri-list-check' },
  { id: 'vencidas', etiqueta: 'Vencidas', icono: 'ri-alarm-warning-line' },
  { id: 'vigentes', etiqueta: 'Vigentes', icono: 'ri-calendar-check-line' },
  { id: 'sin_fecha', etiqueta: 'Sin fecha', icono: 'ri-calendar-close-line' },
];

const ordenes: Array<{ id: OrdenTareas; etiqueta: string }> = [
  { id: 'prioridad', etiqueta: 'Orden del tablero' },
  { id: 'fecha_asc', etiqueta: 'Fecha límite: más próxima' },
  { id: 'fecha_desc', etiqueta: 'Fecha límite: más lejana' },
  { id: 'recientes', etiqueta: 'Creadas recientemente' },
];

/** Fecha de hoy en formato YYYY-MM-DD, con la zona horaria del navegador. */
function fechaDeHoy(): string {
  const ahora = new Date();
  return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;
}

/** Una tarea está vencida cuando pasó su fecha límite y todavía no se completó. */
function estaVencida(tarea: TareaFila, hoy: string): boolean {
  const fecha = tarea.fechaLimite;
  return fecha !== null && fecha !== '' && fecha < hoy && tarea.estado !== 'hecho';
}

export default function AdminTareas() {
  const { perfil } = useAuth();
  const navegar = useNavigate();
  const [parametros, setParametros] = useSearchParams();
  const hoy = fechaDeHoy();
  const [filas, setFilas] = useState<TareaFila[]>([]);
  const [comites, setComites] = useState<ComiteFila[]>([]);
  const [perfiles, setPerfiles] = useState<PerfilAdmin[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [filtroComite, setFiltroComite] = useState('todos');
  const [filtroPrioridad, setFiltroPrioridad] = useState<'todas' | PrioridadTarea>('todas');
  const [filtroVencimiento, setFiltroVencimiento] = useState<FiltroVencimiento>('todas');
  const [orden, setOrden] = useState<OrdenTareas>('prioridad');
  const [busqueda, setBusqueda] = useState('');
  // Ruta desde donde se abrió la tarea (por ejemplo, la pestaña de acuerdos).
  const [origen, setOrigen] = useState<string | null>(null);

  const [arrastrando, setArrastrando] = useState<string | null>(null);
  const [columnaSobre, setColumnaSobre] = useState<EstadoTarea | null>(null);

  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [editando, setEditando] = useState<TareaFila | null>(null);
  const [estadoInicial, setEstadoInicial] = useState<EstadoTarea>('pendiente');
  const [detalle, setDetalle] = useState<TareaFila | null>(null);
  const [paraEliminar, setParaEliminar] = useState<TareaFila | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      const tareas = await listarTareas();
      setFilas(tareas);
      // Si el detalle está abierto, lo actualizamos con los datos recién leídos.
      setDetalle((actual) => (actual ? tareas.find((tarea) => tarea.id === actual.id) ?? actual : actual));
    } catch (errorCapturado) {
      console.error(errorCapturado);
      const detalle = errorCapturado instanceof Error ? errorCapturado.message : '';
      setError(
        detalle
          ? `No pudimos cargar el backlog de tareas (${detalle}).`
          : 'No pudimos cargar el backlog de tareas.',
      );
      setCargando(false);
      return;
    }

    // Los catálogos (comités y personas) son auxiliares: si fallan, el tablero igual abre.
    const [listaComites, listaPerfiles] = await Promise.all([
      listarComites().catch((fallo) => {
        console.warn('No se pudieron cargar los comités', fallo);
        return [] as ComiteFila[];
      }),
      listarPerfilesAdmin().catch((fallo) => {
        console.warn('No se pudieron cargar los perfiles', fallo);
        return [] as PerfilAdmin[];
      }),
    ]);
    setComites(listaComites);
    setPerfiles(listaPerfiles);
    setCargando(false);
  };

  useEffect(() => {
    void cargar();
  }, []);

  // Permite llegar desde un acuerdo y abrir la tarea ya abierta: /admin/tareas?tarea=<id>&volver=<ruta>
  useEffect(() => {
    const volver = parametros.get('volver');
    if (volver) setOrigen(volver);
    const tareaSolicitada = parametros.get('tarea');
    if (!tareaSolicitada || filas.length === 0) return;
    const encontrada = filas.find((fila) => fila.id === tareaSolicitada);
    if (!encontrada) return;
    setDetalle(encontrada);
    const siguiente = new URLSearchParams(parametros);
    siguiente.delete('tarea');
    siguiente.delete('volver');
    setParametros(siguiente, { replace: true });
  }, [parametros, filas, setParametros]);

  const volverAlOrigen = () => {
    if (!origen) return;
    const destino = origen;
    setOrigen(null);
    navegar(destino);
  };

  const cerrarDetalle = () => {
    setDetalle(null);
    volverAlOrigen();
  };

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    const filtradas = filas.filter((fila) => {
      const coincideComite = filtroComite === 'todos' || fila.comiteId === filtroComite;
      const coincidePrioridad = filtroPrioridad === 'todas' || fila.prioridad === filtroPrioridad;
      const coincideTexto = texto === '' || fila.titulo.toLowerCase().includes(texto) || fila.responsableNombre.toLowerCase().includes(texto);
      const conFecha = Boolean(fila.fechaLimite);
      const coincideVencimiento =
        filtroVencimiento === 'todas'
          ? true
          : filtroVencimiento === 'vencidas'
            ? estaVencida(fila, hoy)
            : filtroVencimiento === 'vigentes'
              ? conFecha && !estaVencida(fila, hoy)
              : !conFecha;
      return coincideComite && coincidePrioridad && coincideTexto && coincideVencimiento;
    });

    const ordenadas = [...filtradas];
    if (orden === 'fecha_asc') {
      ordenadas.sort((a, b) => (a.fechaLimite ?? '9999-12-31').localeCompare(b.fechaLimite ?? '9999-12-31'));
    } else if (orden === 'fecha_desc') {
      ordenadas.sort((a, b) => (b.fechaLimite ?? '0000-01-01').localeCompare(a.fechaLimite ?? '0000-01-01'));
    } else if (orden === 'recientes') {
      ordenadas.sort((a, b) => b.creadoEn.localeCompare(a.creadoEn));
    }
    return ordenadas;
  }, [filas, filtroComite, filtroPrioridad, filtroVencimiento, orden, busqueda, hoy]);

  const conteosFecha = useMemo(() => {
    const conteo = { todas: filas.length, vencidas: 0, vigentes: 0, sin_fecha: 0 };
    filas.forEach((fila) => {
      if (!fila.fechaLimite) {
        conteo.sin_fecha += 1;
        return;
      }
      if (estaVencida(fila, hoy)) conteo.vencidas += 1;
      else conteo.vigentes += 1;
    });
    return conteo;
  }, [filas, hoy]);

  const porColumna = (estado: EstadoTarea) => visibles.filter((tarea) => tarea.estado === estado);

  const soltar = async (estado: EstadoTarea) => {
    setColumnaSobre(null);
    if (!arrastrando) return;
    const tarea = filas.find((fila) => fila.id === arrastrando);
    setArrastrando(null);
    if (!tarea || tarea.estado === estado) return;

    setFilas((actuales) => actuales.map((fila) => (fila.id === tarea.id ? { ...fila, estado } : fila)));
    try {
      await moverTarea(tarea.id, estado, Date.now() % 100000);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos mover la tarea. Se restauró el estado anterior.');
      await cargar();
    }
  };

  const abrirNuevo = (estado: EstadoTarea = 'pendiente') => {
    setEditando(null);
    setEstadoInicial(estado);
    setFormularioAbierto(true);
  };

  const abrirEdicion = (tarea: TareaFila) => {
    setDetalle(null);
    setEditando(tarea);
    setEstadoInicial(tarea.estado);
    setFormularioAbierto(true);
  };

  const confirmarEliminar = async () => {
    if (!paraEliminar) return;
    setEliminando(true);
    try {
      await eliminarTarea(paraEliminar.id);
      setParaEliminar(null);
      setDetalle(null);
      await cargar();
      volverAlOrigen();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos eliminar la tarea.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Backlog de tareas"
        descripcion="Arrastrá las tarjetas entre columnas para actualizar el estado. Cada cambio queda en el historial."
        acciones={
          <BotonPrimario type="button" icono="ri-add-line" onClick={() => abrirNuevo()}>
            Nueva tarea
          </BotonPrimario>
        }
      />

      {origen ? (
        <div className="flex flex-col gap-2 rounded-xl border border-primary-200 bg-primary-50 px-3.5 py-2.5 text-xs font-semibold text-primary-900 sm:flex-row sm:items-center">
          <span className="flex items-center gap-1.5">
            <i className="ri-arrow-left-line text-sm" aria-hidden="true" />
            Abriste esta tarea desde los acuerdos. Al cerrarla volvés al mismo lugar donde estabas.
          </span>
          <button
            type="button"
            onClick={volverAlOrigen}
            className="flex cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full bg-primary-600 px-3 py-1.5 text-[11px] font-bold text-background-50 hover:bg-primary-700 sm:ml-auto"
          >
            <i className="ri-arrow-go-back-line text-sm" aria-hidden="true" />
            Volver ahora
          </button>
        </div>
      ) : null}

      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="relative w-full lg:w-64">
          <i className="ri-search-line pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground-400" aria-hidden="true" />
          <input
            type="search"
            value={busqueda}
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Buscar tarea o responsable…"
            className="w-full box-border rounded-full border-2 border-foreground-950/10 bg-background-50 py-2 pl-9 pr-3 text-sm text-foreground-900 outline-none focus:border-primary-500"
          />
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:w-auto">
          <Selector value={filtroComite} onChange={(evento) => setFiltroComite(evento.target.value)} className="!bg-background-50">
            <option value="todos">Todos los comités</option>
            {comites.map((comite) => (
              <option key={comite.id} value={comite.id}>{comite.nombre}</option>
            ))}
          </Selector>
          <Selector value={filtroPrioridad} onChange={(evento) => setFiltroPrioridad(evento.target.value as 'todas' | PrioridadTarea)} className="!bg-background-50">
            {prioridades.map((prioridad) => (
              <option key={prioridad.id} value={prioridad.id}>{prioridad.etiqueta}</option>
            ))}
          </Selector>
        </div>
        <span className="text-xs font-semibold text-foreground-500 lg:ml-auto">{visibles.length} tareas en el tablero</span>
      </div>

      <div className="flex flex-col gap-2.5 rounded-xl border border-foreground-950/10 bg-background-50 p-2.5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {filtrosVencimiento.map((opcion) => {
            const activo = filtroVencimiento === opcion.id;
            return (
              <button
                key={opcion.id}
                type="button"
                onClick={() => setFiltroVencimiento(opcion.id)}
                aria-pressed={activo}
                className={`flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                  activo ? 'bg-foreground-950 text-background-50' : 'bg-background-100 text-foreground-600 hover:bg-background-200'
                }`}
              >
                <i className={`${opcion.icono} text-sm`} aria-hidden="true" />
                {opcion.etiqueta}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${activo ? 'bg-background-50/20 text-background-50' : 'bg-background-50 text-foreground-600'}`}>
                  {conteosFecha[opcion.id]}
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5 sm:ml-auto">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-background-100 text-foreground-600">
            <i className="ri-sort-desc text-sm" aria-hidden="true" />
          </span>
          <Selector value={orden} onChange={(evento) => setOrden(evento.target.value as OrdenTareas)} className="!bg-background-100">
            {ordenes.map((opcion) => (
              <option key={opcion.id} value={opcion.id}>{opcion.etiqueta}</option>
            ))}
          </Selector>
        </div>
      </div>

      {error ? <AvisoError mensaje={error} onReintentar={() => void cargar()} /> : null}

      {cargando ? (
        <Cargando texto="Cargando el tablero…" />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {columnas.map((columna) => {
            const tareas = porColumna(columna.id);
            const sobre = columnaSobre === columna.id;
            return (
              <section
                key={columna.id}
                onDragOver={(evento) => {
                  evento.preventDefault();
                  setColumnaSobre(columna.id);
                }}
                onDragLeave={() => setColumnaSobre((actual) => (actual === columna.id ? null : actual))}
                onDrop={() => void soltar(columna.id)}
                className={`flex min-h-[220px] flex-col rounded-card border-2 p-2.5 transition-colors ${
                  sobre ? 'border-primary-400 bg-primary-50' : 'border-transparent bg-background-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2 px-1.5 py-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`flex h-6 w-6 items-center justify-center rounded-md ${columna.color}`}>
                      <i className={`${columna.icono} text-xs`} aria-hidden="true" />
                    </span>
                    <h2 className="text-xs font-bold uppercase tracking-[0.06em] text-foreground-700">{columna.etiqueta}</h2>
                    <span className="rounded-full bg-background-50 px-1.5 py-0.5 text-[10px] font-bold text-foreground-500">{tareas.length}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => abrirNuevo(columna.id)}
                    aria-label={`Nueva tarea en ${columna.etiqueta}`}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-foreground-500 hover:bg-background-50 hover:text-primary-700"
                  >
                    <i className="ri-add-line text-sm" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-1.5 flex flex-1 flex-col gap-2">
                  {tareas.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-foreground-950/10 px-2 py-6 text-center text-[11px] text-foreground-400">Sin tareas</p>
                  ) : (
                    tareas.map((tarea) => (
                      <article
                        key={tarea.id}
                        draggable
                        onDragStart={() => setArrastrando(tarea.id)}
                        onDragEnd={() => {
                          setArrastrando(null);
                          setColumnaSobre(null);
                        }}
                        onClick={() => setDetalle(tarea)}
                        className={`cursor-grab rounded-xl border border-foreground-950/10 bg-background-50 p-3 shadow-soft transition-all active:cursor-grabbing ${
                          arrastrando === tarea.id ? 'opacity-50' : 'hover:-translate-y-0.5 hover:border-primary-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-400">{tarea.codigo}</p>
                          <EtiquetaEstado estado={tarea.prioridad} />
                        </div>
                        <h3 className="mt-1 text-sm font-bold leading-snug text-foreground-950">{tarea.titulo}</h3>
                        <p className="mt-1 truncate text-[11px] text-foreground-500">{tarea.comiteNombre}</p>
                        {tarea.fechaLimite ? (
                          <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-foreground-500">
                            <i className="ri-calendar-line text-xs" aria-hidden="true" />
                            {formatFechaCorta(tarea.fechaLimite)}
                          </p>
                        ) : null}
                        {estaVencida(tarea, hoy) ? (
                          <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-secondary-100 px-2 py-0.5 text-[10px] font-bold text-secondary-900">
                            <i className="ri-alarm-warning-line text-xs" aria-hidden="true" />
                            Vencida
                          </p>
                        ) : null}
                        <div className="mt-2 flex items-center justify-between border-t border-foreground-950/5 pt-2">
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-foreground-500">
                            <i className="ri-chat-3-line text-xs" aria-hidden="true" />
                            {tarea.comentarios}
                          </span>
                          <div className="flex items-center" title={tarea.responsableNombre}>
                            {tarea.responsables.length === 0 ? (
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-background-200 text-foreground-500">
                                <i className="ri-user-line text-[10px]" aria-hidden="true" />
                              </span>
                            ) : (
                              <>
                                {tarea.responsables.slice(0, 3).map((persona, indice) => (
                                  <span
                                    key={persona.id}
                                    className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-100 text-[9px] font-extrabold text-accent-900 ring-2 ring-background-50"
                                    style={{ marginLeft: indice === 0 ? 0 : -6 }}
                                  >
                                    {inicialesDe(persona.nombre)}
                                  </span>
                                ))}
                                {tarea.responsables.length > 3 ? (
                                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-background-200 text-[9px] font-extrabold text-foreground-700 ring-2 ring-background-50" style={{ marginLeft: -6 }}>
                                    +{tarea.responsables.length - 3}
                                  </span>
                                ) : null}
                              </>
                            )}
                          </div>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <TareaFormulario
        abierto={formularioAbierto}
        tarea={editando}
        comites={comites}
        perfiles={perfiles}
        estadoInicial={estadoInicial}
        onClose={() => setFormularioAbierto(false)}
        onGuardado={async () => {
          await cargar();
          // Si veníamos de los acuerdos y guardamos la edición, volvemos al punto de partida.
          if (editando) volverAlOrigen();
        }}
      />

      <TareaDetalle
        tarea={detalle}
        perfilId={perfil?.id ?? null}
        onClose={cerrarDetalle}
        onEditar={abrirEdicion}
        onEliminar={(tarea) => setParaEliminar(tarea)}
        onActualizado={cargar}
      />

      <Confirmacion
        abierto={paraEliminar !== null}
        titulo="Eliminar tarea"
        mensaje={`¿Confirmás que querés eliminar "${paraEliminar?.titulo ?? ''}"? También se eliminarán sus comentarios e historial.`}
        cargando={eliminando}
        onConfirmar={() => void confirmarEliminar()}
        onCancelar={() => setParaEliminar(null)}
      />
    </div>
  );
}