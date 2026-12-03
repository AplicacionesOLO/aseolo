import { useEffect, useMemo, useState } from 'react';
import Modal from '@/components/base/Modal';
import { formatFechaCorta } from '@/lib/format';
import {
  actualizarConvenio,
  crearConvenio,
  eliminarConvenio,
  listarCategorias,
  listarConveniosAdmin,
  type CategoriaFila,
  type ConvenioAdmin,
  type EntradaConvenio,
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

const formularioVacio: EntradaConvenio = {
  comercio: '',
  descripcion: '',
  descuento: '',
  condiciones: '',
  categoriaId: null,
  vigenciaDesde: null,
  vigenciaHasta: null,
  contactoNombre: '',
  contactoTelefono: '',
  contactoEmail: '',
  sitioWeb: '',
  logoUrl: '',
  destacado: false,
  estado: 'borrador',
  orden: 0,
};

export default function ConveniosTab() {
  const [filas, setFilas] = useState<ConvenioAdmin[]>([]);
  const [categorias, setCategorias] = useState<CategoriaFila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState<'todos' | EstadoPublicacion>('todos');
  const [busqueda, setBusqueda] = useState('');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<ConvenioAdmin | null>(null);
  const [formulario, setFormulario] = useState<EntradaConvenio>(formularioVacio);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [paraEliminar, setParaEliminar] = useState<ConvenioAdmin | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      const [convenios, categoriasConvenio] = await Promise.all([listarConveniosAdmin(), listarCategorias('convenio')]);
      setFilas(convenios);
      setCategorias(categoriasConvenio);
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar los convenios. Revisá tu conexión e intentá de nuevo.');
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
      const coincideEstado = filtro === 'todos' || fila.estado === filtro;
      const coincideTexto = texto === '' || fila.comercio.toLowerCase().includes(texto) || fila.descuento.toLowerCase().includes(texto);
      return coincideEstado && coincideTexto;
    });
  }, [filas, filtro, busqueda]);

  const abrirNuevo = () => {
    setEditando(null);
    setFormulario({ ...formularioVacio, orden: filas.length + 1, categoriaId: categorias[0]?.id ?? null });
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const abrirEdicion = (fila: ConvenioAdmin) => {
    setEditando(fila);
    setFormulario({
      comercio: fila.comercio,
      descripcion: fila.descripcion,
      descuento: fila.descuento,
      condiciones: fila.condiciones,
      categoriaId: fila.categoriaId,
      vigenciaDesde: fila.vigenciaDesde,
      vigenciaHasta: fila.vigenciaHasta,
      contactoNombre: fila.contactoNombre,
      contactoTelefono: fila.contactoTelefono,
      contactoEmail: fila.contactoEmail,
      sitioWeb: fila.sitioWeb,
      logoUrl: fila.logoUrl,
      destacado: fila.destacado,
      estado: fila.estado,
      orden: fila.orden,
    });
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const guardar = async () => {
    if (!formulario.comercio.trim()) {
      setErrorFormulario('El nombre del comercio es obligatorio.');
      return;
    }
    setGuardando(true);
    setErrorFormulario('');
    try {
      if (editando) await actualizarConvenio(editando.id, formulario);
      else await crearConvenio(formulario);
      setModalAbierto(false);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      const mensaje = errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos guardar el convenio.';
      setErrorFormulario(mensaje.includes('duplicate') ? 'Ya existe un convenio con ese nombre o dirección.' : mensaje);
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (fila: ConvenioAdmin, estado: EstadoPublicacion) => {
    try {
      await actualizarConvenio(fila.id, {
        comercio: fila.comercio,
        descripcion: fila.descripcion,
        descuento: fila.descuento,
        condiciones: fila.condiciones,
        categoriaId: fila.categoriaId,
        vigenciaDesde: fila.vigenciaDesde,
        vigenciaHasta: fila.vigenciaHasta,
        contactoNombre: fila.contactoNombre,
        contactoTelefono: fila.contactoTelefono,
        contactoEmail: fila.contactoEmail,
        sitioWeb: fila.sitioWeb,
        logoUrl: fila.logoUrl,
        destacado: fila.destacado,
        estado,
        orden: fila.orden,
      });
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cambiar el estado del convenio.');
    }
  };

  const confirmarEliminar = async () => {
    if (!paraEliminar) return;
    setEliminando(true);
    try {
      await eliminarConvenio(paraEliminar.id);
      setParaEliminar(null);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos eliminar el convenio.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {([
            { id: 'todos', etiqueta: `Todos (${filas.length})` },
            { id: 'publicado', etiqueta: `Publicados (${filas.filter((f) => f.estado === 'publicado').length})` },
            { id: 'borrador', etiqueta: `Borradores (${filas.filter((f) => f.estado === 'borrador').length})` },
          ] as Array<{ id: 'todos' | EstadoPublicacion; etiqueta: string }>).map((opcion) => (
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
        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-56">
            <i className="ri-search-line pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground-400" aria-hidden="true" />
            <input
              type="search"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar comercio…"
              className="w-full box-border rounded-full border-2 border-foreground-950/10 bg-background-50 py-2 pl-9 pr-3 text-xs text-foreground-900 outline-none focus:border-primary-500"
            />
          </div>
          <BotonPrimario type="button" icono="ri-add-line" onClick={abrirNuevo}>
            Nuevo
          </BotonPrimario>
        </div>
      </div>

      {error ? <AvisoError mensaje={error} /> : null}

      {cargando ? (
        <Cargando texto="Cargando convenios…" />
      ) : visibles.length === 0 ? (
        <EstadoVacio titulo="Sin convenios" mensaje="Agregá un comercio aliado para que aparezca en la portada." icono="ri-store-2-line" />
      ) : (
        <div className="overflow-hidden rounded-card border border-foreground-950/10 bg-background-50 shadow-soft">
          <div className="hidden grid-cols-[1.6fr_0.8fr_0.9fr_0.9fr_auto] gap-3 border-b border-foreground-950/10 bg-background-100 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500 md:grid">
            <span>Comercio</span>
            <span>Beneficio</span>
            <span>Vigencia</span>
            <span>Estado</span>
            <span className="text-right">Acciones</span>
          </div>
          <div className="divide-y divide-foreground-950/5">
            {visibles.map((fila) => (
              <div key={fila.id} className="grid gap-3 px-4 py-3 md:grid-cols-[1.6fr_0.8fr_0.9fr_0.9fr_auto] md:items-center">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-foreground-950">{fila.comercio}</p>
                    {fila.destacado ? <i className="ri-star-fill text-xs text-accent-600" aria-label="Destacado" /> : null}
                  </div>
                  <p className="truncate text-[11px] text-foreground-500">{fila.categoriaNombre} · {fila.contactoNombre || 'Sin contacto'}</p>
                </div>
                <span className="text-sm font-bold text-secondary-700">{fila.descuento || '—'}</span>
                <span className="text-[11px] text-foreground-600">{fila.vigenciaHasta ? `Hasta ${formatFechaCorta(fila.vigenciaHasta)}` : 'Sin fecha'}</span>
                <EtiquetaEstado estado={fila.estado} />
                <div className="flex items-center justify-end gap-1">
                  {fila.estado === 'publicado' ? (
                    <button
                      type="button"
                      onClick={() => void cambiarEstado(fila, 'borrador')}
                      title="Despublicar"
                      aria-label={`Despublicar ${fila.comercio}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200"
                    >
                      <i className="ri-eye-off-line text-base" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void cambiarEstado(fila, 'publicado')}
                      title="Publicar"
                      aria-label={`Publicar ${fila.comercio}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-accent-700 hover:bg-accent-100"
                    >
                      <i className="ri-check-double-line text-base" aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => abrirEdicion(fila)}
                    title="Editar"
                    aria-label={`Editar ${fila.comercio}`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200"
                  >
                    <i className="ri-edit-line text-base" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setParaEliminar(fila)}
                    title="Eliminar"
                    aria-label={`Eliminar ${fila.comercio}`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-secondary-700 hover:bg-secondary-50"
                  >
                    <i className="ri-delete-bin-line text-base" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        title={editando ? 'Editar convenio' : 'Nuevo convenio'}
        description="Los convenios publicados aparecen en la sección de comercios aliados."
        wide
      >
        <div className="space-y-4">
          {errorFormulario ? <AvisoError mensaje={errorFormulario} /> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Comercio">
              <Entrada value={formulario.comercio} onChange={(evento) => setFormulario({ ...formulario, comercio: evento.target.value })} placeholder="Clínica San Rafael" />
            </Campo>
            <Campo etiqueta="Beneficio o descuento">
              <Entrada value={formulario.descuento} onChange={(evento) => setFormulario({ ...formulario, descuento: evento.target.value })} placeholder="Exclusivo / 15% de descuento" />
            </Campo>
            <Campo etiqueta="Categoría">
              <Selector value={formulario.categoriaId ?? ''} onChange={(evento) => setFormulario({ ...formulario, categoriaId: evento.target.value || null })}>
                <option value="">General</option>
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
                ))}
              </Selector>
            </Campo>
            <Campo etiqueta="Estado">
              <Selector value={formulario.estado} onChange={(evento) => setFormulario({ ...formulario, estado: evento.target.value as EstadoPublicacion })}>
                <option value="borrador">Borrador</option>
                <option value="publicado">Publicado</option>
                <option value="archivado">Archivado</option>
              </Selector>
            </Campo>
          </div>

          <Campo etiqueta="Descripción">
            <AreaTexto rows={2} value={formulario.descripcion} onChange={(evento) => setFormulario({ ...formulario, descripcion: evento.target.value })} />
          </Campo>
          <Campo etiqueta="Condiciones">
            <AreaTexto rows={2} value={formulario.condiciones} onChange={(evento) => setFormulario({ ...formulario, condiciones: evento.target.value })} />
          </Campo>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Vigencia desde">
              <Entrada type="date" value={formulario.vigenciaDesde ?? ''} onChange={(evento) => setFormulario({ ...formulario, vigenciaDesde: evento.target.value || null })} />
            </Campo>
            <Campo etiqueta="Vigencia hasta">
              <Entrada type="date" value={formulario.vigenciaHasta ?? ''} onChange={(evento) => setFormulario({ ...formulario, vigenciaHasta: evento.target.value || null })} />
            </Campo>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Campo etiqueta="Contacto">
              <Entrada value={formulario.contactoNombre} onChange={(evento) => setFormulario({ ...formulario, contactoNombre: evento.target.value })} />
            </Campo>
            <Campo etiqueta="Teléfono">
              <Entrada value={formulario.contactoTelefono} onChange={(evento) => setFormulario({ ...formulario, contactoTelefono: evento.target.value })} />
            </Campo>
            <Campo etiqueta="Orden">
              <Entrada type="number" min={0} value={formulario.orden} onChange={(evento) => setFormulario({ ...formulario, orden: Number(evento.target.value) })} />
            </Campo>
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-background-100 px-3.5 py-3">
            <input type="checkbox" checked={formulario.destacado} onChange={(evento) => setFormulario({ ...formulario, destacado: evento.target.checked })} className="h-4 w-4 cursor-pointer accent-primary-600" />
            <span className="text-xs font-semibold text-foreground-800">Destacar en la portada</span>
          </label>

          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalAbierto(false)} disabled={guardando}>Cancelar</BotonSecundario>
            <BotonPrimario type="button" onClick={() => void guardar()} disabled={guardando} icono={guardando ? 'ri-loader-4-line' : 'ri-save-3-line'}>
              {guardando ? 'Guardando…' : 'Guardar convenio'}
            </BotonPrimario>
          </div>
        </div>
      </Modal>

      <Confirmacion
        abierto={paraEliminar !== null}
        titulo="Eliminar convenio"
        mensaje={`¿Confirmás que querés eliminar "${paraEliminar?.comercio ?? ''}"? Esta acción no se puede deshacer.`}
        cargando={eliminando}
        onConfirmar={() => void confirmarEliminar()}
        onCancelar={() => setParaEliminar(null)}
      />
    </div>
  );
}