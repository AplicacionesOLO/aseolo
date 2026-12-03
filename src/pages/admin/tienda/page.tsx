import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EncabezadoPagina, Pestanas } from '@/pages/admin/components/ui';
import CatalogoTab from '@/pages/admin/tienda/components/CatalogoTab';
import CanjesTab from '@/pages/admin/tienda/components/CanjesTab';

export default function AdminTienda() {
  const [pestana, setPestana] = useState('catalogo');

  return (
    <div className="space-y-5">
      <EncabezadoPagina
        titulo="Tienda y puntos"
        descripcion="Administrá el catálogo de productos y servicios de cada convenio, y aprobá los canjes que solicitan las personas asociadas."
        acciones={
          <Link
            to="/tienda"
            className="flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-foreground-950/10 px-4 py-2.5 text-sm font-bold text-foreground-800 transition-colors hover:border-primary-400 hover:text-primary-800"
          >
            <i className="ri-external-link-line text-base" aria-hidden="true" />
            Ver tienda pública
          </Link>
        }
      />

      <Pestanas
        activa={pestana}
        onCambiar={setPestana}
        opciones={[
          { id: 'catalogo', etiqueta: 'Catálogo', icono: 'ri-store-2-line' },
          { id: 'canjes', etiqueta: 'Canjes', icono: 'ri-gift-line' },
        ]}
      />

      {pestana === 'catalogo' ? <CatalogoTab recargar={0} /> : <CanjesTab />}
    </div>
  );
}