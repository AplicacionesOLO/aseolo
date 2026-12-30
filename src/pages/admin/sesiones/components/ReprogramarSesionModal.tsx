import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '@/components/base/Modal';
import { formatFechaLarga } from '@/lib/format';
import {
  contarContenidoSesion,
  reprogramarSesion,
  type ContenidoSesion,
  type ResultadoReprogramacion,
  type SesionFila,
} from '@/services/adminSesionesService';
import { AvisoError, BotonPrimario, BotonSecundario, Campo, Entrada } from '@/pages/admin/components/ui';

const contenidoVacio: ContenidoSesion = { puntos: 0, asistentes: 0, acuerdos: 0, tareas: 0 };

const SUFIJO_REPROGRAMADA = '(reprogramada)';

function aFechaIso(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** Propone una fecha: una semana después de la original (o de hoy, si ya pasó). */
function fechaSugerida(fechaOriginal: string): string {
  const original = new Date(`${fechaOriginal}T00:00:00`);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const base = Number.isNaN(original.getTime()) || original < hoy ? hoy : original;
  const propuesta = new Date(base.getTime());
  propuesta.setDate(propuesta.getDate() + 7);
  return aFechaIso(propuesta);
}

function tituloSugerido(titulo: string): string {
  const limpio = titulo.replace(/\s*\(reprogramada\)\s*$/i, '').trim() || 'Sesión de Junta Directiva';
  return `${limpio} ${SUFIJO_REPROGRAMADA}`;
}

const plural = (cantidad: number, singular: string, pluralTexto: string) =>
  `${cantidad} ${cantidad === 1 ? singular : pluralTexto}`;

export default function ReprogramarSesionModal({
  abierto,
  origen,
  onCerrar,
  onTerminado,
}: {
  abierto: boolean;
  origen: SesionFila | null;
  onCerrar: () => void;
  onTerminado?: (destinoId: string) => void;
}) {
  const [titulo, setTitulo] = useState('');
  const [fecha, setFecha] = useState('');
  const [horaInicio, setHoraInicio] = useState('09:00');
  const [horaFin, setHoraFin] = useState('11:00');
  const [contenido, setContenido] = useState<ContenidoSesion>(contenidoVacio);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState<ResultadoReprogramacion | null>(null);

  const origenId = origen?.id ?? '';

  useEffect(() => {
    if (!abierto || !origen) return;
    const sesionOrigen = origen;
    let vigente = true;

    setTitulo(tituloSugerido(sesionOrigen.titulo));
    setFecha(fechaSugerida(sesionOrigen.fecha));
    setHoraInicio(sesionOrigen.horaInicio.slice(0, 5) || '09:00');
    setHoraFin(sesionOrigen.horaFin.slice(0, 5) || '11:00');
    setContenido(contenidoVacio);
    setError('');
    setResultado(null);
    setCargando(true);

    (async () => {
      try {
        const conteo = await contarContenidoSesion(sesionOrigen.id);
        if (vigente) setContenido(conteo);
      } catch (errorCapturado) {
        console.error(errorCapturado);
        if (vigente) setError('No pudimos leer el contenido de esta sesión.');
      } finally {
        if (vigente) setCargando(false);
      }
    })();

    return () => {
      vigente = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto, origenId]);

  const ejecutar = async () => {
    if (!origen) return;

    if (!titulo.trim()) {
      setError('Poné un título para la sesión reprogramada.');
      return;
    }
    if (!fecha) {
      setError('Elegí la nueva fecha de la sesión.');
      return;
    }

    setGuardando(true);
    setError('');

    try {
      const resumen = await reprogramarSesion(origen, {
        titulo: titulo.trim(),
        fecha,
        horaInicio,
        horaFin,
      });
      setResultado(resumen);
      if (onTerminado) onTerminado(resumen.destinoId);
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos reprogramar la sesión.');
    } finally {
      setGuardando(false);
    }
  };

  const cerrar = () => {
    setResultado(null);
    setError('');
    onCerrar();
  };

  const partes = resultado
    ? [
        resultado.puntos > 0 ? plural(resultado.puntos, 'punto de agenda', 'puntos de agenda') : '',
        resultado.asistentes > 0 ? plural(resultado.asistentes, 'convocado', 'convocados') : '',
        resultado.acuerdos > 0 ? plural(resultado.acuerdos, 'acuerdo', 'acuerdos') : '',
        resultado.tareas > 0 ? plural(resultado.tareas, 'tarea', 'tareas') : '',
      ].filter(Boolean)
    : [];

  return (
    <Modal
      open={abierto}
      onClose={cerrar}
      title={resultado ? 'Sesión reprogramada' : 'Reprogramar sesión'}
      description={
        resultado
          ? undefined
          : 'Un solo paso: se arma la sesión nueva con todo el contenido y la actual queda registrada como no realizada por falta de quórum.'
      }
      wide
    >
      {resultado ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-accent-300 bg-accent-50 p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-accent-900">
              <i className="ri-checkbox-circle-line text-lg" aria-hidden="true" />
              Listo, la sesión quedó reprogramada.
            </p>
            <ul className="mt-2 space-y-1 text-xs text-accent-900/80">
              {partes.length > 0 ? (
                partes.map((parte) => (
                  <li key={parte} className="flex items-center gap-1.5">
                    <i className="ri-arrow-right-s-line text-sm" aria-hidden="true" />
                    {parte}
                  </li>
                ))
              ) : (
                <li>La sesión nueva se creó sin contenido porque la original estaba vacía.</li>
              )}
            </ul>
            <p className="mt-2 text-[11px] font-semibold text-accent-900/70">
              La sesión original quedó marcada como «No realizada» por falta de quórum, con la fecha de reprogramación
              anotada en su resumen.
            </p>
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={cerrar}>
              Cerrar
            </BotonSecundario>
            <Link
              to={`/admin/sesiones/${resultado.destinoId}`}
              className="flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-primary-600 px-4 py-2.5 text-xs font-bold text-background-50 transition-colors hover:bg-primary-700"
            >
              <i className="ri-book-open-line text-sm" aria-hidden="true" />
              Abrir la sesión nueva
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {error ? <AvisoError mensaje={error} /> : null}

          {origen ? (
            <div className="rounded-xl border border-foreground-950/10 bg-background-100 px-3.5 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Sesión original</p>
              <p className="mt-0.5 text-sm font-bold text-foreground-950">{origen.titulo}</p>
              <p className="text-[11px] text-foreground-600">
                {formatFechaLarga(origen.fecha)}
                {origen.horaInicio ? ` · ${origen.horaInicio.slice(0, 5)}` : ''}
                {` · quórum ${origen.presentes}/${origen.quorumRequerido || 0}`}
                {cargando ? ' · leyendo contenido…' : ''}
              </p>
            </div>
          ) : null}

          <div className="rounded-xl border border-primary-200 bg-primary-50 p-3.5">
            <p className="flex items-start gap-2 text-[11px] font-semibold leading-snug text-primary-900">
              <i className="ri-magic-line mt-0.5 text-sm" aria-hidden="true" />
              Se copian la agenda, los convocados, los acuerdos y las tareas. La sesión original queda como «No
              realizada por falta de quórum», así deja de figurar como pendiente.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Campo etiqueta="Título de la sesión reprogramada">
                <Entrada value={titulo} onChange={(evento) => setTitulo(evento.target.value)} />
              </Campo>
            </div>
            <Campo etiqueta="Nueva fecha">
              <Entrada type="date" value={fecha} onChange={(evento) => setFecha(evento.target.value)} />
            </Campo>
            <div className="grid grid-cols-2 gap-3">
              <Campo etiqueta="Inicio">
                <Entrada type="time" value={horaInicio} onChange={(evento) => setHoraInicio(evento.target.value)} />
              </Campo>
              <Campo etiqueta="Cierre">
                <Entrada type="time" value={horaFin} onChange={(evento) => setHoraFin(evento.target.value)} />
              </Campo>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { clave: 'puntos', titulo: 'Puntos', icono: 'ri-list-ordered', cantidad: contenido.puntos },
              { clave: 'asistentes', titulo: 'Convocados', icono: 'ri-team-line', cantidad: contenido.asistentes },
              { clave: 'acuerdos', titulo: 'Acuerdos', icono: 'ri-file-text-line', cantidad: contenido.acuerdos },
              { clave: 'tareas', titulo: 'Tareas', icono: 'ri-todo-line', cantidad: contenido.tareas },
            ].map((item) => (
              <div key={item.clave} className="rounded-xl border border-foreground-950/10 bg-background-50 px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-500">
                  <i className={`${item.icono} text-sm text-primary-600`} aria-hidden="true" />
                  {item.titulo}
                </p>
                <p className="mt-1 font-heading text-lg font-extrabold leading-none text-foreground-950">
                  {item.cantidad}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={cerrar} disabled={guardando}>
              Cancelar
            </BotonSecundario>
            <BotonPrimario
              type="button"
              onClick={() => void ejecutar()}
              disabled={guardando || cargando}
              icono={guardando ? 'ri-loader-4-line animate-spin' : 'ri-calendar-check-line'}
            >
              {guardando ? 'Reprogramando…' : 'Reprogramar sesión'}
            </BotonPrimario>
          </div>
        </div>
      )}
    </Modal>
  );
}