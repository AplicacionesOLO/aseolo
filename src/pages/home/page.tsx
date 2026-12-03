import SiteHeader from '@/pages/home/components/SiteHeader';
import Hero from '@/pages/home/components/Hero';
import CifrasBand from '@/pages/home/components/CifrasBand';
import BeneficiosSection from '@/pages/home/components/BeneficiosSection';
import SimuladorSection from '@/pages/home/components/SimuladorSection';
import ConveniosSection from '@/pages/home/components/ConveniosSection';
import NoticiasSection from '@/pages/home/components/NoticiasSection';
import TestimoniosSection from '@/pages/home/components/TestimoniosSection';
import ContactoSection from '@/pages/home/components/ContactoSection';
import SiteFooter from '@/pages/home/components/SiteFooter';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background-50">
      <SiteHeader />
      <main className="w-full flex-1">
        <Hero />
        <CifrasBand />
        <BeneficiosSection />
        <SimuladorSection />
        <ConveniosSection />
        <NoticiasSection />
        <TestimoniosSection />
        <ContactoSection />
      </main>
      <SiteFooter />
    </div>
  );
}