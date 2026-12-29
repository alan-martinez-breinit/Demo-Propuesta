// Datos ficticios de la pantalla «Evaluación de Carga» de la demo.
// Se generan de forma determinista para que la demo siempre muestre lo mismo.

/** Puntos de un criterio: 0–10, «NA» (no aplica) o null (pendiente / sin dato). */
export type Points = number | 'NA' | null;

/** Un servidor del DMS (una base o sucursal) con sus puntos por criterio. */
export interface ServerEntry {
  name: string;
  points: Points[];
}

export interface CubeDmsEvaluation {
  dms: string;
  points: Points[];
  /** Sus servidores: en cada criterio, el promedio de los puntos de los servidores es el del DMS. */
  servers: ServerEntry[];
}

export interface CubeEntry {
  name: string;
  universo: 'Operativo' | 'Finanzas' | 'Otro';
  evaluations: CubeDmsEvaluation[];
}

export interface ClientEntry {
  name: string;
  responsables: string[];
  dms: string[];
  cubes: CubeEntry[];
}

export interface ClientRow {
  client: ClientEntry;
  /** Promedio de los cubos calificados (0 si no hay ninguno). */
  score: number;
  cubesTotal: number;
  cubesEvaluated: number;
  criticalCubes: number;
}

export type LevelId = 'critico' | 'regular' | 'bueno' | 'excelente' | 'sinEvaluar';

/** Criterios que se muestran en la lista de cotejo (como en la pantalla real; cada uno vale 10 puntos). */
export const CRITERIA: string[] = [
  'Información actualizada',
  'Homologación',
  'Información duplicada',
  'Información negativa o positiva',
  'Nulls o *NA',
  'Formato de datos',
];

/** Inventario Autos no lleva este criterio: en su columna sale «No aplica». */
const CRITERION_WITHOUT_CUBE = { criterion: 'Información negativa o positiva', cube: 'Inventario Autos' };

const CUBE_CATALOG: { name: string; universo: CubeEntry['universo'] }[] = [
  { name: 'Venta Autos', universo: 'Operativo' },
  { name: 'Inventario Autos', universo: 'Operativo' },
  { name: 'Venta Servicio y Refacciones', universo: 'Operativo' },
  { name: 'Inventario Refacciones', universo: 'Operativo' },
  { name: 'Oferta de Compra', universo: 'Operativo' },
  { name: 'Citas', universo: 'Operativo' },
  { name: 'Bonificaciones', universo: 'Operativo' },
  { name: 'Finanzas', universo: 'Finanzas' },
  { name: 'CxC', universo: 'Finanzas' },
  { name: 'Casofin Seguros', universo: 'Finanzas' },
  { name: 'Allocation', universo: 'Otro' },
  { name: 'F and I Fame', universo: 'Otro' },
  { name: 'Casofin Fact y Cobr', universo: 'Otro' },
];

const DMS_POOL = [
  'MYSQL',
  'QUITER',
  'SAP',
  'SOLOMON',
  'TD',
  'TXT',
  'BPRO',
  'Intellisis',
  'W32',
  'SIA',
  'COMPAQ',
  'INCADEA',
  'AutoSystem',
];

const RESPONSABLES_POOL = [
  'Laura Pérez',
  'Diego Ruiz',
  'Ana Castillo',
  'Luis Herrera',
  'Marta Solís',
  'Jorge Vega',
  'Irene Ortiz',
  'Raúl Medina',
];

const CLIENT_NAMES = [
  'Plasencia',
  'GRUPO Tersa',
  'Difrenosa',
  'Campechana',
  'Grupo M',
  'ADC',
  'Plasencia II',
  'Soni',
  'Chev del Rio',
  'Grupo CAR',
  'Continental',
  'GPA',
  'Bours',
  'Acasa',
  'Charur',
  'Motors Monterrey Sur',
  'Automotriz del Norte',
  'Concesionaria del Valle',
  'Automotriz Bajío León',
  'Cajeme',
  'HONDA TEC',
  'Carmen Motors',
  'PEREGRINA',
  'Audi Norte',
  'Vanguardia',
  'Motors Sur',
  'Grupo Lomas',
  'Automotriz Central',
  'Auto Sierra',
  'Autos Guadalajara Centro',
  'Casa Olmos',
  'Península Cancún Motors',
  'Grupo Norte Matriz',
  'Vallarta Motors',
  'Autos Costa',
  'Motors Laguna',
];

/** Generador pseudoaleatorio determinista (LCG). Devuelve valores en [0, 1). */
function lcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Elige `count` elementos distintos al azar. */
function pick<T>(items: readonly T[], rnd: () => number, count: number): T[] {
  const copy = [...items];
  const out: T[] = [];
  for (let k = 0; k < count && copy.length > 0; k++) {
    const index = Math.floor(rnd() * copy.length);
    out.push(copy.splice(index, 1)[0]);
  }
  return out;
}

const SERVER_SITES = ['CABOS', 'Norte', 'Centro', 'Sur'];

/**
 * Reparte los puntos de un DMS entre uno o dos servidores. Con dos, cada criterio se separa lo que el rango
 * de 0–10 permita, de modo que el promedio de los dos sea exactamente el del DMS.
 */
