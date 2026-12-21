import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AcuerdoFila, AsistenteFila, MinutaFila, PuntoAgenda, SesionFila } from '@/services/adminSesionesService';
import {
  anioDe,
  construirDatosIa,
  generarActaConIa,
  guardarActa,
  listaAsistentesActa,
  obtenerActaDeSesion,
  sugerirNumeroActa,
  type ActaAsistente,
  type ActaEstructura,
  type ActaRegistro,
} from '@/services/adminActasService';
import { descargarActaDocx } from '@/lib/actaDocx';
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
  const [editando, setEditando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');

  const asistentesSnapshot = useMemo(() => listaAsistentesActa(asistentes), [asistentes]);
  const minutaTexto = (minuta?.contenido ?? '').trim();
  const estructura = borrador ?? acta;
  const asistentesVista = borrador
    ? asistentesBorrador ?? acta?.asistentes ?? asistentesSnapshot
    : acta?.asistentes ?? asistentesSnapshot;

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
      const redactada = await generarActaConIa(datos);
      setBorrador(redactada);
      setAsistentesBorrador(listaAsistentesActa(asistentes));
      setEditando(true);
      setExito('Acta redactada por la IA. Revisá el texto, ajustá lo necesario y guardala para registrarla.');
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

  if (cargando) return <Cargando texto="Consultando el acta…" />;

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
            El acta se redacta con IA a partir de la minuta en prosa, la agenda y los acuerdos de la sesión. Podés editar el texto,
            guardarlo en la base de datos y descargarlo en Word.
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
            mensaje={
              minutaTexto
                ? 'Generá el acta con IA: se armará con la minuta, la agenda y los acuerdos registrados.'
                : 'Primero redactá la minuta en la pestaña anterior. Cuando esté lista, el acta se puede generar con IA.'
            }
            icono="ri-file-text-line"
          />
          {!minutaTexto ? (
            <p className="text-center text-[11px] text-foreground-500">
              <i className="ri-information-line mr-1 align-middle" aria-hidden="true" />
              El acta toma como base el texto de la minuta para no cambiar los acuerdos aprobados.
            </p>
          ) : null}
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
            <ActaEditor estructura={estructura} onChange={setBorrador} />
          ) : (
            <ActaVista estructura={estructura} asistentes={asistentesVista} />
          )}
        </>
      )}
    </div>
  );
}