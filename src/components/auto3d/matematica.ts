/** Vectores y matrices de 4×4 (en orden de columnas, como las espera WebGL). */
export type Vector = [number, number, number];
export type Matriz = Float32Array;

export const restar = (a: Vector, b: Vector): Vector => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const escalar = (a: Vector, s: number): Vector => [a[0] * s, a[1] * s, a[2] * s];
export const sumar = (a: Vector, b: Vector): Vector => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const punto = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function unitario(a: Vector): Vector {
  const largo = Math.hypot(a[0], a[1], a[2]);
  return largo > 1e-9 ? escalar(a, 1 / largo) : [0, 1, 0];
}

export function identidad(): Matriz {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

/** `a` aplicada después de `b`. */
export function multiplicar(a: Matriz, b: Matriz): Matriz {
  const r = new Float32Array(16);
  for (let columna = 0; columna < 4; columna++) {
    for (let fila = 0; fila < 4; fila++) {
      r[columna * 4 + fila] = a[fila] * b[columna * 4] + a[4 + fila] * b[columna * 4 + 1] + a[8 + fila] * b[columna * 4 + 2] + a[12 + fila] * b[columna * 4 + 3];
    }
  }
  return r;
}

export function trasladar(x: number, y: number, z: number): Matriz {
  const m = identidad();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
}

/** Giro alrededor de un eje paralelo a Z que pasa por (x, y): el de una rueda o el cabeceo del chasis. */
export function girarEnEje(x: number, y: number, angulo: number): Matriz {
  const giro = identidad();
  giro[0] = Math.cos(angulo);
  giro[1] = Math.sin(angulo);
  giro[4] = -Math.sin(angulo);
  giro[5] = Math.cos(angulo);
  return multiplicar(trasladar(x, y, 0), multiplicar(giro, trasladar(-x, -y, 0)));
}

export function girarY(angulo: number): Matriz {
  const m = identidad();
  m[0] = Math.cos(angulo);
  m[2] = -Math.sin(angulo);
  m[8] = Math.sin(angulo);
  m[10] = Math.cos(angulo);
  return m;
}

/** Proyección en perspectiva por los bordes del plano cercano (permite descentrar la lente). */
export function perspectiva(izquierda: number, derecha: number, abajo: number, arriba: number, cerca: number, lejos: number): Matriz {
  const m = new Float32Array(16);
  m[0] = (2 * cerca) / (derecha - izquierda);
  m[5] = (2 * cerca) / (arriba - abajo);
  m[8] = (derecha + izquierda) / (derecha - izquierda);
  m[9] = (arriba + abajo) / (arriba - abajo);
  m[10] = -(lejos + cerca) / (lejos - cerca);
  m[11] = -1;
  m[14] = (-2 * lejos * cerca) / (lejos - cerca);
  return m;
}

/** Aplasta sobre el suelo (y = 0) siguiendo los rayos de una luz direccional: su sombra proyectada. */
export function aplastarEnSuelo(haciaLaLuz: Vector): Matriz {
  const m = identidad();
  m[4] = -haciaLaLuz[0] / haciaLaLuz[1];
  m[5] = 0;
  m[6] = -haciaLaLuz[2] / haciaLaLuz[1];
  return m;
}

/** Punto transformado, con su divisor de perspectiva. */
export function transformar(m: Matriz, [x, y, z]: Vector): [number, number, number, number] {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
    m[3] * x + m[7] * y + m[11] * z + m[15],
  ];
}