function serversOf(dmsName: string, points: Points[], rnd: () => number): ServerEntry[] {
  const count = rnd() < 0.5 ? 1 : 2;
  const sites = pick(SERVER_SITES, rnd, count);
  const first: Points[] = [];
  const second: Points[] = [];
  for (const point of points) {
    if (typeof point !== 'number' || count === 1) {
      first.push(point);
      second.push(point);
      continue;
    }
    const margin = Math.min(point, 10 - point, 2);
    const delta = Math.round((rnd() * 2 - 1) * margin);
    first.push(point + delta);
    second.push(point - delta);
  }
  const lists = count === 1 ? [first] : [first, second];
  return lists.map((list, index) => ({ name: `${dmsName} ${sites[index]}`, points: list }));
}

function cellPoints(rnd: () => number, quality: number): Points {
  if (rnd() < 0.08) return null;
  const value = Math.round(quality * 10 + (rnd() - 0.5) * 5);
  return Math.min(10, Math.max(0, value));
}

function buildClient(index: number, name: string): ClientEntry {
  const rnd = lcg(1000 + index * 97);
  // Generador aparte para los servidores: así los puntos de los DMS no cambian.
  const serverRnd = lcg(7000 + index * 53);
  const dms = pick(DMS_POOL, rnd, 2 + Math.floor(rnd() * 4));
  const responsables = pick(RESPONSABLES_POOL, rnd, 1 + Math.floor(rnd() * 3));
  // El primero no tiene ninguna evaluación (sale «Sin evaluar»); cada noveno empezando en el quinto es de calidad baja.
  const noEvaluations = index === 0;
  const quality = index % 9 === 4 ? 0.42 : 0.6 + rnd() * 0.3;
  const cubes = pick(CUBE_CATALOG, rnd, 4 + Math.floor(rnd() * 8)).map((cube): CubeEntry => {
    const cubeDms = pick(dms, rnd, 1 + Math.floor(rnd() * 2));
    const rated = cube.universo !== 'Otro';
    return {
      name: cube.name,
      universo: cube.universo,
      evaluations: cubeDms.map((dmsName): CubeDmsEvaluation => {
        const points = CRITERIA.map((criterion): Points => {
          if (cube.name === CRITERION_WITHOUT_CUBE.cube && criterion === CRITERION_WITHOUT_CUBE.criterion) return 'NA';
          return noEvaluations || !rated ? null : cellPoints(rnd, quality);
        });
        return { dms: dmsName, points, servers: serversOf(dmsName, points, serverRnd) };
      }),
    };
  });
  return { name, responsables, dms, cubes };
}

export const EVAL_CLIENTS: ClientEntry[] = CLIENT_NAMES.map((name, index) => buildClient(index, name));

export const ALL_RESPONSABLES: string[] = Array.from(
  new Set(EVAL_CLIENTS.flatMap((client) => client.responsables)),
).sort((a, b) => a.localeCompare(b, 'es'));

export const ALL_DMS: string[] = Array.from(new Set(EVAL_CLIENTS.flatMap((client) => client.dms))).sort((a, b) =>
  a.localeCompare(b, 'es'),
);

export function isRatedCube(cube: CubeEntry): boolean {
  return cube.universo !== 'Otro';
}

/** Promedio de los puntos numéricos de un DMS. null si no tiene ninguno. */
export function dmsScore(points: Points[]): number | null {
  const numbers = points.filter((point): point is number => typeof point === 'number');
  if (numbers.length === 0) return null;
  return numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
}

/** Promedio de los DMS calificados de un cubo. null si ninguno tiene nota. */
export function cubeScore(cube: CubeEntry): number | null {
  const scores = cube.evaluations
    .map((evaluation) => dmsScore(evaluation.points))
    .filter((score): score is number => score !== null);
  if (scores.length === 0) return null;
  return scores.reduce((sum, value) => sum + value, 0) / scores.length;
}

export function clientRowOf(client: ClientEntry): ClientRow {
  const scores = client.cubes
    .filter(isRatedCube)
    .map(cubeScore)
    .filter((score): score is number => score !== null);
  const average = scores.length > 0 ? scores.reduce((sum, value) => sum + value, 0) / scores.length : 0;
  return {
    client,
    score: average,
    cubesTotal: client.cubes.length,
    cubesEvaluated: scores.length,
    criticalCubes: scores.filter((score) => score < 6).length,
  };
}

export function levelOf(row: ClientRow): LevelId {
  if (row.cubesEvaluated === 0) return 'sinEvaluar';
  const whole = Math.floor(row.score);
  if (whole >= 10) return 'excelente';
  if (whole >= 8) return 'bueno';
  if (whole >= 6) return 'regular';
  return 'critico';
}

/** Banda de las tarjetas de resumen y del filtro «Calificación» (cada valor es una calificación entera). */
export const BANDS: { id: 'critico' | 'regular' | 'bueno' | 'excelente'; label: string; values: string[] }[] = [
  { id: 'critico', label: 'Crítico (0–5)', values: ['0', '1', '2', '3', '4', '5'] },
  { id: 'regular', label: 'Regular (6–7)', values: ['6', '7'] },
  { id: 'bueno', label: 'Bueno (8–9)', values: ['8', '9'] },
  { id: 'excelente', label: 'Excelente (10)', values: ['10'] },
];

export function bandOf(row: ClientRow): 'critico' | 'regular' | 'bueno' | 'excelente' {
  const level = levelOf(row);
  return level === 'sinEvaluar' ? 'critico' : level;
}

/** Valor del filtro «Calificación» que le toca a un promedio (su parte entera). */
export function scoreValueOf(score: number): string {
  return String(Math.min(10, Math.max(0, Math.floor(score))));
}

export function formatScore(value: number): string {
  return value.toFixed(1);
}
