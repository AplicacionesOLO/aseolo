import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { formatCRC, formatFechaLarga } from '@/lib/format';
import { listarBeneficiosAdmin, listarConveniosAdmin, listarNoticiasAdmin } from '@/services/adminContenidoService';
import { listarMensajes } from '@/services/adminMensajesService';
import { listarSesiones } from '@/services/adminSesionesService';
import { listarTareas } from '@/services/adminTareasService';
import { listarSolicitudesAdmin } from '@/services/adminCreditosService';
import { listarPerfilesAdmin } from '@/services/adminOrganizacionService';
import {
  AvisoError,
  Cargando,
  EncabezadoPagina,
  EtiquetaEstado,
  EstadoVacio,
  Tarjeta,
  TarjetaMetrica,
} from '@/pages/admin/components/ui';

interface Resumen {
  asociados: number;
  mensajesNuevos: number;
  solicitudesPendientes: number;
  montoSolicitado: number;
  tareasAbiertas: number;
  beneficiosPublicados: number;
  beneficiosBorrador: number;
  conveniosPublicados: number;
  noticiasPublicadas: number;
  proximaSesion: { titulo: string; fecha: string; estado: string } | null;
  tareasPorEstado: Record<string, number>;
  ultimasSolicitudes: Array<{ id: string; codigo: string; asociado: string; monto: number; estado: string }>;
}

const resumenInicial: Resumen = {
  asociados: 0,
  mensajesNuevos: 0,
  solicitudesPendientes: 0,
  montoSolicitado: 0,
  tareasAbiertas: 0,
  beneficiosPublicados: 0,
  beneficiosBorrador: 0,
  conveniosPublicados: 0,
  noticiasPublicadas: 0,
  proximaSesion: null,
  tareasPorEstado: { pendiente: 0, en_progreso: 0, bloqueado: 0, hecho: 0 },
  ultimasSolicitudes: [],
};

const accesos = [
  { ruta: '/admin/contenido', titulo: 'Publicar contenido', detalle: 'Beneficios, convenios y noticias', icono: 'ri-article-line', tono: 'bg-primary-100 text-primary-700' },
  { ruta: '/admin/mensajes', titulo: 'Atender mensajes', detalle: 'Bandeja del formulario', icono: 'ri-mail-line', tono: 'bg-secondary-100 text-secondary-700' },
  { ruta: '/admin/sesiones', titulo: 'Preparar sesión', detalle: 'Agenda, quórum y minuta', icono: 'ri-calendar-event-line', tono: 'bg-accent-100 text-accent-800' },
  { ruta: '/admin/tareas', titulo: 'Revisar backlog', detalle: 'Tablero de tareas', icono: 'ri-layout-column-line', tono: 'bg-foreground-100 text-foreground-800' },
];

