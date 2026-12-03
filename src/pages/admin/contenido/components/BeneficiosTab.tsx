import { useEffect, useMemo, useState } from 'react';
import Modal from '@/components/base/Modal';
import { formatFechaCorta } from '@/lib/format';
import {
  actualizarBeneficio,
  crearBeneficio,
  eliminarBeneficio,
  listarBeneficiosAdmin,
  listarCategorias,
  type BeneficioAdmin,
  type CategoriaFila,
  type EntradaBeneficio,
  type EstadoPublicacion,
} from '@/services/adminContenidoService';
import {
  AreaTexto,
  AvisoError,
  BotonPrimario,
  BotonSecundario,
  Campo,
  Cargando,
  Confirmacion,
  Entrada,
  EstadoVacio,
  EtiquetaEstado,
  Selector,
} from '@/pages/admin/components/ui';

const ICONOS = [
  'ri-shield-check-line',
  'ri-graduation-cap-line',
  'ri-safe-2-line',
  'ri-heart-pulse-line',
  'ri-bus-2-line',
  'ri-line-chart-line',
  'ri-gift-line',
  'ri-hand-heart-line',
];

const formularioVacio: EntradaBeneficio = {
  titulo: '',
  resumen: '',
  descripcion: '',
  categoriaId: null,
  icono: 'ri-gift-line',
  requisitos: '',
  destacado: false,
  estado: 'borrador',
  orden: 0,
  vigenciaDesde: null,
  vigenciaHasta: null,
};

