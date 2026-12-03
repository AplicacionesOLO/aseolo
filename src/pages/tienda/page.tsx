import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '@/components/base/Reveal';
import SiteHeader from '@/pages/home/components/SiteHeader';
import SiteFooter from '@/pages/home/components/SiteFooter';
import ProductoCard from '@/pages/tienda/components/ProductoCard';
import ProductoModal, { type ResultadoCanje } from '@/pages/tienda/components/ProductoModal';
import { useAuth } from '@/hooks/useAuth';
import { listarCatalogoPublico, type ProductoTienda } from '@/services/tiendaService';
import { BONO_BIENVENIDA, PUNTOS_VISITA, obtenerSaldo, registrarVisita, solicitarCanje } from '@/services/puntosService';

const IMAGEN_TIENDA =
  'https://readdy.ai/api/search-image?query=Warm%20editorial%20photo%20of%20a%20woven%20basket%20with%20gift%20cards%2C%20small%20shopping%20bags%2C%20coffee%20cup%20and%20green%20plant%20on%20a%20cream%20table%2C%20soft%20natural%20light%2C%20calm%20cooperative%20community%20aesthetic%2C%20high%20detail&width=1000&height=800&seq=aseolo-tienda-puntos-hero-v1&orientation=landscape';

const pasos = [
  { icono: 'ri-coin-line', titulo: 'Sumá puntos', texto: 'Girá la ruleta diaria, registrá visitas a convenios y canjeá seguido.' },
  { icono: 'ri-store-2-line', titulo: 'Elegí tu beneficio', texto: 'Explorá productos y servicios de los comercios aliados de ASEOLO.' },
  { icono: 'ri-gift-line', titulo: 'Canjeá y retirá', texto: 'Solicitá tu canje, esperá la aprobación y presentá tu código en el comercio.' },
];

