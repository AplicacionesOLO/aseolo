import { useEffect, useMemo, useState } from 'react';
import Modal from '@/components/base/Modal';
import { formatCRCEnta, inicialesDe } from '@/lib/format';
import {
  actualizarProducto,
  cambiarEstadoProducto,
  crearProducto,
  eliminarProducto,
  listarCatalogoAdmin,
  listarConveniosOpciones,
  type ConvenioOpcion,
  type EntradaProducto,
  type ProductoTienda,
} from '@/services/tiendaService';
import {
  AvisoError,
  AvisoExito,
  BotonPrimario,
  BotonSecundario,
  Campo,
  Cargando,
  Confirmacion,
  Entrada,
  AreaTexto,
  Selector,
  EstadoVacio,
  EtiquetaEstado,
} from '@/pages/admin/components/ui';

interface FormularioProducto {
  id: string | null;
  convenioId: string;
  nombre: string;
  descripcion: string;
  precio: string;
  puntos: string;
  imagenUrl: string;
  activo: boolean;
  orden: string;
}

const FORMULARIO_VACIO: FormularioProducto = {
  id: null,
  convenioId: '',
  nombre: '',
  descripcion: '',
  precio: '0',
  puntos: '100',
  imagenUrl: '',
  activo: true,
  orden: '0',
};

