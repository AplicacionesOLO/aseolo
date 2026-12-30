import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { formatFechaLarga } from '@/lib/format';
import { detalleError } from '@/lib/texto';
import { REUNION_FIJA, esReunionFija } from '@/lib/reunionVirtual';
import { useAuth } from '@/hooks/useAuth';
import { listarComites, listarPerfilesAdmin, type ComiteFila, type PerfilAdmin } from '@/services/adminOrganizacionService';
import {
  actualizarEstadoSesion,
  obtenerSesionDetalle,
  type EstadoSesion,
  type SesionDetalle,
} from '@/services/adminSesionesService';
import { AvisoError, Cargando, EtiquetaEstado, Pestanas } from '@/pages/admin/components/ui';
import AgendaPanel from '@/pages/admin/sesiones/components/AgendaPanel';
import AsistentesPanel from '@/pages/admin/sesiones/components/AsistentesPanel';
import MinutaPanel from '@/pages/admin/sesiones/components/MinutaPanel';
import AcuerdosPanel from '@/pages/admin/sesiones/components/AcuerdosPanel';
import ActaPanel from '@/pages/admin/sesiones/components/ActaPanel';
import CopiarSesionModal from '@/pages/admin/sesiones/components/CopiarSesionModal';
import ReprogramarSesionModal from '@/pages/admin/sesiones/components/ReprogramarSesionModal';

const opciones = [
  { id: 'agenda', etiqueta: 'Agenda', icono: 'ri-list-ordered' },
  { id: 'asistencia', etiqueta: 'Asistencia', icono: 'ri-team-line' },
  { id: 'minuta', etiqueta: 'Minuta', icono: 'ri-book-open-line' },
  { id: 'acuerdos', etiqueta: 'Acuerdos', icono: 'ri-file-text-line' },
  { id: 'acta', etiqueta: 'Acta', icono: 'ri-file-word-line' },
];

const flujo: EstadoSesion[] = ['programada', 'en_curso', 'cerrada', 'aprobada'];

const etiquetaFlujo: Record<EstadoSesion, string> = {
  programada: 'Iniciar sesión',
  en_curso: 'Cerrar sesión',
  cerrada: 'Aprobar sesión',
  aprobada: 'Aprobada',
  no_realizada: 'No realizada',
};

