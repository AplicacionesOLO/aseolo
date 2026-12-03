import { useEffect, useMemo, useState } from 'react';
import { formatCRC, formatFechaLarga } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';
import {
  asegurarCadenaAprobaciones,
  listarBitacora,
  listarSolicitudesAdmin,
  type BitacoraFila,
  type EstadoSolicitud,
  type SolicitudAdmin,
} from '@/services/adminCreditosService';
import {
  AvisoError,
  Cargando,
  EncabezadoPagina,
  EstadoVacio,
  EtiquetaEstado,
  Pestanas,
  TarjetaMetrica,
} from '@/pages/admin/components/ui';
import CreditoDetalle from '@/pages/admin/creditos/components/CreditoDetalle';

const opciones = [
  { id: 'bandeja', etiqueta: 'Bandeja', icono: 'ri-inbox-line' },
  { id: 'auditoria', etiqueta: 'Auditoría', icono: 'ri-history-line' },
];

const estados: Array<{ id: 'todas' | EstadoSolicitud; etiqueta: string }> = [
  { id: 'todas', etiqueta: 'Todas' },
  { id: 'pendiente', etiqueta: 'Pendientes' },
  { id: 'en_revision', etiqueta: 'En revisión' },
  { id: 'aprobada', etiqueta: 'Aprobadas' },
  { id: 'rechazada', etiqueta: 'Rechazadas' },
  { id: 'desembolsada', etiqueta: 'Desembolsadas' },
];

