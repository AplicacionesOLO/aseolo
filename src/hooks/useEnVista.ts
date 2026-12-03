import { useEffect, useRef, useState } from 'react';

export default function useEnVista<T extends HTMLElement = HTMLDivElement>(margen = '-12% 0px') {
  const ref = useRef<T | null>(null);
  const [enVista, setEnVista] = useState(false);

  useEffect(() => {
    const nodo = ref.current;
    if (!nodo) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setEnVista(true);
      return undefined;
    }

    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            setEnVista(true);
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: margen },
    );

    observador.observe(nodo);
    return () => observador.disconnect();
  }, [margen]);

  return { ref, enVista };
}