export default function AdminTablero() {
  const { perfil } = useAuth();
  const [resumen, setResumen] = useState<Resumen>(resumenInicial);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let vigente = true;

    (async () => {
      setCargando(true);
      setError('');
      try {
        const [beneficios, convenios, noticias, mensajes, sesiones, tareas, solicitudes, perfiles] = await Promise.all([
          listarBeneficiosAdmin(),
          listarConveniosAdmin(),
          listarNoticiasAdmin(),
          listarMensajes(),
          listarSesiones(),
          listarTareas(),
          listarSolicitudesAdmin(),
          listarPerfilesAdmin(),
        ]);

        if (!vigente) return;

        const tareasPorEstado = tareas.reduce<Record<string, number>>((acumulado, tarea) => {
          acumulado[tarea.estado] = (acumulado[tarea.estado] ?? 0) + 1;
          return acumulado;
        }, { pendiente: 0, en_progreso: 0, bloqueado: 0, hecho: 0 });

        const hoy = new Date().toISOString().slice(0, 10);
        const proxima = sesiones
          .filter((sesion) => sesion.fecha >= hoy && sesion.estado !== 'cerrada')
          .sort((a, b) => a.fecha.localeCompare(b.fecha))[0];

        const pendientes = solicitudes.filter((solicitud) => solicitud.estado === 'pendiente' || solicitud.estado === 'en_revision');

        setResumen({
          asociados: perfiles.filter((item) => item.estado === 'activo').length,
          mensajesNuevos: mensajes.filter((mensaje) => mensaje.estado === 'nuevo').length,
          solicitudesPendientes: pendientes.length,
          montoSolicitado: pendientes.reduce((total, solicitud) => total + solicitud.monto, 0),
          tareasAbiertas: tareas.filter((tarea) => tarea.estado !== 'hecho').length,
          beneficiosPublicados: beneficios.filter((item) => item.estado === 'publicado').length,
          beneficiosBorrador: beneficios.filter((item) => item.estado !== 'publicado').length,
          conveniosPublicados: convenios.filter((item) => item.estado === 'publicado').length,
          noticiasPublicadas: noticias.filter((item) => item.estado === 'publicado').length,
          proximaSesion: proxima ? { titulo: proxima.titulo, fecha: proxima.fecha, estado: proxima.estado } : null,
          tareasPorEstado,
          ultimasSolicitudes: solicitudes.slice(0, 5).map((solicitud) => ({
            id: solicitud.id,
            codigo: solicitud.codigo,
            asociado: solicitud.asociadoNombre,
            monto: solicitud.monto,
            estado: solicitud.estado,
          })),
        });
      } catch (errorCapturado) {
        if (!vigente) return;
        console.error('[ASEOLO] Error al cargar el tablero:', errorCapturado);
        setError('No pudimos cargar el resumen. Revisá tu conexión e intentá de nuevo.');
      } finally {
        if (vigente) setCargando(false);
      }
    })();

    return () => {
      vigente = false;
    };
  }, []);

  const saludo = perfil?.nombreCompleto ? perfil.nombreCompleto.split(' ').slice(0, 2).join(' ') : 'equipo';

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo={`Hola, ${saludo}`}
        descripcion="Este es el estado operativo de la asociación. Desde acá gestionás contenido, sesiones, tareas y solicitudes de crédito."
      />

      {error ? <AvisoError mensaje={error} /> : null}

      {cargando ? (
        <Cargando texto="Calculando el resumen del día…" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <TarjetaMetrica etiqueta="Asociados activos" valor={String(resumen.asociados)} detalle="Perfiles habilitados" icono="ri-team-line" tono="primary" />
            <TarjetaMetrica etiqueta="Mensajes nuevos" valor={String(resumen.mensajesNuevos)} detalle="Sin atender en la bandeja" icono="ri-mail-line" tono="secondary" />
            <TarjetaMetrica etiqueta="Créditos en revisión" valor={String(resumen.solicitudesPendientes)} detalle={formatCRC(resumen.montoSolicitado)} icono="ri-wallet-3-line" tono="accent" />
            <TarjetaMetrica etiqueta="Tareas abiertas" valor={String(resumen.tareasAbiertas)} detalle="En el backlog" icono="ri-layout-column-line" tono="foreground" />
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Tarjeta className="lg:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-lg font-bold text-foreground-950">Contenido del sitio</h2>
                <Link to="/admin/contenido" className="flex cursor-pointer items-center gap-1 whitespace-nowrap text-xs font-bold text-primary-700 hover:text-primary-900">
                  Gestionar
                  <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-background-100 p-3.5">
                  <p className="font-heading text-2xl font-extrabold text-accent-700">{resumen.beneficiosPublicados}</p>
                  <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-foreground-500">Beneficios publicados</p>
                  <p className="mt-1 text-[11px] text-foreground-500">{resumen.beneficiosBorrador} sin publicar</p>
                </div>
                <div className="rounded-xl bg-background-100 p-3.5">
                  <p className="font-heading text-2xl font-extrabold text-secondary-700">{resumen.conveniosPublicados}</p>
                  <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-foreground-500">Convenios vigentes</p>
                  <p className="mt-1 text-[11px] text-foreground-500">Comercios aliados</p>
                </div>
                <div className="rounded-xl bg-background-100 p-3.5">
                  <p className="font-heading text-2xl font-extrabold text-primary-700">{resumen.noticiasPublicadas}</p>
                  <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-foreground-500">Noticias publicadas</p>
                  <p className="mt-1 text-[11px] text-foreground-500">Visibles en portada</p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-foreground-950/10 p-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground-500">Estado del backlog</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <span className="rounded-full bg-background-200 px-3 py-1 text-xs font-semibold text-foreground-700">{resumen.tareasPorEstado.pendiente ?? 0} pendientes</span>
                  <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-800">{resumen.tareasPorEstado.en_progreso ?? 0} en progreso</span>
                  <span className="rounded-full bg-secondary-100 px-3 py-1 text-xs font-semibold text-secondary-900">{resumen.tareasPorEstado.bloqueado ?? 0} bloqueadas</span>
                  <span className="rounded-full bg-accent-100 px-3 py-1 text-xs font-semibold text-accent-900">{resumen.tareasPorEstado.hecho ?? 0} hechas</span>
                </div>
              </div>
            </Tarjeta>

            <Tarjeta>
              <h2 className="font-heading text-lg font-bold text-foreground-950">Próxima sesión</h2>
              {resumen.proximaSesion ? (
                <div className="mt-4 rounded-xl bg-foreground-950 p-4 text-background-50">
                  <EtiquetaEstado estado={resumen.proximaSesion.estado} />
                  <p className="mt-2.5 font-heading text-base font-bold leading-snug">{resumen.proximaSesion.titulo}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-background-50/70">
                    <i className="ri-calendar-line text-sm" aria-hidden="true" />
                    {formatFechaLarga(resumen.proximaSesion.fecha)}
                  </p>
                  <Link
                    to="/admin/sesiones"
                    className="mt-3 flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-accent-400 px-3 py-2 text-xs font-bold text-foreground-950"
                  >
                    Abrir agenda
                    <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-foreground-950/15 px-4 py-8 text-center">
                  <i className="ri-calendar-check-line text-2xl text-foreground-400" aria-hidden="true" />
                  <p className="mt-2 text-sm text-foreground-600">No hay sesiones programadas.</p>
                </div>
              )}
            </Tarjeta>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Tarjeta className="lg:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-lg font-bold text-foreground-950">Últimas solicitudes</h2>
                <Link to="/admin/creditos" className="flex cursor-pointer items-center gap-1 whitespace-nowrap text-xs font-bold text-primary-700 hover:text-primary-900">
                  Ver bandeja
                  <i className="ri-arrow-right-line text-sm" aria-hidden="true" />
                </Link>
              </div>
              {resumen.ultimasSolicitudes.length === 0 ? (
                <div className="mt-4">
                  <EstadoVacio titulo="Sin solicitudes registradas" mensaje="Las solicitudes creadas desde el área de asociados aparecerán acá." icono="ri-file-list-3-line" />
                </div>
              ) : (
                <div className="mt-3 divide-y divide-foreground-950/5">
                  {resumen.ultimasSolicitudes.map((solicitud) => (
                    <div key={solicitud.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground-900">{solicitud.asociado}</p>
                        <p className="text-[11px] text-foreground-500">{solicitud.codigo}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="whitespace-nowrap text-sm font-bold text-foreground-800">{formatCRC(solicitud.monto)}</span>
                        <EtiquetaEstado estado={solicitud.estado} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Tarjeta>

            <Tarjeta>
              <h2 className="font-heading text-lg font-bold text-foreground-950">Accesos rápidos</h2>
              <div className="mt-3 space-y-2">
                {accesos.map((acceso) => (
                  <Link
                    key={acceso.ruta}
                    to={acceso.ruta}
                    className="group flex cursor-pointer items-center gap-3 rounded-xl border border-foreground-950/10 px-3 py-2.5 transition-colors hover:border-primary-300 hover:bg-background-100"
                  >
                    <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${acceso.tono}`}>
                      <i className={`${acceso.icono} text-base`} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-foreground-900">{acceso.titulo}</span>
                      <span className="block truncate text-[11px] text-foreground-500">{acceso.detalle}</span>
                    </span>
                    <i className="ri-arrow-right-line text-sm text-foreground-400 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </Tarjeta>
          </div>
        </>
      )}
    </div>
  );
}