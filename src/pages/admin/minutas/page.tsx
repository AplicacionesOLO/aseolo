import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { formatFechaLarga } from '@/lib/format';
import { listarComites, listarPerfilesAdmin, type ComiteFila, type PerfilAdmin } from '@/services/adminOrganizacionService';
import {
  listarMinutasJunta,
  obtenerSesionDetalle,
  type MinutaListado,
  type SesionDetalle,
} from '@/services/adminSesionesService';
import {
  AvisoError,
  Cargando,
  EncabezadoPagina,
  EstadoVacio,
  EtiquetaEstado,
  TarjetaMetrica,
} from '@/pages/admin/components/ui';
import MinutaPanel from '@/pages/admin/sesiones/components/MinutaPanel';
import AcuerdosPanel from '@/pages/admin/sesiones/components/AcuerdosPanel';
import ActaPanel from '@/pages/admin/sesiones/components/ActaPanel';
import { listarResumenActas, type ActaResumen } from '@/services/adminActasService';

type FiltroMinuta = 'todas' | 'aprobadas' | 'redaccion' | 'sin';

const filtros: Array<{ id: FiltroMinuta; etiqueta: string }> = [
  { id: 'todas', etiqueta: 'Todas' },
  { id: 'aprobadas', etiqueta: 'Aprobadas' },
  { id: 'redaccion', etiqueta: 'En redacción' },
  { id: 'sin', etiqueta: 'Sin redactar' },
];

function estadoDeMinuta(fila: MinutaListado): { texto: string; estado: string } {
  if (fila.aprobada) return { texto: 'Aprobada', estado: 'aprobada' };
  if (fila.extracto) return { texto: 'En redacción', estado: 'en_curso' };
  return { texto: 'Sin redactar', estado: 'pendiente' };
}

