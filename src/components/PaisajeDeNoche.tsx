import React from 'react';
import { azar } from './azar';
import { Luna } from './LuzDireccional';

/*
 * Ciudad generada por instancias: cada modelo (edificio, agencia, árbol, poste, hito) se dibuja una sola vez
 * y se coloca muchas veces con `<use>`, variando posición y tamaño. Todo sale de un azar con semilla, así que
 * la ciudad es la misma en cada carga. Las capas solo se desplazan: no se vuelven a dibujar.
 * La luz viene de la derecha en todos los modelos (cara clara) y las sombras caen hacia la izquierda; por eso
 * las copias no se ponen en espejo.
 */

interface Modelo {
  id: string;
  ancho: number;
}

interface Instancia {
  id: string;
  transform: string;
}

/** Coloca una copia apoyada en el suelo de la teja (`suelo`), a la escala pedida. */
function instancia(modelo: Modelo, x: number, suelo: number, escala = 1): Instancia {
  return { id: modelo.id, transform: `translate(${x.toFixed(1)} ${suelo}) scale(${escala.toFixed(3)})` };
}

/** Siembra modelos de izquierda a derecha sin que ninguno cruce el borde de la teja, para que el ciclo cierre. */
function sembrar(semilla: number, modelos: Modelo[], opciones: { teja: number; suelo: number; escala: [number, number]; hueco: [number, number] }) {
  const { teja, suelo, escala, hueco } = opciones;
  const r = azar(semilla);
  const copias: Instancia[] = [];
  let x = r(...hueco);
  for (;;) {
    const modelo = modelos[Math.floor(r(0, modelos.length))];
    const tamano = r(...escala);
    if (x + modelo.ancho * tamano > teja) return copias;
    copias.push(instancia(modelo, x, suelo, tamano));
    x += modelo.ancho * tamano + r(...hueco);
  }
}

const TORRE = { id: 'modelo-torre', ancho: 50 };
const BLOQUE = { id: 'modelo-bloque', ancho: 90 };
const ESCALONADO = { id: 'modelo-escalonado', ancho: 70 };
const AGENCIA = { id: 'modelo-agencia', ancho: 190 };
const ARBOL = { id: 'modelo-arbol', ancho: 44 };
const POSTE = { id: 'modelo-poste', ancho: 40 };
const HITO = { id: 'modelo-hito', ancho: 8 };

/** Las tejas: cada una es un tramo de calle que se repite. Las medidas coinciden con el `vista` de su capa. */
const TEJAS: { id: string; copias: Instancia[] }[] = [
  { id: 'teja-ciudad', copias: sembrar(7, [TORRE, BLOQUE, ESCALONADO], { teja: 1200, suelo: 200, escala: [0.5, 1], hueco: [2, 16] }) },
  { id: 'teja-agencias', copias: sembrar(21, [AGENCIA, ARBOL, ARBOL], { teja: 800, suelo: 100, escala: [0.8, 1], hueco: [8, 34] }) },
  { id: 'teja-postes', copias: [60, 460].map((x) => instancia(POSTE, x, 200)) },
  { id: 'teja-hitos', copias: Array.from({ length: 8 }, (_, i) => instancia(HITO, i * 150 + 40, 40)) },
];

/** Ventanas encendidas al azar: un mosaico de 4×5 por cada variante. */
const VENTANAS = [3, 11, 29].map((semilla) => {
  const r = azar(semilla);
  const luces: { x: number; y: number; color: string; opacidad: number }[] = [];
  for (let fila = 0; fila < 5; fila++) {
    for (let columna = 0; columna < 4; columna++) {
      if (r() < 0.42) continue;
      luces.push({ x: columna * 10 + 3, y: fila * 13 + 4, color: r() > 0.35 ? '#93c5fd' : '#fde68a', opacidad: r(0.2, 0.75) });
    }
  }
  return { id: `ventanas-${semilla}`, luces };
});

/** Estrellas fijas: no se desplazan porque están muy lejos. */
function sembrarEstrellas(semilla: number, cuantas: number, alto: [number, number], brillo: [number, number]) {
  const r = azar(semilla);
  return Array.from({ length: cuantas }, () => ({ x: r(0, 100), y: r(...alto), radio: r(0.4, 1.3), opacidad: r(...brillo) }));
}
const ESTRELLAS = sembrarEstrellas(53, 70, [2, 46], [0.15, 0.8]);
/** Las de arriba de la toma, más tenues para que no compitan con el título. */
const ESTRELLAS_ALTAS = sembrarEstrellas(89, 110, [0, 100], [0.08, 0.55]);

function Estrellas({ estrellas }: { estrellas: typeof ESTRELLAS }) {
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full" fill="#dbeafe">
      {estrellas.map((e) => (
        <circle key={`${e.x}-${e.y}`} cx={`${e.x}%`} cy={`${e.y}%`} r={e.radio} opacity={e.opacidad} />
      ))}
    </svg>
  );
}

