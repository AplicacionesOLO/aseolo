import { useEffect, useMemo, useState } from 'react';
import Modal from '@/components/base/Modal';
import { formatFechaLarga } from '@/lib/format';
import {
  actualizarNoticia,
  crearNoticia,
  eliminarNoticia,
  listarCategorias,
  listarNoticiasAdmin,
  type CategoriaFila,
  type EntradaNoticia,
  type EstadoPublicacion,
  type NoticiaAdmin,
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

function aDatetimeLocal(iso: string | null): string {
  if (!iso) return '';
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return '';
  const desplazamiento = fecha.getTimezoneOffset() * 60 * 1000;
  return new Date(fecha.getTime() - desplazamiento).toISOString().slice(0, 16);
}

const formularioVacio: EntradaNoticia = {
  titulo: '',
  extracto: '',
  contenido: '',
  categoriaId: null,
  imagenDestacadaUrl: '',
  fechaPublicacion: new Date().toISOString().slice(0, 16),
  destacada: false,
  estado: 'borrador',
};

export default function NoticiasTab() {
  const [filas, setFilas] = useState<NoticiaAdmin[]>([]);
  const [categorias, setCategorias] = useState<CategoriaFila[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState<'todos' | EstadoPublicacion>('todos');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<NoticiaAdmin | null>(null);
  const [formulario, setFormulario] = useState<EntradaNoticia>(formularioVacio);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState('');
  const [paraEliminar, setParaEliminar] = useState<NoticiaAdmin | null>(null);
  const [eliminando, setEliminando] = useState(false);

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      const [noticias, categoriasNoticia] = await Promise.all([listarNoticiasAdmin(), listarCategorias('noticia')]);
      setFilas(noticias);
      setCategorias(categoriasNoticia);
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cargar las noticias. Revisá tu conexión e intentá de nuevo.');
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
    setFormulario({ ...formularioVacio, categoriaId: categorias[0]?.id ?? null });
    setErrorFormulario('');
    setModalAbierto(true);
  };

  const abrirEdicion = (fila: NoticiaAdmin) => {
    setEditando(fila);
    setFormulario({
      titulo: fila.titulo,
      extracto: fila.extracto,
      contenido: fila.contenido,
      categoriaId: fila.categoriaId,
      imagenDestacadaUrl: fila.imagenDestacadaUrl,
      fechaPublicacion: aDatetimeLocal(fila.fechaPublicacion),
      destacada: fila.destacada,
      estado: fila.estado,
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
      const entrada: EntradaNoticia = {
        ...formulario,
        fechaPublicacion: formulario.fechaPublicacion ? new Date(formulario.fechaPublicacion).toISOString() : null,
      };
      if (editando) await actualizarNoticia(editando.id, entrada);
      else await crearNoticia(entrada);
      setModalAbierto(false);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      const mensaje = errorCapturado instanceof Error ? errorCapturado.message : 'No pudimos guardar la noticia.';
      setErrorFormulario(mensaje.includes('duplicate') ? 'Ya existe una noticia con ese título.' : mensaje);
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (fila: NoticiaAdmin, estado: EstadoPublicacion) => {
    try {
      await actualizarNoticia(fila.id, {
        titulo: fila.titulo,
        extracto: fila.extracto,
        contenido: fila.contenido,
        categoriaId: fila.categoriaId,
        imagenDestacadaUrl: fila.imagenDestacadaUrl,
        fechaPublicacion: fila.fechaPublicacion,
        destacada: fila.destacada,
        estado,
      });
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos cambiar el estado de la noticia.');
    }
  };

  const confirmarEliminar = async () => {
    if (!paraEliminar) return;
    setEliminando(true);
    try {
      await eliminarNoticia(paraEliminar.id);
      setParaEliminar(null);
      await cargar();
    } catch (errorCapturado) {
      console.error(errorCapturado);
      setError('No pudimos eliminar la noticia.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {([
            { id: 'todos', etiqueta: `Todas (${filas.length})` },
            { id: 'publicado', etiqueta: `Publicadas (${filas.filter((f) => f.estado === 'publicado').length})` },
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
        <BotonPrimario type="button" icono="ri-add-line" onClick={abrirNuevo}>
          Nueva noticia
        </BotonPrimario>
      </div>

      {error ? <AvisoError mensaje={error} /> : null}

      {cargando ? (
        <Cargando texto="Cargando noticias…" />
      ) : visibles.length === 0 ? (
        <EstadoVacio titulo="Sin noticias" mensaje="Publicá un comunicado o convocatoria para la comunidad." icono="ri-newspaper-line" />
      ) : (
        <div className="grid gap-3">
          {visibles.map((fila) => (
            <article key={fila.id} className="flex flex-col gap-3 rounded-card border border-foreground-950/10 bg-background-50 p-4 shadow-soft sm:flex-row sm:items-start">
              <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-background-200 sm:h-20 sm:w-32">
                {fila.imagenDestacadaUrl ? (
                  <img src={fila.imagenDestacadaUrl} alt={fila.titulo} title={`${fila.titulo} · ASEOLO`} className="absolute inset-0 h-full w-full object-cover object-top" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-foreground-400">
                    <i className="ri-image-line text-xl" aria-hidden="true" />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <EtiquetaEstado estado={fila.estado} />
                  <span className="rounded-full bg-background-200 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-foreground-600">{fila.categoriaNombre}</span>
                  {fila.destacada ? <i className="ri-star-fill text-xs text-accent-600" aria-label="Destacada" /> : null}
                </div>
                <h3 className="mt-1.5 font-heading text-base font-bold leading-snug text-foreground-950">{fila.titulo}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-foreground-600">{fila.extracto || 'Sin extracto.'}</p>
                <p className="mt-1.5 text-[11px] text-foreground-500">{formatFechaLarga(fila.fechaPublicacion)} · {fila.visitas} visitas</p>
              </div>
              <div className="flex items-center gap-1 sm:flex-col sm:items-end">
                {fila.estado === 'publicado' ? (
                  <button type="button" onClick={() => void cambiarEstado(fila, 'borrador')} title="Despublicar" aria-label={`Despublicar ${fila.titulo}`} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200">
                    <i className="ri-eye-off-line text-base" aria-hidden="true" />
                  </button>
                ) : (
                  <button type="button" onClick={() => void cambiarEstado(fila, 'publicado')} title="Publicar" aria-label={`Publicar ${fila.titulo}`} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-accent-700 hover:bg-accent-100">
                    <i className="ri-check-double-line text-base" aria-hidden="true" />
                  </button>
                )}
                <button type="button" onClick={() => abrirEdicion(fila)} title="Editar" aria-label={`Editar ${fila.titulo}`} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-foreground-600 hover:bg-background-200">
                  <i className="ri-edit-line text-base" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => setParaEliminar(fila)} title="Eliminar" aria-label={`Eliminar ${fila.titulo}`} className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-secondary-700 hover:bg-secondary-50">
                  <i className="ri-delete-bin-line text-base" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalAbierto}
        onClose={() => setModalAbierto(false)}
        title={editando ? 'Editar noticia' : 'Nueva noticia'}
        description="Las noticias publicadas aparecen en la sección de novedades de la portada."
        wide
      >
        <div className="space-y-4">
          {errorFormulario ? <AvisoError mensaje={errorFormulario} /> : null}
          <Campo etiqueta="Título">
            <Entrada value={formulario.titulo} onChange={(evento) => setFormulario({ ...formulario, titulo: evento.target.value })} placeholder="Asamblea General Ordinaria 2026" />
          </Campo>

          <div className="grid gap-4 sm:grid-cols-2">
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
                <option value="publicado">Publicada</option>
                <option value="archivado">Archivada</option>
              </Selector>
            </Campo>
          </div>

          <Campo etiqueta="Extracto" ayuda="Resumen breve que se muestra en la tarjeta.">
            <AreaTexto rows={2} maxLength={220} value={formulario.extracto} onChange={(evento) => setFormulario({ ...formulario, extracto: evento.target.value })} />
          </Campo>

          <Campo etiqueta="Contenido" ayuda="Separá los párrafos con una línea en blanco.">
            <AreaTexto rows={7} value={formulario.contenido} onChange={(evento) => setFormulario({ ...formulario, contenido: evento.target.value })} />
          </Campo>

          <Campo etiqueta="Imagen destacada (URL)">
            <Entrada value={formulario.imagenDestacadaUrl} onChange={(evento) => setFormulario({ ...formulario, imagenDestacadaUrl: evento.target.value })} placeholder="https://..." />
          </Campo>

          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Fecha de publicación">
              <Entrada type="datetime-local" value={formulario.fechaPublicacion ?? ''} onChange={(evento) => setFormulario({ ...formulario, fechaPublicacion: evento.target.value || null })} />
            </Campo>
            <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl bg-background-100 px-3.5 py-3">
              <input type="checkbox" checked={formulario.destacada} onChange={(evento) => setFormulario({ ...formulario, destacada: evento.target.checked })} className="h-4 w-4 cursor-pointer accent-primary-600" />
              <span className="text-xs font-semibold text-foreground-800">Destacar en la portada</span>
            </label>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-foreground-950/10 pt-4 sm:flex-row sm:justify-end">
            <BotonSecundario type="button" onClick={() => setModalAbierto(false)} disabled={guardando}>Cancelar</BotonSecundario>
            <BotonPrimario type="button" onClick={() => void guardar()} disabled={guardando} icono={guardando ? 'ri-loader-4-line' : 'ri-save-3-line'}>
              {guardando ? 'Guardando…' : 'Guardar noticia'}
            </BotonPrimario>
          </div>
        </div>
      </Modal>

      <Confirmacion
        abierto={paraEliminar !== null}
        titulo="Eliminar noticia"
        mensaje={`¿Confirmás que querés eliminar "${paraEliminar?.titulo ?? ''}"? Esta acción no se puede deshacer.`}
        cargando={eliminando}
        onConfirmar={() => void confirmarEliminar()}
        onCancelar={() => setParaEliminar(null)}
      />
    </div>
  );
}