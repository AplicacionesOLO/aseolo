import { useState } from 'react';
import Modal from '@/components/base/Modal';
import type { PerfilAdmin } from '@/services/adminOrganizacionService';
import { eliminarAsistente, guardarAsistente, type AsistenteFila } from '@/services/adminSesionesService';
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

export default function AsistentesPanel({
  sesionId,
  asistentes,
  perfiles,
  quorumRequerido,
  onRefresh,
}: {
  sesionId: string;
  asistentes: AsistenteFila[];
  perfiles: PerfilAdmin[];
  quorumRequerido: number;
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

  const presentes = asistentes.filter((asistente) => asistente.presente).length;
  const alcanzado = quorumRequerido > 0 && presentes >= quorumRequerido;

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

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 rounded-xl bg-background-100 px-4 py-2.5">
          <span className={`flex h-9 w-9 items-center justify-center rounded-full ${alcanzado ? 'bg-accent-100 text-accent-800' : 'bg-secondary-100 text-secondary-700'}`}>
            <i className={alcanzado ? 'ri-checkbox-circle-line text-lg' : 'ri-error-warning-line text-lg'} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-foreground-950">{presentes} de {asistentes.length} presentes</p>
            <p className="text-[11px] text-foreground-500">Quórum requerido: {quorumRequerido} · {alcanzado ? 'Alcanzado' : 'No alcanzado'}</p>
          </div>
        </div>
        <BotonPrimario type="button" icono="ri-user-add-line" onClick={abrirNuevo}>
          Agregar asistente
        </BotonPrimario>
      </div>

      {error ? <AvisoError mensaje={error} /> : null}

      {asistentes.length === 0 ? (
        <EstadoVacio titulo="Sin asistentes registrados" mensaje="Agregá a las personas participantes para calcular el quórum." icono="ri-team-line" />
      ) : (
        <div className="divide-y divide-foreground-950/5 overflow-hidden rounded-xl border border-foreground-950/10 bg-background-50">
          {asistentes.map((asistente) => (
            <div key={asistente.id} className="flex items-center gap-3 px-4 py-3">
              <button
                type="button"
                onClick={() => void alternarPresencia(asistente)}
                aria-label={asistente.presente ? 'Marcar ausente' : 'Marcar presente'}
                aria-pressed={asistente.presente}
                className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors ${
                  asistente.presente ? 'bg-accent-100 text-accent-800' : 'bg-background-200 text-foreground-500'
                }`}
              >
                <i className={asistente.presente ? 'ri-user-follow-line text-base' : 'ri-user-unfollow-line text-base'} aria-hidden="true" />
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground-950">{asistente.nombre}</p>
                <p className="text-[11px] text-foreground-500">{asistente.cargo || 'Sin cargo'} · {asistente.tipo}</p>
              </div>
              <EtiquetaEstado estado={asistente.presente ? 'aprobado' : 'pendiente'} textoPersonalizado={asistente.presente ? 'Presente' : 'Ausente'} />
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