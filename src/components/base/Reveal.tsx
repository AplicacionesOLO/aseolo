import type { ReactNode } from 'react';
import useEnVista from '@/hooks/useEnVista';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export default function Reveal({ children, className = '', delay = 0 }: RevealProps) {
  const { ref, enVista } = useEnVista();

  return (
    <div
      ref={ref}
      className={`revelar ${enVista ? 'revelar-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}