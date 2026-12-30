import { cruz, punto, restar, sumar, unitario, type Vector } from './matematica';

/*
 * La malla del auto y su esqueleto: un cupé deportivo de cofre largo y techo inclinado, sin marcas ni
 * insignias. Todo se genera por código: la carrocería por secciones a lo largo del auto y las ruedas por
 * revolución. Cada vértice va ligado a uno o dos huesos (rig) y lleva su material.
 * El auto mira hacia +X, Y es la altura y +Z el costado que se ve.
 */

/** Huesos del rig. El chasis sube y baja con la suspensión; cada eje gira con sus dos ruedas. */
export const HUESO = { raiz: 0, chasis: 1, ejeTrasero: 2, ejeDelantero: 3 } as const;
export const MATERIAL = { carroceria: 0, hule: 1, aluminio: 2, mecanica: 3, pinza: 4 } as const;
/** Posición (3), normal (3), textura y sección (3), dos huesos, peso del segundo y material. */
export const FLOTANTES_POR_VERTICE = 13;

export const EJES = { trasero: -2.02, delantero: 2.22, altura: 0.52 };
const MEDIO_LARGO = 3.55;
/** Altura del borde inferior de las ventanas. */
const CINTURA = 1.45;
const RADIO_ARCO = 0.64;

