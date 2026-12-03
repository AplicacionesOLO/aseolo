import { useState } from 'react';
import { EncabezadoPagina, Pestanas } from '@/pages/admin/components/ui';
import BeneficiosTab from '@/pages/admin/contenido/components/BeneficiosTab';
import ConveniosTab from '@/pages/admin/contenido/components/ConveniosTab';
import NoticiasTab from '@/pages/admin/contenido/components/NoticiasTab';
import SegurosTab from '@/pages/admin/contenido/components/SegurosTab';
import ConfiguracionTab from '@/pages/admin/contenido/components/ConfiguracionTab';

const opciones = [
  { id: 'beneficios', etiqueta: 'Beneficios', icono: 'ri-gift-line' },
  { id: 'convenios', etiqueta: 'Convenios', icono: 'ri-store-2-line' },
  { id: 'seguros', etiqueta: 'Seguros', icono: 'ri-shield-check-line' },
  { id: 'noticias', etiqueta: 'Noticias', icono: 'ri-newspaper-line' },
  { id: 'contacto', etiqueta: 'Contacto y textos', icono: 'ri-contacts-book-line' },
];

export default function AdminContenido() {
  const [pestana, setPestana] = useState('beneficios');

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Contenido del sitio"
        descripcion="Publicá, editá o despublicá beneficios, convenios y noticias. Los cambios publicados se reflejan de inmediato en el sitio."
      />

      <Pestanas opciones={opciones} activa={pestana} onCambiar={setPestana} />

      {pestana === 'beneficios' ? <BeneficiosTab /> : null}
      {pestana === 'convenios' ? <ConveniosTab /> : null}
      {pestana === 'seguros' ? <SegurosTab /> : null}
      {pestana === 'noticias' ? <NoticiasTab /> : null}
      {pestana === 'contacto' ? <ConfiguracionTab /> : null}
    </div>
  );
}