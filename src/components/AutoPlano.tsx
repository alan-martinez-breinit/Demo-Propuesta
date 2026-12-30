import React from 'react';

/*
 * El auto plano, en SVG. Es el respaldo para navegadores sin WebGL2; lo normal es el auto en 3D (`auto3d`).
 */

/** Las lámparas bajo las que pasa el auto: cada reflejo va al mismo paso que la suya. */
export const LAMPARAS = ['0s', '-1.6s'];

/** Contorno de la carrocería (lienzo de 800×240): lo usan la pintura y el recorte de los reflejos. */
const CUERPO =
  'M62 186 L56 152 C56 134 70 124 98 118 L172 106 C232 68 306 46 392 46 C470 46 524 66 578 106 C652 112 716 124 746 142 C762 152 766 170 758 186 L671 186 A56 56 0 0 0 559 186 L241 186 A56 56 0 0 0 129 186 Z';
/** Borde de arriba, donde pega la luz de contorno. */
const CONTORNO = 'M98 118 L172 106 C232 68 306 46 392 46 C470 46 524 66 578 106 C652 112 716 124 746 142';

/** Rueda en su propia capa: así gira sin volver a dibujar el resto del auto. */
function Rueda({ izquierda }: { izquierda: string }) {
  return (
    <div className="auto-rueda absolute top-[58.333%] w-[11.5%] aspect-square" style={{ left: izquierda }}>
      <svg viewBox="0 0 100 100" className="block w-full h-full">
        <circle cx="50" cy="50" r="47" fill="#040c22" stroke="#93c5fd" strokeWidth="3" />
        <circle cx="50" cy="50" r="35" fill="#0b2150" stroke="#73c3f1" strokeWidth="2.5" />
        {[0, 72, 144, 216, 288].map((giro) => (
          <path key={giro} d="M50 50 V18" transform={`rotate(${giro} 50 50)`} stroke="#dbeafe" strokeWidth="6" strokeLinecap="round" />
        ))}
        <circle cx="50" cy="50" r="9" fill="#040c22" stroke="#dbeafe" strokeWidth="3" />
      </svg>
    </div>
  );
}

