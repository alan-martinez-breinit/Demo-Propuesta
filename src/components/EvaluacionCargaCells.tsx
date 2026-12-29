import { Info } from 'lucide-react';
import type { Points } from '../data/evaluacionCargaData';

/** Color del número de una calificación: 0–5 rojo, 6–7 ámbar, 8 en adelante verde. */
export function pointsTone(value: number): string {
  if (value < 6) return 'text-[#b43c4b] dark:text-rose-300';
  if (value < 8) return 'text-amber-700 dark:text-amber-300';
  return 'text-emerald-700 dark:text-emerald-400';
}

/** Un punto de criterio: «—» sin dato, la pastilla «No aplica» o el número. Con `onOpen`, el número abre su detalle. */
export function PointsCell({ points, onOpen }: { points: Points; onOpen?: () => void }) {
  if (points === null) return <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">—</span>;
  if (points === 'NA') {
    return (
      <span className="inline-flex whitespace-nowrap px-2 py-0.5 rounded-pill bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300 text-[11px] font-semibold">
        No aplica
      </span>
    );
  }
  const number = <span className={`font-mono font-semibold tabular-nums ${pointsTone(points)}`}>{points}</span>;
  if (!onOpen) return number;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Ver por qué salió la calificación ${points}`}
      className="rounded-md px-2 py-0.5 transition-colors hover:bg-light-surface-container dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
    >
      {number}
    </button>
  );
}

/** El recuadro al pie de las matrices: qué quiere decir «No aplica». */
export function NotApplicableNote() {
  return (
    <p
      role="note"
      className="flex items-start gap-2.5 border-t border-light-outline dark:border-dark-outline bg-light-surface-container/60 dark:bg-dark-surface-container/60 px-5 py-3.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant"
    >
      <Info className="mt-px w-4 h-4 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
      <span>
        <strong className="font-semibold text-light-title dark:text-dark-title">No aplica:</strong> hay criterios que en algunos cubos no
        corresponden porque no hay nada que revisar. Por ejemplo, «Información negativa o positiva» puede no aplicar en un cubo sin importes.
      </span>
    </p>
  );
}
