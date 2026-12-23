import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Modal from '@/components/base/Modal';
import type { PerfilAdmin } from '@/services/adminOrganizacionService';
import {
  cargarAsistentesJunta,
  eliminarAsistente,
  guardarAsistente,
  listarMiembrosJunta,
  marcarPresenciaMasiva,
  type AsistenteFila,
  type MiembroJunta,
  type TipoSesion,
} from '@/services/adminSesionesService';
import {
  AvisoError,
  BotonPrimario,
  BotonSecundario,
  Campo,
  Confirmacion,
  Entrada,
  EstadoVacio,
  EtiquetaEstado,
  Selector,
} from '@/pages/admin/components/ui';

function normalizarNombre(valor: string): string {
  return valor
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function AsistentesPanel({
  sesionId,
  asistentes,
  perfiles,
  quorumRequerido,
  tipoSesion,
  onRefresh,
}: {
  sesionId: string;
  asistentes: AsistenteFila[];
  perfiles: PerfilAdmin[];
  quorumRequerido: number;
  tipoSesion: TipoSesion;
  onRefresh: () => Promise<void>;
}) {
  const [modalAbierto, setModalAbierto] = useState(false);
  const [perfilId, setPerfilId] = useState('');
  const [nombreExterno, setNombreExterno] = useState('');
  const [cargo, setCargo] = useState('');
  const [tipo, setTipo] = useState('asociado');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [errorFormulario, setErrorFormulario] = useState('');
  const [paraEliminar, setParaEliminar] = useState<AsistenteFila | null>(null);
  const [eliminando, setEliminando] = useState(false);
  const [miembrosJunta, setMiembrosJunta] = useState<MiembroJunta[]>([]);
  const [sincronizando, setSincronizando] = useState(false);
  const [aviso, setAviso] = useState('');
  const [marcandoMasivo, setMarcandoMasivo] = useState(false);
  const autoCargado = useRef(false);

  const presentes = asistentes.filter((asistente) => asistente.presente).length;
  const alcanzado = quorumRequerido > 0 && presentes >= quorumRequerido;
  const faltan = Math.max(quorumRequerido - presentes, 0);

  const ausentesJunta = useMemo(
    () => asistentes.filter((asistente) => asistente.tipo === 'directivo' && !asistente.presente),
    [asistentes],
  );

  /** Integrantes de la Junta que todavía no fueron registrados en esta sesión. */
  const juntaFaltante = useMemo(() => {
    const perfilesRegistrados = new Set(asistentes.map((asistente) => asistente.perfilId).filter(Boolean) as string[]);
    const nombresRegistrados = new Set(asistentes.map((asistente) => normalizarNombre(asistente.nombre)));
    return miembrosJunta.filter(
      (miembro) =>
        !(miembro.perfilId && perfilesRegistrados.has(miembro.perfilId)) &&
        !nombresRegistrados.has(normalizarNombre(miembro.nombre)),
    );
  }, [asistentes, miembrosJunta]);

  const cargarJunta = useCallback(async () => {
    if (tipoSesion !== 'junta_directiva') return 0;
    setSincronizando(true);
    setError('');
    try {
      const agregados = await cargarAsistentesJunta(sesionId);
      if (agregados > 0) {
        setAviso(`Se agregaron ${agregados} integrante${agregados === 1 ? '' : 's'} de la Junta a la asistencia.`);
        await onRefresh();
      }
      return agregados;
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar los integrantes de la Junta.');
      return 0;
    } finally {
      setSincronizando(false);
    }
  }, [onRefresh, sesionId, tipoSesion]);

  useEffect(() => {
    let vigente = true;
    if (tipoSesion !== 'junta_directiva') {
      setMiembrosJunta([]);
      return () => {
        vigente = false;
      };
    }
    (async () => {
      try {
        const miembros = await listarMiembrosJunta();
        if (vigente) setMiembrosJunta(miembros);
      } catch (errorCapturado) {
        console.error(errorCapturado);
      }
    })();
    return () => {
      vigente = false;
    };
  }, [tipoSesion]);

  // En sesiones de Junta Directiva la asistencia se completa sola con todos los integrantes.
  useEffect(() => {
    if (tipoSesion !== 'junta_directiva' || autoCargado.current || asistentes.length > 0) return;
    autoCargado.current = true;
    void cargarJunta();
  }, [asistentes.length, cargarJunta, tipoSesion]);

  const abrirNuevo = () => {
    setPerfilId('');
    setNombreExterno('');
    setCargo('');
    setTipo('asociado');
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const guardar = async () => {
    if (!perfilId && !nombreExterno.trim()) {
      setErrorFormulario('Seleccioná un asociado o escribí un nombre externo.');
      return;
    }
    setGuardando(true);
    setErrorFormulario('');
    try {
      await guardarAsistente({
        sesionId,
        perfilId: perfilId || null,
        nombreExterno,
        cargo,
        tipo,
        presente: true,
      });
      setModalAbierto(false);
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setErrorFormulario('No pudimos agregar al asistente. Verificá que no esté repetido.');
    } finally {
      setGuardando(false);
    }
  };

  const alternarPresencia = async (asistente: AsistenteFila) => {
    try {
      await guardarAsistente({
        id: asistente.id,
        sesionId,
        perfilId: asistente.perfilId,
        nombreExterno: asistente.nombre,
        cargo: asistente.cargo,
        tipo: asistente.tipo,
        presente: !asistente.presente,
      });
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos actualizar la asistencia.');
    }
  };

  const marcarTodos = async (presente: boolean) => {
    setMarcandoMasivo(true);
    setError('');
    try {
      await marcarPresenciaMasiva(sesionId, presente);
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos actualizar la asistencia.');
    } finally {
      setMarcandoMasivo(false);
    }
  };

  const confirmarEliminar = async () => {
    if (!paraEliminar) return;
    setEliminando(true);
    try {
      await eliminarAsistente(paraEliminar.id);
      setParaEliminar(null);
      await onRefresh();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos quitar al asistente.');
    } finally {
      setEliminando(false);
    }
  };

  const porcentaje = quorumRequerido > 0 ? Math.min(Math.round((presentes / quorumRequerido) * 100), 100) : 0;
  const esJunta = tipoSesion === 'junta_directiva';

  return (
    <div className="space-y-4">
      <section
        className={`rounded-card border p-4 md:p-5 ${
          alcanzado ? 'border-accent-300/60 bg-accent-50' : 'border-secondary-300/50 bg-secondary-50'
        }`}
        aria-live="polite"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                alcanzado ? 'bg-accent-200 text-accent-900' : 'bg-secondary-200 text-secondary-900'
              }`}
            >
              <i className={alcanzado ? 'ri-checkbox-circle-line text-xl' : 'ri-error-warning-line text-xl'} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-base font-extrabold text-foreground-950">
                {alcanzado ? 'Quórum alcanzado' : 'Quórum no alcanzado'}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-foreground-600">
                {presentes} presente{presentes === 1 ? '' : 's'} de {asistentes.length} registrados · se requieren {quorumRequerido}
                {!alcanzado && faltan > 0 ? ` · faltan ${faltan}` : ''}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => void marcarTodos(true)}
              disabled={marcandoMasivo || asistentes.length === 0}
              className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-primary-600 px-3 py-1.5 text-[11px] font-bold text-background-50 transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <i className="ri-check-double-line text-sm" aria-hidden="true" />
              Todos presentes
            </button>
            <button
              type="button"
              onClick={() => void marcarTodos(false)}
              disabled={marcandoMasivo || asistentes.length === 0}
              className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-background-50 px-3 py-1.5 text-[11px] font-bold text-foreground-700 transition-colors hover:bg-background-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <i className="ri-close-line text-sm" aria-hidden="true" />
              Ninguno presente
            </button>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-background-50">
          <div
            className={`h-full rounded-full transition-all ${alcanzado ? 'bg-accent-500' : 'bg-secondary-500'}`}
            style={{ width: `${porcentaje}%` }}
          />
        </div>
        {esJunta && ausentesJunta.length > 0 ? (
          <p className="mt-2 flex items-start gap-1.5 text-[11px] font-semibold text-foreground-600">
            <i className="ri-information-line mt-0.5 text-sm text-secondary-700" aria-hidden="true" />
            Ausentes de la Junta: {ausentesJunta.map((asistente) => asistente.nombre).join(', ')}
          </p>
        ) : null}
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="flex items-center gap-1.5 font-heading text-sm font-extrabold text-foreground-950">
            <i className="ri-team-line text-base text-primary-600" aria-hidden="true" />
            Asistencia
          </h3>
          <span className="rounded-full bg-background-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-600">
            {presentes}/{asistentes.length} presentes
          </span>
          {esJunta ? (
            <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-primary-800">
              Junta directiva · {juntaFaltante.length} sin registrar
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {esJunta && juntaFaltante.length > 0 ? (
            <BotonSecundario type="button" icono={sincronizando ? 'ri-loader-4-line' : 'ri-group-line'} onClick={() => void cargarJunta()} disabled={sincronizando}>
              {sincronizando ? 'Cargando…' : `Cargar Junta (${juntaFaltante.length})`}
            </BotonSecundario>
          ) : null}
          <BotonPrimario type="button" icono="ri-user-add-line" onClick={abrirNuevo}>
            Agregar asistente
          </BotonPrimario>
        </div>
      </div>

      {error ? <AvisoError mensaje={error} /> : null}
      {aviso ? (
        <div className="flex items-start gap-2 rounded-xl bg-primary-50 px-4 py-3 text-xs font-semibold text-primary-900">
          <i className="ri-checkbox-circle-line mt-0.5 text-base" aria-hidden="true" />
          <span>{aviso}</span>
        </div>
      ) : null}

      {asistentes.length === 0 ? (
        <EstadoVacio
          titulo="Sin asistentes registrados"
          mensaje={esJunta ? 'Los integrantes de la Junta se cargan automáticamente. Si no aparecen, usá el botón Cargar Junta.' : 'Agregá a las personas participantes para calcular el quórum.'}
          icono="ri-team-line"
        />
      ) : (
        <div className="divide-y divide-foreground-950/5 overflow-hidden rounded-xl border border-foreground-950/10 bg-background-50">
          {asistentes.map((asistente) => (
            <div key={asistente.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  asistente.presente ? 'bg-accent-100 text-accent-800' : 'bg-background-200 text-foreground-500'
                }`}
              >
                <i className={asistente.presente ? 'ri-user-follow-line text-base' : 'ri-user-unfollow-line text-base'} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground-950">{asistente.nombre}</p>
                <p className="text-[11px] text-foreground-500">
                  {asistente.cargo || 'Sin cargo'} · {asistente.tipo === 'directivo' ? 'Directivo' : asistente.tipo === 'invitado' ? 'Invitado' : 'Asociado'}
                </p>
              </div>
              <EtiquetaEstado estado={asistente.presente ? 'aprobado' : 'pendiente'} textoPersonalizado={asistente.presente ? 'Presente' : 'Ausente'} />
              <button
                type="button"
                onClick={() => void alternarPresencia(asistente)}
                aria-label={asistente.presente ? `Marcar ausente a ${asistente.nombre}` : `Marcar presente a ${asistente.nombre}`}
                aria-pressed={asistente.presente}
                className={`flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                  asistente.presente
                    ? 'bg-accent-600 text-background-50 hover:bg-accent-700'
                    : 'bg-background-200 text-foreground-700 hover:bg-background-300'
                }`}
              >
                <i className={asistente.presente ? 'ri-check-line text-sm' : 'ri-close-line text-sm'} aria-hidden="true" />
                {asistente.presente ? 'Asistió' : 'No asistió'}
              </button>
              <button
                type="button"
                onClick={() => setParaEliminar(asistente)}
                aria-label={`Quitar ${asistente.nombre}`}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-secondary-700 hover:bg-secondary-50"
              >
                <i className="ri-delete-bin-line text-base" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalAbierto} onClose={() => setModalAbierto(false)} title="Agregar asistente">
        <div className="space-y-4">
          {errorFormulario ? <AvisoError mensaje={errorFormulario} /> : null}
          <Campo etiqueta="Asociado registrado">
            <Selector value={perfilId} onChange={(evento) => setPerfilId(evento.target.value)}>
              <option value="">— Persona externa —</option>
              {perfiles.map((perfil) => (
                <option key={perfil.id} value={perfil.id}>{perfil.nombreCompleto}</option>
              ))}
            </Selector>
          </Campo>
          {!perfilId ? (
            <Campo etiqueta="Nombre externo">
              <Entrada value={nombreExterno} onChange={(evento) => setNombreExterno(evento.target.value)} placeholder="Nombre y apellidos" />
            </Campo>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Cargo">
              <Entrada value={cargo} onChange={(evento) => setCargo(evento.target.value)} placeholder="Tesorero, secretaria…" />
            </Campo>
            <Campo etiqueta="Tipo">
              <Selector value={tipo} onChange={(evento) => setTipo(evento.target.value)}>
                <option value="directivo">Directivo</option>
                <option value="asociado">Asociado</option>
                <option value="invitado">Invitado</option>
              </Selector>
            </Campo>
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalAbierto(false)} disabled={guardando}>Cancelar</BotonSecundario>
            <BotonPrimario type="button" onClick={() => void guardar()} disabled={guardando} icono="ri-user-add-line">
              {guardando ? 'Guardando…' : 'Agregar'}
            </BotonPrimario>
          </div>
        </div>
      </Modal>

      <Confirmacion
        abierto={paraEliminar !== null}
        titulo="Quitar asistente"
        mensaje={`¿Confirmás que querés quitar a "${paraEliminar?.nombre ?? ''}" de esta sesión?`}
        cargando={eliminando}
        onConfirmar={() => void confirmarEliminar()}
        onCancelar={() => setParaEliminar(null)}
        textoConfirmar="Quitar"
      />
    </div>
  );
}