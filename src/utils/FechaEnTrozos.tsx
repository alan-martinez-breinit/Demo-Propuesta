import React from 'react';
import { formatDates } from './formatDates';

/** Fecha o rango en dos trozos que no se parten por dentro: si no cabe, baja la hora o el final del rango. */
export function FechaEnTrozos({ texto }: { texto: string }) {
  const fecha = formatDates(texto);
  const corte = fecha.includes(' a ') ? fecha.indexOf(' a ') : fecha.lastIndexOf(' ');
  if (corte < 0) return <>{fecha}</>;
  return (
    <>
      <span className="inline-block whitespace-nowrap">{fecha.slice(0, corte)}</span> <span className="inline-block whitespace-nowrap">{fecha.slice(corte + 1)}</span>
    </>
  );
}