export default function CatalogoTab({ recargar }: { recargar: number }) {
  const [productos, setProductos] = useState<ProductoTienda[]>([]);
  const [convenios, setConvenios] = useState<ConvenioOpcion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refresco, setRefresco] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [filtroConvenio, setFiltroConvenio] = useState('Todos');
  const [formulario, setFormulario] = useState<FormularioProducto | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errorFormulario, setErrorFormulario] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [porEliminar, setPorEliminar] = useState<ProductoTienda | null>(null);
  const [eliminando, setEliminando] = useState(false);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);

    (async () => {
      try {
        const [catalogo, opciones] = await Promise.all([listarCatalogoAdmin(), listarConveniosOpciones()]);
        if (!vigente) return;
        setProductos(catalogo);
        setConvenios(opciones);
      } catch {
        if (vigente) setError('No pudimos cargar el catálogo. Revisá la conexión e intentá de nuevo.');
      } finally {
        if (vigente) setCargando(false);
      }
    })();

    return () => {
      vigente = false;
    };
  }, [refresco, recargar]);

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return productos.filter((producto) => {
      const coincideConvenio = filtroConvenio === 'Todos' || producto.convenioNombre === filtroConvenio;
      const coincideTexto =
        texto === '' ||
        producto.nombre.toLowerCase().includes(texto) ||
        producto.convenioNombre.toLowerCase().includes(texto);
      return coincideConvenio && coincideTexto;
    });
  }, [productos, busqueda, filtroConvenio]);

  const abrirNuevo = () => {
    setErrorFormulario(null);
    setFormulario({ ...FORMULARIO_VACIO, convenioId: convenios[0]?.id ?? '' });
  };

  const abrirEdicion = (producto: ProductoTienda) => {
    setErrorFormulario(null);
    setFormulario({
      id: producto.id,
      convenioId: producto.convenioId,
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: String(producto.precio),
      puntos: String(producto.puntos),
      imagenUrl: producto.imagenUrl ?? '',
      activo: producto.activo,
      orden: '0',
    });
  };

  const guardar = async () => {
    if (!formulario) return;
    if (!formulario.convenioId) {
      setErrorFormulario('Seleccioná el convenio al que pertenece el producto.');
      return;
    }
    if (!formulario.nombre.trim()) {
      setErrorFormulario('Escribí el nombre del producto o servicio.');
      return;
    }
    if (Number(formulario.puntos) <= 0) {
      setErrorFormulario('Los puntos deben ser mayores que cero.');
      return;
    }

    setGuardando(true);
    setErrorFormulario(null);

    const entrada: EntradaProducto = {
      convenioId: formulario.convenioId,
      nombre: formulario.nombre,
      descripcion: formulario.descripcion,
      precio: Number(formulario.precio) || 0,
      puntos: Number(formulario.puntos) || 0,
      imagenUrl: formulario.imagenUrl,
      activo: formulario.activo,
      orden: Number(formulario.orden) || 0,
    };

    try {
      if (formulario.id) {
        await actualizarProducto(formulario.id, entrada);
        setMensaje('Producto actualizado correctamente.');
      } else {
        await crearProducto(entrada);
        setMensaje('Producto agregado al catálogo.');
      }
      setFormulario(null);
      setRefresco((valor) => valor + 1);
    } catch (excepcion) {
      setErrorFormulario(excepcion instanceof Error ? excepcion.message : 'No pudimos guardar el producto.');
    } finally {
      setGuardando(false);
    }
  };

  const alternarActivo = async (producto: ProductoTienda) => {
    try {
      await cambiarEstadoProducto(producto.id, !producto.activo);
      setProductos((lista) =>
        lista.map((item) => (item.id === producto.id ? { ...item, activo: !item.activo } : item)),
      );
    } catch {
      setError('No pudimos cambiar el estado del producto.');
    }
  };

  const eliminar = async () => {
    if (!porEliminar) return;
    setEliminando(true);
    try {
      await eliminarProducto(porEliminar.id);
      setProductos((lista) => lista.filter((item) => item.id !== porEliminar.id));
      setMensaje('Producto eliminado del catálogo.');
      setPorEliminar(null);
    } catch {
      setError('No pudimos eliminar el producto.');
    } finally {
      setEliminando(false);
    }
  };

  if (cargando) return <Cargando texto="Cargando catálogo de convenios…" />;

  return (
    <div className="space-y-4">
      {error ? <AvisoError mensaje={error} /> : null}
      {mensaje ? <AvisoExito mensaje={mensaje} /> : null}

      <div className="flex flex-col gap-3 rounded-card border border-foreground-950/10 bg-background-50 p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <i
              className="ri-search-line pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-foreground-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
              placeholder="Buscar producto..."
              className="w-full box-border rounded-full border-2 border-foreground-950/10 bg-background-100 py-2 pl-9 pr-3 text-sm text-foreground-900 outline-none placeholder:text-foreground-400 focus:border-primary-500 focus:bg-background-50"
            />
          </div>
          <select
            value={filtroConvenio}
            onChange={(evento) => setFiltroConvenio(evento.target.value)}
            className="w-full cursor-pointer rounded-full border-2 border-foreground-950/10 bg-background-100 px-3 py-2 text-xs font-semibold text-foreground-800 outline-none focus:border-primary-500 sm:w-auto sm:max-w-xs"
          >
            <option value="Todos">Todos los convenios</option>
            {Array.from(new Set(productos.map((item) => item.convenioNombre))).map((nombre) => (
              <option key={nombre} value={nombre}>
                {nombre}
              </option>
            ))}
          </select>
        </div>
        <BotonPrimario type="button" icono="ri-add-line" onClick={abrirNuevo}>
          Nuevo producto
        </BotonPrimario>
      </div>

      {visibles.length === 0 ? (
        <EstadoVacio
          titulo="Todavía no hay productos"
          mensaje="Agregá productos o servicios a los convenios para que aparezcan en la tienda."
          icono="ri-store-2-line"
        />
      ) : (
        <div className="overflow-hidden rounded-card border border-foreground-950/10 bg-background-50 shadow-soft">
          <div className="hidden grid-cols-[2.2fr_1.4fr_0.9fr_0.9fr_0.9fr_auto] gap-3 border-b border-foreground-950/10 bg-background-100 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500 lg:grid">
            <span>Producto</span>
            <span>Convenio</span>
            <span>Precio</span>
            <span>Puntos</span>
            <span>Estado</span>
            <span className="text-right">Acciones</span>
          </div>
          <ul className="divide-y divide-foreground-950/5">
            {visibles.map((producto) => (
              <li
                key={producto.id}
                className="grid grid-cols-1 gap-2 px-4 py-4 lg:grid-cols-[2.2fr_1.4fr_0.9fr_0.9fr_0.9fr_auto] lg:items-center lg:gap-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary-500 text-[11px] font-extrabold text-background-50">
                    {inicialesDe(producto.convenioNombre)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground-900">{producto.nombre}</p>
                    <p className="truncate text-[11px] text-foreground-500">{producto.categoria}</p>
                  </div>
                </div>
                <p className="text-xs font-semibold text-foreground-700">{producto.convenioNombre}</p>
                <p className="text-xs font-semibold text-foreground-700">{formatCRCEnta(producto.precio)}</p>
                <p className="flex items-center gap-1 text-xs font-bold text-primary-700">
                  <i className="ri-coin-line text-sm" aria-hidden="true" />
                  {producto.puntos}
                </p>
                <EtiquetaEstado estado={producto.activo ? 'activo' : 'inactivo'} />
                <div className="flex items-center gap-1.5 lg:justify-end">
                  <button
                    type="button"
                    onClick={() => abrirEdicion(producto)}
                    aria-label={`Editar ${producto.nombre}`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-background-100 text-foreground-700 transition-colors hover:bg-primary-100 hover:text-primary-800"
                  >
                    <i className="ri-edit-line text-sm" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void alternarActivo(producto);
                    }}
                    aria-label={producto.activo ? `Desactivar ${producto.nombre}` : `Activar ${producto.nombre}`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-background-100 text-foreground-700 transition-colors hover:bg-accent-100 hover:text-accent-800"
                  >
                    <i className={producto.activo ? 'ri-eye-off-line text-sm' : 'ri-eye-line text-sm'} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPorEliminar(producto)}
                    aria-label={`Eliminar ${producto.nombre}`}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-background-100 text-secondary-700 transition-colors hover:bg-secondary-100"
                  >
                    <i className="ri-delete-bin-line text-sm" aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Modal
        open={formulario !== null}
        onClose={() => setFormulario(null)}
        title={formulario?.id ? 'Editar producto' : 'Nuevo producto'}
        description="Definí el precio de referencia y cuántos puntos cuesta el canje."
        wide
      >
        {formulario ? (
          <div className="space-y-4">
            {errorFormulario ? <AvisoError mensaje={errorFormulario} /> : null}
            <Campo etiqueta="Convenio">
              <Selector
                value={formulario.convenioId}
                onChange={(evento) => setFormulario({ ...formulario, convenioId: evento.target.value })}
              >
                <option value="">Seleccioná un convenio</option>
                {convenios.map((convenio) => (
                  <option key={convenio.id} value={convenio.id}>
                    {convenio.comercio} — {convenio.categoria}
                    {convenio.estado !== 'publicado' ? ' (no publicado)' : ''}
                  </option>
                ))}
              </Selector>
            </Campo>
            <Campo etiqueta="Nombre del producto o servicio">
              <Entrada
                value={formulario.nombre}
                onChange={(evento) => setFormulario({ ...formulario, nombre: evento.target.value })}
                placeholder="Ej. Vale de compra de 20 mil"
              />
            </Campo>
            <Campo etiqueta="Descripción">
              <AreaTexto
                rows={3}
                maxLength={400}
                value={formulario.descripcion}
                onChange={(evento) => setFormulario({ ...formulario, descripcion: evento.target.value })}
                placeholder="Detalle de lo que incluye el canje"
              />
            </Campo>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Campo etiqueta="Precio referencial (₡)">
                <Entrada
                  type="number"
                  min={0}
                  value={formulario.precio}
                  onChange={(evento) => setFormulario({ ...formulario, precio: evento.target.value })}
                />
              </Campo>
              <Campo etiqueta="Costo en puntos">
                <Entrada
                  type="number"
                  min={1}
                  value={formulario.puntos}
                  onChange={(evento) => setFormulario({ ...formulario, puntos: evento.target.value })}
                />
              </Campo>
              <Campo etiqueta="Orden">
                <Entrada
                  type="number"
                  value={formulario.orden}
                  onChange={(evento) => setFormulario({ ...formulario, orden: evento.target.value })}
                />
              </Campo>
            </div>
            <Campo etiqueta="Imagen (opcional)" ayuda="Podés dejar vacío y se usan las iniciales del comercio.">
              <Entrada
                value={formulario.imagenUrl}
                onChange={(evento) => setFormulario({ ...formulario, imagenUrl: evento.target.value })}
                placeholder="https://..."
              />
            </Campo>
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-background-100 px-3.5 py-3">
              <input
                type="checkbox"
                checked={formulario.activo}
                onChange={(evento) => setFormulario({ ...formulario, activo: evento.target.checked })}
                className="h-4 w-4 cursor-pointer accent-[oklch(var(--primary-600))]"
              />
              <span className="text-sm font-semibold text-foreground-800">
                Visible en la tienda pública
              </span>
            </label>

            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <BotonSecundario type="button" onClick={() => setFormulario(null)} disabled={guardando}>
                Cancelar
              </BotonSecundario>
              <BotonPrimario
                type="button"
                icono={guardando ? 'ri-loader-4-line' : 'ri-save-line'}
                onClick={() => {
                  void guardar();
                }}
                disabled={guardando}
              >
                {guardando ? 'Guardando…' : 'Guardar producto'}
              </BotonPrimario>
            </div>
          </div>
        ) : null}
      </Modal>

      <Confirmacion
        abierto={porEliminar !== null}
        titulo="Eliminar producto"
        mensaje={`¿Querés eliminar "${porEliminar?.nombre ?? ''}" del catálogo? Esta acción no se puede deshacer.`}
        cargando={eliminando}
        onConfirmar={() => {
          void eliminar();
        }}
        onCancelar={() => setPorEliminar(null)}
      />
    </div>
  );
}