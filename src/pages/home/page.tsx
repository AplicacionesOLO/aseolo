import SiteHeader from '@/pages/home/components/SiteHeader';
import Hero from '@/pages/home/components/Hero';
import CifrasBand from '@/pages/home/components/CifrasBand';
import JuntaSection from '@/pages/home/components/JuntaSection';
import BeneficiosSection from '@/pages/home/components/BeneficiosSection';
import SegurosSection from '@/pages/home/components/SegurosSection';
import SimuladorSection from '@/pages/home/components/SimuladorSection';
import CalculadoraAhorroSection from '@/pages/home/components/CalculadoraAhorroSection';
import ConveniosSection from '@/pages/home/components/ConveniosSection';
import NoticiasSection from '@/pages/home/components/NoticiasSection';
import ContactoSection from '@/pages/home/components/ContactoSection';
import SiteFooter from '@/pages/home/components/SiteFooter';
import useDesplazamientoHash from '@/hooks/useDesplazamientoHash';

export default function Home() {
  useDesplazamientoHash();

  return (
    <div className="flex min-h-screen w-full flex-col bg-background-50">
      <SiteHeader />
      <main className="w-full flex-1">
        <Hero />
        <CifrasBand />
        <BeneficiosSection />
        <JuntaSection />
        <SegurosSection />
        <SimuladorSection />
        <CalculadoraAhorroSection />
        <ConveniosSection />
        <NoticiasSection />
        <ContactoSection />
      </main>
      <SiteFooter />
    </div>
  );
}