/** El mismo cielo de la toma, para lo que queda arriba de ella: resplandor de la luna y estrellas. */
export function CieloDeNoche() {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_88%_8%,rgb(96_165_250/0.17),transparent_52%)]" />
      <Estrellas estrellas={ESTRELLAS_ALTAS} />
    </>
  );
}

/** Modelos y tejas, definidos una sola vez para todas las capas. */
function Modelos() {
  return (
    <svg width="0" height="0" className="absolute">
      <defs>
        {VENTANAS.map((v) => (
          <pattern key={v.id} id={v.id} width="40" height="65" patternUnits="userSpaceOnUse">
            {v.luces.map((l) => (
              <rect key={`${l.x}-${l.y}`} x={l.x} y={l.y} width="4" height="6" fill={l.color} opacity={l.opacidad} />
            ))}
          </pattern>
        ))}
        <radialGradient id="luz-poste">
          <stop offset="0" stopColor="#fef3c7" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cono-poste" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fef3c7" stopOpacity="0.2" />
          <stop offset="1" stopColor="#fef3c7" stopOpacity="0" />
        </linearGradient>

        <g id={TORRE.id}>
          <rect y="-170" width="50" height="170" fill="#0b1d45" />
          <rect x="5" y="-160" width="40" height="150" fill={`url(#${VENTANAS[0].id})`} />
          <path d="M44 0 V-170 H50 V0 Z" fill="#3b6fd4" opacity="0.6" />
          <path d="M0 -169 H50" stroke="#60a5fa" strokeWidth="2" opacity="0.6" />
          <path d="M25 -170 v-22" stroke="#1e3a6e" strokeWidth="2" />
          <circle cx="25" cy="-193" r="2.5" fill="#fb7185" />
        </g>
        <g id={BLOQUE.id}>
          <path d="M0 0 V-108 H22 V-120 H52 V-108 H90 V0 Z" fill="#0d224e" />
          <rect x="5" y="-100" width="80" height="92" fill={`url(#${VENTANAS[1].id})`} />
          <path d="M84 0 V-108 H90 V0 Z M47 -108 V-120 H52 V-108 Z" fill="#3b6fd4" opacity="0.6" />
          <path d="M22 -119 H52 M52 -107 H90" stroke="#60a5fa" strokeWidth="2" opacity="0.6" />
        </g>
        <g id={ESCALONADO.id}>
          <path d="M0 0 V-96 H14 V-126 H28 V-146 H44 V-126 H58 V-96 H70 V0 Z" fill="#091a40" />
          <rect x="15" y="-122" width="40" height="112" fill={`url(#${VENTANAS[2].id})`} />
          <path d="M65 0 V-96 H70 V0 Z M53 -96 V-126 H58 V-96 Z M39 -126 V-146 H44 V-126 Z" fill="#3b6fd4" opacity="0.6" />
          <path d="M28 -145 H44 M44 -125 H58 M58 -95 H70" stroke="#60a5fa" strokeWidth="2" opacity="0.6" />
        </g>

        <path id="modelo-auto-chico" d="M0 0 V-7 L9 -9 Q18 -18 30 -18 Q42 -18 50 -10 L62 -8 Q66 -6 65 0 Z" fill="#bfdbfe" />
        <g id={AGENCIA.id}>
          <path d="M0 0 L-43 6 H147 L190 0 Z" fill="#000" opacity="0.5" />
          <rect y="-62" width="190" height="62" fill="#102a5c" />
          <rect x="-3" y="-68" width="196" height="8" fill="#1d4ed8" />
          <rect x="-3" y="-60" width="196" height="2" fill="#73c3f1" />
          <path d="M184 0 V-60 H190 V0 Z" fill="#3b82f6" opacity="0.7" />
          <rect x="8" y="-50" width="174" height="44" fill="#60a5fa" opacity="0.24" />
          <use href="#modelo-auto-chico" transform="translate(20 -8)" opacity="0.7" />
          <use href="#modelo-auto-chico" transform="translate(106 -8)" opacity="0.55" />
          <path d="M37 -50 V-6 M66 -50 V-6 M95 -50 V-6 M124 -50 V-6 M153 -50 V-6" stroke="#0b1d45" strokeWidth="2" />
          <path d="M168 -66 V-84" stroke="#27447f" strokeWidth="4" />
          <rect x="150" y="-98" width="36" height="17" rx="3" fill="#1d4ed8" stroke="#93c5fd" strokeWidth="1.5" />
          <circle cx="168" cy="-89.5" r="4.5" fill="none" stroke="#e0f2fe" strokeWidth="2" />
        </g>
        <g id={ARBOL.id}>
          <ellipse cx="-12" cy="3" rx="30" ry="3.5" fill="#000" opacity="0.55" />
          <path d="M22 0 V-34" stroke="#0a1c42" strokeWidth="5" />
          <circle cx="22" cy="-52" r="18" fill="#0c2752" />
          <circle cx="11" cy="-40" r="12" fill="#0a2048" />
          <circle cx="33" cy="-40" r="12" fill="#0a2048" />
          <path d="M18 -68 Q34 -70 39 -55 M37 -51 Q45 -46 43 -37" stroke="#60a5fa" strokeOpacity="0.6" strokeWidth="2" fill="none" />
        </g>

        <g id={POSTE.id}>
          <path d="M4 0 L-128 13" stroke="#000" strokeWidth="5" opacity="0.5" />
          <path d="M36 -186 L6 0 H78 Z" fill="url(#cono-poste)" />
          <path d="M4 0 V-172 Q4 -188 24 -188 H32" stroke="#2c4a80" strokeWidth="3.5" fill="none" />
          <path d="M6 0 V-170" stroke="#93c5fd" strokeWidth="1" opacity="0.7" />
          <circle cx="36" cy="-186" r="13" fill="url(#luz-poste)" />
          <rect x="30" y="-189" width="12" height="4" rx="2" fill="#fffbeb" />
        </g>
        <g id={HITO.id}>
          <path d="M2 0 L-16 2" stroke="#000" strokeWidth="3" opacity="0.6" />
          <rect width="6" height="26" y="-26" rx="2" fill="#27447f" />
          <rect x="4" y="-26" width="2" height="26" fill="#93c5fd" opacity="0.7" />
          <rect x="1" y="-22" width="4" height="6" fill="#fbbf24" />
        </g>

        {TEJAS.map((teja) => (
          <g key={teja.id} id={teja.id}>
            {teja.copias.map((c) => (
              <use key={c.transform} href={`#${c.id}`} transform={c.transform} />
            ))}
          </g>
        ))}
      </defs>
    </svg>
  );
}

