import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

export function EncabezadoPagina({
  titulo,
  descripcion,
  acciones,
}: {
  titulo: string;
  descripcion?: string;
  acciones?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-foreground-950/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-heading text-2xl font-extrabold text-foreground-950 md:text-3xl">{titulo}</h1>
        {descripcion ? <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-foreground-600">{descripcion}</p> : null}
      </div>
      {acciones ? <div className="flex flex-wrap items-center gap-2">{acciones}</div> : null}
    </div>
  );
}

export function Tarjeta({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-card border border-foreground-950/10 bg-background-50 p-5 shadow-soft md:p-6 ${className}`}>
      {children}
    </section>
  );
}

export function TarjetaMetrica({
  etiqueta,
  valor,
  detalle,
  icono,
  tono = 'primary',
}: {
  etiqueta: string;
  valor: string;
  detalle?: string;
  icono: string;
  tono?: 'primary' | 'accent' | 'secondary' | 'foreground';
}) {
  const tonos: Record<string, string> = {
    primary: 'bg-primary-100 text-primary-700',
    accent: 'bg-accent-100 text-accent-800',
    secondary: 'bg-secondary-100 text-secondary-700',
    foreground: 'bg-foreground-100 text-foreground-800',
  };

  return (
    <div className="flex items-start gap-3 rounded-card border border-foreground-950/10 bg-background-50 p-4 shadow-soft">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tonos[tono]}`}>
        <i className={`${icono} text-xl`} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-foreground-500">{etiqueta}</p>
        <p className="mt-1 font-heading text-2xl font-extrabold leading-none text-foreground-950">{valor}</p>
        {detalle ? <p className="mt-1 text-xs text-foreground-500">{detalle}</p> : null}
      </div>
    </div>
  );
}

const tonosEstado: Record<string, string> = {
  publicado: 'bg-accent-100 text-accent-900',
  borrador: 'bg-secondary-100 text-secondary-900',
  archivado: 'bg-foreground-100 text-foreground-700',
  nuevo: 'bg-primary-100 text-primary-800',
  en_proceso: 'bg-secondary-100 text-secondary-900',
  resuelto: 'bg-accent-100 text-accent-900',
  programada: 'bg-primary-100 text-primary-800',
  en_curso: 'bg-secondary-100 text-secondary-900',
  cerrada: 'bg-foreground-100 text-foreground-700',
  aprobada: 'bg-accent-100 text-accent-900',
  no_realizada: 'bg-secondary-200 text-secondary-950',
  aprobado: 'bg-accent-100 text-accent-900',
  rechazada: 'bg-secondary-200 text-secondary-950',
  rechazado: 'bg-secondary-200 text-secondary-950',
  pendiente: 'bg-background-200 text-foreground-700',
  en_revision: 'bg-secondary-100 text-secondary-900',
  desembolsada: 'bg-primary-100 text-primary-800',
  baja: 'bg-background-200 text-foreground-600',
  media: 'bg-primary-100 text-primary-800',
  alta: 'bg-secondary-100 text-secondary-900',
  urgente: 'bg-secondary-500 text-background-50',
  activo: 'bg-accent-100 text-accent-900',
  inactivo: 'bg-background-200 text-foreground-600',
  suspendido: 'bg-secondary-200 text-secondary-950',
  a_favor: 'bg-accent-100 text-accent-900',
  en_contra: 'bg-secondary-200 text-secondary-950',
  abstencion: 'bg-background-200 text-foreground-700',
};

const etiquetasEstado: Record<string, string> = {
  en_proceso: 'En proceso',
  en_curso: 'En curso',
  en_revision: 'En revisión',
  a_favor: 'A favor',
  en_contra: 'En contra',
  abstencion: 'Abstención',
  junta_directiva: 'Junta directiva',
  directorio: 'Directorio',
  no_realizada: 'No realizada',
};

