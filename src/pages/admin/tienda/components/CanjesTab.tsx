import { useEffect, useMemo, useState } from 'react';
import Modal from '@/components/base/Modal';
import { useAuth } from '@/hooks/useAuth';
import { formatFechaLarga } from '@/lib/format';
import {
  listarCanjesAdmin,
  marcarCanjeEntregado,
  resolverCanje,
  type CanjeAdmin,
} from '@/services/puntosService';
import {
  AvisoError,
  AvisoExito,
  AreaTexto,
  BotonPrimario,
  BotonSecundario,
  Cargando,
  EstadoVacio,
  EtiquetaEstado,
  Pestanas,
} from '@/pages/admin/components/ui';

const estados: Record<string, string> = {
  pendiente: 'Pendiente',
  aprobado: 'Aprobado',
  entregado: 'Entregado',
  rechazado: 'Rechazado',
};

export default function CanjesTab() {
  const { perfil } = useAuth();
  const [canjes, setCanjes] = useState<CanjeAdmin[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [refresco, setRefresco] = useState(0);
  const [filtro, setFiltro] = useState('pendiente');
  const [procesando, setProcesando] = useState<string | null>(null);
  const [rechazo, setRechazo] = useState<CanjeAdmin | null>(null);
  const [motivo, setMotivo] = useState('');

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);

    (async () => {
      try {
        const lista = await listarCanjesAdmin();
        if (vigente) setCanjes(lista);
      } catch {
        if (vigente) setError('No pudimos cargar los canjes. Revisá la conexión e intentá de nuevo.');
      } finally {
        if (vigente) setCargando(false);
      }
    })();

    return () => {
      vigente = false;
    };
  }, [refresco]);

  const contadores = useMemo(
    () => ({
      pendiente: canjes.filter((canje) => canje.estado === 'pendiente').length,
      resuelto: canjes.filter((canje) => canje.estado === 'aprobado' || canje.estado === 'entregado').length,
      rechazado: canjes.filter((canje) => canje.estado === 'rechazado').length,
      todos: canjes.length,
    }),
    [canjes],
  );

  const visibles = useMemo(() => {
    if (filtro === 'todos') return canjes;
    if (filtro === 'resuelto') {
      return canjes.filter((canje) => canje.estado === 'aprobado' || canje.estado === 'entregado');
    }
    return canjes.filter((canje) => canje.estado === filtro);
  }, [canjes, filtro]);

  const resolver = async (canje: CanjeAdmin, estado: 'aprobado' | 'rechazado', nota: string) => {
    setProcesando(canje.id);
    setError(null);
    setMensaje(null);
    try {
      await resolverCanje(canje, estado, perfil?.id ?? '', nota);
      setMensaje(
        estado === 'aprobado'
          ? `Canje aprobado para ${canje.perfilNombre}${nota ? ` · ${nota}` : ''}.`
          : `Canje rechazado. Los ${canje.puntosUsados} puntos volvieron al saldo de ${canje.perfilNombre}.`,
      );
      setRechazo(null);
      setMotivo('');
      setRefresco((valor) => valor + 1);
    } catch (excepcion) {
      setError(excepcion instanceof Error ? excepcion.message : 'No pudimos actualizar el canje.');
    } finally {
      setProcesando(null);
    }
  };

  const entregar = async (canje: CanjeAdmin) => {
    setProcesando(canje.id);
    setError(null);
    try {
      await marcarCanjeEntregado(canje);
      setMensaje(`Canje marcado como entregado a ${canje.perfilNombre}.`);
      setRefresco((valor) => valor + 1);
    } catch {
      setError('No pudimos marcar el canje como entregado.');
    } finally {
      setProcesando(null);
    }
  };

  if (cargando) return <Cargando texto="Cargando canjes de asociados…" />;

  return (
    <div className="space-y-4">
      {error ? <AvisoError mensaje={error} /> : null}
      {mensaje ? <AvisoExito mensaje={mensaje} /> : null}

      <Pestanas
        activa={filtro}
        onCambiar={setFiltro}
        opciones={[
          { id: 'pendiente', etiqueta: 'Pendientes', icono: 'ri-time-line', contador: contadores.pendiente },
          { id: 'resuelto', etiqueta: 'Aprobados', icono: 'ri-checkbox-circle-line', contador: contadores.resuelto },
          { id: 'rechazado', etiqueta: 'Rechazados', icono: 'ri-close-circle-line', contador: contadores.rechazado },
          { id: 'todos', etiqueta: 'Todos', icono: 'ri-list-check', contador: contadores.todos },
        ]}
      />

      {visibles.length === 0 ? (
        <EstadoVacio
          titulo="No hay canjes en esta vista"
          mensaje="Cuando un asociado solicite un canje va a aparecer acá para su aprobación."
          icono="ri-gift-line"
        />
      ) : (
        <ul className="space-y-3">
          {visibles.map((canje) => {
            const ocupado = procesando === canje.id;
            return (
              <li
                key={canje.id}
                className="rounded-card border border-foreground-950/10 bg-background-50 p-4 shadow-soft md:p-5"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-base font-bold text-foreground-950">{canje.productoNombre}</h3>
                      <EtiquetaEstado estado={canje.estado} textoPersonalizado={estados[canje.estado]} />
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-secondary-600">{canje.convenioNombre}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-foreground-500">
                      <span className="flex items-center gap-1 font-semibold text-foreground-700">
                        <i className="ri-user-3-line text-xs" aria-hidden="true" />
                        {canje.perfilNombre}
                        {canje.codigoAsociado ? ` · ${canje.codigoAsociado}` : ''}
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-primary-700">
                        <i className="ri-coin-line text-xs" aria-hidden="true" />
                        {canje.puntosUsados} pts
                      </span>
                      <span className="font-mono text-[10px] font-bold text-foreground-700">{canje.codigo}</span>
                      <span>{formatFechaLarga(canje.creadoEn)}</span>
                    </div>
                    {canje.motivoAdmin ? (
                      <p className="mt-2 rounded-lg bg-background-100 px-2.5 py-1.5 text-[11px] text-foreground-600">
                        <span className="font-bold">Nota: </span>
                        {canje.motivoAdmin}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {canje.estado === 'pendiente' ? (
                      <>
                        <BotonPrimario
                          type="button"
                          icono={ocupado ? 'ri-loader-4-line' : 'ri-check-line'}
                          disabled={ocupado}
                          onClick={() => {
                            void resolver(canje, 'aprobado', '');
                          }}
                        >
                          Aprobar
                        </BotonPrimario>
                        <button
                          type="button"
                          disabled={ocupado}
                          onClick={() => {
                            setRechazo(canje);
                            setMotivo('');
                          }}
                          className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-secondary-300 px-4 py-2.5 text-sm font-bold text-secondary-800 transition-colors hover:bg-secondary-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <i className="ri-close-line text-base" aria-hidden="true" />
                          Rechazar
                        </button>
                      </>
                    ) : null}
                    {canje.estado === 'aprobado' ? (
                      <BotonSecundario
                        type="button"
                        icono={ocupado ? 'ri-loader-4-line' : 'ri-hand-coin-line'}
                        disabled={ocupado}
                        onClick={() => {
                          void entregar(canje);
                        }}
                      >
                        Marcar entregado
                      </BotonSecundario>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal
        open={rechazo !== null}
        onClose={() => setRechazo(null)}
        title="Rechazar canje"
        description={rechazo ? `${rechazo.productoNombre} · ${rechazo.perfilNombre}` : undefined}
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-background-100 px-3.5 py-3 text-xs leading-relaxed text-foreground-600">
            Al rechazar el canje, los <span className="font-bold text-foreground-900">{rechazo?.puntosUsados ?? 0} puntos</span>{' '}
            vuelven automáticamente al saldo del asociado.
          </div>
          <label className="block">
            <span className="text-xs font-bold text-foreground-700">Motivo (opcional)</span>
            <div className="mt-1.5">
              <AreaTexto
                rows={3}
                maxLength={300}
                value={motivo}
                onChange={(evento) => setMotivo(evento.target.value)}
                placeholder="Ej. Sin inventario disponible en este momento"
              />
            </div>
          </label>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setRechazo(null)}>
              Cancelar
            </BotonSecundario>
            <button
              type="button"
              disabled={procesando !== null}
              onClick={() => {
                if (rechazo) void resolver(rechazo, 'rechazado', motivo);
              }}
              className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-secondary-600 px-5 py-2.5 text-sm font-bold text-background-50 transition-colors hover:bg-secondary-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <i className="ri-close-circle-line text-base" aria-hidden="true" />
              Confirmar rechazo
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}