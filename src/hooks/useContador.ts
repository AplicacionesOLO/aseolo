import { useEffect, useState } from 'react';

export default function useContador(objetivo: number, activo: boolean, duracion = 1600) {
  const [valor, setValor] = useState(0);

  useEffect(() => {
    if (!activo) return undefined;

    let cuadro = 0;
    const inicio = performance.now();

    const animar = (ahora: number) => {
      const avance = Math.min((ahora - inicio) / duracion, 1);
      const suavizado = 1 - Math.pow(1 - avance, 3);
      setValor(Math.round(objetivo * suavizado));
      if (avance < 1) {
        cuadro = requestAnimationFrame(animar);
      }
    };

    cuadro = requestAnimationFrame(animar);
    return () => cancelAnimationFrame(cuadro);
  }, [objetivo, activo, duracion]);

  return valor;
}