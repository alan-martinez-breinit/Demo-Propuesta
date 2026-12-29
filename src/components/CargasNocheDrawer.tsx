import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { TRAMO_LABELS, executionsText, hourText, type NightRow } from '../data/cargasNocheData';

/**
 * El panel de «Ver más»: las tareas que corren en el servidor dentro de ese tramo, y a qué horas.
 * Escape o un clic fuera lo cierran. Con `onOpenAnalysis`, cada tarea ofrece ver su detalle en Análisis Filtrado.
 */
export function CargasNocheDrawer({
  row,
  onClose,
  onOpenAnalysis,
}: {
  row: NightRow | null;
  onClose: () => void;
  onOpenAnalysis?: (taskName: string) => void;
}) {
  const closeButton = useRef<HTMLButtonElement>(null);

  // Aparte del teclado: `onClose` cambia en cada dibujo y el foco solo debe moverse al abrir y al cerrar.
  const abierto = row?.id;
  useEffect(() => {
    if (!abierto) return;
    const anterior = document.activeElement as HTMLElement | null;
    closeButton.current?.focus();
    return () => anterior?.focus();
  }, [abierto]);

  useEffect(() => {
    if (!row) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [row, onClose]);

  if (!row) return null;

  const tramo = TRAMO_LABELS[row.beforeMidnight ? 'before' : 'after'];
  const totalExecutions = row.tasks.reduce((sum, task) => sum + task.executions, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cargas-noche-drawer-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside className="w-full max-w-[440px] h-full overflow-y-auto dca-scroll bg-light-surface dark:bg-dark-surface border-l border-light-outline dark:border-dark-outline shadow-2xl flex flex-col gap-5 p-6">
        <header className="flex items-start justify-between gap-4 border-b border-light-outline dark:border-dark-outline pb-4">
          <div className="min-w-0 flex flex-col gap-1">
            <p className="font-label text-[11px] font-bold tracking-wider text-navy dark:text-dark-primary uppercase">Tareas del servidor</p>
            <h3 id="cargas-noche-drawer-title" className="font-title text-base font-bold text-light-title dark:text-dark-title leading-snug">
              {row.server}
            </h3>
            <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {row.client} · {row.dms} · {tramo}
            </p>
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de tareas"
            className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-btn border border-light-primary/35 dark:border-dark-primary/35 bg-light-surface dark:bg-dark-surface text-light-title dark:text-dark-title hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {row.tasks.length} {row.tasks.length === 1 ? 'tarea' : 'tareas'} · {executionsText(totalExecutions)}
        </p>

        <ul className="flex flex-col gap-3">
          {row.tasks.map((task) => (
            <li
              key={task.name}
              className="flex flex-col gap-2 rounded-card border border-light-outline dark:border-dark-outline bg-light-surface-container/60 dark:bg-dark-surface-container/60 p-4"
            >
              <span className="text-sm font-semibold break-words text-light-title dark:text-dark-title">{task.name}</span>
              <ul className="flex flex-wrap gap-1.5" aria-label={`Horas de ${task.name}`}>
                {task.hours.map((hour) => (
                  <li
                    key={hour}
                    className="px-2 py-0.5 rounded-pill border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface font-mono text-[11px] text-light-title dark:text-dark-title"
                  >
                    {hourText(hour)}
                  </li>
                ))}
              </ul>
              <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {executionsText(task.executions)} en este tramo
              </span>
              {onOpenAnalysis && (
                <button
                  type="button"
                  onClick={() => onOpenAnalysis(task.name)}
                  aria-label={`Ver ${task.name} en Análisis Filtrado`}
                  className="self-start min-h-[34px] px-3 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-xs font-label font-semibold text-light-title dark:text-dark-title hover:border-light-primary hover:text-light-primary transition-colors"
                >
                  Ver en Análisis Filtrado
                </button>
              )}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
