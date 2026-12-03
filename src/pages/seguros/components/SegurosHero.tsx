import { Link } from 'react-router-dom';
import type { TextosSeguros } from '@/services/segurosService';

interface Props {
  textos: TextosSeguros;
  totalPlanes: number;
}

const datosClave = [
  { icono: 'ri-shield-check-line', etiqueta: 'Cobertura médica', valor: '$10.000', detalle: 'por asegurado al año' },
  { icono: 'ri-tooth-line', etiqueta: 'Plan dental', valor: '$1.000', detalle: 'monto máximo de gastos' },
  { icono: 'ri-shield-user-line', etiqueta: 'Seguro de vida', valor: '$5.000', detalle: 'para tus beneficiarios' },
];

export default function SegurosHero({ textos, totalPlanes }: Props) {
  return (
    <section className="relative w-full overflow-hidden bg-foreground-950">
      <div className="absolute inset-0">
        <img
          src="https://readdy.ai/api/search-image?query=Warm%20lifestyle%20portrait%20of%20a%20Costa%20Rican%20family%20of%20three%20laughing%20together%20in%20a%20bright%20living%20room%20with%20plants%20and%20natural%20window%20light%2C%20soft%20neutral%20cream%20and%20green%20tones%2C%20editorial%20photography%2C%20reassuring%20and%20hopeful%20mood%2C%20shallow%20depth%20of%20field&width=1600&height=900&seq=aseolo-seguros-hero-01&orientation=landscape"
          alt="Familia asociada a ASEOLO reunida en casa"
          title="Seguros ASEOLO · protección para la familia"
          className="h-full w-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground-950/95 via-foreground-950/80 to-foreground-950/30" aria-hidden="true" />
      </div>

      <div className="relative mx-auto w-full max-w-shell px-4 pb-14 pt-12 md:px-6 md:pb-16 md:pt-16">
        <div className="max-w-3xl">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-accent-300">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-400 text-foreground-950">
              <i className="ri-shield-check-line text-[11px]" aria-hidden="true" />
            </span>
            Comunicado informativo · {totalPlanes} planes activos
          </p>
          <h1 className="mt-4 font-heading text-3xl font-extrabold leading-[1.1] text-background-50 text-balance md:text-[3.2rem]">
            {textos.titulo}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-background-50/85 md:text-base">
            {textos.subtitulo}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href="#planes"
              className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent-500 px-6 py-3 text-sm font-bold text-foreground-950 shadow-soft transition-transform hover:-translate-y-0.5"
            >
              Ver coberturas
              <i className="ri-arrow-down-line text-base" aria-hidden="true" />
            </a>
            <Link
              to="/#contacto"
              className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-background-50/40 px-6 py-3 text-sm font-bold text-background-50 transition-colors hover:bg-background-50/10"
            >
              Consultar con ASEOLO
              <i className="ri-arrow-right-line text-base" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {datosClave.map((dato) => (
            <div
              key={dato.etiqueta}
              className="flex items-center gap-3 rounded-2xl border border-background-50/15 bg-background-50/10 p-4 backdrop-blur-sm"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-background-50/15 text-accent-300">
                <i className={`${dato.icono} text-xl`} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-background-50/65">{dato.etiqueta}</dt>
                <dd className="font-heading text-xl font-extrabold leading-tight text-background-50">
                  {dato.valor}
                  <span className="ml-1.5 text-[11px] font-semibold text-background-50/70">{dato.detalle}</span>
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}