export default function AdminCreditos() {
  const { perfil, tieneRol } = useAuth();
  const [filas, setFilas] = useState<SolicitudAdmin[]>([]);
  const [bitacora, setBitacora] = useState<BitacoraFila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [pestana, setPestana] = useState('bandeja');
  const [filtro, setFiltro] = useState<'todas' | EstadoSolicitud>('todas');
  const [busqueda, setBusqueda] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [seleccionada, setSeleccionada] = useState<SolicitudAdmin | null>(null);

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      let solicitudes = await listarSolicitudesAdmin();
      const incompletas = solicitudes.filter((fila) => fila.aprobaciones.length < 3);
      if (incompletas.length > 0) {
        await Promise.all(
          incompletas.map(async (fila) => {
            try {
              await asegurarCadenaAprobaciones(fila.id);
            } catch (errorCadena) {
              console.warn('No se pudo completar la cadena de aprobación', errorCadena);
            }
          }),
        );
        solicitudes = await listarSolicitudesAdmin();
      }
      const auditoria = await listarBitacora(undefined, 500);
      setFilas(solicitudes);
      setBitacora(auditoria);
      setSeleccionada((actual) => (actual ? solicitudes.find((fila) => fila.id === actual.id) ?? null : null));
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar la bandeja de créditos.');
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
      const coincideEstado = filtro === 'todas' || fila.estado === filtro;
      const coincideTexto = texto === '' || fila.codigo.toLowerCase().includes(texto) || fila.asociadoNombre.toLowerCase().includes(texto);
      return coincideEstado && coincideTexto;
    });
  }, [filas, filtro, busqueda]);

  const pendientes = filas.filter((fila) => fila.estado === 'pendiente' || fila.estado === 'en_revision');
  const montoPendiente = pendientes.reduce((total, fila) => total + fila.monto, 0);
  const aprobadas = filas.filter((fila) => fila.estado === 'aprobada' || fila.estado === 'desembolsada');

  const bitacoraVisible = useMemo(() => {
    const desdeMs = desde ? new Date(`${desde}T00:00:00`).getTime() : null;
    const hastaMs = hasta ? new Date(`${hasta}T23:59:59`).getTime() : null;
    return bitacora.filter((fila) => {
      const momento = new Date(fila.creadoEn).getTime();
      if (Number.isNaN(momento)) return true;
      if (desdeMs !== null && momento < desdeMs) return false;
      if (hastaMs !== null && momento > hastaMs) return false;
      return true;
    });
  }, [bitacora, desde, hasta]);

  const fechaISO = (fecha: Date) => {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  };

  const aplicarRango = (dias: number) => {
    const hoy = new Date();
    const inicio = new Date();
    inicio.setDate(hoy.getDate() - dias);
    setDesde(fechaISO(inicio));
    setHasta(fechaISO(hoy));
  };

  const aplicarMesActual = () => {
    const hoy = new Date();
    const inicio = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    setDesde(fechaISO(inicio));
    setHasta(fechaISO(hoy));
  };

  const exportarBitacora = () => {
    if (bitacoraVisible.length === 0) return;
    const escapar = (valor: string) => `"${(valor ?? '').replace(/"/g, '""')}"`;
    const lineas = [['Fecha', 'Entidad', 'Acción', 'Campo', 'Valor anterior', 'Valor nuevo', 'Comentario', 'Usuario'].map(escapar).join(',')];
    bitacoraVisible.forEach((fila) => {
      lineas.push(
        [
          formatFechaLarga(fila.creadoEn),
          fila.entidadTipo,
          fila.accion,
          fila.campo,
          fila.valorAnterior,
          fila.valorNuevo,
          fila.comentario,
          fila.actorEmail || 'Sistema',
        ]
          .map(escapar)
          .join(','),
      );
    });
    const contenido = `\uFEFF${lineas.join('\r\n')}`;
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `bitacora-creditos-${fechaISO(new Date())}.csv`;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Bandeja de créditos"
        descripcion="Revisá solicitudes, registrá aprobaciones en cadena y consultá la bitácora de auditoría de cada decisión."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <TarjetaMetrica etiqueta="En revisión" valor={String(pendientes.length)} detalle={formatCRC(montoPendiente)} icono="ri-time-line" tono="secondary" />
        <TarjetaMetrica etiqueta="Aprobadas" valor={String(aprobadas.length)} detalle="Listas para desembolso" icono="ri-check-double-line" tono="accent" />
        <TarjetaMetrica etiqueta="Total histórico" valor={String(filas.length)} detalle="Solicitudes registradas" icono="ri-file-list-3-line" tono="primary" />
      </div>

      <Pestanas opciones={opciones} activa={pestana} onCambiar={setPestana} />

      {error ? <AvisoError mensaje={error} /> : null}

      {cargando ? (
        <Cargando texto="Cargando solicitudes…" />
      ) : pestana === 'bandeja' ? (
        <div className="space-y-4">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {estados.map((opcion) => (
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
            <div className="relative w-full lg:w-64">
              <i className="ri-search-line pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground-400" aria-hidden="true" />
              <input
                type="search"
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
                placeholder="Buscar código o asociado…"
                className="w-full box-border rounded-full border-2 border-foreground-950/10 bg-background-50 py-2 pl-9 pr-3 text-sm text-foreground-900 outline-none focus:border-primary-500"
              />
            </div>
          </div>

          {visibles.length === 0 ? (
            <EstadoVacio titulo="Sin solicitudes en esta vista" mensaje="Las solicitudes creadas desde la calculadora de asociados aparecen acá." icono="ri-wallet-3-line" />
          ) : (
            <div className="space-y-2.5">
              {visibles.map((fila) => (
                <button
                  key={fila.id}
                  type="button"
                  onClick={() => setSeleccionada(fila)}
                  className="flex w-full cursor-pointer flex-col gap-2.5 rounded-card border border-foreground-950/10 bg-background-50 p-4 text-left shadow-soft transition-colors hover:border-primary-300 sm:flex-row sm:items-center sm:gap-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-800">
                    <i className="ri-wallet-3-line text-lg" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-foreground-950">{fila.codigo}</p>
                      <EtiquetaEstado estado={fila.estado} />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-foreground-600">{fila.asociadoNombre} · {fila.tipoCredito}</p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <span className="text-sm font-bold text-foreground-900">{formatCRC(fila.monto)}</span>
                    <span className="text-[11px] text-foreground-500">{fila.votosJunta}/{fila.votosJuntaRequeridos} votos de junta</span>
                  </div>
                  <i className="hidden ri-arrow-right-line text-base text-foreground-400 sm:block" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-card border border-foreground-950/10 bg-background-50 p-3.5 shadow-soft">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div className="grid flex-1 gap-2.5 sm:grid-cols-2 lg:max-w-md">
                <label className="block min-w-0">
                  <span className="text-[11px] font-bold text-foreground-700">Desde</span>
                  <input
                    type="date"
                    value={desde}
                    onChange={(evento) => setDesde(evento.target.value)}
                    className="mt-1 w-full box-border rounded-xl border-2 border-foreground-950/10 bg-background-100 px-3 py-2 text-sm text-foreground-900 outline-none focus:border-primary-500"
                  />
                </label>
                <label className="block min-w-0">
                  <span className="text-[11px] font-bold text-foreground-700">Hasta</span>
                  <input
                    type="date"
                    value={hasta}
                    onChange={(evento) => setHasta(evento.target.value)}
                    className="mt-1 w-full box-border rounded-xl border-2 border-foreground-950/10 bg-background-100 px-3 py-2 text-sm text-foreground-900 outline-none focus:border-primary-500"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" onClick={() => aplicarRango(0)} className="cursor-pointer whitespace-nowrap rounded-full bg-background-100 px-3 py-1.5 text-xs font-bold text-foreground-700 hover:bg-background-200">Hoy</button>
                <button type="button" onClick={() => aplicarRango(6)} className="cursor-pointer whitespace-nowrap rounded-full bg-background-100 px-3 py-1.5 text-xs font-bold text-foreground-700 hover:bg-background-200">7 días</button>
                <button type="button" onClick={aplicarMesActual} className="cursor-pointer whitespace-nowrap rounded-full bg-background-100 px-3 py-1.5 text-xs font-bold text-foreground-700 hover:bg-background-200">Este mes</button>
                <button type="button" onClick={() => { setDesde(''); setHasta(''); }} className="cursor-pointer whitespace-nowrap rounded-full bg-background-100 px-3 py-1.5 text-xs font-bold text-foreground-700 hover:bg-background-200">Todo</button>
                <button
                  type="button"
                  onClick={exportarBitacora}
                  disabled={bitacoraVisible.length === 0}
                  className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-600 px-3.5 py-1.5 text-xs font-bold text-background-50 transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <i className="ri-download-2-line text-sm" aria-hidden="true" />
                  Exportar CSV
                </button>
              </div>
            </div>
            <p className="mt-2.5 border-t border-foreground-950/10 pt-2.5 text-[11px] text-foreground-500">
              {bitacoraVisible.length} registro{bitacoraVisible.length === 1 ? '' : 's'}
              {desde || hasta ? ` · ${desde || 'inicio'} a ${hasta || 'hoy'}` : ' · historial completo'}
            </p>
          </div>

          <div className="space-y-2">
            {bitacoraVisible.length === 0 ? (
              <EstadoVacio titulo="Sin registros en este rango" mensaje="Probá con otro rango de fechas o registrá una decisión." icono="ri-history-line" />
            ) : (
              bitacoraVisible.map((fila) => (
                <div key={fila.id} className="rounded-card border border-foreground-950/10 bg-background-50 p-3.5 shadow-soft">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-primary-800">{fila.entidadTipo.replace(/_/g, ' ')}</span>
                    <p className="text-sm font-bold text-foreground-900">{fila.accion.replace(/_/g, ' ')}</p>
                    <span className="ml-auto text-[11px] text-foreground-500">{formatFechaLarga(fila.creadoEn)}</span>
                  </div>
                  {fila.comentario ? <p className="mt-1.5 text-xs leading-relaxed text-foreground-600">{fila.comentario}</p> : null}
                  <p className="mt-1 text-[11px] text-foreground-500">{fila.actorEmail || 'Sistema'}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <CreditoDetalle
        solicitud={seleccionada}
        perfilId={perfil?.id ?? null}
        actorEmail={perfil?.email ?? ''}
        esAdministrador={tieneRol('administrador')}
        onClose={() => setSeleccionada(null)}
        onActualizado={cargar}
      />
    </div>
  );
}