/**
 * Una capa de la calle: la misma teja cuatro veces seguidas. Se desplaza una teja y vuelve a empezar, sin que
 * se note. `alto` va en `cqh` (alto de la toma) y `vista` son las medidas de la teja.
 */
function Capa({ teja, vista, alto, duracion, className }: { teja: string; vista: [number, number]; alto: number; duracion: string; className: string }) {
  const medidas = { height: `${alto}cqh`, width: `${(alto * vista[0]) / vista[1]}cqh` };
  return (
    <div className={`paisaje-capa absolute left-0 flex w-max ${className}`} style={{ animationDuration: duracion }}>
      {[0, 1, 2, 3].map((n) => (
        <svg key={n} viewBox={`0 0 ${vista[0]} ${vista[1]}`} className="block shrink-0 overflow-visible" style={medidas}>
          <use href={`#${teja}`} />
        </svg>
      ))}
    </div>
  );
}

/** Luces lejanas fuera de foco, en un mosaico de 520 px: [x px, y %, radio px, color, opacidad]. */
const BOKEH: [number, number, number, string, number][] = [
  [34, 34, 13, '251 191 36', 0.26],
  [96, 55, 7, '125 211 252', 0.42],
  [168, 24, 19, '96 165 250', 0.2],
  [232, 61, 9, '254 243 199', 0.36],
  [296, 42, 15, '244 114 182', 0.15],
  [350, 66, 6, '251 191 36', 0.46],
  [418, 30, 11, '125 211 252', 0.28],
  [482, 52, 17, '254 243 199', 0.16],
];
const FONDO_BOKEH = BOKEH.map(
  ([x, y, r, color, a]) =>
    `radial-gradient(circle at ${x}px ${y}%, rgb(${color} / ${a}) 0 ${r - 4}px, rgb(${color} / ${a * 1.25}) ${r - 2}px, transparent ${r + 4}px)`,
).join(', ');

/**
 * Cielo, ciudad y lo que hay detrás del auto, de lo más lejano (lento) a lo más cercano (rápido). Todo en tonos
 * apagados para que solo el auto quede en foco. Necesita un contenedor con `[container-type:size]`.
 */
export function PaisajeDeNoche() {
  return (
    <>
      <Modelos />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#020714_0%,#08193f_52%,#16407f_71%,#081433_73%,#01040c_100%)]" />
      <Estrellas estrellas={ESTRELLAS} />
      <Luna />
      <Capa teja="teja-ciudad" vista={[1200, 200]} alto={38} duracion="60s" className="bottom-[27%] opacity-90" />
      <div className="cine-lejos absolute top-0 left-0 w-[calc(100%+520px)] h-[74%] bg-size-[520px_100%]" style={{ backgroundImage: FONDO_BOKEH }} />
      <Capa teja="teja-agencias" vista={[800, 100]} alto={40} duracion="24s" className="bottom-[21%] opacity-90" />
      <Capa teja="teja-postes" vista={[800, 200]} alto={58} duracion="3.8s" className="bottom-[13%] opacity-70" />
      <Capa teja="teja-hitos" vista={[1200, 40]} alto={6} duracion="2.3s" className="bottom-[3%]" />
    </>
  );
}