export default function AdminSesionDetalle() {
  const { id = '' } = useParams();
  const [parametros, setParametros] = useSearchParams();
  const { perfil } = useAuth();
  const [detalle, setDetalle] = useState<SesionDetalle | null>(null);
  const [perfiles, setPerfiles] = useState<PerfilAdmin[]>([]);
  const [comites, setComites] = useState<ComiteFila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [cambiandoEstado, setCambiandoEstado] = useState(false);
  const [copiando, setCopiando] = useState(false);
  const [reprogramando, setReprogramando] = useState(false);

  const pestanaSolicitada = parametros.get('pestana') ?? 'agenda';
  const pestana = opciones.some((opcion) => opcion.id === pestanaSolicitada) ? pestanaSolicitada : 'agenda';
  const cambiarPestana = (nueva: string) => {
    const siguiente = new URLSearchParams(parametros);
    if (nueva === 'agenda') siguiente.delete('pestana');
    else siguiente.set('pestana', nueva);
    setParametros(siguiente, { replace: true });
  };

  const cargar = useCallback(async () => {
    if (!id) return;
    try {
      const [detalleSesion, listaPerfiles, listaComites] = await Promise.all([
        obtenerSesionDetalle(id),
        listarPerfilesAdmin(),
        listarComites(),
      ]);
      setDetalle(detalleSesion);
      setPerfiles(listaPerfiles);
      setComites(listaComites);
      setError('');
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar la sesión. Revisá tu conexión e intentá de nuevo.');
    }
  }, [id]);

  useEffect(() => {
    let vigente = true;
    (async () => {
      setCargando(true);
      await cargar();
      if (vigente) setCargando(false);
    })();
    return () => {
      vigente = false;
    };
  }, [cargar]);

  const refrescar = useCallback(async () => {
    await cargar();
  }, [cargar]);

  const avanzar = async () => {
    if (!detalle) return;
    const indice = flujo.indexOf(detalle.sesion.estado);
    if (indice < 0 || indice >= flujo.length - 1) return;
    setCambiandoEstado(true);
    try {
      await actualizarEstadoSesion(detalle.sesion.id, flujo[indice + 1]);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(`No pudimos actualizar el estado de la sesión. ${detalleError(errorCapturado)}`.trim());
    } finally {
      setCambiandoEstado(false);
    }
  };

  if (cargando) return <Cargando texto="Abriendo la sesión…" />;

  if (error) return <AvisoError mensaje={error} />;

  if (!detalle) {
    return (
      <div className="rounded-card border border-foreground-950/10 bg-background-50 p-8 text-center">
        <i className="ri-calendar-close-line text-3xl text-foreground-400" aria-hidden="true" />
        <h1 className="mt-3 font-heading text-xl font-bold text-foreground-950">Sesión no encontrada</h1>
        <p className="mt-1 text-sm text-foreground-600">Es posible que se haya eliminado o que el enlace no sea correcto.</p>
        <Link to="/admin/sesiones" className="mt-4 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-4 py-2 text-sm font-bold text-background-50">
          <i className="ri-arrow-left-line text-base" aria-hidden="true" />
          Volver a sesiones
        </Link>
      </div>
    );
  }

  const { sesion } = detalle;
  const indice = flujo.indexOf(sesion.estado);
  const puedeAvanzar = indice >= 0 && indice < flujo.length - 1;
  const presentesSesion = detalle.asistentes.filter((asistente) => asistente.presente).length;

  return (
    <div className="space-y-6">
      <div className="rounded-card border border-foreground-950/10 bg-foreground-950 p-5 text-background-50 md:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <Link to="/admin/sesiones" className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-background-50/60 transition-colors hover:text-accent-300">
              <i className="ri-arrow-left-line text-sm" aria-hidden="true" />
              Sesiones y minutas
            </Link>
            <h1 className="mt-2 font-heading text-2xl font-extrabold leading-tight md:text-3xl">{sesion.titulo}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-background-50/70">
              <EtiquetaEstado estado={sesion.estado} />
              <span>{sesion.tipo === 'asamblea' ? 'Asamblea' : sesion.tipo === 'comite' ? 'Comité' : 'Junta directiva'}</span>
              <span>·</span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold ${
                  sesion.quorumRequerido > 0 && presentesSesion >= sesion.quorumRequerido
                    ? 'bg-accent-400/20 text-accent-200'
                    : 'bg-background-50/10 text-background-50/70'
                }`}
              >
                <i className={sesion.quorumRequerido > 0 && presentesSesion >= sesion.quorumRequerido ? 'ri-checkbox-circle-line text-sm' : 'ri-error-warning-line text-sm'} aria-hidden="true" />
                Quórum {presentesSesion}/{sesion.quorumRequerido || 0}
              </span>
              <span className="flex items-center gap-1"><i className="ri-calendar-line text-sm" aria-hidden="true" />{formatFechaLarga(sesion.fecha)}</span>
              {sesion.horaInicio ? <span className="flex items-center gap-1"><i className="ri-time-line text-sm" aria-hidden="true" />{sesion.horaInicio.slice(0, 5)}</span> : null}
              {sesion.lugar ? <span className="flex items-center gap-1"><i className="ri-map-pin-line text-sm" aria-hidden="true" />{sesion.lugar}</span> : null}
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-stretch gap-2">
            {puedeAvanzar ? (
              <button
                type="button"
                onClick={() => void avanzar()}
                disabled={cambiandoEstado}
                className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent-400 px-4 py-2.5 text-xs font-bold text-foreground-950 transition-colors hover:bg-accent-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <i className={cambiandoEstado ? 'ri-loader-4-line animate-spin text-sm' : 'ri-arrow-right-circle-line text-sm'} aria-hidden="true" />
                {etiquetaFlujo[sesion.estado]}
              </button>
            ) : null}
            {sesion.estado !== 'aprobada' && sesion.estado !== 'no_realizada' ? (
              <button
                type="button"
                onClick={() => setReprogramando(true)}
                className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-background-50 px-4 py-2.5 text-xs font-bold text-foreground-950 transition-colors hover:bg-background-100"
                title="Arma la sesión nueva con todo el contenido y marca esta como no realizada por falta de quórum"
              >
                <i className="ri-calendar-check-line text-sm" aria-hidden="true" />
                Reprogramar sesión
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setCopiando(true)}
              className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-background-50/10 px-4 py-2 text-xs font-bold text-background-50 transition-colors hover:bg-background-50/20"
            >
              <i className="ri-file-copy-line text-sm" aria-hidden="true" />
              Copiar a otra sesión
            </button>
          </div>
        </div>
        {sesion.resumen ? <p className="mt-3 max-w-3xl text-sm leading-relaxed text-background-50/70">{sesion.resumen}</p> : null}
        {sesion.enlaceVirtual ? (
          <div className="mt-3 rounded-xl border border-background-50/10 bg-background-50/5 p-3">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={sesion.enlaceVirtual}
                target="_blank"
                rel="noopener noreferrer"
                className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-background-50/10 px-3 py-1.5 text-xs font-semibold text-background-50/90 transition-colors hover:bg-background-50/20"
              >
                <i className="ri-vidicon-line text-sm" aria-hidden="true" />
                Entrar a la videollamada
              </a>
              <span className="text-[11px] text-background-50/60">{REUNION_FIJA.zonaHoraria}</span>
            </div>
            {esReunionFija(sesion.enlaceVirtual) ? (
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-background-50/70">
                <span className="flex items-center gap-1">
                  <i className="ri-phone-line text-sm" aria-hidden="true" />
                  {REUNION_FIJA.telefono} · PIN {REUNION_FIJA.pin}#
                </span>
                <a
                  href={REUNION_FIJA.masNumeros}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex cursor-pointer items-center gap-1 font-semibold underline decoration-background-50/30 underline-offset-2 hover:text-background-50"
                >
                  <i className="ri-links-line text-sm" aria-hidden="true" />
                  Más números de teléfono
                </a>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <Pestanas
        opciones={opciones.map((opcion) => ({
          ...opcion,
          contador:
            opcion.id === 'agenda' ? detalle.puntos.length : opcion.id === 'asistencia' ? detalle.asistentes.length : opcion.id === 'acuerdos' ? detalle.acuerdos.length : undefined,
        }))}
        activa={pestana}
        onCambiar={cambiarPestana}
      />

      {pestana === 'agenda' ? (
        <AgendaPanel sesion={sesion} puntos={detalle.puntos} perfiles={perfiles} acuerdos={detalle.acuerdos} asistentes={detalle.asistentes} onRefresh={refrescar} />
      ) : null}
      {pestana === 'asistencia' ? (
        <AsistentesPanel
          sesionId={sesion.id}
          asistentes={detalle.asistentes}
          perfiles={perfiles}
          quorumRequerido={sesion.quorumRequerido}
          tipoSesion={sesion.tipo}
          onRefresh={refrescar}
        />
      ) : null}
      {pestana === 'minuta' ? (
        <MinutaPanel
          sesion={sesion}
          minuta={detalle.minuta}
          puntos={detalle.puntos}
          asistentes={detalle.asistentes}
          acuerdos={detalle.acuerdos}
          perfilId={perfil?.id ?? null}
          onRefresh={refrescar}
        />
      ) : null}
      {pestana === 'acuerdos' ? (
        <AcuerdosPanel sesionId={sesion.id} acuerdos={detalle.acuerdos} puntos={detalle.puntos} comites={comites} perfiles={perfiles} onRefresh={refrescar} />
      ) : null}
      {pestana === 'acta' ? (
        <ActaPanel
          sesion={sesion}
          puntos={detalle.puntos}
          asistentes={detalle.asistentes}
          acuerdos={detalle.acuerdos}
          minuta={detalle.minuta}
          perfilId={perfil?.id ?? null}
          onRefresh={refrescar}
        />
      ) : null}

      <CopiarSesionModal
        abierto={copiando}
        origen={sesion}
        onCerrar={() => setCopiando(false)}
        onTerminado={() => {
          void refrescar();
        }}
      />

      <ReprogramarSesionModal
        abierto={reprogramando}
        origen={sesion}
        onCerrar={() => setReprogramando(false)}
        onTerminado={() => {
          void refrescar();
        }}
      />
    </div>
  );
}