export default function BeneficiosTab() {
  const [filas, setFilas] = useState<BeneficioAdmin[]>([]);
  const [categorias, setCategorias] = useState<CategoriaFila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState<'todos' | EstadoPublicacion>('todos');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<BeneficioAdmin | null>(null);
  const [formulario, setFormulario] = useState<EntradaBeneficio>(formularioVacio);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');

  const [paraEliminar, setParaEliminar] = useState<BeneficioAdmin | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      const [beneficios, categoriasBeneficio] = await Promise.all([listarBeneficiosAdmin(), listarCategorias('beneficio')]);
      setFilas(beneficios);
      setCategorias(categoriasBeneficio);
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar los beneficios. Revisá tu conexión e intentá de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    void cargar();
  }, []);

  const visibles = useMemo(
    () => (filtro === 'todos' ? filas : filas.filter((fila) => fila.estado === filtro)),
    [filas, filtro],
  );

  const abrirNuevo = () => {
    setEditando(null);
    setFormulario({ ...formularioVacio, orden: filas.length + 1, categoriaId: categorias[0]?.id ?? null });
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const abrirEdicion = (fila: BeneficioAdmin) => {
    setEditando(fila);
    setFormulario({
      titulo: fila.titulo,
      resumen: fila.resumen,
      descripcion: fila.descripcion,
      categoriaId: fila.categoriaId,
      icono: fila.icono,
      requisitos: fila.requisitos,
      destacado: fila.destacado,
      estado: fila.estado,
      orden: fila.orden,
      vigenciaDesde: fila.vigenciaDesde,
      vigenciaHasta: fila.vigenciaHasta,
    });
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const guardar = async () => {
    if (!formulario.titulo.trim()) {
      setErrorFormulario('El título es obligatorio.');
      return;
    }
    setGuardando(true);
    setErrorFormulario('');
    try {
      if (editando) await actualizarBeneficio(editando.id, formulario);
      else await crearBeneficio(formulario);
      setModalAbierto(false);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      const mensaje = errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos guardar el beneficio.';
      setErrorFormulario(
        mensaje.includes('duplicate') ? 'Ya existe un beneficio con un título o dirección similar.' : mensaje,
      );
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (fila: BeneficioAdmin, estado: EstadoPublicacion) => {
    try {
      await actualizarBeneficio(fila.id, {
        titulo: fila.titulo,
        resumen: fila.resumen,
        descripcion: fila.descripcion,
        categoriaId: fila.categoriaId,
        icono: fila.icono,
        requisitos: fila.requisitos,
        destacado: fila.destacado,
        estado,
        orden: fila.orden,
        vigenciaDesde: fila.vigenciaDesde,
        vigenciaHasta: fila.vigenciaHasta,
      });
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cambiar el estado del beneficio.');
    }
  };

  const confirmarEliminar = async () => {
    if (!paraEliminar) return;
    setEliminando(true);
    try {
      await eliminarBeneficio(paraEliminar.id);
      setParaEliminar(null);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos eliminar el beneficio.');
    } finally {
      setEliminando(false);
    }
  };

  const filtros: Array<{ id: 'todos' | EstadoPublicacion; etiqueta: string }> = [
    { id: 'todos', etiqueta: `Todos (${filas.length})` },
    { id: 'publicado', etiqueta: `Publicados (${filas.filter((f) => f.estado === 'publicado').length})` },
    { id: 'borrador', etiqueta: `Borradores (${filas.filter((f) => f.estado === 'borrador').length})` },
    { id: 'archivado', etiqueta: `Archivados (${filas.filter((f) => f.estado === 'archivado').length})` },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {filtros.map((opcion) => (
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
        <BotonPrimario type="button" icono="ri-add-line" onClick={abrirNuevo}>
          Nuevo beneficio
        </BotonPrimario>
      </div>

      {error ? <AvisoError mensaje={error} /> : null}

      {cargando ? (
        <Cargando texto="Cargando beneficios…" />
      ) : visibles.length === 0 ? (
        <EstadoVacio titulo="Sin beneficios en esta vista" mensaje="Creá un beneficio o cambiá el filtro para ver otros estados." icono="ri-gift-line" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visibles.map((fila) => (
            <article key={fila.id} className="flex flex-col rounded-card border border-foreground-950/10 bg-background-50 p-4 shadow-soft">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                  <i className={`${fila.icono} text-lg`} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <EtiquetaEstado estado={fila.estado} />
                    <span className="rounded-full bg-background-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-600">
                      {fila.categoriaNombre}
                    </span>
                    {fila.destacado ? (
                      <span className="rounded-full bg-accent-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-accent-900">
                        Destacado
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-1.5 font-heading text-base font-bold leading-snug text-foreground-950">{fila.titulo}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-foreground-600">{fila.resumen || 'Sin resumen.'}</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-foreground-500">
                <span className="flex items-center gap-1">
                  <i className="ri-sort-asc text-xs" aria-hidden="true" />
                  Orden {fila.orden}
                </span>
                {fila.vigenciaHasta ? (
                  <span className="flex items-center gap-1">
                    <i className="ri-calendar-check-line text-xs" aria-hidden="true" />
                    Hasta {formatFechaCorta(fila.vigenciaHasta)}
                  </span>
                ) : null}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-foreground-950/10 pt-3">
                {fila.estado === 'publicado' ? (
                  <button
                    type="button"
                    onClick={() => void cambiarEstado(fila, 'borrador')}
                    className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-background-100 px-2.5 py-1.5 text-[11px] font-bold text-foreground-700 hover:bg-background-200"
                  >
                    <i className="ri-eye-off-line text-sm" aria-hidden="true" />
                    Despublicar
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void cambiarEstado(fila, 'publicado')}
                    className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-accent-100 px-2.5 py-1.5 text-[11px] font-bold text-accent-900 hover:bg-accent-200"
                  >
                    <i className="ri-check-double-line text-sm" aria-hidden="true" />
                    Publicar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => abrirEdicion(fila)}
                  className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-background-100 px-2.5 py-1.5 text-[11px] font-bold text-foreground-700 hover:bg-background-200"
                >
                  <i className="ri-edit-line text-sm" aria-hidden="true" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => setParaEliminar(fila)}
                  className="ml-auto flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[11px] font-bold text-secondary-700 hover:bg-secondary-50"
                >
                  <i className="ri-delete-bin-line text-sm" aria-hidden="true" />
                  Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        title={editando ? 'Editar beneficio' : 'Nuevo beneficio'}
        description="Los cambios se reflejan en la portada apenas el beneficio esté publicado."
        wide
      >
        <div className="space-y-4">
          {errorFormulario ? <AvisoError mensaje={errorFormulario} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Título">
              <Entrada
                value={formulario.titulo}
                onChange={(evento) => setFormulario({ ...formulario, titulo: evento.target.value })}
                placeholder="Seguro de vida colectivo"
              />
            </Campo>
            <Campo etiqueta="Categoría">
              <Selector
                value={formulario.categoriaId ?? ''}
                onChange={(evento) => setFormulario({ ...formulario, categoriaId: evento.target.value || null })}
              >
                <option value="">General</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))}
              </Selector>
            </Campo>
          </div>

          <Campo etiqueta="Resumen" ayuda="Texto corto que aparece en la tarjeta de la portada.">
            <AreaTexto
              rows={2}
              value={formulario.resumen}
              onChange={(evento) => setFormulario({ ...formulario, resumen: evento.target.value })}
              maxLength={180}
            />
          </Campo>

          <Campo etiqueta="Descripción completa">
            <AreaTexto
              rows={4}
              value={formulario.descripcion}
              onChange={(evento) => setFormulario({ ...formulario, descripcion: evento.target.value })}
            />
          </Campo>

          <Campo etiqueta="Requisitos">
            <AreaTexto
              rows={2}
              value={formulario.requisitos}
              onChange={(evento) => setFormulario({ ...formulario, requisitos: evento.target.value })}
            />
          </Campo>

          <div className="grid gap-4 sm:grid-cols-3">
            <Campo etiqueta="Estado">
              <Selector
                value={formulario.estado}
                onChange={(evento) => setFormulario({ ...formulario, estado: evento.target.value as EstadoPublicacion })}
              >
                <option value="borrador">Borrador</option>
                <option value="publicado">Publicado</option>
                <option value="archivado">Archivado</option>
              </Selector>
            </Campo>
            <Campo etiqueta="Orden">
              <Entrada
                type="number"
                min={0}
                value={formulario.orden}
                onChange={(evento) => setFormulario({ ...formulario, orden: Number(evento.target.value) })}
              />
            </Campo>
            <Campo etiqueta="Vigencia hasta">
              <Entrada
                type="date"
                value={formulario.vigenciaHasta ?? ''}
                onChange={(evento) => setFormulario({ ...formulario, vigenciaHasta: evento.target.value || null })}
              />
            </Campo>
          </div>

          <div>
            <p className="text-xs font-bold text-foreground-700">Ícono</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ICONOS.map((icono) => (
                <button
                  key={icono}
                  type="button"
                  onClick={() => setFormulario({ ...formulario, icono })}
                  aria-pressed={formulario.icono === icono}
                  className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-2 transition-colors ${
                    formulario.icono === icono
                      ? 'border-primary-500 bg-primary-100 text-primary-800'
                      : 'border-foreground-950/10 text-foreground-600 hover:border-primary-300'
                  }`}
                >
                  <i className={`${icono} text-lg`} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-background-100 px-3.5 py-3">
            <input
              type="checkbox"
              checked={formulario.destacado}
              onChange={(evento) => setFormulario({ ...formulario, destacado: evento.target.checked })}
              className="h-4 w-4 cursor-pointer accent-primary-600"
            />
            <span className="text-xs font-semibold text-foreground-800">Mostrar como beneficio destacado</span>
          </label>

          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalAbierto(false)} disabled={guardando}>
              Cancelar
            </BotonSecundario>
            <BotonPrimario type="button" onClick={() => void guardar()} disabled={guardando} icono={guardando ? 'ri-loader-4-line' : 'ri-save-3-line'}>
              {guardando ? 'Guardando…' : 'Guardar beneficio'}
            </BotonPrimario>
          </div>
        </div>
      </Modal>

      <Confirmacion
        abierto={paraEliminar !== null}
        titulo="Eliminar beneficio"
        mensaje={`¿Confirmás que querés eliminar "${paraEliminar?.titulo ?? ''}"? Esta acción no se puede deshacer.`}
        cargando={eliminando}
        onConfirmar={() => void confirmarEliminar()}
        onCancelar={() => setParaEliminar(null)}
      />
    </div>
  );
}