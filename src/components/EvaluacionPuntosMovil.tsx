import { useId, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { CRITERIA, formatScore, type Points } from '../data/evaluacionCargaData';
import { PointsCell, pointsTone } from './EvaluacionCargaCells';

/** La primera columna de las tablas de puntos, en el teléfono: fija al deslizar y en azul claro para distinguirla. */
export const FIXED_CELL =
  'max-md:sticky max-md:left-0 max-md:z-[1] max-md:bg-blue-100 dark:max-md:bg-blue-950 max-md:shadow-[3px_0_4px_-2px_rgba(15,23,42,0.18)]';

/** Un desplegable: un cubo o un servidor, con sus puntos por criterio. */
export interface PointsSection {
  key: string;
  title: string;
  subtitle?: string;
  score: number | null;
  points: Points[];
  /** Abre «por qué salió» de un criterio (0 = el primero). */
  onOpen: (index: number) => void;
  action?: { label: string; onClick: () => void };
}

const AVERAGE = 'average';

function CriterionLabel({ index }: { index: number }) {
  return (
    <span className="flex min-w-0 flex-1 items-baseline gap-2">
      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className="min-w-0 text-[13px] text-light-title dark:text-dark-title">{CRITERIA[index]}</span>
    </span>
  );
}

function Score({ value }: { value: number | null }) {
  return (
    <span
      className={`shrink-0 font-mono text-lg font-bold tabular-nums ${
        value === null ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant' : pointsTone(value)
      }`}
    >
      {value === null ? '—' : formatScore(value)}
      <span className="sr-only"> de 10</span>
    </span>
  );
}

/** En el teléfono: «Por cubo» (o «Por servidor») frente a la tabla completa. */
export function PointsViewSwitch({
  label,
  full,
  onChange,
}: {
  /** Cómo se llama la vista de desplegables. */
  label: string;
  full: boolean;
  onChange: (full: boolean) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Cómo ver los puntos"
      className="md:hidden flex m-3 p-0.5 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline"
    >
      {[false, true].map((option) => (
        <button
          key={String(option)}
          type="button"
          aria-pressed={full === option}
          onClick={() => onChange(option)}
          className={`flex-1 min-h-11 rounded-[6px] text-xs font-label font-semibold transition-colors ${
            full === option ? 'bg-light-primary text-white shadow-sm' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
          }`}
        >
          {option ? 'Tabla completa' : label}
        </button>
      ))}
    </div>
  );
}

/**
 * La tabla de puntos, para el teléfono: un desplegable por columna en lugar de columnas que obligan a
 * deslizar de lado. El primero es el promedio y las calificaciones quedan a la vista con todo cerrado.
 */
export function EvaluacionPuntosMovil({
  average,
  rows,
  sections,
}: {
  average: { title: string; score: number | null; points: Points[] };
  /** Los criterios visibles (0 = el primero). */
  rows: number[];
  sections: PointsSection[];
}) {
  const [open, setOpen] = useState<string | null>(AVERAGE);
  const baseId = useId();
  const items = [{ key: AVERAGE, ...average, section: null as PointsSection | null }, ...sections.map((section) => ({ ...section, section }))];

  return (
    <ul className="divide-y divide-light-outline dark:divide-dark-outline">
      {items.map((item, position) => {
        const expanded = open === item.key;
        const panelId = `${baseId}-${position}`;
        const section = item.section;
        return (
          <li key={item.key}>
            <h4>
              <button
                type="button"
                aria-expanded={expanded}
                aria-controls={expanded ? panelId : undefined}
                onClick={() => setOpen(expanded ? null : item.key)}
                className="flex w-full items-center gap-3 px-4 py-2.5 min-h-14 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-light-title dark:text-dark-title [overflow-wrap:anywhere]">{item.title}</span>
                  {section?.subtitle && (
                    <span className="block font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{section.subtitle}</span>
                  )}
                </span>
                <Score value={item.score} />
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant transition-transform ${expanded ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </h4>

            {expanded && (
              <div id={panelId} className="border-t border-light-outline dark:border-dark-outline bg-light-surface-container/45 dark:bg-dark-surface-container/40">
                <ul className="divide-y divide-light-outline dark:divide-dark-outline">
                  {rows.map((index) => {
                    const points = item.points[index];
                    const row = 'flex w-full items-center gap-3 pl-4 pr-3 py-2 min-h-11 text-left';
                    if (section && typeof points === 'number') {
                      return (
                        <li key={index}>
                          <button
                            type="button"
                            onClick={() => section.onOpen(index)}
                            className={`${row} focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring`}
                          >
                            <CriterionLabel index={index} />
                            <span className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${pointsTone(points)}`}>{points}</span>
                            <span className="sr-only">, ver por qué salió</span>
                            <ChevronRight className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    }
                    return (
                      <li key={index} className={row}>
                        <CriterionLabel index={index} />
                        {!section && typeof points === 'number' ? (
                          <span className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${pointsTone(points)}`}>{formatScore(points)}</span>
                        ) : (
                          <PointsCell points={points} />
                        )}
                        {/* El hueco de la flecha, para que los números queden alineados. */}
                        {section && <span className="w-4 shrink-0" aria-hidden="true" />}
                      </li>
                    );
                  })}
                </ul>
                {section?.action && (
                  <div className="border-t border-light-outline dark:border-dark-outline p-3">
                    <button
                      type="button"
                      onClick={section.action.onClick}
                      className="flex w-full items-center justify-center gap-1.5 min-h-11 px-3 rounded-btn border border-slate-500 bg-light-surface dark:bg-dark-surface text-sm font-semibold text-light-title dark:text-dark-title"
                    >
                      {section.action.label}
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
