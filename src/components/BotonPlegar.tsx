import React from 'react';
import { ChevronDown } from 'lucide-react';

/** Título de una tarjeta que en el teléfono la abre y la pliega; desde md no se muestra. */
export function BotonPlegar({
  abierto,
  onClick,
  controla,
  icono,
  children,
}: {
  abierto: boolean;
  onClick: () => void;
  /** id del cuerpo que se muestra u oculta. */
  controla: string;
  icono: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      data-plegar
      aria-expanded={abierto}
      aria-controls={controla}
      onClick={onClick}
      className="md:hidden w-full min-h-11 flex items-center gap-2 text-left font-bold rounded-btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      {icono}
      {children}
      <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${abierto ? 'rotate-180' : ''}`} aria-hidden="true" />
    </button>
  );
}
