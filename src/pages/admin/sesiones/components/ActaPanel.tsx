import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AcuerdoFila, AsistenteFila, MinutaFila, PuntoAgenda, SesionFila } from '@/services/adminSesionesService';
import {
  anioDe,
  asistentesDelActa,
  construirDatosIa,
  firmasConJunta,
  firmasDeJunta,
  generarActaConIa,
  guardarActa,
  listaAsistentesActa,
  obtenerActaDeSesion,
  sugerirNumeroActa,
  type ActaAsistente,
  type ActaEstructura,
  type ActaFirma,
  type ActaRegistro,
} from '@/services/adminActasService';
import { descargarActaDocx } from '@/lib/actaDocx';
import { descargarActaPdf } from '@/lib/actaPdf';
import { formatFechaLarga } from '@/lib/format';
import { AvisoError, AvisoExito, BotonPrimario, BotonSecundario, Cargando, EstadoVacio } from '@/pages/admin/components/ui';
import ActaEditor from '@/pages/admin/sesiones/components/acta/ActaEditor';
import ActaVista from '@/pages/admin/sesiones/components/acta/ActaVista';

export default function ActaPanel({
  sesion,
  puntos,
  asistentes,
  acuerdos,
  minuta,
  perfilId,
  onRefresh,
}: {
  sesion: SesionFila;
  puntos: PuntoAgenda[];
  asistentes: AsistenteFila[];
  acuerdos: AcuerdoFila[];
  minuta: MinutaFila | null;
  perfilId: string | null;
  onRefresh: () => Promise<void>;
}) {
  const [acta, setActa] = useState<ActaRegistro | null>(null);
  const [borrador, setBorrador] = useState<ActaEstructura | null>(null);
  const [asistentesBorrador, setAsistentesBorrador] = useState<ActaAsistente[] | null>(null);
  const [cargando, setCargando] = useState(true);
  const [generando, setGenerando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const [descargandoPdf, setDescargandoPdf] = useState(false);
  const [junta, setJunta] = useState<ActaFirma[]>([]);
  const [editando, setEditando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const asistentesSnapshot = useMemo(() => listaAsistentesActa(asistentes), [asistentes]);
  const minutaTexto = (minuta?.contenido ?? '').trim();
  const estructura = useMemo(() => {
    if (borrador) return firmasConJunta(borrador, junta, { preferirJunta: false });
    if (acta) return firmasConJunta(acta, junta, { preferirJunta: true });
    return null;
  }, [borrador, acta, junta]);
  const asistentesActa = useMemo(() => asistentesDelActa(acta, asistentesSnapshot), [acta, asistentesSnapshot]);
  const asistentesVista = borrador ? asistentesBorrador ?? asistentesActa : asistentesActa;

  useEffect(() => {
    let activo = true;
    firmasDeJunta()
      .then((firmas) => {
        if (activo) setJunta(firmas);
      })
      .catch((errorCapturado) => {
        console.error(errorCapturado);
      });
    return () => {
      activo = false;
    };
  }, []);

  const cargar = useCallback(async () => {
    try {
      const registro = await obtenerActaDeSesion(sesion.id);
      setActa(registro);
      setError('');
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos consultar el acta de esta sesión.');
    } finally {
      setCargando(false);
    }
  }, [sesion.id]);

  useEffect(() => {
    setCargando(true);
    setBorrador(null);
    setAsistentesBorrador(null);
    setEditando(false);
    setExito('');
    void cargar();
  }, [cargar]);

  const generar = async () => {
    setGenerando(true);
    setError('');
    setExito('');
    try {
      const numero = await sugerirNumeroActa(sesion.fecha);
      const datos = construirDatosIa({ sesion, puntos, acuerdos, asistentes, minuta: minutaTexto, numeroActa: numero });
      const firmasJunta = await firmasDeJunta().catch(() => junta);
      setJunta(firmasJunta);
      const redactada = await generarActaConIa(datos);
      setBorrador(firmasConJunta(redactada.estructura, firmasJunta, { preferirJunta: true }));
      setAsistentesBorrador(redactada.asistentes.length > 0 ? redactada.asistentes : listaAsistentesActa(asistentes));
      setEditando(true);
      const sinInsumos = !minutaTexto && puntos.length === 0 && acuerdos.length === 0;
      setExito(
        sinInsumos
          ? 'Acta redactada como borrador general. La sesión no tenía agenda, acuerdos ni minuta: revisá y completá el texto antes de guardarla.'
          : acuerdos.length === 0 && minutaTexto
            ? 'Acta redactada por la IA. Los acuerdos se tomaron del texto de la minuta. Revisalos y guardá el acta.'
            : 'Acta redactada por la IA. Revisá el texto, ajustá lo necesario y guardala para registrarla.',
      );
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos generar el acta.');
    } finally {
      setGenerando(false);
    }
  };

  const guardar = async () => {
    if (!estructura) return;
    setGuardando(true);
    setError('');
    setExito('');
    try {
      const registro = await guardarActa({
        sesionId: sesion.id,
        estructura,
        asistentes: asistentesVista,
        perfilId,
        anio: anioDe(sesion.fecha),
      });
      setActa(registro);
      setBorrador(null);
      setAsistentesBorrador(null);
      setEditando(false);
      setExito(`Acta No. ${registro.numero} guardada en la base de datos.`);
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError(errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos guardar el acta.');
    } finally {
      setGuardando(false);
    }
  };

  const descargar = async () => {
    if (!estructura) return;
    setDescargando(true);
    setError('');
    try {
      await descargarActaDocx({ ...estructura, asistentes: asistentesVista });
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos preparar el archivo de Word. Intentá de nuevo.');
    } finally {
      setDescargando(false);
    }
  };

  const descargarPdf = async () => {
    if (!estructura) return;
    setDescargandoPdf(true);
    setError('');
    try {
      await descargarActaPdf({ ...estructura, asistentes: asistentesVista });
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos preparar el archivo PDF. Intentá de nuevo.');
    } finally {
      setDescargandoPdf(false);
    }
  };

  if (cargando) return <Cargando texto="Consultando el acta…" />;

  const chipInsumo = 'rounded-full bg-background-100 px-2.5 py-1';

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {acta ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-accent-900">
                <i className="ri-file-text-line text-xs" aria-hidden="true" />
                Acta No. {acta.numero}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-background-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-700">
                <i className="ri-draft-line text-xs" aria-hidden="true" />
                Sin acta
              </span>
            )}
            {minuta?.aprobada ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-primary-800">
                <i className="ri-check-double-line text-xs" aria-hidden="true" />
                Minuta aprobada
              </span>
            ) : null}
            {acta ? <span className="text-[11px] text-foreground-500">Actualizada el {formatFechaLarga(acta.actualizadaEn)}</span> : null}
          </div>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-foreground-600">
            El acta se redacta con IA. Usa la agenda y los acuerdos si están cargados; si la sesión no tiene agenda previa,
            reconstruye el orden del día y toma los acuerdos directamente de la minuta. Podés editar el texto, guardarlo y
            descargarlo en Word.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 sm:justify-end">
          <BotonSecundario
            type="button"
            icono={generando ? 'ri-loader-4-line animate-spin' : estructura ? 'ri-magic-line' : 'ri-sparkling-line'}
            onClick={() => void generar()}
            disabled={generando || guardando}
          >
            {generando ? 'Generando…' : estructura ? 'Regenerar con IA' : 'Generar acta con IA'}
          </BotonSecundario>
          {estructura ? (
            <BotonSecundario
              type="button"
              icono={descargandoPdf ? 'ri-loader-4-line animate-spin' : 'ri-file-pdf-2-line'}
              onClick={() => void descargarPdf()}
              disabled={descargandoPdf}
            >
              {descargandoPdf ? 'Preparando…' : 'Descargar PDF'}
            </BotonSecundario>
          ) : null}
          {estructura ? (
            <BotonSecundario
              type="button"
              icono={descargando ? 'ri-loader-4-line animate-spin' : 'ri-file-word-line'}
              onClick={() => void descargar()}
              disabled={descargando}
            >
              {descargando ? 'Preparando…' : 'Descargar Word'}
            </BotonSecundario>
          ) : null}
          {borrador ? (
            <BotonPrimario type="button" icono={guardando ? 'ri-loader-4-line animate-spin' : 'ri-save-3-line'} onClick={() => void guardar()} disabled={guardando}>
              {guardando ? 'Guardando…' : 'Guardar acta'}
            </BotonPrimario>
          ) : null}
        </div>
      </div>

      {error ? <AvisoError mensaje={error} /> : null}
      {exito ? <AvisoExito mensaje={exito} /> : null}

      {!estructura ? (
        <div className="space-y-3">
          <EstadoVacio
            titulo="Esta sesión todavía no tiene acta"
            mensaje="Generala con IA en cualquier momento: la agenda previa es opcional y los acuerdos se completan con lo que diga la minuta. El resultado queda como borrador editable antes de guardarse."
            icono="ri-file-text-line"
          />
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-600">
            <span className={chipInsumo}>
              <i className="ri-list-ordered mr-1 align-middle text-xs" aria-hidden="true" />
              Agenda: {puntos.length > 0 ? `${puntos.length} puntos` : 'opcional'}
            </span>
            <span className={chipInsumo}>
              <i className="ri-file-text-line mr-1 align-middle text-xs" aria-hidden="true" />
              Acuerdos: {acuerdos.length > 0 ? acuerdos.length : minutaTexto ? 'desde la minuta' : 'sin registrar'}
            </span>
            <span className={chipInsumo}>
              <i className="ri-quill-pen-line mr-1 align-middle text-xs" aria-hidden="true" />
              Minuta: {minutaTexto ? 'redactada' : 'sin redactar'}
            </span>
            {sesion.resumen ? (
              <span className={chipInsumo}>
                <i className="ri-sticky-note-line mr-1 align-middle text-xs" aria-hidden="true" />
                Resumen: sí
              </span>
            ) : null}
          </div>
          <p className="text-center text-[11px] text-foreground-500">
            <i className="ri-information-line mr-1 align-middle" aria-hidden="true" />
            Si falta información, el acta se genera como borrador general y siempre podés completarla en el editor.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-full bg-background-100 px-3 py-1.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-foreground-600">
              {borrador ? 'Borrador sin guardar' : 'Vista del acta registrada'}
            </p>
            <button
              type="button"
              onClick={() => setEditando((valor) => !valor)}
              className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-background-50 px-3 py-1.5 text-[11px] font-bold text-foreground-800 transition-colors hover:bg-background-200"
            >
              <i className={editando ? 'ri-eye-line text-sm' : 'ri-edit-2-line text-sm'} aria-hidden="true" />
              {editando ? 'Ver acta' : 'Editar texto'}
            </button>
          </div>

          {editando ? (
            <ActaEditor estructura={estructura} asistentes={asistentesVista} onChange={setBorrador} onAsistentesChange={setAsistentesBorrador} />
          ) : (
            <ActaVista estructura={estructura} asistentes={asistentesVista} />
          )}
        </>
      )}
    </div>
  );
}