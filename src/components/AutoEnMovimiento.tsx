import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { PaisajeDeNoche } from './PaisajeDeNoche';
import { RayosDireccionales } from './LuzDireccional';
import { EtalonajeDeCine } from './EtalonajeDeCine';
import { AutoPlano, LAMPARAS } from './AutoPlano';
import type { PropiedadesAuto3D } from './auto3d/Auto3D';

/** Si el pedazo del auto 3D no llega (red caída), se avisa para mostrar el plano. */
function SinAuto3D({ alFallar }: PropiedadesAuto3D) {
  useEffect(() => {
    alFallar();
  }, [alFallar]);
  return null;
}
/** El auto 3D se descarga solo cuando aparece el login: el resto del sistema no lo carga. */
const Auto3D = lazy<React.ComponentType<PropiedadesAuto3D>>(() => import('./auto3d/Auto3D').catch(() => ({ default: SinAuto3D })));

function Vehiculo() {
  const [sin3d, setSin3d] = useState(false);
  const alFallar = useCallback(() => setSin3d(true), []);
  if (sin3d) return <AutoPlano />;
  return (
    <Suspense fallback={null}>
      <Auto3D alFallar={alFallar} />
    </Suspense>
  );
}

/** Estelas de viento: altura, largo, duración y adelanto de cada una. */
const RAFAGAS = [
  { alto: '8%', largo: '6rem', dura: '2.1s', adelanto: '-1.3s' },
  { alto: '30%', largo: '9rem', dura: '1.6s', adelanto: '-0.2s' },
  { alto: '55%', largo: '12rem', dura: '1.3s', adelanto: '-0.8s' },
  { alto: '78%', largo: '7rem', dura: '1.1s', adelanto: '-0.5s' },
];

/** Luces fijas del montaje: principal (cálida, al frente y arriba) y de relleno (fría, atrás). */
function LucesDeEstudio() {
  return (
    <svg viewBox="0 0 800 240" className="absolute inset-0 block w-full h-full overflow-visible">
      <defs>
        <radialGradient id="luz-principal">
          <stop offset="0" stopColor="#fef3c7" stopOpacity="0.22" />
          <stop offset="1" stopColor="#fef3c7" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="luz-relleno">
          <stop offset="0" stopColor="#38bdf8" stopOpacity="0.26" />
          <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="590" cy="70" rx="300" ry="170" fill="url(#luz-principal)" />
      <ellipse cx="110" cy="120" rx="240" ry="150" fill="url(#luz-relleno)" />
    </svg>
  );
}

/** Luces muy desenfocadas que cruzan por delante del lente. */
function PrimerPlano() {
  return (
    <>
      <div className="cine-frente absolute inset-0">
        <span className="absolute left-0 -bottom-[12%] h-[42%] aspect-square rounded-full bg-[radial-gradient(circle,rgb(251_191_36/0.3),transparent_68%)]" />
      </div>
      <div className="cine-frente absolute inset-0 [animation-delay:-2.3s] [animation-duration:5.1s]">
        <span className="absolute left-0 -top-[10%] h-[34%] aspect-square rounded-full bg-[radial-gradient(circle,rgb(125_211_252/0.22),transparent_68%)]" />
      </div>
    </>
  );
}

/** El camino, el auto y sus lámparas; crece con la toma sin pasar del 60 % de su alto. */
function Auto() {
  return (
    <div className="absolute left-1/2 -translate-x-1/2 bottom-[11%] w-[min(84cqw,200cqh)] aspect-[10/3]">
      <LucesDeEstudio />

      {LAMPARAS.map((adelanto) => (
        <div key={adelanto} className="auto-lampara absolute inset-x-0 bottom-0 h-[89cqh]" style={{ animationDelay: adelanto }}>
          <div className="relative h-full w-[18%]">
            <div className="h-full w-full bg-linear-to-b from-white/20 to-transparent [clip-path:polygon(38%_0,62%_0,100%_100%,0_100%)]" />
            <span className="absolute top-0 left-1/3 w-1/3 h-1 rounded-pill bg-white shadow-[0_0_14px_4px_rgb(191_219_254/0.75)]" />
            {/* Destello anamórfico de la lámpara. */}
            <span className="absolute top-px left-1/2 -translate-x-1/2 w-[340%] h-0.5 bg-linear-to-r from-transparent via-sky-300/80 to-transparent" />
          </div>
        </div>
      ))}

      {RAFAGAS.map((r) => (
        <div key={r.alto} className="auto-rafaga absolute -inset-x-1/4 h-px" style={{ top: r.alto, animationDuration: r.dura, animationDelay: r.adelanto }}>
          <span className="block h-full ml-auto bg-linear-to-r from-transparent via-[#93c5fd] to-transparent" style={{ width: r.largo }} />
        </div>
      ))}

      {/* Carretera: el asfalto iluminado por la luna, la línea fija y los tramos que pasan hacia atrás. */}
      <div className="absolute left-0 top-[88%] w-full h-[20%] bg-[radial-gradient(closest-side,rgb(147_197_253/0.3),transparent)]" />
      <div className="absolute -inset-x-full top-[97%] h-px bg-[#73c3f1]/35" />
      <div className="absolute -inset-x-full top-[101%] h-[3px] overflow-hidden">
        <div className="auto-carretera h-full w-[calc(100%+120px)] bg-[repeating-linear-gradient(90deg,rgb(115_195_241/0.55)_0_56px,transparent_56px_120px)]" />
      </div>

      <Vehiculo />
    </div>
  );
}

/**
 * Toma de cine del auto: cámara que lo acompaña, fondo desenfocado y destellos anamórficos. Por arriba se funde
 * con el cielo del panel y abajo cierra con una franja negra. El fondo es SVG y CSS (ver `index.css`) y el auto es 3D (`auto3d`); no carga video ni imágenes. En celular es 2.39:1; en pantallas
 * grandes llena todo lo que le dé su contenedor (una columna flex) y la franja de abajo la pone el pie del login.
 */
export function AutoEnMovimiento() {
  return (
    <div className="relative w-full aspect-[2.39/1] lg:aspect-auto lg:flex-1">
      <div aria-hidden="true" className="absolute inset-0 isolate overflow-hidden mask-t-from-82% [container-type:size]">
        <PaisajeDeNoche />
        <Auto />
        <PrimerPlano />
        <RayosDireccionales />
        {/* Viñeta del lente. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_62%,transparent_52%,rgb(1_4_14/0.72)_100%)]" />
        <EtalonajeDeCine />
      </div>
      <div aria-hidden="true" className="absolute -inset-x-full top-full h-2 lg:hidden bg-black" />
    </div>
  );
}