export function EtiquetaEstado({ estado, textoPersonalizado }: { estado: string; textoPersonalizado?: string }) {
  const clase = tonosEstado[estado] ?? 'bg-background-200 text-foreground-700';
  const etiqueta = textoPersonalizado ?? etiquetasEstado[estado] ?? estado.charAt(0).toUpperCase() + estado.slice(1);
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] ${clase}`}>
      {etiqueta}
    </span>
  );
}

export function Cargando({ texto = 'Cargando información…' }: { texto?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-foreground-950/10 bg-background-50 px-4 py-16">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-100">
        <i className="ri-loader-4-line animate-spin text-xl text-primary-700" aria-hidden="true" />
      </span>
      <p className="text-sm font-semibold text-foreground-600">{texto}</p>
    </div>
  );
}

export function EstadoVacio({ titulo, mensaje, icono = 'ri-inbox-line' }: { titulo: string; mensaje?: string; icono?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-card border-2 border-dashed border-foreground-950/10 bg-background-50 px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-background-100 text-foreground-500">
        <i className={`${icono} text-2xl`} aria-hidden="true" />
      </span>
      <p className="mt-3 font-heading text-base font-bold text-foreground-900">{titulo}</p>
      {mensaje ? <p className="mt-1 max-w-sm text-sm text-foreground-600">{mensaje}</p> : null}
    </div>
  );
}

export function AvisoError({ mensaje, onReintentar }: { mensaje: string; onReintentar?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-xl border border-secondary-300 bg-secondary-50 px-3.5 py-3 text-xs leading-relaxed text-secondary-950 sm:flex-row sm:items-start sm:justify-between"
    >
      <span className="flex items-start gap-2">
        <i className="ri-error-warning-line mt-0.5 text-base" aria-hidden="true" />
        <span>{mensaje}</span>
      </span>
      {onReintentar ? (
        <button
          type="button"
          onClick={onReintentar}
          className="flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-secondary-400 bg-background-50 px-3 py-1 text-[11px] font-bold text-secondary-900 transition-colors hover:bg-secondary-100"
        >
          <i className="ri-refresh-line text-sm" aria-hidden="true" />
          Reintentar
        </button>
      ) : null}
    </div>
  );
}

export function AvisoExito({ mensaje }: { mensaje: string }) {
  return (
    <div
      role="status"
      className="flex items-start gap-2 rounded-xl border border-accent-300 bg-accent-50 px-3.5 py-3 text-xs leading-relaxed text-accent-950"
    >
      <i className="ri-checkbox-circle-line mt-0.5 text-base" aria-hidden="true" />
      <span>{mensaje}</span>
    </div>
  );
}

export function Campo({ etiqueta, children, ayuda }: { etiqueta: string; children: ReactNode; ayuda?: string }) {
  return (
    <label className="block min-w-0">
      <span className="text-xs font-bold text-foreground-700">{etiqueta}</span>
      <div className="mt-1.5">{children}</div>
      {ayuda ? <span className="mt-1 block text-[11px] text-foreground-500">{ayuda}</span> : null}
    </label>
  );
}

const claseControl =
  'w-full box-border rounded-xl border-2 border-foreground-950/10 bg-background-100 px-3.5 py-2.5 text-sm text-foreground-900 outline-none transition-colors placeholder:text-foreground-400 focus:border-primary-500 focus:bg-background-50';

export function Entrada(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${claseControl} ${props.className ?? ''}`} />;
}

export function AreaTexto(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${claseControl} resize-none ${props.className ?? ''}`} />;
}

export function Selector(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${claseControl} cursor-pointer ${props.className ?? ''}`} />;
}

export function BotonPrimario({
  children,
  icono,
  ...props
}: { children: ReactNode; icono?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary-600 px-5 py-2.5 text-sm font-bold text-background-50 transition-colors hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60 ${props.className ?? ''}`}
    >
      {icono ? <i className={`${icono} text-base`} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function BotonSecundario({
  children,
  icono,
  ...props
}: { children: ReactNode; icono?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={`flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-foreground-950/10 px-4 py-2.5 text-sm font-bold text-foreground-800 transition-colors hover:border-primary-400 hover:text-primary-800 disabled:cursor-not-allowed disabled:opacity-60 ${props.className ?? ''}`}
    >
      {icono ? <i className={`${icono} text-base`} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function Confirmacion({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = 'Eliminar',
  cargando = false,
  onConfirmar,
  onCancelar,
}: {
  abierto: boolean;
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  cargando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}) {
  if (!abierto) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="w-full max-w-md rounded-card border border-foreground-950/10 bg-background-50 p-6 shadow-lift">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary-100 text-secondary-700">
          <i className="ri-error-warning-line text-2xl" aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-heading text-xl font-bold text-foreground-950">{titulo}</h3>
        <p className="mt-2 text-sm leading-relaxed text-foreground-600">{mensaje}</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <BotonSecundario type="button" onClick={onCancelar} disabled={cargando}>
            Cancelar
          </BotonSecundario>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={cargando}
            className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-secondary-600 px-5 py-2.5 text-sm font-bold text-background-50 transition-colors hover:bg-secondary-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cargando ? <i className="ri-loader-4-line animate-spin text-base" aria-hidden="true" /> : null}
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Pestanas({
  opciones,
  activa,
  onCambiar,
}: {
  opciones: Array<{ id: string; etiqueta: string; icono?: string; contador?: number }>;
  activa: string;
  onCambiar: (id: string) => void;
}) {
  return (
    <div className="no-scrollbar flex w-full gap-1 overflow-x-auto rounded-full border border-foreground-950/10 bg-background-50 p-1">
      {opciones.map((opcion) => {
        const seleccionada = opcion.id === activa;
        return (
          <button
            key={opcion.id}
            type="button"
            onClick={() => onCambiar(opcion.id)}
            aria-pressed={seleccionada}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              seleccionada ? 'bg-foreground-950 text-background-50' : 'text-foreground-600 hover:bg-background-100 hover:text-foreground-900'
            }`}
          >
            {opcion.icono ? <i className={`${opcion.icono} text-sm`} aria-hidden="true" /> : null}
            {opcion.etiqueta}
            {typeof opcion.contador === 'number' ? (
              <span
                className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] ${
                  seleccionada ? 'bg-background-50/20' : 'bg-background-200 text-foreground-700'
                }`}
              >
                {opcion.contador}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}