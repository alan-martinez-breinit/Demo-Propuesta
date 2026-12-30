import React from 'react';

/**
 * Etalonaje de la toma (solo de la toma): un poco más de contraste y color, virado en dos tonos (cálido hacia
 * la luna, azul verdoso en las sombras) y negros levantados hacia el azul. Son capas fijas sobre la escena;
 * el contenedor debe llevar `isolate` para que las mezclas no salgan de ella.
 */
export function EtalonajeDeCine() {
  return (
    <>
      <div className="absolute inset-0 backdrop-contrast-[1.12] backdrop-saturate-[1.06]" />
      <div className="absolute inset-0 mix-blend-soft-light bg-[linear-gradient(to_bottom_left,rgb(255_165_70),transparent_52%,transparent_58%,rgb(0_160_170))]" />
      <div className="absolute inset-0 mix-blend-screen bg-[#030818]" />
    </>
  );
}
