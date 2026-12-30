import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '@/components/base/Modal';
import { formatFechaLarga } from '@/lib/format';
import {
  copiarContenidoSesion,
  contarContenidoSesion,
  guardarSesion,
  listarSesiones,
  type ContenidoSesion,
  type ModoSesionCopia,
  type ResultadoCopiaSesion,
  type SesionFila,
} from '@/services/adminSesionesService';
import { AvisoError, BotonPrimario, BotonSecundario, Campo, Entrada, Selector } from '@/pages/admin/components/ui';

const contenidoVacio: ContenidoSesion = { puntos: 0, asistentes: 0, acuerdos: 0, tareas: 0 };

const incluirVacio = { puntos: true, asistentes: true, acuerdos: false, tareas: false };

type ClaveContenido = keyof typeof incluirVacio;

const hoy = () => new Date().toISOString().slice(0, 10);

const plural = (cantidad: number, singular: string, pluralTexto: string) =>
  `${cantidad} ${cantidad === 1 ? singular : pluralTexto}`;

export default function CopiarSesionModal({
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
  const [destinos, setDestinos] = useState<SesionFila[]>([]);
  const [destinoTipo, setDestinoTipo] = useState<'nueva' | 'existente'>('nueva');
  const [destinoId, setDestinoId] = useState('');
  const [titulo, setTitulo] = useState('');
  const [fecha, setFecha] = useState(hoy());
  const [horaInicio, setHoraInicio] = useState('09:00');
  const [horaFin, setHoraFin] = useState('11:00');
  const [incluir, setIncluir] = useState(incluirVacio);
  const [modo, setModo] = useState<ModoSesionCopia>('copiar');
  const [contenido, setContenido] = useState<ContenidoSesion>(contenidoVacio);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [resultado, setResultado] = useState<ResultadoCopiaSesion | null>(null);

  const origenId = origen?.id ?? '';

  useEffect(() => {
    if (!abierto || !origen) return;
    const sesionOrigen = origen;
    let vigente = true;

    setDestinoTipo('nueva');
    setDestinoId('');
    setTitulo(`${sesionOrigen.titulo} (reprogramada)`);
    setFecha(hoy());
    setHoraInicio(sesionOrigen.horaInicio.slice(0, 5) || '09:00');
    setHoraFin(sesionOrigen.horaFin.slice(0, 5) || '11:00');
    setIncluir(incluirVacio);
    setModo('copiar');
    setError('');
    setResultado(null);
    setCargando(true);

    (async () => {
      try {
        const [lista, conteo] = await Promise.all([listarSesiones(), contarContenidoSesion(sesionOrigen.id)]);
        if (!vigente) return;
        setDestinos(lista.filter((fila) => fila.id !== sesionOrigen.id));
        setContenido(conteo);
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

  const mover = destinoTipo === 'existente' && modo === 'mover';

  const opciones: Array<{ clave: ClaveContenido; titulo: string; detalle: string; icono: string; cantidad: number }> = [
    {
      clave: 'puntos',
      titulo: 'Orden del día',
      detalle: 'Cada punto con su título, descripción y ponente.',
      icono: 'ri-list-ordered',
      cantidad: contenido.puntos,
    },
    {
      clave: 'asistentes',
      titulo: 'Convocados',
      detalle: 'Se suman a la otra sesión con la asistencia en blanco.',
      icono: 'ri-team-line',
      cantidad: contenido.asistentes,
    },
    {
      clave: 'acuerdos',
      titulo: 'Acuerdos',
      detalle: mover ? 'Se trasladan tal como están, con su votación.' : 'Vuelven a quedar pendientes y sin votos, listos para tratarse de nuevo.',
      icono: 'ri-file-text-line',
      cantidad: contenido.acuerdos,
    },
    {
      clave: 'tareas',
      titulo: 'Tareas',
      detalle: 'Tareas que nacieron en esta sesión, con sus responsables.',
      icono: 'ri-todo-line',
      cantidad: contenido.tareas,
    },
  ];

  const alternar = (clave: ClaveContenido) => {
    setIncluir((previo) => ({ ...previo, [clave]: !previo[clave] }));
  };

  const ejecutar = async () => {
    if (!origen) return;

    if (!incluir.puntos && !incluir.asistentes && !incluir.acuerdos && !incluir.tareas) {
      setError('Elegí al menos un contenido para pasar a la otra sesión.');
      return;
    }
    if (destinoTipo === 'existente' && !destinoId) {
      setError('Elegí la sesión que va a recibir el contenido.');
      return;
    }
    if (destinoTipo === 'nueva' && (!titulo.trim() || !fecha)) {
      setError('Completá el título y la fecha de la nueva sesión.');
      return;
    }

    setGuardando(true);
    setError('');

    try {
      let destino = destinoId;

      if (destinoTipo === 'nueva') {
        destino = await guardarSesion({
          titulo: titulo.trim(),
          tipo: origen.tipo,
          comiteId: origen.comiteId,
          fecha,
          horaInicio,
          horaFin,
          lugar: origen.lugar,
          enlaceVirtual: origen.enlaceVirtual,
          estado: 'programada',
          quorumRequerido: origen.quorumRequerido,
          resumen: origen.resumen,
        });
        if (!destino) throw new Error('No pudimos crear la sesión nueva.');
      }

      const resumen = await copiarContenidoSesion(origen.id, destino, {
        ...incluir,
        modo: destinoTipo === 'nueva' ? 'copiar' : modo,
      });

      setResultado(resumen);
      if (onTerminado) onTerminado(resumen.destinoId);
      setDestinos((previos) => previos.filter((fila) => fila.id !== resumen.destinoId));
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos pasar el contenido a la otra sesión.');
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
      title={resultado ? 'Contenido pasado a la otra sesión' : 'Copiar contenido a otra sesión'}
      description={
        resultado
          ? undefined
          : 'Ideal cuando una sesión no se realiza por falta de quórum: armás la nueva con la misma agenda y los mismos convocados.'
      }
      wide
    >
      {resultado ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-accent-300 bg-accent-50 p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-accent-900">
              <i className="ri-checkbox-circle-line text-lg" aria-hidden="true" />
              Listo, {resultado.modo === 'mover' ? 'se trasladó' : 'se copió'} el contenido.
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
                <li>No había contenido para pasar.</li>
              )}
            </ul>
            {resultado.modo === 'mover' ? (
              <p className="mt-2 text-[11px] font-semibold text-accent-900/70">
                La sesión de origen quedó sin el contenido que se trasladó.
              </p>
            ) : null}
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
              Abrir la sesión
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {error ? <AvisoError mensaje={error} /> : null}

          {origen ? (
            <div className="rounded-xl border border-foreground-950/10 bg-background-100 px-3.5 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Sesión de origen</p>
              <p className="mt-0.5 text-sm font-bold text-foreground-950">{origen.titulo}</p>
              <p className="text-[11px] text-foreground-600">
                {formatFechaLarga(origen.fecha)}
                {origen.horaInicio ? ` · ${origen.horaInicio.slice(0, 5)}` : ''}
                {cargando ? ' · leyendo contenido…' : ` · ${contenido.puntos} puntos, ${contenido.acuerdos} acuerdos, ${contenido.tareas} tareas`}
              </p>
            </div>
          ) : null}

          <div>
            <p className="mb-2 text-xs font-bold text-foreground-800">¿A dónde va el contenido?</p>
            <div className="flex items-center gap-1 rounded-full bg-background-100 p-1">
              <button
                type="button"
                onClick={() => setDestinoTipo('nueva')}
                className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                  destinoTipo === 'nueva' ? 'bg-foreground-950 text-background-50' : 'text-foreground-600 hover:bg-background-200'
                }`}
              >
                <i className="ri-add-circle-line text-sm" aria-hidden="true" />
                Sesión nueva
              </button>
              <button
                type="button"
                onClick={() => setDestinoTipo('existente')}
                className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                  destinoTipo === 'existente' ? 'bg-foreground-950 text-background-50' : 'text-foreground-600 hover:bg-background-200'
                }`}
              >
                <i className="ri-calendar-event-line text-sm" aria-hidden="true" />
                Sesión existente
              </button>
            </div>
          </div>

          {destinoTipo === 'nueva' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Campo etiqueta="Título de la nueva sesión">
                  <Entrada value={titulo} onChange={(evento) => setTitulo(evento.target.value)} />
                </Campo>
              </div>
              <Campo etiqueta="Fecha">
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
              <p className="flex items-start gap-1.5 rounded-lg bg-background-100 px-3 py-2 text-[11px] font-semibold leading-snug text-foreground-600 sm:col-span-2">
                <i className="ri-information-line mt-0.5 text-sm text-primary-600" aria-hidden="true" />
                La sesión nueva hereda el tipo, el comité, el lugar, el enlace virtual y el quórum requerido de la original.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <Campo etiqueta="Sesión que recibe el contenido">
                <Selector value={destinoId} onChange={(evento) => setDestinoId(evento.target.value)}>
                  <option value="">Elegí una sesión…</option>
                  {destinos.map((fila) => (
                    <option key={fila.id} value={fila.id}>
                      {fila.titulo} · {formatFechaLarga(fila.fecha)}
                    </option>
                  ))}
                </Selector>
              </Campo>
              <div>
                <p className="mb-1.5 text-xs font-bold text-foreground-800">Cómo pasar el contenido</p>
                <div className="flex items-center gap-1 rounded-full bg-background-100 p-1">
                  <button
                    type="button"
                    onClick={() => setModo('copiar')}
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                      modo === 'copiar' ? 'bg-primary-600 text-background-50' : 'text-foreground-600 hover:bg-background-200'
                    }`}
                  >
                    <i className="ri-file-copy-line text-sm" aria-hidden="true" />
                    Copiar
                  </button>
                  <button
                    type="button"
                    onClick={() => setModo('mover')}
                    className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                      modo === 'mover' ? 'bg-secondary-600 text-background-50' : 'text-foreground-600 hover:bg-background-200'
                    }`}
                  >
                    <i className="ri-drag-move-2-line text-sm" aria-hidden="true" />
                    Mover
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] leading-snug text-foreground-500">
                  {modo === 'mover'
                    ? 'El contenido se traslada: la sesión original queda sin esos puntos, acuerdos y tareas.'
                    : 'La sesión original queda intacta, tal como está.'}
                </p>
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-xs font-bold text-foreground-800">Qué se pasa</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {opciones.map((opcion) => {
                const activo = incluir[opcion.clave];
                const sinContenido = opcion.cantidad === 0;
                return (
                  <label
                    key={opcion.clave}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                      activo ? 'border-primary-500 bg-primary-50' : 'border-foreground-950/10 bg-background-50 hover:bg-background-100'
                    } ${sinContenido ? 'opacity-60' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={activo}
                      onChange={() => alternar(opcion.clave)}
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-primary-600"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-[11px] font-bold text-foreground-950">
                        <i className={`${opcion.icono} text-sm text-primary-700`} aria-hidden="true" />
                        {opcion.titulo}
                        <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-background-200 px-1.5 text-[10px] font-bold text-foreground-600">
                          {opcion.cantidad}
                        </span>
                      </span>
                      <span className="mt-1 block text-[11px] leading-snug text-foreground-600">{opcion.detalle}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={cerrar} disabled={guardando}>
              Cancelar
            </BotonSecundario>
            <BotonPrimario
              type="button"
              onClick={() => void ejecutar()}
              disabled={guardando || cargando}
              icono={guardando ? 'ri-loader-4-line animate-spin' : 'ri-file-copy-line'}
            >
              {guardando ? 'Pasando contenido…' : destinoTipo === 'nueva' ? 'Crear sesión y copiar' : mover ? 'Mover contenido' : 'Copiar contenido'}
            </BotonPrimario>
          </div>
        </div>
      )}
    </Modal>
  );
}