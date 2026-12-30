import React from 'react';

const BASE = import.meta.env.BASE_URL;

/**
 * Logo de DCA. Con `blanco` es para fondos de color; sin él es azul en claro y blanco en oscuro.
 * Siempre va junto al nombre del sistema, así que es decorativo para el lector de pantalla.
 */
export function Logo({ blanco = false, className = 'w-9 h-9' }: { blanco?: boolean; className?: string }) {
  const clases = `${className} shrink-0 object-contain`;
  if (blanco) return <img src={`${BASE}dca-logo-white.png`} alt="" className={clases} />;
  return (
    <>
      <img src={`${BASE}dca-logo.png`} alt="" className={`${clases} dark:hidden`} />
      <img src={`${BASE}dca-logo-white.png`} alt="" className={`${clases} hidden dark:block`} />
    </>
  );
}