export default function AdminMinutas() {
  const { perfil } = useAuth();
  const [parametros, setParametros] = useSearchParams();

  const [filas, setFilas] = useState<MinutaListado[]>([]);
  const [perfiles, setPerfiles] = useState<PerfilAdmin[]>([]);
  const [comites, setComites] = useState<ComiteFila[]>([]);
  const [detalle, setDetalle] = useState<SesionDetalle | null>(null);
  const [actas, setActas] = useState<Record<string, ActaResumen>>({});
  const [cargando, setCargando] = useState(true);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [error, setError] = useState('');
  const [pestanaFija, setPestanaFija] = useState<'minuta' | 'acuerdos' | 'acta'>('minuta');
  const [filtro, setFiltro] = useState<FiltroMinuta>('todas');

  const pestanaSolicitada = parametros.get('pestana');
  // La pestaña vive en la dirección para poder volver exactamente al mismo lugar.
  const pestana: 'minuta' | 'acuerdos' | 'acta' =
    pestanaSolicitada === 'acuerdos' || pestanaSolicitada === 'acta' ? pestanaSolicitada : pestanaFija;
  const cambiarPestana = (nueva: 'minuta' | 'acuerdos' | 'acta') => {
    setPestanaFija(nueva);
    const siguiente = new URLSearchParams(parametros);
    if (nueva === 'minuta') siguiente.delete('pestana');
    else siguiente.set('pestana', nueva);
    setParametros(siguiente, { replace: true });
  };

  const seleccionadaId = parametros.get('sesion') ?? filas[0]?.sesion.id ?? '';

  const cargarLista = useCallback(async () => {
    try {
      const [lista, listaPerfiles, listaComites] = await Promise.all([
        listarMinutasJunta(),
        listarPerfilesAdmin(),
        listarComites(),
      ]);
      setFilas(lista);
      setPerfiles(listaPerfiles);
      setComites(listaComites);
      setActas(await listarResumenActas(lista.map((fila) => fila.sesion.id)));
      setError('');
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar las minutas. Revisá tu conexión e intentá de nuevo.');
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    (async () => {
      setCargando(true);
      await cargarLista();
      if (vigente) setCargando(false);
    })();
    return () => {
      vigente = false;
    };
  }, [cargarLista]);

  useEffect(() => {
    if (!seleccionadaId) {
      setDetalle(null);
      return;
    }
    let vigente = true;
    (async () => {
      setCargandoDetalle(true);
      try {
        const resultado = await obtenerSesionDetalle(seleccionadaId);
        if (vigente) setDetalle(resultado);
      } catch (errorCapturado) {
        console.error(errorCapturado);
        if (vigente) setError('No pudimos abrir la minuta seleccionada.');
      } finally {
        if (vigente) setCargandoDetalle(false);
      }
    })();
    return () => {
      vigente = false;
    };
  }, [seleccionadaId]);

  const visibles = useMemo(() => {
    if (filtro === 'todas') return filas;
    if (filtro === 'aprobadas') return filas.filter((fila) => fila.aprobada);
    if (filtro === 'redaccion') return filas.filter((fila) => !fila.aprobada && fila.extracto !== '');
    return filas.filter((fila) => !fila.aprobada && fila.extracto === '');
  }, [filas, filtro]);

  const metricas = useMemo(() => {
    const aprobadas = filas.filter((fila) => fila.aprobada).length;
    const pendientes = filas.filter((fila) => !fila.aprobada).length;
    const acuerdos = filas.reduce((total, fila) => total + fila.acuerdosTotal, 0);
    const tareas = filas.reduce((total, fila) => total + fila.acuerdosConTarea, 0);
    return { aprobadas, pendientes, acuerdos, tareas };
  }, [filas]);

  const seleccionar = (id: string) => {
    const siguiente = new URLSearchParams(parametros);
    siguiente.set('sesion', id);
    siguiente.delete('pestana');
    setParametros(siguiente, { replace: true });
    setPestanaFija('minuta');
  };

  const refrescar = useCallback(async () => {
    await cargarLista();
    if (seleccionadaId) {
      try {
        setDetalle(await obtenerSesionDetalle(seleccionadaId));
      } catch (errorCapturado) {
        console.error(errorCapturado);
      }
    }
  }, [cargarLista, seleccionadaId]);

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Minutas de Junta Directiva"
        descripcion="Redactá y aprobá el acta de cada reunión, revisá los acuerdos y convertí los compromisos en tareas del equipo."
        acciones={
          <>
            <Link
              to="/admin/tareas"
              className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-foreground-950/10 px-4 py-2.5 text-sm font-bold text-foreground-800 transition-colors hover:border-primary-400 hover:text-primary-800"
            >
              <i className="ri-layout-column-line text-base" aria-hidden="true" />
              Ver tareas
            </Link>
            <Link
              to="/admin/sesiones"
              className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-background-50 transition-colors hover:bg-primary-700"
            >
              <i className="ri-calendar-event-line text-base" aria-hidden="true" />
              Ir a sesiones
            </Link>
          </>
        }
      />

      {error ? <AvisoError mensaje={error} /> : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <TarjetaMetrica etiqueta="Reuniones de junta" valor={String(filas.length)} icono="ri-team-line" tono="primary" />
        <TarjetaMetrica etiqueta="Minutas aprobadas" valor={String(metricas.aprobadas)} detalle={`${metricas.pendientes} por cerrar`} icono="ri-check-double-line" tono="accent" />
        <TarjetaMetrica etiqueta="Acuerdos registrados" valor={String(metricas.acuerdos)} icono="ri-file-text-line" tono="secondary" />
        <TarjetaMetrica etiqueta="Tareas generadas" valor={String(metricas.tareas)} detalle="Desde acuerdos de junta" icono="ri-todo-line" tono="foreground" />
      </div>

      {cargando ? (
        <Cargando texto="Cargando minutas…" />
      ) : filas.length === 0 ? (
        <EstadoVacio
          titulo="Aún no hay reuniones de Junta Directiva"
          mensaje="Creá una sesión de tipo Junta directiva y su minuta aparecerá acá automáticamente."
          icono="ri-book-open-line"
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {filtros.map((opcion) => (
                <button
                  key={opcion.id}
                  type="button"
                  onClick={() => setFiltro(opcion.id)}
                  className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                    filtro === opcion.id
                      ? 'bg-foreground-950 text-background-50'
                      : 'bg-background-50 text-foreground-600 hover:bg-background-200'
                  }`}
                >
                  {opcion.etiqueta}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {visibles.length === 0 ? (
                <p className="rounded-xl border border-dashed border-foreground-950/15 bg-background-50 px-3 py-6 text-center text-xs text-foreground-500">
                  No hay minutas en este filtro.
                </p>
              ) : (
                visibles.map((fila) => {
                  const estado = estadoDeMinuta(fila);
                  const activa = fila.sesion.id === seleccionadaId;
                  return (
                    <button
                      key={fila.sesion.id}
                      type="button"
                      onClick={() => seleccionar(fila.sesion.id)}
                      aria-pressed={activa}
                      className={`w-full cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                        activa
                          ? 'border-primary-400 bg-primary-50'
                          : 'border-foreground-950/10 bg-background-50 hover:border-primary-300 hover:bg-background-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <EtiquetaEstado estado={estado.estado} textoPersonalizado={estado.texto} />
                        <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-400">v{fila.version}</span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-foreground-950">{fila.sesion.titulo}</p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-foreground-500">
                        <i className="ri-calendar-line text-xs" aria-hidden="true" />
                        {formatFechaLarga(fila.sesion.fecha)}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                        <span className="rounded-full bg-background-200 px-2 py-0.5 text-foreground-700">
                          {fila.acuerdosTotal} acuerdos
                        </span>
                        <span className="rounded-full bg-accent-100 px-2 py-0.5 text-accent-900">
                          {fila.acuerdosConTarea} en tareas
                        </span>
                        {actas[fila.sesion.id] ? (
                          <span className="rounded-full bg-primary-100 px-2 py-0.5 text-primary-800">Acta {actas[fila.sesion.id].numero}</span>
                        ) : null}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <section className="min-w-0 space-y-4">
            {!detalle ? (
              cargandoDetalle ? (
                <Cargando texto="Abriendo la minuta…" />
              ) : (
                <EstadoVacio titulo="Seleccioná una minuta" mensaje="Elegí una reunión de la lista para redactar el acta." icono="ri-book-open-line" />
              )
            ) : (
              <>
                <div className="rounded-card border border-foreground-950/10 bg-background-50 p-4 shadow-soft md:p-5">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <h2 className="font-heading text-lg font-extrabold leading-snug text-foreground-950 md:text-xl">{detalle.sesion.titulo}</h2>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-foreground-500">
                        <span className="flex items-center gap-1">
                          <i className="ri-calendar-line text-xs" aria-hidden="true" />
                          {formatFechaLarga(detalle.sesion.fecha)}
                        </span>
                        {detalle.sesion.horaInicio ? (
                          <span className="flex items-center gap-1">
                            <i className="ri-time-line text-xs" aria-hidden="true" />
                            {detalle.sesion.horaInicio.slice(0, 5)}
                          </span>
                        ) : null}
                        {detalle.sesion.lugar ? (
                          <span className="flex items-center gap-1">
                            <i className="ri-map-pin-line text-xs" aria-hidden="true" />
                            {detalle.sesion.lugar}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <Link
                      to={`/admin/sesiones/${detalle.sesion.id}`}
                      className="flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-background-100 px-3 py-1.5 text-[11px] font-bold text-foreground-700 hover:bg-background-200"
                    >
                      <i className="ri-external-link-line text-sm" aria-hidden="true" />
                      Abrir sesión completa
                    </Link>
                  </div>
                </div>

                <div className="flex w-full gap-1 rounded-full border border-foreground-950/10 bg-background-50 p-1">
                  {([
                    { id: 'minuta', etiqueta: 'Minuta', icono: 'ri-book-open-line', contador: undefined },
                    { id: 'acuerdos', etiqueta: 'Acuerdos', icono: 'ri-file-text-line', contador: detalle.acuerdos.length },
                    { id: 'acta', etiqueta: 'Acta', icono: 'ri-file-word-line', contador: undefined },
                  ] as Array<{ id: 'minuta' | 'acuerdos' | 'acta'; etiqueta: string; icono: string; contador?: number }>).map((opcion) => (
                    <button
                      key={opcion.id}
                      type="button"
                      onClick={() => cambiarPestana(opcion.id)}
                      aria-pressed={pestana === opcion.id}
                      className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                        pestana === opcion.id
                          ? 'bg-foreground-950 text-background-50'
                          : 'text-foreground-600 hover:bg-background-100 hover:text-foreground-900'
                      }`}
                    >
                      <i className={`${opcion.icono} text-sm`} aria-hidden="true" />
                      {opcion.etiqueta}
                      {typeof opcion.contador === 'number' ? (
                        <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] ${pestana === opcion.id ? 'bg-background-50/20' : 'bg-background-200 text-foreground-700'}`}>
                          {opcion.contador}
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>

                <div className="rounded-card border border-foreground-950/10 bg-background-50 p-4 shadow-soft md:p-5">
                  {pestana === 'minuta' ? (
                    <MinutaPanel
                      sesion={detalle.sesion}
                      minuta={detalle.minuta}
                      puntos={detalle.puntos}
                      asistentes={detalle.asistentes}
                      acuerdos={detalle.acuerdos}
                      perfilId={perfil?.id ?? null}
                      onRefresh={refrescar}
                    />
                  ) : null}
                  {pestana === 'acuerdos' ? (
                    <AcuerdosPanel
                      sesionId={detalle.sesion.id}
                      acuerdos={detalle.acuerdos}
                      puntos={detalle.puntos}
                      comites={comites}
                      perfiles={perfiles}
                      onRefresh={refrescar}
                    />
                  ) : null}
                  {pestana === 'acta' ? (
                    <ActaPanel
                      sesion={detalle.sesion}
                      puntos={detalle.puntos}
                      asistentes={detalle.asistentes}
                      acuerdos={detalle.acuerdos}
                      minuta={detalle.minuta}
                      perfilId={perfil?.id ?? null}
                      onRefresh={refrescar}
                    />
                  ) : null}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}