/** Curva suave que pasa por los puntos sin rebasarlos (interpolación cúbica monótona). */
function curva(puntos: [number, number][]) {
  const xs = puntos.map((p) => p[0]);
  const ys = puntos.map((p) => p[1]);
  const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = ys.map((_, i) => {
    if (i === 0) return d[0];
    if (i === ys.length - 1) return d[d.length - 1];
    return d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  });
  return (x: number) => {
    let i = 0;
    while (i < xs.length - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = Math.min(Math.max((x - xs[i]) / h, 0), 1);
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

/** Perfil visto de lado: cola corta y alta, techo que cae hasta la cajuela y cofre largo. */
const techo = curva([
  [-3.55, 1.12], [-3.42, 1.46], [-3.2, 1.5], [-2.75, 1.49], [-2.35, 1.56], [-1.45, 1.87], [-0.6, 2.02],
  [0.05, 2.0], [0.6, 1.86], [1.28, 1.47], [1.75, 1.45], [2.6, 1.39], [3.1, 1.29], [3.38, 1.18], [3.55, 0.92],
]);
const piso = curva([[-3.55, 0.66], [-3.3, 0.4], [-2.8, 0.3], [2.9, 0.3], [3.35, 0.27], [3.55, 0.46]]);
/** Media anchura: se afina hacia las puntas y ensancha sobre las ruedas, más en las traseras. */
const anchura = (x: number) =>
  1.4 * (1 - 0.05 * (x / MEDIO_LARGO) ** 2 - 0.19 * (x / MEDIO_LARGO) ** 8) +
  0.07 * Math.exp(-(((x - EJES.trasero) / 0.65) ** 2)) +
  0.035 * Math.exp(-(((x - EJES.delantero) / 0.6) ** 2));

/** El piso, levantado donde van las ruedas para formar los arcos. */
function bajos(x: number) {
  let y = piso(x);
  for (const eje of [EJES.trasero, EJES.delantero]) {
    const d = Math.abs(x - eje);
    if (d < RADIO_ARCO) y = Math.max(y, EJES.altura + Math.sqrt(RADIO_ARCO ** 2 - d ** 2));
  }
  return y;
}

/** Contorno de una sección, de abajo al centro del techo, por el costado visible: [alto, ancho]. */
function medioContorno(x: number): [number, number][] {
  const w = anchura(x);
  const arriba = techo(x);
  const base = Math.min(bajos(x), arriba - 0.24);
  const cintura = Math.max(Math.min(arriba, CINTURA), base + 0.14);
  const hombro = Math.max(cintura - 0.15, base + 0.1);
  const cristal = Math.max(arriba - CINTURA, 0);
  const k = Math.min(cristal / 0.25, 1);
  /** Lomo del cofre. */
  const lomo = 0.08 * Math.max(0, 1 - ((x - 2.2) / 0.9) ** 2);
  return [
    [base, 0],
    [base, w * 0.74],
    [base + 0.03, w * 0.95],
    [base + Math.min(0.22, (hombro - base) * 0.4), w],
    [base + (hombro - base) * 0.66, w * 0.955],
    [hombro, w * 1.005],
    [cintura, w * 0.89],
    [cintura + Math.max(cristal * 0.45, 0.004), w * (0.83 - 0.06 * k)],
    [cintura + Math.max(cristal * 0.9, 0.012), w * (0.73 - 0.12 * k)],
    [cintura + cristal + 0.03 + lomo, w * 0.42],
    [cintura + cristal + 0.045 + lomo, 0],
  ];
}

/** Sección cerrada y suavizada (Catmull-Rom): puntos [alto, ancho] y su posición `s` en el contorno. */
function seccion(x: number) {
  const medio = medioContorno(x);
  const control = [
    ...medio.map((p, i) => ({ y: p[0], z: p[1], s: i })),
    ...medio
      .slice(1, -1)
      .map((p, i) => ({ y: p[0], z: -p[1], s: i + 1 }))
      .reverse(),
  ];
  const n = control.length;
  const puntos: { y: number; z: number; s: number }[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [control[(i + n - 1) % n], control[i], control[(i + 1) % n], control[(i + 2) % n]];
    for (let j = 0; j < 3; j++) {
      const t = j / 3;
      const mezcla = (p0: number, p1: number, p2: number, p3: number) =>
        0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
      puntos.push({ y: mezcla(a.y, b.y, c.y, d.y), z: mezcla(a.z, b.z, c.z, d.z), s: b.s + (c.s - b.s) * t });
    }
  }
  puntos.push(puntos[0]);
  return puntos;
}

type Ligadura = [hueso: number, otro: number, peso: number];

function crearObra() {
  const vertices: number[] = [];
  const indices: number[] = [];
  const vertice = (p: Vector, n: Vector, uv: Vector, [hueso, otro, peso]: Ligadura, material: number) => {
    const indice = vertices.length / FLOTANTES_POR_VERTICE;
    vertices.push(...p, ...n, ...uv, hueso, otro, peso, material);
    return indice;
  };
  return { vertices, indices, vertice };
}
type Obra = ReturnType<typeof crearObra>;

/**
 * Cose una rejilla de puntos en triángulos. Las normales salen de los vecinos y se voltean hacia `afuera`.
 * Con `cerrada`, la última columna repite la primera (la costura de la textura).
 */
function superficie(
  obra: Obra,
  puntos: Vector[][],
  opciones: { cerrada: boolean; afuera: (p: Vector, fila: number) => Vector; uv: (fila: number, columna: number) => Vector; ligadura: Ligadura; material: number },
) {
  const { cerrada, afuera, uv, ligadura, material } = opciones;
  const filas = puntos.length;
  const columnas = puntos[0].length;
  const inicio = obra.vertices.length / FLOTANTES_POR_VERTICE;
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < columnas; c++) {
      const antes = cerrada && c === 0 ? columnas - 2 : Math.max(c - 1, 0);
      const despues = cerrada && c === columnas - 1 ? 1 : Math.min(c + 1, columnas - 1);
      const du = restar(puntos[Math.min(f + 1, filas - 1)][c], puntos[Math.max(f - 1, 0)][c]);
      const dv = restar(puntos[f][despues], puntos[f][antes]);
      const fuera = afuera(puntos[f][c], f);
      const cruzado = cruz(du, dv);
      let n = Math.hypot(...cruzado) > 1e-7 ? unitario(cruzado) : unitario(fuera);
      if (punto(n, fuera) < 0) n = [-n[0], -n[1], -n[2]];
      obra.vertice(puntos[f][c], n, uv(f, c), ligadura, material);
    }
  }
  for (let f = 0; f < filas - 1; f++) {
    for (let c = 0; c < columnas - 1; c++) {
      const a = inicio + f * columnas + c;
      const b = a + columnas;
      obra.indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
}

/** Carrocería: secciones a lo largo del auto, con las puntas redondeadas y tapadas. */
function carroceria(obra: Obra) {
  const SECCIONES = 190;
  const filas: Vector[][] = [];
  const centros: number[] = [];
  let posiciones: number[] = [];
  for (let i = 0; i <= SECCIONES; i++) {
    const x = -MEDIO_LARGO * Math.cos((Math.PI * i) / SECCIONES);
    const contorno = seccion(x);
    const centro = (bajos(x) + techo(x)) / 2;
    const orilla = Math.min(MEDIO_LARGO - Math.abs(x), 0.17) / 0.17;
    const redondeo = Math.sqrt(1 - (1 - orilla) ** 2);
    filas.push(contorno.map((p): Vector => [x, centro + (p.y - centro) * (0.7 + 0.3 * redondeo), p.z * (0.62 + 0.38 * redondeo)]));
    centros.push(centro);
    posiciones = contorno.map((p) => p.s);
  }
  const ligadura: Ligadura = [HUESO.chasis, HUESO.chasis, 0];
  superficie(obra, filas, {
    cerrada: true,
    afuera: (p, f) => [0, p[1] - centros[f], p[2]],
    uv: (f, c) => [filas[f][c][0] * 1.6, posiciones[c] * 0.25, posiciones[c]],
    ligadura,
    material: MATERIAL.carroceria,
  });
  for (const fila of [0, SECCIONES]) {
    const direccion: Vector = [fila === 0 ? -1 : 1, 0, 0];
    const x = filas[fila][0][0];
    const centro = obra.vertice([x, centros[fila], 0], direccion, [0, centros[fila], 4], ligadura, MATERIAL.carroceria);
    const borde = filas[fila].map((p) => obra.vertice(p, direccion, [p[2], p[1], 4], ligadura, MATERIAL.carroceria));
    for (let i = 0; i < borde.length - 1; i++) obra.indices.push(centro, borde[i], borde[i + 1]);
  }
}

/** Sólido de revolución alrededor del eje de una rueda. `perfil` son pares [radio, profundidad]. */
function revolucion(obra: Obra, perfil: [number, number][], centro: Vector, lado: number, hueso: number, material: number, tubo?: number) {
  const LADOS = 48;
  const filas = perfil.map(([radio, z]) =>
    Array.from({ length: LADOS + 1 }, (_, i): Vector => {
      const angulo = (i / LADOS) * Math.PI * 2;
      return [centro[0] + radio * Math.cos(angulo), centro[1] + radio * Math.sin(angulo), centro[2] + lado * z];
    }),
  );
  superficie(obra, filas, {
    cerrada: true,
    // Una llanta mira hacia fuera de su tubo; un disco, hacia el costado.
    afuera: (p) => {
      if (tubo === undefined) return [0, 0, lado];
      const radial = unitario([p[0] - centro[0], p[1] - centro[1], 0]);
      return restar(p, sumar(centro, [radial[0] * tubo, radial[1] * tubo, 0]));
    },
    uv: (f, c) => [(c / LADOS) * 6, f / (perfil.length - 1), 0],
    ligadura: [hueso, hueso, 0],
    material,
  });
}

/**
 * Caja orientada por sus tres semiejes; la ligadura puede depender de la altura (piezas que se estiran).
 * `s` decide cómo se pinta si es de carrocería: 1 es plástico negro y 4 el color del auto.
 */
function caja(obra: Obra, centro: Vector, ejes: [Vector, Vector, Vector], material: number, ligadura: (p: Vector) => Ligadura, s = 4) {
  for (let eje = 0; eje < 3; eje++) {
    for (const signo of [-1, 1]) {
      const n = unitario(ejes[eje]).map((v) => v * signo) as Vector;
      const u = ejes[(eje + 1) % 3];
      const v = ejes[(eje + 2) % 3];
      const cara = sumar(centro, ejes[eje].map((c) => c * signo) as Vector);
      const esquinas = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
        const p: Vector = [cara[0] + u[0] * a + v[0] * b, cara[1] + u[1] * a + v[1] * b, cara[2] + u[2] * a + v[2] * b];
        return obra.vertice(p, n, [(a + 1) / 2, (b + 1) / 2, s], ligadura(p), material);
      });
      obra.indices.push(esquinas[0], esquinas[1], esquinas[2], esquinas[0], esquinas[2], esquinas[3]);
    }
  }
}

/** Rin de cinco rayos dobles, llanta de perfil bajo y pinza de freno (que no gira). */
function rueda(obra: Obra, x: number, lado: number, hueso: number, grueso: number) {
  const centro: Vector = [x, EJES.altura, lado * 1.22];
  const girando = () => [hueso, hueso, 0] as Ligadura;
  const llanta: [number, number][] = [[0.4, -0.16], [0.47, -0.175], [0.505, -0.155], [0.52, -0.1], [0.523, 0], [0.52, 0.1], [0.505, 0.155], [0.47, 0.175], [0.4, 0.16]];
  revolucion(obra, llanta.map(([r, z]) => [r, z * grueso]), centro, lado, hueso, MATERIAL.hule, 0.455);
  const a = 0.16 * grueso;
  revolucion(obra, [[0.405, a], [0.39, a + 0.028], [0.36, a], [0.345, 0.06]], centro, lado, hueso, MATERIAL.aluminio);
  revolucion(obra, [[0.346, 0.06], [0.22, 0.045], [0.02, 0.045]], centro, lado, hueso, MATERIAL.mecanica);
  revolucion(obra, [[0.095, a - 0.04], [0.072, a + 0.005], [0.038, a + 0.02], [0.002, a + 0.022]], centro, lado, hueso, MATERIAL.aluminio);
  for (let radio = 0; radio < 5; radio++) {
    for (const par of [-0.16, 0.16]) {
      const angulo = (radio / 5) * Math.PI * 2 + Math.PI / 2 + par;
      const [c, s] = [Math.cos(angulo), Math.sin(angulo)];
      caja(obra, [centro[0] + c * 0.215, centro[1] + s * 0.215, centro[2] + lado * (a - 0.035)], [[c * 0.145, s * 0.145, 0], [-s * 0.022, c * 0.022, 0], [0, 0, 0.022]], MATERIAL.aluminio, girando);
    }
  }
  const [c, s] = [Math.cos(2.7), Math.sin(2.7)];
  caja(obra, [centro[0] + c * 0.27, centro[1] + s * 0.27, centro[2] + lado * 0.085], [[c * 0.065, s * 0.065, 0], [-s * 0.12, c * 0.12, 0], [0, 0, 0.035]], MATERIAL.pinza, () => [HUESO.raiz, HUESO.raiz, 0]);
}

export function crearMalla() {
  const obra = crearObra();
  const conChasis = (): Ligadura => [HUESO.chasis, HUESO.chasis, 0];
  carroceria(obra);
  // Alerón con sus dos apoyos y labio delantero, en plástico negro.
  caja(obra, [-3.2, 1.61, 0], [[0.17, 0.012, 0], [0, 0.022, 0], [0, 0, 1.08]], MATERIAL.carroceria, conChasis, 1);
  caja(obra, [3.33, 0.25, 0], [[0.25, 0, 0], [0, 0.025, 0], [0, 0, 1.12]], MATERIAL.carroceria, conChasis, 1);
  for (const lado of [1, -1]) {
    caja(obra, [-3.16, 1.54, lado * 0.78], [[0.1, 0, 0], [0, 0.065, 0], [0, 0, 0.035]], MATERIAL.carroceria, conChasis, 1);
    rueda(obra, EJES.trasero, lado, HUESO.ejeTrasero, 1.16);
    rueda(obra, EJES.delantero, lado, HUESO.ejeDelantero, 1);
    // Amortiguadores: el extremo de abajo se queda en la raíz y el de arriba sigue al chasis (dos huesos).
    for (const x of [EJES.trasero, EJES.delantero]) {
      caja(obra, [x, 0.85, lado * 0.92], [[0.045, 0, 0], [0, 0.33, 0], [0, 0, 0.045]], MATERIAL.mecanica, (p) => [HUESO.raiz, HUESO.chasis, (p[1] - 0.52) / 0.66]);
    }
    // Espejo lateral y salida de escape.
    caja(obra, [1.0, CINTURA + 0.09, lado * (anchura(1.0) * 0.9 + 0.12)], [[0.1, 0, 0], [0, 0.055, 0], [0, 0, 0.1]], MATERIAL.carroceria, conChasis);
    caja(obra, [-3.52, 0.5, lado * 0.62], [[0.08, 0, 0], [0, 0.065, 0], [0, 0, 0.11]], MATERIAL.aluminio, conChasis);
  }
  return { vertices: new Float32Array(obra.vertices), indices: new Uint32Array(obra.indices) };
}
