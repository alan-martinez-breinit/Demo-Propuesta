// Datos ficticios de «Cargas de noche» de la demo: las horas en que ejecuta cada servidor, en dos tramos.
// Se generan de forma determinista para que la demo siempre muestre lo mismo.
import { EVAL_CLIENTS } from './evaluacionCargaData';

export type NightTramo = 'all' | 'before' | 'after';

export const TRAMO_LABELS: Record<NightTramo, string> = {
  all: 'Todos los tramos',
  before: 'Antes de medianoche',
  after: 'Después de medianoche',
};

/** Una tarea que corre en un servidor dentro de su tramo, con sus horas y sus ejecuciones. */
export interface NightTask {
  name: string;
  hours: number[];
  executions: number;
}

/** Un servidor en un tramo: una fila de la tabla. */
export interface NightRow {
  id: string;
  client: string;
  dms: string;
  server: string;
  beforeMidnight: boolean;
  tasks: NightTask[];
  /** Todas las horas del tramo, en orden. La primera es «la que empieza primero». */
  hours: number[];
  executions: number;
}

const BEFORE_HOURS = [20, 21, 22, 23];
const AFTER_HOURS = [0, 1, 2, 3, 4, 5, 6, 7];
const BRANDS = ['Mazda', 'Baic', 'Nissan', 'Honda', 'Chevrolet', 'Toyota', 'Kia', 'Volkswagen'];
const SITES = ['Metepec', 'Norte', 'Centro', 'Sur', 'Body', 'Matriz', 'Sucursal 2'];
const CUBES = ['Venta Autos', 'Inventario Refacciones', 'Venta Servicio y Refacciones', 'Citas', 'Bonificaciones', 'CxC'];

/** Generador pseudoaleatorio determinista (LCG). Devuelve valores en [0, 1). */
function lcg(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function pickOne<T>(items: readonly T[], rnd: () => number): T {
  return items[Math.floor(rnd() * items.length)];
}

/** Elige `count` elementos distintos al azar. */
function pickSome<T>(items: readonly T[], rnd: () => number, count: number): T[] {
  const copy = [...items];
  const out: T[] = [];
  for (let k = 0; k < count && copy.length > 0; k++) {
    out.push(copy.splice(Math.floor(rnd() * copy.length), 1)[0]);
  }
  return out;
}

function tasksOf(dms: string, server: string, hours: number[], rnd: () => number): NightTask[] {
  const count = 1 + Math.floor(rnd() * 3);
  return pickSome(CUBES, rnd, count).map((cube) => {
    const taskHours = pickSome(hours, rnd, 1 + Math.floor(rnd() * 3)).sort((a, b) => a - b);
    return {
      name: `DCA ${dms} - ${cube} - ${server}`,
      hours: taskHours,
      executions: 2 + Math.floor(rnd() * 1300),
    };
  });
}

function buildRows(): NightRow[] {
  const rnd = lcg(4242);
  const rows: NightRow[] = [];
  for (const client of EVAL_CLIENTS) {
    const dmsList = pickSome(client.dms, rnd, 1 + Math.floor(rnd() * 3));
    for (const dms of dmsList) {
      const serverCount = 1 + Math.floor(rnd() * 2);
      for (let k = 0; k < serverCount; k++) {
        let server = `${pickOne(BRANDS, rnd)} ${pickOne(SITES, rnd)}`;
        // Dos servidores del mismo DMS no pueden llamarse igual.
        if (rows.some((row) => row.client === client.name && row.dms === dms && row.server === server)) {
          server = `${server} ${k + 1}`;
        }
        for (const beforeMidnight of [true, false]) {
          // No todos los servidores corren en los dos tramos.
          if (rnd() < 0.35) continue;
          const pool = beforeMidnight ? BEFORE_HOURS : AFTER_HOURS;
          const tasks = tasksOf(dms, server, pool, rnd);
          const hours = [...new Set(tasks.flatMap((task) => task.hours))].sort((a, b) => a - b);
          rows.push({
            id: `${client.name}|${dms}|${server}|${beforeMidnight ? 'antes' : 'despues'}`,
            client: client.name,
            dms,
            server,
            beforeMidnight,
            tasks,
            hours,
            executions: tasks.reduce((sum, task) => sum + task.executions, 0),
          });
        }
      }
    }
  }
  return rows;
}

export const NIGHT_ROWS: NightRow[] = buildRows();

/** La hora como sale en la tabla: 20 → «20:00». */
export function hourText(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

/** «1 ejecución» o «1,234 ejecuciones». */
export function executionsText(executions: number): string {
  return executions === 1 ? '1 ejecución' : `${executions.toLocaleString('es-MX')} ejecuciones`;
}

/** Cuántos servidores (cliente, DMS y servidor juntos) hay, y cuántas filas caen en cada tramo. */
export function countsOf(rows: readonly NightRow[]): { servers: number; before: number; after: number } {
  return {
    servers: new Set(rows.map((row) => `${row.client}|${row.dms}|${row.server}`)).size,
    before: rows.filter((row) => row.beforeMidnight).length,
    after: rows.filter((row) => !row.beforeMidnight).length,
  };
}
