import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import desplazarASeccion, { normalizarSeccion } from '@/lib/desplazamiento';

/**
 * Desplaza la vista hasta la sección indicada en el hash de la URL
 * (#inicio, #beneficios, #convenios, #noticias, #contacto, #seguros...).
 * Se recalcula varias veces porque el contenido de la portada carga de forma
 * asíncrona y la altura de las secciones cambia durante el primer segundo.
 */
export default function useDesplazamientoHash() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (pathname !== '/') return undefined;

    if (!hash) {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      return undefined;
    }

    const id = normalizarSeccion(decodeURIComponent(hash));
    if (!id) return undefined;

    return desplazarASeccion(id);
  }, [hash, pathname]);
}