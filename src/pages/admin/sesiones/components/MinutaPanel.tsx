import { useEffect, useState } from 'react';
import { aprobarMinuta, guardarMinuta, type MinutaFila } from '@/services/adminSesionesService';
import { formatFechaLarga } from '@/lib/format';
import { AvisoError, AvisoExito, AreaTexto, BotonPrimario, EtiquetaEstado } from '@/pages/admin/components/ui';

export default function MinutaPanel({
  sesionId,
  minuta,
  perfilId,
  onRefresh,
}: {
  sesionId: string;
  minuta: MinutaFila | null;
  perfilId: string | null;
  onRefresh: () => Promise<void>;
}) {
  const [contenido, setContenido] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [aprobando, setAprobando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  useEffect(() => {
    setContenido(minuta?.contenido ?? '');
  }, [minuta]);

  const guardar = async () => {
    setGuardando(true);
    setError('');
    setExito('');
    try {
      await guardarMinuta(sesionId, contenido, perfilId);
      setExito('Minuta guardada correctamente.');
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos guardar la minuta.');
    } finally {
      setGuardando(false);
    }
  };

  const aprobar = async () => {
    setAprobando(true);
    setError('');
    setExito('');
    try {
      await guardarMinuta(sesionId, contenido, perfilId);
      await aprobarMinuta(sesionId, perfilId);
      setExito('Minuta aprobada y registrada.');
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos aprobar la minuta.');
    } finally {
      setAprobando(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <EtiquetaEstado estado={minuta?.aprobada ? 'aprobado' : 'pendiente'} textoPersonalizado={minuta?.aprobada ? 'Aprobada' : 'En redacción'} />
        <span className="text-xs text-foreground-500">Versión {minuta?.version ?? 1}</span>
        {minuta?.aprobadaEn ? <span className="text-xs text-foreground-500">· Aprobada el {formatFechaLarga(minuta.aprobadaEn)}</span> : null}
      </div>

      {error ? <AvisoError mensaje={error} /> : null}
      {exito ? <AvisoExito mensaje={exito} /> : null}

      <AreaTexto
        rows={16}
        value={contenido}
        onChange={(evento) => setContenido(evento.target.value)}
        placeholder={'Escribí la minuta de la sesión.\n\nPodés separar los párrafos con una línea en blanco.'}
        className="font-body leading-relaxed"
      />

      <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] text-foreground-500">Los cambios quedan versionados. La aprobación conserva el texto actual.</p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <BotonPrimario type="button" onClick={() => void guardar()} disabled={guardando} icono={guardando ? 'ri-loader-4-line' : 'ri-save-3-line'}>
            {guardando ? 'Guardando…' : 'Guardar minuta'}
          </BotonPrimario>
          <button
            type="button"
            onClick={() => void aprobar()}
            disabled={aprobando || !contenido.trim()}
            className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent-500 px-5 py-2.5 text-sm font-bold text-foreground-950 transition-colors hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <i className={aprobando ? 'ri-loader-4-line animate-spin text-base' : 'ri-check-double-line text-base'} aria-hidden="true" />
            {aprobando ? 'Aprobando…' : 'Aprobar minuta'}
          </button>
        </div>
      </div>
    </div>
  );
}