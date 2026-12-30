import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { KpiCell } from '../data/dashboardData';
import { REVIEW_LOAD_DETAIL, ReviewLoadRow } from '../data/reviewLoadsDetail';

interface ReviewLoadModalProps {
  card: KpiCell | null;
  onClose: () => void;
  /** Al tocar una fila: el padre filtra el Análisis Filtrado por esa carga. */
  onPickRow: (row: ReviewLoadRow) => void;
}

export function ReviewLoadModal({ card, onClose, onPickRow }: ReviewLoadModalProps) {
  useEffect(() => {
    if (!card) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [card, onClose]);

  if (!card) return null;

  const info = REVIEW_LOAD_DETAIL[card.label];
  const rows = info?.filas ?? [];

  const activateOnKey = (e: React.KeyboardEvent, row: ReviewLoadRow) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onPickRow(row);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-dark-background/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-load-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-modal overflow-hidden bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-4 sm:px-6 py-3.5 border-b border-light-outline dark:border-dark-outline flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2
              id="review-load-modal-title"
              className="font-headline text-base sm:text-lg font-bold text-[#0e3d73] dark:text-dark-title"
            >
              {card.label.charAt(0) + card.label.slice(1).toLowerCase()} ({card.value})
            </h2>
            <p className="font-body text-xs sm:text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              {info?.descripcion ?? 'Sin detalle disponible.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-btn bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant hover:text-light-title dark:hover:text-dark-title transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="p-3 sm:p-5 overflow-y-auto dca-scroll flex-1">
          {rows.length === 0 ? (
            <p className="py-10 text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Sin cargas en esta categoría.
            </p>
          ) : (
            <>
              {/* Móvil: tarjetas tocables */}
              <ul className="md:hidden flex flex-col gap-2.5">
                {rows.map((r, i) => (
                  <li
                    key={`${r.cuenta}-${r.tarea}-${i}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => onPickRow(r)}
                    onKeyDown={(e) => activateOnKey(e, r)}
                    className="cursor-pointer rounded-btn border border-light-outline dark:border-dark-outline bg-light-surface-container/50 dark:bg-dark-surface-container/40 p-3 flex flex-col gap-1.5 hover:border-light-primary dark:hover:border-dark-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[13px] text-navy dark:text-dark-primary">{r.cuenta}</span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {r.cuandoCorrio}
                      </span>
                    </div>
                    <p className="text-xs text-light-title dark:text-dark-title">{r.tarea}</p>
                    <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {r.servidor} · {r.cubo}
                    </p>
                    <p className="text-xs text-light-on-surface dark:text-dark-on-surface">{r.detalle}</p>
                  </li>
                ))}
              </ul>

              {/* Escritorio: tabla tocable */}
              <div className="hidden md:block overflow-x-auto dca-scroll rounded-btn border border-light-outline dark:border-dark-outline">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-panel text-white font-label font-semibold">
                      <th className="py-2.5 px-3">Cuenta</th>
                      <th className="py-2.5 px-3">Servidor</th>
                      <th className="py-2.5 px-3">Cubo</th>
                      <th className="py-2.5 px-3">Tarea</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Cuándo corrió</th>
                      <th className="py-2.5 px-3">Detalle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
                    {rows.map((r, i) => (
                      <tr
                        key={`${r.cuenta}-${r.tarea}-${i}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => onPickRow(r)}
                        onKeyDown={(e) => activateOnKey(e, r)}
                        className="cursor-pointer hover:bg-blue-50/70 dark:hover:bg-sky-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring transition-colors"
                      >
                        <td className="py-2.5 px-3 font-semibold text-navy dark:text-dark-primary">{r.cuenta}</td>
                        <td className="py-2.5 px-3 font-mono text-[11.5px] text-light-on-surface dark:text-dark-on-surface">{r.servidor}</td>
                        <td className="py-2.5 px-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">{r.cubo}</td>
                        <td className="py-2.5 px-3 text-light-title dark:text-dark-title">{r.tarea}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap text-light-on-surface dark:text-dark-on-surface">{r.cuandoCorrio}</td>
                        <td className="py-2.5 px-3 text-light-on-surface dark:text-dark-on-surface">{r.detalle}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {rows.length > 0 && (
          <footer className="px-4 sm:px-6 py-3 border-t border-light-outline dark:border-dark-outline bg-light-surface-container/40 dark:bg-dark-surface-container/30 shrink-0">
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Toca una fila para filtrar el Análisis Filtrado por esa carga.
            </p>
          </footer>
        )}
      </div>
    </div>
  );
}