/** El auto sin ruedas: sombra y luces sobre el suelo, pintura, cristales, contorno y faros. */
function Carroceria() {
  return (
    <svg viewBox="0 0 800 240" className="block w-full h-full overflow-visible" fill="none" stroke="#93c5fd" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id="auto-pintura" gradientUnits="userSpaceOnUse" x1="0" y1="46" x2="0" y2="186">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="0.42" stopColor="#17479c" />
          <stop offset="0.62" stopColor="#2559b8" />
          <stop offset="1" stopColor="#061538" />
        </linearGradient>
        <linearGradient id="auto-cristal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dbeafe" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#60a5fa" stopOpacity="0.18" />
          <stop offset="1" stopColor="#1e3a8a" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="auto-contorno" gradientUnits="userSpaceOnUse" x1="98" y1="0" x2="746" y2="0">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="1" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="auto-faro" gradientUnits="userSpaceOnUse" x1="746" y1="0" x2="1010" y2="0">
          <stop offset="0" stopColor="#fef3c7" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fef3c7" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="auto-estela" gradientUnits="userSpaceOnUse" x1="-110" y1="0" x2="62" y2="0">
          <stop offset="0" stopColor="#fb7185" stopOpacity="0" />
          <stop offset="1" stopColor="#fb7185" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id="auto-anamorfico">
          <stop offset="0" stopColor="#38bdf8" stopOpacity="0" />
          <stop offset="0.42" stopColor="#7dd3fc" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#ffffff" />
          <stop offset="0.58" stopColor="#7dd3fc" stopOpacity="0.55" />
          <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="auto-destello-calavera">
          <stop offset="0" stopColor="#fb7185" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fecdd3" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fb7185" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="auto-resplandor-faro">
          <stop offset="0" stopColor="#fffbeb" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="auto-resplandor-calavera">
          <stop offset="0" stopColor="#fb7185" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fb7185" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="auto-sombra">
          <stop offset="0" stopColor="#000" stopOpacity="0.75" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="auto-suelo">
          <stop offset="0" stopColor="#38bdf8" stopOpacity="0.4" />
          <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g stroke="none">
        <ellipse cx="400" cy="232" rx="420" ry="20" fill="url(#auto-suelo)" />
        <ellipse cx="400" cy="232" rx="350" ry="9" fill="url(#auto-sombra)" />
        <ellipse cx="900" cy="233" rx="150" ry="9" fill="url(#auto-resplandor-faro)" opacity="0.45" />
        <path d="M746 143 L1010 100 L1010 218 L750 160 Z" fill="url(#auto-faro)" />
        <rect x="-110" y="138" width="172" height="4" rx="2" fill="url(#auto-estela)" />
      </g>

      <path d={CUERPO} fill="url(#auto-pintura)" />
      <path d="M196 106 C250 72 312 56 384 56 L392 106 Z M404 56 C466 58 508 74 550 106 L412 106 Z" fill="url(#auto-cristal)" />
      <path d="M232 100 L292 66 M250 102 L296 76 M440 100 L470 64" stroke="#fff" strokeOpacity="0.35" />
      {/* Brillo de la línea de hombro y sombra del estribo. */}
      <path d="M70 142 C220 130 520 126 742 152" stroke="#fff" strokeOpacity="0.55" />
      <path d="M72 147 C220 136 520 132 740 157" stroke="#000" strokeOpacity="0.35" strokeWidth="5" />
      <path d="M398 106 L404 180 M548 106 C556 134 550 162 534 180 M424 124 h24 M250 172 H550" strokeOpacity="0.55" />
      <path d="M542 106 C548 92 570 90 576 104 Z" fill="#17479c" />

      {/* Luz de contorno: un halo ancho y suave debajo de la línea brillante. */}
      <path d={CONTORNO} stroke="url(#auto-contorno)" strokeWidth="12" strokeOpacity="0.22" />
      <path d={CONTORNO} stroke="url(#auto-contorno)" strokeWidth="3" />

      <g stroke="none">
        <path d="M704 130 C724 134 740 142 746 152 L712 148 Z" fill="#fffbeb" />
        <circle cx="734" cy="143" r="38" fill="url(#auto-resplandor-faro)" />
        <path d="M58 134 L88 128 L86 142 L57 148 Z" fill="#fb7185" />
        <circle cx="70" cy="139" r="32" fill="url(#auto-resplandor-calavera)" />
        <rect x="394" y="138" width="680" height="9" fill="url(#auto-anamorfico)" opacity="0.2" />
        <rect x="414" y="142" width="640" height="2" fill="url(#auto-anamorfico)" />
        <ellipse cx="734" cy="143" rx="70" ry="6" fill="url(#auto-resplandor-faro)" />
        <rect x="-110" y="138.5" width="360" height="1.5" fill="url(#auto-destello-calavera)" />
      </g>
    </svg>
  );
}

/** El auto entero, con su entrada, el seguimiento de la cámara y el reflejo de las lámparas. */
export function AutoPlano() {
  return (
    <div className="cine-seguimiento absolute inset-0">
      <svg width="0" height="0" className="absolute">
        <clipPath id="auto-silueta" clipPathUnits="objectBoundingBox">
          <path d={CUERPO} transform="scale(0.00125 0.0041667)" />
        </clipPath>
      </svg>
      <div className="auto-entrada absolute inset-0">
        <div className="auto-carroceria absolute inset-0">
          <Carroceria />
          {/* Reflejo de cada lámpara sobre la pintura, recortado a la silueta. */}
          <div className="absolute inset-0 [clip-path:url(#auto-silueta)]">
            {LAMPARAS.map((adelanto) => (
              <div key={adelanto} className="auto-lampara absolute inset-0" style={{ animationDelay: adelanto }}>
                <div className="h-full w-[18%]">
                  <div className="h-full w-full -skew-x-20 bg-linear-to-r from-transparent via-white/55 to-transparent" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <Rueda izquierda="17.375%" />
        <Rueda izquierda="71.125%" />
      </div>
    </div>
  );
}
