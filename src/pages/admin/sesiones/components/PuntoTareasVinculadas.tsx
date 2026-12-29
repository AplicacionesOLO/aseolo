import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Modal from '@/components/base/Modal';
import { formatFechaCorta } from '@/lib/format';
import {
  vincularTareasAPunto,
  desvincularTareaDePunto,
  type TareaFila,
} from '@/services/adminTareasService';
import type { AcuerdoTareaResumen } from '@/services/adminSesionesService';
import { AvisoError, BotonPrimario, BotonSecundario, EtiquetaEstado } from '@/pages/admin/components/ui';

const etiquetasEstado: Record<string, string> = {
  pendiente: 'Pendiente',
  en_progreso: 'En progreso',
  bloqueado: 'Bloqueado',
  hecho: 'Hecho',
};

function avatarIniciales(nombre: string): string {
  return nombre
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte.charAt(0).toUpperCase())
    .join('');
}

/** Muestra, dentro de un punto de la agenda, las tareas que se le vincularon y las que vienen de sus acuerdos. */
export default function PuntoTareasVinculadas({
  puntoId,
  tareas,
  tareasDeAcuerdos,
  vinculadas,
  vinculadasEnSesion,
  onCambio,
}: {
  puntoId: string;
  tareas: TareaFila[];
  tareasDeAcuerdos: AcuerdoTareaResumen[];
  vinculadas: string[];
  vinculadasEnSesion: Record<string, string[]>;
  onCambio: () => Promise<void>;
}) {
  const ubicacion = useLocation();
  const [modalAbierto, setModalAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [mostrarVinculadasEnSesion, setMostrarVinculadasEnSesion] = useState(false);
  const [seleccionadas, setSeleccionadas] = useState<string[]>([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  // Ruta de vuelta: el punto de la agenda desde donde se abrió la tarea.
  const volver = encodeURIComponent(`${ubicacion.pathname}${ubicacion.search}#punto-${puntoId}`);

  const manuales = useMemo(
    () =>
      vinculadas
        .map((id) => tareas.find((tarea) => tarea.id === id))
        .filter((tarea): tarea is TareaFila => Boolean(tarea)),
    [vinculadas, tareas],
  );

  const desdeAcuerdos = useMemo(
    () => tareasDeAcuerdos.filter((tarea) => !vinculadas.includes(tarea.id)),
    [tareasDeAcuerdos, vinculadas],
  );

  const derivadas = useMemo(() => new Set(tareasDeAcuerdos.map((tarea) => tarea.id)), [tareasDeAcuerdos]);

  // Tareas que todavía no están en la agenda de la reunión (ni acá ni en otro punto).
  const ocultasPorVinculo = useMemo(
    () =>
      tareas.filter(
        (tarea) =>
          Boolean(vinculadasEnSesion[tarea.id]) && !vinculadas.includes(tarea.id) && !derivadas.has(tarea.id),
      ).length,
    [tareas, vinculadasEnSesion, vinculadas, derivadas],
  );

  const disponibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return tareas
      .filter((tarea) => !vinculadas.includes(tarea.id) && !derivadas.has(tarea.id))
      .filter((tarea) => mostrarVinculadasEnSesion || !vinculadasEnSesion[tarea.id])
      .filter(
        (tarea) =>
          texto === '' ||
          tarea.titulo.toLowerCase().includes(texto) ||
          tarea.codigo.toLowerCase().includes(texto) ||
          tarea.comiteNombre.toLowerCase().includes(texto) ||
          tarea.responsableNombre.toLowerCase().includes(texto),
      );
  }, [tareas, vinculadas, vinculadasEnSesion, derivadas, busqueda, mostrarVinculadasEnSesion]);

  const abrirModal = () => {
    setSeleccionadas([]);
    setBusqueda('');
    setMostrarVinculadasEnSesion(false);
    setError('');
    setModalAbierto(true);
  };

  const alternarSeleccion = (tareaId: string) => {
    setSeleccionadas((actual) =>
      actual.includes(tareaId) ? actual.filter((id) => id !== tareaId) : [...actual, tareaId],
    );
  };

  const guardarVinculos = async () => {
    if (seleccionadas.length === 0) return;
    setGuardando(true);
    setError('');
    try {
      await vincularTareasAPunto(puntoId, seleccionadas);
      await onCambio();
      setModalAbierto(false);
      setSeleccionadas([]);
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos vincular las tareas. Intentá de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  const quitar = async (tareaId: string) => {
    setError('');
    try {
      await desvincularTareaDePunto(puntoId, tareaId);
      await onCambio();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos quitar la tarea de este punto.');
    }
  };

  const total = manuales.length + desdeAcuerdos.length;

  return (
    <div className="mt-3 rounded-xl border border-primary-200 bg-primary-50/60 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-primary-900">
          <i className="ri-checkbox-multiple-line text-sm" aria-hidden="true" />
          Tareas relacionadas
          <span className="rounded-full bg-background-50 px-1.5 py-0.5 text-[10px] font-bold text-primary-800">{total}</span>
        </span>
        <button
          type="button"
          onClick={abrirModal}
          className="ml-auto flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-background-50 px-3 py-1.5 text-[11px] font-bold text-primary-800 transition-colors hover:bg-primary-100"
        >
          <i className="ri-link text-sm" aria-hidden="true" />
          Vincular tarea
        </button>
      </div>

      {error ? <div className="mt-2"><AvisoError mensaje={error} /></div> : null}

      {total === 0 ? (
        <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-background-50 px-2.5 py-2 text-[11px] leading-snug text-foreground-600">
          <i className="ri-information-line mt-0.5 text-sm text-primary-600" aria-hidden="true" />
          Este punto todavía no tiene tareas. Podés vincular una existente o crear una tarea desde un acuerdo.
        </p>
      ) : null}

      {manuales.length > 0 ? (
        <ul className="mt-2 space-y-1.5">
          {manuales.map((tarea) => (
            <li key={tarea.id} className="flex items-start gap-2 rounded-lg border border-foreground-950/10 bg-background-50 px-2.5 py-2">
              <i className="ri-todo-line mt-0.5 text-sm text-primary-700" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-xs font-bold leading-snug text-foreground-950">{tarea.titulo}</p>
                  <EtiquetaEstado estado={tarea.estado} textoPersonalizado={etiquetasEstado[tarea.estado]} />
                </div>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-semibold text-foreground-500">
                  <span className="flex items-center gap-1">
                    <i className="ri-team-line text-[11px]" aria-hidden="true" />
                    {tarea.comiteNombre}
                  </span>
                  <span className="flex items-center gap-1">
                    <i className="ri-user-line text-[11px]" aria-hidden="true" />
                    {tarea.responsableNombre}
                  </span>
                  {tarea.fechaLimite ? (
                    <span className="flex items-center gap-1">
                      <i className="ri-calendar-line text-[11px]" aria-hidden="true" />
                      {formatFechaCorta(tarea.fechaLimite)}
                    </span>
                  ) : null}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <Link
                  to={`/admin/tareas?tarea=${tarea.id}&volver=${volver}`}
                  title="Abrir la tarea"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-primary-100 hover:text-primary-800"
                >
                  <i className="ri-arrow-right-up-line text-sm" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => void quitar(tarea.id)}
                  title="Quitar de este punto"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-foreground-500 hover:bg-secondary-100 hover:text-secondary-800"
                >
                  <i className="ri-close-line text-sm" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {desdeAcuerdos.length > 0 ? (
        <div className="mt-2">
          <p className="flex items-center gap-1.5 px-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-500">
            <i className="ri-file-text-line text-xs" aria-hidden="true" />
            Surgieron de acuerdos de este punto
          </p>
          <ul className="mt-1.5 space-y-1.5">
            {desdeAcuerdos.map((tarea) => (
              <li key={tarea.id} className="flex items-start gap-2 rounded-lg border border-foreground-950/10 bg-background-100 px-2.5 py-2">
                <i className="ri-arrow-right-line mt-0.5 text-sm text-foreground-500" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold leading-snug text-foreground-800">{tarea.titulo}</p>
                  <EtiquetaEstado estado={tarea.estado} textoPersonalizado={etiquetasEstado[tarea.estado] ?? tarea.estado} />
                </div>
                <Link
                  to={`/admin/tareas?tarea=${tarea.id}&volver=${volver}`}
                  title="Abrir la tarea"
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-primary-100 hover:text-primary-800"
                >
                  <i className="ri-arrow-right-up-line text-sm" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {total > 0 ? (
        <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-snug text-foreground-500">
          <i className="ri-arrow-go-back-line mt-0.5 text-[11px]" aria-hidden="true" />
          Si abrís una tarea, al cerrarla volvés a este mismo punto de la agenda.
        </p>
      ) : null}

      <Modal
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        title="Vincular tareas al punto"
        description="Elegí tareas ya existentes para tenerlas a mano cuando se trate este tema en la reunión."
        wide
      >
        <div className="space-y-3">
          {error ? <AvisoError mensaje={error} /> : null}
          <div className="relative">
            <i className="ri-search-line pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground-400" aria-hidden="true" />
            <input
              type="search"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar por título, comité o responsable…"
              className="w-full box-border rounded-full border-2 border-foreground-950/10 bg-background-100 py-2 pl-9 pr-3 text-sm text-foreground-900 outline-none focus:border-primary-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-background-100 px-3 py-2">
            <p className="flex items-start gap-1.5 text-[11px] font-semibold leading-snug text-foreground-600">
              <i className="ri-filter-3-line mt-0.5 text-xs text-primary-700" aria-hidden="true" />
              {mostrarVinculadasEnSesion
                ? 'Se ven todas las tareas, incluidas las que ya están en la agenda.'
                : 'Ves solo las tareas que faltan ubicar en la agenda de esta reunión.'}
            </p>
            {ocultasPorVinculo > 0 ? (
              <button
                type="button"
                onClick={() => setMostrarVinculadasEnSesion((actual) => !actual)}
                aria-pressed={mostrarVinculadasEnSesion}
                className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-background-50 px-2.5 py-1 text-[10px] font-bold text-foreground-700 transition-colors hover:bg-primary-100 hover:text-primary-900"
              >
                <i className={mostrarVinculadasEnSesion ? 'ri-eye-off-line text-xs' : 'ri-eye-line text-xs'} aria-hidden="true" />
                {mostrarVinculadasEnSesion
                  ? 'Ocultar las ya vinculadas'
                  : `Ver ${ocultasPorVinculo} ya vinculada${ocultasPorVinculo === 1 ? '' : 's'}`}
              </button>
            ) : null}
          </div>

          {disponibles.length === 0 ? (
            <p className="rounded-xl border-2 border-dashed border-foreground-950/10 px-4 py-8 text-center text-xs text-foreground-500">
              {tareas.length === 0
                ? 'Todavía no hay tareas creadas.'
                : ocultasPorVinculo > 0 && !mostrarVinculadasEnSesion
                  ? 'Este punto ya tiene todo lo que quedaba por ubicar. Si querés reutilizar una tarea de otro punto, tocá "Ver ya vinculadas".'
                  : 'No quedan tareas para vincular con esta búsqueda.'}
            </p>
          ) : (
            <ul className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
              {disponibles.map((tarea) => {
                const activa = seleccionadas.includes(tarea.id);
                const enOtrosPuntos = vinculadasEnSesion[tarea.id] ?? [];
                return (
                  <li key={tarea.id}>
                    <button
                      type="button"
                      onClick={() => alternarSeleccion(tarea.id)}
                      aria-pressed={activa}
                      className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border-2 px-3 py-2.5 text-left transition-colors ${
                        activa
                          ? 'border-primary-400 bg-primary-50'
                          : 'border-foreground-950/10 bg-background-50 hover:border-primary-200'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 ${
                          activa ? 'border-primary-600 bg-primary-600 text-background-50' : 'border-foreground-300 bg-background-50 text-transparent'
                        }`}
                      >
                        <i className="ri-check-line text-xs" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold leading-snug text-foreground-950">{tarea.titulo}</span>
                          <EtiquetaEstado estado={tarea.estado} textoPersonalizado={etiquetasEstado[tarea.estado]} />
                          {enOtrosPuntos.length > 0 ? (
                            <span
                              title={`Ya está en: ${enOtrosPuntos.join(', ')}`}
                              className="flex max-w-[200px] items-center gap-1 rounded-full bg-secondary-100 px-1.5 py-0.5 text-[9px] font-bold text-secondary-900"
                            >
                              <i className="ri-link-m shrink-0 text-[10px]" aria-hidden="true" />
                              <span className="truncate">
                                Ya en {enOtrosPuntos.length === 1 ? enOtrosPuntos[0] : `${enOtrosPuntos.length} puntos`}
                              </span>
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] font-semibold text-foreground-500">
                          <span>{tarea.codigo || 'Sin código'}</span>
                          <span className="flex items-center gap-1">
                            <i className="ri-team-line text-[11px]" aria-hidden="true" />
                            {tarea.comiteNombre}
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent-100 text-[8px] font-extrabold text-accent-900">
                              {avatarIniciales(tarea.responsableNombre)}
                            </span>
                            {tarea.responsableNombre}
                          </span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-3 sm:flex-row sm:items-center sm:justify-end">
            <span className="text-[11px] font-semibold text-foreground-500 sm:mr-auto">
              {seleccionadas.length === 0 ? 'Sin tareas seleccionadas' : `${seleccionadas.length} seleccionada${seleccionadas.length === 1 ? '' : 's'}`}
            </span>
            <BotonSecundario type="button" onClick={() => setModalAbierto(false)} disabled={guardando}>
              Cancelar
            </BotonSecundario>
            <BotonPrimario type="button" onClick={() => void guardarVinculos()} disabled={guardando || seleccionadas.length === 0} icono="ri-link">
              {guardando ? 'Vinculando…' : 'Vincular'}
            </BotonPrimario>
          </div>
        </div>
      </Modal>
    </div>
  );
}