import { useEffect, useState } from 'react';
import {
  aprobarMinuta,
  guardarMinuta,
  type AcuerdoFila,
  type AsistenteFila,
  type MinutaFila,
  type PuntoAgenda,
  type SesionFila,
} from '@/services/adminSesionesService';
import {
  anioDe,
  construirDatosIa,
  firmasConJunta,
  firmasDeJunta,
  formatearParrafosMinuta,
  generarActaConIa,
  guardarActa,
  listaAsistentesActa,
  obtenerActaDeSesion,
  redactarMinutaConIa,
  sugerirNumeroActa,
  type ActaFirma,
  type ActaRegistro,
} from '@/services/adminActasService';
import { descargarActaDocx } from '@/lib/actaDocx';
import { descargarActaPdf } from '@/lib/actaPdf';
import { formatFechaLarga } from '@/lib/format';
import { AvisoError, AvisoExito, AreaTexto, BotonPrimario, BotonSecundario, EtiquetaEstado } from '@/pages/admin/components/ui';

export default function MinutaPanel({
  sesion,
  minuta,
  puntos,
  asistentes,
  acuerdos,
  perfilId,
  onRefresh,
}: {
  sesion: SesionFila;
  minuta: MinutaFila | null;
  puntos: PuntoAgenda[];
  asistentes: AsistenteFila[];
  acuerdos: AcuerdoFila[];
  perfilId: string | null;
  onRefresh: () => Promise<void>;
}) {
  const [contenido, setContenido] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [aprobando, setAprobando] = useState(false);
  const [redactando, setRedactando] = useState(false);
  const [generandoActa, setGenerandoActa] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const [descargandoPdf, setDescargandoPdf] = useState(false);
  const [junta, setJunta] = useState<ActaFirma[]>([]);
  const [actaGenerada, setActaGenerada] = useState<ActaRegistro | null>(null);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const sesionId = sesion.id;

  useEffect(() => {
    setContenido(formatearParrafosMinuta(minuta?.contenido ?? ''));
  }, [minuta]);

  useEffect(() => {
    let vigente = true;
    (async () => {
      try {
        const registro = await obtenerActaDeSesion(sesionId);
        if (vigente) setActaGenerada(registro);
      } catch (errorCapturado) {
        console.error(errorCapturado);
      }
    })();
    return () => {
      vigente = false;
    };
  }, [sesionId]);

  useEffect(() => {
    let vigente = true;
    firmasDeJunta()
      .then((firmas) => {
        if (vigente) setJunta(firmas);
      })
      .catch((errorCapturado) => {
        console.error(errorCapturado);
      });
    return () => {
      vigente = false;
    };
  }, []);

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

  const redactar = async () => {
    setRedactando(true);
    setError('');
    setExito('');
    try {
      const datos = construirDatosIa({ sesion, puntos, acuerdos, asistentes, minuta: contenido.trim(), numeroActa: '' });
      const texto = await redactarMinutaConIa(datos);
      setContenido(texto);
      setExito('Borrador redactado en prosa. Revisalo y guardá los cambios.');
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos redactar la minuta con IA.');
    } finally {
      setRedactando(false);
    }
  };

  const generarActa = async (textoMinuta: string) => {
    setGenerandoActa(true);
    try {
      const existente = await obtenerActaDeSesion(sesionId);
      if (existente) {
        setActaGenerada(existente);
        setExito(`Minuta aprobada. El acta No. ${existente.numero} ya estaba registrada.`);
        return;
      }

      const numero = await sugerirNumeroActa(sesion.fecha);
      const datos = construirDatosIa({ sesion, puntos, acuerdos, asistentes, minuta: textoMinuta, numeroActa: numero });
      const firmasJunta = await firmasDeJunta().catch(() => junta);
      setJunta(firmasJunta);
      const redactada = await generarActaConIa(datos);
      const estructura = firmasConJunta(redactada.estructura, firmasJunta);
      const asistentesActa = redactada.asistentes.length > 0 ? redactada.asistentes : listaAsistentesActa(asistentes);
      const registro = await guardarActa({
        sesionId,
        estructura,
        asistentes: asistentesActa,
        perfilId,
        anio: anioDe(sesion.fecha),
      });

      setActaGenerada(registro);
      setExito(`Minuta aprobada y acta No. ${registro.numero} generada con IA, guardada y lista para descargar.`);
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('La minuta quedó aprobada, pero no pudimos generar el acta automáticamente. Podés generarla desde la pestaña Acta.');
    } finally {
      setGenerandoActa(false);
    }
  };

  const aprobar = async () => {
    setAprobando(true);
    setError('');
    setExito('');
    try {
      await guardarMinuta(sesionId, contenido, perfilId);
      await aprobarMinuta(sesionId, perfilId);
      setExito('Minuta aprobada.');
      await onRefresh();
      setAprobando(false);
      await generarActa(contenido);
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos aprobar la minuta.');
      setAprobando(false);
    }
  };

  const descargar = async () => {
    if (!actaGenerada) return;
    setDescargando(true);
    setError('');
    try {
      await descargarActaDocx(firmasConJunta(actaGenerada, junta, { preferirJunta: true }));
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos preparar el archivo de Word del acta.');
    } finally {
      setDescargando(false);
    }
  };

  const descargarPdf = async () => {
    if (!actaGenerada) return;
    setDescargandoPdf(true);
    setError('');
    try {
      await descargarActaPdf(firmasConJunta(actaGenerada, junta, { preferirJunta: true }));
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos preparar el archivo PDF del acta.');
    } finally {
      setDescargandoPdf(false);
    }
  };

  const ocupado = guardando || aprobando || generandoActa;
  const conContenido = contenido.trim() !== '';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <EtiquetaEstado estado={minuta?.aprobada ? 'aprobado' : 'pendiente'} textoPersonalizado={minuta?.aprobada ? 'Aprobada' : 'En redacción'} />
        <span className="text-xs text-foreground-500">Versión {minuta?.version ?? 1}</span>
        {minuta?.aprobadaEn ? <span className="text-xs text-foreground-500">· Aprobada el {formatFechaLarga(minuta.aprobadaEn)}</span> : null}
      </div>

      {error ? <AvisoError mensaje={error} /> : null}
      {exito ? <AvisoExito mensaje={exito} /> : null}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-relaxed text-foreground-500">
          La minuta se escribe en párrafos separados por una línea en blanco. La agenda previa es opcional: la IA usa la agenda, los
          acuerdos, el resumen y la asistencia registrada.
        </p>
        <BotonSecundario
          type="button"
          icono={redactando ? 'ri-loader-4-line animate-spin' : 'ri-quill-pen-ai-line'}
          onClick={() => void redactar()}
          disabled={redactando || ocupado}
          className="shrink-0 self-start !px-3.5 !py-2 !text-xs"
        >
          {redactando ? 'Redactando…' : conContenido ? 'Redactar otra vez con IA' : 'Redactar con IA'}
        </BotonSecundario>
      </div>

      <AreaTexto
        rows={16}
        value={contenido}
        onChange={(evento) => setContenido(evento.target.value)}
        placeholder={'Escribí la minuta de la sesión.\n\nSepará cada asunto con una línea en blanco para que quede ordenada en párrafos.'}
        className="font-body leading-relaxed"
      />

      {actaGenerada ? (
        <div className="flex flex-col gap-3 rounded-xl border border-accent-300 bg-accent-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-bold text-accent-950">Acta No. {actaGenerada.numero} registrada</p>
            <p className="mt-0.5 text-[11px] text-foreground-600">
              Generada con IA a partir de esta minuta el {formatFechaLarga(actaGenerada.actualizadaEn)}. Se puede revisar y descargar en la
              pestaña Acta.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void descargarPdf()}
              disabled={descargandoPdf}
              className="flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-accent-600 bg-background-50 px-3.5 py-2 text-[11px] font-bold text-accent-800 transition-colors hover:bg-accent-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <i className={descargandoPdf ? 'ri-loader-4-line animate-spin text-sm' : 'ri-file-pdf-2-line text-sm'} aria-hidden="true" />
              {descargandoPdf ? 'Preparando…' : 'Descargar PDF'}
            </button>
            <button
              type="button"
              onClick={() => void descargar()}
              disabled={descargando}
              className="flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-accent-600 px-3.5 py-2 text-[11px] font-bold text-background-50 transition-colors hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <i className={descargando ? 'ri-loader-4-line animate-spin text-sm' : 'ri-file-word-line text-sm'} aria-hidden="true" />
              {descargando ? 'Preparando…' : 'Descargar Word'}
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] text-foreground-500">
          Los cambios quedan versionados. Al aprobar la minuta se genera el acta automáticamente.
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <BotonPrimario type="button" onClick={() => void guardar()} disabled={guardando || aprobando} icono={guardando ? 'ri-loader-4-line animate-spin' : 'ri-save-3-line'}>
            {guardando ? 'Guardando…' : 'Guardar minuta'}
          </BotonPrimario>
          <button
            type="button"
            onClick={() => void aprobar()}
            disabled={ocupado || !conContenido}
            className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent-500 px-5 py-2.5 text-sm font-bold text-foreground-950 transition-colors hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <i className={aprobando || generandoActa ? 'ri-loader-4-line animate-spin text-base' : 'ri-check-double-line text-base'} aria-hidden="true" />
            {aprobando ? 'Aprobando…' : generandoActa ? 'Generando acta…' : 'Aprobar minuta'}
          </button>
        </div>
      </div>
    </div>
  );
}