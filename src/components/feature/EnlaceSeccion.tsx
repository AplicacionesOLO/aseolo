import type { MouseEvent, ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import desplazarASeccion, { normalizarSeccion } from '@/lib/desplazamiento';

interface EnlaceSeccionProps {
  destino: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}

/**
 * Enlace a una sección de la portada (por ejemplo #beneficios).
 * En la portada desplaza la vista directamente; en otras páginas vuelve a la
 * portada con el hash y allí se hace el desplazamiento.
 */
export default function EnlaceSeccion({ destino, className, children, onClick }: EnlaceSeccionProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const id = normalizarSeccion(destino);
  const enPortada = pathname === '/';

  const manejarClic = (evento: MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick();

    if (!enPortada) return;

    // En la portada se controla el desplazamiento para respetar el encabezado
    // fijo y recalcular la posición cuando el contenido termina de cargar.
    evento.preventDefault();
    if (id) desplazarASeccion(id);
  };

  if (enPortada) {
    return (
      <a href={`#${id}`} className={className} onClick={manejarClic}>
        {children}
      </a>
    );
  }

  return (
    <a
      href={`/#${id}`}
      className={className}
      onClick={(evento) => {
        evento.preventDefault();
        if (onClick) onClick();
        navigate(`/#${id}`);
      }}
    >
      {children}
    </a>
  );
}