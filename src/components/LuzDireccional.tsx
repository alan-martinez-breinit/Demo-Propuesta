import React from 'react';

/*
 * Luz direccional: viene de muy lejos (la luna, arriba a la derecha), así que sus rayos son paralelos y todo
 * en la escena recibe luz desde el mismo lado y echa su sombra hacia el mismo lado. Nada de esto se anima.
 */

/** Altura de la luna sobre el horizonte, en grados. De aquí salen los rayos, las sombras y la luz del auto 3D. */
export const ELEVACION = 55;

/** La fuente: un disco con su halo. No se desplaza, por estar tan lejos. */
export function Luna() {
  return (
    <div className="absolute top-[17%] right-[18%] h-[14%] aspect-square rounded-full bg-[radial-gradient(circle,#fffbeb_0_34%,rgb(254_243_199/0.35)_38%,rgb(191_219_254/0.1)_55%,transparent_70%)]" />
  );
}

/** Haces paralelos que bajan desde la luna; se apagan conforme se alejan de ella. */
export function RayosDireccionales() {
  return (
    <div
      className="absolute inset-0 [mask-image:radial-gradient(ellipse_at_80%_0%,black,transparent_75%)]"
      style={{
        backgroundImage: `repeating-linear-gradient(${180 - ELEVACION}deg, transparent 0 46px, rgb(219 234 254 / 0.09) 70px 88px, transparent 112px 150px)`,
      }}
    />
  );
}
