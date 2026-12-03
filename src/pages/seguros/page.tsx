import { useEffect, useState } from 'react';
import SiteHeader from '@/pages/home/components/SiteHeader';
import SiteFooter from '@/pages/home/components/SiteFooter';
import SegurosHero from '@/pages/seguros/components/SegurosHero';
import ComunicadoSeguros from '@/pages/seguros/components/ComunicadoSeguros';
import PlanSeguroBloque from '@/pages/seguros/components/PlanSeguroBloque';
import SegurosCierre from '@/pages/seguros/components/SegurosCierre';
import { planesSegurosRespaldo, textosSegurosRespaldo } from '@/mocks/seguros';
import {
  listarPlanesSeguros,
  obtenerTextosSeguros,
  type PlanSeguro,
  type TextosSeguros,
} from '@/services/segurosService';

const pasos = [
  {
    icono: 'ri-phone-line',
    titulo: 'Coordiná con la Central de Asistencia',
    detalle: 'Solicitá autorizaciones, citas y servicios de asistencia antes de usar la cobertura.',
  },
  {
    icono: 'ri-file-list-3-line',
    titulo: 'Presentá tus documentos',
    detalle: 'Carné de asegurado, cédula y la orden médica o referencia del servicio solicitado.',
  },
  {
    icono: 'ri-mail-check-line',
    titulo: 'Gestioná el reclamo',
    detalle: 'El corredor te acompaña con trámites, autorizaciones médicas y gestión de reclamos.',
  },
];

export default function Seguros() {
  const [textos, setTextos] = useState<TextosSeguros>(textosSegurosRespaldo);
  const [planes, setPlanes] = useState<PlanSeguro[]>(planesSegurosRespaldo);

  useEffect(() => {
    let vigente = true;

    (async () => {
      try {
        const [textosDb, planesDb] = await Promise.allSettled([obtenerTextosSeguros(), listarPlanesSeguros()]);
        if (!vigente) return;
        if (textosDb.status === 'fulfilled') setTextos(textosDb.value);
        if (planesDb.status === 'fulfilled' && planesDb.value.length > 0) setPlanes(planesDb.value);
      } catch (errorCapturado) {
        console.error(errorCapturado);
      }
    })();

    return () => {
      vigente = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background-50">
      <SiteHeader />
      <main className="w-full flex-1">
        <SegurosHero textos={textos} totalPlanes={planes.length} />
        <ComunicadoSeguros textos={textos} />

        <section id="planes" className="w-full scroll-mt-24 bg-background-50 py-14 md:py-20">
          <div className="mx-auto w-full max-w-shell px-4 md:px-6">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="label-caps text-[10px] text-accent-700">Coberturas vigentes</p>
                <h2 className="mt-2 font-heading text-3xl font-extrabold leading-tight text-foreground-950 text-balance md:text-[2.5rem]">
                  Gastos médicos, vida, asistencias y <span className="text-primary-600">atención dental</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-foreground-600 md:text-base">
                  Estos son los límites y beneficios principales de cada póliza colectiva. Los montos están expresados
                  en dólares estadounidenses, según las condiciones contratadas.
                </p>
              </div>

              <nav aria-label="Ir a un plan" className="flex flex-wrap gap-2">
                {planes.map((plan) => (
                  <a
                    key={plan.id}
                    href={`#plan-${plan.slug}`}
                    className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-background-100 px-3.5 py-2 text-xs font-bold text-foreground-700 transition-colors hover:bg-primary-100 hover:text-primary-800"
                  >
                    <i className={`${plan.icono} text-sm`} aria-hidden="true" />
                    {plan.nombre.split('·')[0].replace('Seguro Colectivo de ', '').replace('Plan ', '').trim()}
                  </a>
                ))}
              </nav>
            </div>

            <div className="mt-9 flex flex-col gap-5">
              {planes.map((plan, indice) => (
                <PlanSeguroBloque key={plan.id} plan={plan} indice={indice} />
              ))}
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {pasos.map((paso) => (
                <div key={paso.titulo} className="rounded-card border border-foreground-950/10 bg-background-100 p-5">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-background-50 text-primary-700 ring-1 ring-foreground-950/5">
                    <i className={`${paso.icono} text-lg`} aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 font-heading text-base font-bold leading-snug text-foreground-950">
                    {paso.titulo}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-foreground-600">{paso.detalle}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <SegurosCierre textos={textos} />
      </main>
      <SiteFooter />
    </div>
  );
}