export default function TiendaPublica() {
  const { perfil, sesion } = useAuth();
  const [productos, setProductos] = useState<ProductoTienda[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [convenio, setConvenio] = useState('Todos');
  const [seleccionado, setSeleccionado] = useState<ProductoTienda | null>(null);
  const [saldo, setSaldo] = useState<number | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoCanje | null>(null);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError(null);

    (async () => {
      try {
        const catalogo = await listarCatalogoPublico();
        if (!vigente) return;
        setProductos(catalogo);
      } catch {
        if (vigente) setError('No pudimos cargar la tienda en este momento. Probá de nuevo en unos segundos.');
      } finally {
        if (vigente) setCargando(false);
      }
    })();

    return () => {
      vigente = false;
    };
  }, [intento]);

  useEffect(() => {
    let vigente = true;
    if (!perfil?.id) {
      setSaldo(null);
      return () => {
        vigente = false;
      };
    }

    (async () => {
      try {
        const valor = await obtenerSaldo(perfil.id);
        if (vigente) setSaldo(valor);
      } catch {
        if (vigente) setSaldo(null);
      }
    })();

    return () => {
      vigente = false;
    };
  }, [perfil?.id]);

  const categorias = useMemo(
    () => ['Todas', ...Array.from(new Set(productos.map((item) => item.categoria)))],
    [productos],
  );

  const convenios = useMemo(
    () => ['Todos', ...Array.from(new Set(productos.map((item) => item.convenioNombre))).sort((a, b) => a.localeCompare(b, 'es'))],
    [productos],
  );

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return productos.filter((item) => {
      const coincideCategoria = categoria === 'Todas' || item.categoria === categoria;
      const coincideConvenio = convenio === 'Todos' || item.convenioNombre === convenio;
      const coincideTexto =
        texto === '' ||
        item.nombre.toLowerCase().includes(texto) ||
        item.convenioNombre.toLowerCase().includes(texto) ||
        item.descripcion.toLowerCase().includes(texto);
      return coincideCategoria && coincideConvenio && coincideTexto;
    });
  }, [productos, categoria, convenio, busqueda]);

  const abrirProducto = (producto: ProductoTienda) => {
    setResultado(null);
    setSeleccionado(producto);
  };

  const canjear = async (producto: ProductoTienda) => {
    if (!perfil) return;
    setEnviando(true);
    setResultado(null);
    try {
      const saldoActual = await obtenerSaldo(perfil.id);
      const { codigo } = await solicitarCanje(perfil.id, producto, saldoActual);
      setSaldo(saldoActual - producto.puntos);
      setResultado({
        tipo: 'exito',
        mensaje: '¡Canje solicitado! Queda pendiente de aprobación por la administración.',
        codigo,
      });
    } catch (excepcion) {
      setResultado({
        tipo: 'error',
        mensaje: excepcion instanceof Error ? excepcion.message : 'No pudimos completar el canje.',
      });
    } finally {
      setEnviando(false);
    }
  };

  const visitar = async (producto: ProductoTienda) => {
    if (!perfil) return;
    setEnviando(true);
    setResultado(null);
    try {
      const sumo = await registrarVisita(perfil.id, producto.convenioId, producto.convenioNombre);
      if (sumo) {
        setSaldo((valor) => (valor ?? 0) + PUNTOS_VISITA);
        setResultado({ tipo: 'exito', mensaje: `¡Sumaste ${PUNTOS_VISITA} puntos por visitar el convenio!` });
      } else {
        setResultado({ tipo: 'error', mensaje: 'Ya registraste esta visita hoy. Podés volver mañana.' });
      }
    } catch {
      setResultado({ tipo: 'error', mensaje: 'No pudimos registrar la visita. Intentá de nuevo.' });
    } finally {
      setEnviando(false);
    }
  };

  const limpiarFiltros = () => {
    setBusqueda('');
    setCategoria('Todas');
    setConvenio('Todos');
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background-50">
      <SiteHeader />
      <main className="w-full flex-1">
        <section className="relative w-full overflow-hidden bg-foreground-950 py-12 text-background-50 md:py-16">
          <div className="pointer-events-none absolute -right-16 top-0 h-72 w-72 rounded-full bg-primary-500/30 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-accent-400/20 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto grid w-full max-w-shell grid-cols-1 items-center gap-10 px-4 md:px-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-background-50/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-accent-300">
                <i className="ri-trophy-line text-sm" aria-hidden="true" />
                Programa de puntos ASEOLO
              </span>
              <h1 className="mt-4 font-heading text-3xl font-extrabold leading-tight text-balance md:text-[3rem]">
                La tienda de los <span className="text-accent-300">convenios</span>, con puntos que sí se aprovechan
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-background-50/80 md:text-base">
                Explorá productos y servicios de los comercios aliados. Sumá puntos con la ruleta y tus visitas, subí de
                nivel y canjeá beneficios pensados para las personas asociadas.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to={sesion ? '/mi/tienda' : '/acceso'}
                  className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-background-50 px-6 py-3 text-sm font-bold text-foreground-950 transition-transform hover:-translate-y-0.5"
                >
                  <i className="ri-trophy-line text-base" aria-hidden="true" />
                  {sesion ? 'Ver mis puntos' : 'Ingresar para canjear'}
                </Link>
                <a
                  href="#catalogo"
                  className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-2 border-background-50/30 px-6 py-3 text-sm font-bold text-background-50 transition-colors hover:bg-background-50/10"
                >
                  Explorar el catálogo
                  <i className="ri-arrow-down-line text-base" aria-hidden="true" />
                </a>
              </div>

              <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-background-50/15 pt-6">
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-background-50/50">Productos</dt>
                  <dd className="mt-1 font-heading text-2xl font-extrabold">{productos.length}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-background-50/50">Comercios</dt>
                  <dd className="mt-1 font-heading text-2xl font-extrabold">{Math.max(0, convenios.length - 1)}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-background-50/50">Bono inicial</dt>
                  <dd className="mt-1 font-heading text-2xl font-extrabold text-accent-300">{BONO_BIENVENIDA} pts</dd>
                </div>
              </dl>
            </div>

            <div className="relative">
              <div className="relative h-[280px] w-full overflow-hidden rounded-[1.75rem] border border-background-50/15 md:h-[360px]">
                <img
                  src={IMAGEN_TIENDA}
                  alt="Canasta con productos y tarjetas de regalo de los comercios aliados"
                  title="Tienda de puntos ASEOLO"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-background-50 px-4 py-3 text-foreground-950 shadow-lift md:left-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 text-background-50">
                  <i className="ri-gift-line text-lg" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-foreground-500">Al asociarte</p>
                  <p className="font-heading text-sm font-extrabold">Recibí {BONO_BIENVENIDA} puntos de regalo</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full bg-background-100 py-10 md:py-12">
          <div className="mx-auto grid w-full max-w-shell grid-cols-1 gap-4 px-4 md:grid-cols-3 md:px-6">
            {pasos.map((paso, indice) => (
              <div key={paso.titulo} className="flex items-start gap-3 rounded-card border border-foreground-950/5 bg-background-50 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-700">
                  <i className={`${paso.icono} text-xl`} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-foreground-400">Paso {indice + 1}</p>
                  <h2 className="mt-0.5 font-heading text-base font-bold text-foreground-950">{paso.titulo}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-foreground-600">{paso.texto}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="catalogo" className="w-full bg-background-50 py-14 md:py-20">
          <div className="mx-auto w-full max-w-shell px-4 md:px-6">
            <div className="flex flex-col gap-6 border-b border-foreground-950/10 pb-7 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-secondary-600">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary-500 text-background-50">
                    <i className="ri-store-2-line text-[11px]" aria-hidden="true" />
                  </span>
                  Catálogo de convenios
                </p>
                <h2 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-foreground-950 text-balance md:text-[2.6rem]">
                  Elegí, sumá puntos y <span className="text-secondary-600">canjeá</span>
                </h2>
                <p className="mt-3 max-w-xl text-foreground-600 text-pretty">
                  {visibles.length} productos y servicios disponibles. Filtrá por categoría o buscá por comercio.
                </p>
              </div>

              <div className="relative w-full lg:w-80">
                <label htmlFor="buscar-producto" className="sr-only">
                  Buscar producto o servicio
                </label>
                <i
                  className="ri-search-line pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-foreground-400"
                  aria-hidden="true"
                />
                <input
                  id="buscar-producto"
                  type="search"
                  value={busqueda}
                  onChange={(evento) => setBusqueda(evento.target.value)}
                  placeholder="Buscar producto o comercio..."
                  className="w-full box-border rounded-full border-2 border-foreground-950/10 bg-background-100 py-2.5 pl-11 pr-4 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-500 focus:bg-background-50"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {categorias.map((item) => {
                const activa = item === categoria;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategoria(item)}
                    aria-pressed={activa}
                    className={`cursor-pointer whitespace-nowrap rounded-full border-2 px-4 py-1.5 text-xs font-bold transition-all ${
                      activa
                        ? 'border-secondary-500 bg-secondary-500 text-background-50'
                        : 'border-foreground-950/10 bg-background-50 text-foreground-600 hover:border-secondary-300 hover:text-secondary-700'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label htmlFor="filtrar-convenio" className="text-xs font-bold text-foreground-600">
                Comercio:
              </label>
              <select
                id="filtrar-convenio"
                value={convenio}
                onChange={(evento) => setConvenio(evento.target.value)}
                className="max-w-full cursor-pointer rounded-full border-2 border-foreground-950/10 bg-background-50 px-4 py-2 text-xs font-semibold text-foreground-800 outline-none focus:border-primary-500"
              >
                {convenios.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {(busqueda || categoria !== 'Todas' || convenio !== 'Todos') && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-background-100 px-3 py-1.5 text-xs font-bold text-foreground-600 hover:text-foreground-900"
                >
                  <i className="ri-close-line text-sm" aria-hidden="true" />
                  Limpiar filtros
                </button>
              )}
            </div>

            {cargando ? (
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2, 3, 4, 5].map((marca) => (
                  <div
                    key={`carga-${marca}`}
                    className="h-64 animate-pulse rounded-card border border-foreground-950/5 bg-background-100"
                    aria-hidden="true"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="mt-8 rounded-card border-2 border-secondary-200 bg-secondary-50 p-8 text-center">
                <p className="text-sm font-semibold text-secondary-900">{error}</p>
                <button
                  type="button"
                  onClick={() => setIntento((valor) => valor + 1)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-secondary-600 px-4 py-2 text-sm font-bold text-background-50"
                >
                  <i className="ri-refresh-line text-base" aria-hidden="true" />
                  Reintentar
                </button>
              </div>
            ) : visibles.length === 0 ? (
              <div className="mt-8 flex flex-col items-center justify-center rounded-card border-2 border-dashed border-foreground-950/10 bg-background-100 px-6 py-14 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-background-200 text-foreground-500">
                  <i className="ri-search-eye-line text-2xl" aria-hidden="true" />
                </span>
                <p className="mt-3 font-heading text-lg font-bold text-foreground-900">No encontramos productos</p>
                <p className="mt-1 max-w-sm text-sm text-foreground-600">
                  Probá con otro término o quitá los filtros de categoría y comercio.
                </p>
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="mt-4 cursor-pointer rounded-full bg-foreground-950 px-4 py-2 text-xs font-bold text-background-50"
                >
                  Limpiar filtros
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visibles.map((producto, indice) => (
                  <Reveal key={producto.id} delay={Math.min(indice, 8) * 50} className="h-full">
                    <ProductoCard producto={producto} indice={indice} onVer={abrirProducto} />
                  </Reveal>
                ))}
              </div>
            )}

            {!sesion && !cargando && !error ? (
              <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-card border border-primary-200 bg-primary-50 p-6 text-center sm:flex-row sm:text-left">
                <div>
                  <p className="font-heading text-lg font-bold text-primary-900">Ya sos asociado? Canjeá tus puntos</p>
                  <p className="mt-1 text-sm text-primary-800/80">
                    Ingresá a tu área para ver tu saldo, tu nivel y tus insignias.
                  </p>
                </div>
                <Link
                  to="/acceso"
                  className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-background-50 transition-colors hover:bg-primary-700"
                >
                  <i className="ri-login-box-line text-base" aria-hidden="true" />
                  Ingresar
                </Link>
              </div>
            ) : null}
          </div>
        </section>
      </main>
      <SiteFooter />

      <ProductoModal
        producto={seleccionado}
        onClose={() => {
          setSeleccionado(null);
          setResultado(null);
        }}
        autenticado={Boolean(sesion && perfil)}
        saldo={saldo}
        enviando={enviando}
        resultado={resultado}
        onCanjear={(producto) => {
          void canjear(producto);
        }}
        onVisitar={(producto) => {
          void visitar(producto);
        }}
        onLimpiarResultado={() => setResultado(null)}
      />
    </div>
  );
}