import Reveal from '@/components/base/Reveal';
import useContador from '@/hooks/useContador';
import useEnVista from '@/hooks/useEnVista';
import { useContenidoPublico } from '@/hooks/useContenidoPublico';

interface Cifra {
  numero: number;
  prefijo: string;
  sufijo: string;
  etiqueta: string;
  detalle: string;
  tono: 'primary' | 'accent' | 'secondary';
}

const estilos: Record<string, { icono: string; fondo: string; texto: string; anillo: string; iconoClase: string }> = {
  primary: {
    icono: 'ri-team-line',
    fondo: 'bg-primary-500',
    texto: 'text-background-50',
    anillo: 'bg-background-50/20',
    iconoClase: 'text-background-50',
  },
  accent: {
    icono: 'ri-calendar-check-line',
    fondo: 'bg-accent-500',
    texto: 'text-foreground-950',
    anillo: 'bg-foreground-950/10',
    iconoClase: 'text-foreground-950',
  },
  secondary: {
    icono: 'ri-store-2-line',
    fondo: 'bg-secondary-500',
    texto: 'text-background-50',
    anillo: 'bg-background-50/20',
    iconoClase: 'text-background-50',
  },
  foreground: {
    icono: 'ri-safe-2-line',
    fondo: 'bg-foreground-950',
    texto: 'text-background-50',
    anillo: 'bg-background-50/15',
    iconoClase: 'text-accent-400',
  },
};

function TarjetaCifra({ cifra, indice }: { cifra: Cifra; indice: number }) {
  const { ref, enVista } = useEnVista<HTMLDivElement>();
  const valor = useContador(cifra.numero, enVista, 1500 + indice * 120);
  const estilo = estilos[cifra.tono] ?? estilos.primary;

  return (
    <div ref={ref} className="h-full">
      <Reveal delay={indice * 90} className="h-full">
        <div
          className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-card p-5 transition-transform duration-300 hover:-translate-y-1.5 md:p-6 ${estilo.fondo} ${estilo.texto}`}
        >
          <div
            className={`absolute -right-8 -top-8 h-24 w-24 rounded-full transition-transform duration-500 group-hover:scale-125 ${estilo.anillo}`}
            aria-hidden="true"
          />
          <div className="relative flex items-start justify-between">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-background-50/15 ${estilo.iconoClase}`}>
              <i className={`${estilo.icono} text-xl`} aria-hidden="true" />
            </span>
            <i className="ri-arrow-right-up-line text-base opacity-50" aria-hidden="true" />
          </div>
          <div className="relative mt-8">
            <p className="font-heading text-4xl font-extrabold leading-none tracking-tight md:text-[2.6rem]">
              {cifra.prefijo}
              {new Intl.NumberFormat('es-CR').format(valor)}
              {cifra.sufijo}
            </p>
            <p className="mt-2 text-[13px] font-bold uppercase tracking-[0.06em]">{cifra.etiqueta}</p>
            <p className="mt-0.5 text-[11px] opacity-70">{cifra.detalle}</p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

export default function CifrasBand() {
  const { textos } = useContenidoPublico();

  const cifras: Cifra[] = [
    {
      numero: textos.asociados,
      prefijo: '',
      sufijo: '',
      etiqueta: 'personas asociadas',
      detalle: 'una comunidad cercana',
      tono: 'primary',
    },
    {
      numero: textos.anios,
      prefijo: '+',
      sufijo: '',
      etiqueta: 'años de solidaridad',
      detalle: 'y seguimos creciendo',
      tono: 'accent',
    },
    {
      numero: textos.convenios,
      prefijo: '',
      sufijo: '',
      etiqueta: 'convenios vigentes',
      detalle: 'comercios aliados',
      tono: 'secondary',
    },
  ];

  return (
    <section className="w-full bg-background-50 py-12 md:py-16">
      <div className="mx-auto w-full max-w-shell px-4 md:px-6">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary-600">Nuestra gente</p>
            <h2 className="mt-2 font-heading text-2xl font-extrabold text-foreground-950 md:text-3xl">
              Números que hablan de comunidad
            </h2>
          </div>
          <p className="max-w-sm text-sm text-foreground-600">
            Datos actualizados al cierre de 2025 por la Junta Directiva de ASEOLO.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cifras.map((cifra, indice) => (
            <TarjetaCifra key={cifra.etiqueta} cifra={cifra} indice={indice} />
          ))}
        </div>
      </div>
    </section>
  );
}