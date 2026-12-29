import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Info, Moon, Sunrise } from 'lucide-react';
import { DcaCard } from './DcaCard';
import { CargasNocheDrawer } from './CargasNocheDrawer';
import { filterNightRows, hasNightFilters, NIGHT_PAGE_SIZES, type CargasNocheState } from './cargasNocheState';
import {
  NIGHT_ROWS,
  TRAMO_LABELS,
  countsOf,
  executionsText,
  hourText,
  type NightRow,
} from '../data/cargasNocheData';

const NOTE = 'Cada servidor aparece una vez por tramo. La hora es la que empieza primero; el total cuenta todo el historial de ese tramo.';

const BLUE_PILL = 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300';
const AMBER_PILL = 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300';
const PAGE_BUTTON =
  'w-11 h-11 lg:w-7 lg:h-7 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center disabled:opacity-40 hover:border-navy transition-colors';

/** El tramo con su ícono y su color: la noche (azul) y la madrugada (ámbar). */
function TramoPill({ beforeMidnight }: { beforeMidnight: boolean }) {
  const Icon = beforeMidnight ? Moon : Sunrise;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill border text-[11px] font-semibold whitespace-nowrap ${
        beforeMidnight ? BLUE_PILL : AMBER_PILL
      }`}
    >
      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
      {TRAMO_LABELS[beforeMidnight ? 'before' : 'after']}
    </span>
  );
}

/**
 * «Cargas de noche»: las horas en que ejecuta cada servidor, con todo el historial, en dos tramos.
 * Los filtros viven en el topbar (CargasNocheFilters) y se leen de `state`. «Ver más» abre el panel con las tareas del servidor.
 */
export function CargasNocheView({
  state,
  onOpenAnalysis,
}: {
  state: CargasNocheState;
  onOpenAnalysis?: (taskName: string) => void;
}) {
  const { filters, clearFilters, page, setPage, pageSize, changePageSize } = state;
  const [openId, setOpenId] = useState<string | null>(null);

  const visible: NightRow[] = useMemo(() => filterNightRows(NIGHT_ROWS, filters), [filters]);
  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = visible.slice((safePage - 1) * pageSize, safePage * pageSize);
  const openRow = openId ? (NIGHT_ROWS.find((row) => row.id === openId) ?? null) : null;
  const totals = countsOf(NIGHT_ROWS);
  const shown = countsOf(visible);
  const filtered = hasNightFilters(filters);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="max-w-2xl">
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Las horas en que ejecuta cada servidor, con todo el historial. Antes de medianoche son las que empiezan de 8:00 p. m. a 11:59 p. m.;
            después, las que empiezan de 00:00 a 7:59 a. m.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2" aria-live="polite">
          <span className="text-sm font-semibold text-light-title dark:text-dark-title">
            {filtered ? `${shown.servers} de ${totals.servers} servidores` : `${totals.servers} servidores`}
          </span>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-pill border text-[11px] font-semibold ${BLUE_PILL}`}>
            Antes de medianoche: {shown.before}
          </span>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-pill border text-[11px] font-semibold ${AMBER_PILL}`}>
            Después de medianoche: {shown.after}
          </span>
        </div>
      </div>

      <DcaCard guia="noche-lista" className="overflow-hidden p-0">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Ningún servidor coincide con esos filtros.</p>
            <button
              type="button"
              onClick={clearFilters}
              className="min-h-11 lg:min-h-[34px] px-3 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant text-xs font-label font-semibold text-light-title dark:text-dark-title hover:border-light-primary transition-colors"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <>
            {/* Bajo lg la tabla no cabe: una tarjeta por servidor y tramo. */}
            <ul aria-label="Servidores por hora de ejecución" className="lg:hidden grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 gap-2.5 p-2.5 pt-3.5 sm:p-3 sm:pt-4">
              {pageRows.map((row) => (
                <li key={row.id} className="flex flex-col gap-2.5 p-3 rounded-input border border-light-outline-variant dark:border-dark-outline-variant">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                      <h3 className="text-sm font-bold text-light-title dark:text-dark-title [overflow-wrap:anywhere]">{row.client}</h3>
                      <TramoPill beforeMidnight={row.beforeMidnight} />
                    </div>
                    <p className="mt-0.5 text-[13px] text-light-on-surface dark:text-dark-on-surface">
                      {row.server} · {row.dms}
                    </p>
                  </div>
                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
                    <dl className="flex gap-5 whitespace-nowrap text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <div>
                        <dt>Primera hora</dt>
                        <dd className="font-mono text-base font-semibold tabular-nums text-light-title dark:text-dark-title">
                          {row.hours[0] === undefined ? '—' : hourText(row.hours[0])}
                        </dd>
                      </div>
                      <div>
                        <dt>Ejecuciones</dt>
                        <dd className="font-mono text-base font-semibold tabular-nums text-light-title dark:text-dark-title">{row.executions.toLocaleString('es-MX')}</dd>
                      </div>
                    </dl>
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-label={`Ver más: ${row.client}, servidor ${row.server}, ${TRAMO_LABELS[row.beforeMidnight ? 'before' : 'after']}`}
                      onClick={() => setOpenId(row.id)}
                      className="min-h-11 px-4 ml-auto shrink-0 rounded-btn border border-slate-500 text-sm font-semibold text-light-title dark:text-dark-title hover:bg-light-surface-container dark:hover:bg-dark-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                    >
                      Ver más
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="hidden lg:block overflow-x-auto dca-scroll">
              <table className="w-full min-w-[820px] text-sm border-collapse">
                <caption className="sr-only">Servidores por hora de ejecución, con todo el historial</caption>
                <thead>
                  <tr className="border-b border-light-outline dark:border-dark-outline text-left text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <th scope="col" className="px-5 py-3 font-semibold">Cliente</th>
                    <th scope="col" className="px-4 py-3 font-semibold">DMS</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Servidor</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Tramo</th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      A qué hora se ejecuta
                      <span className="block font-normal text-light-on-surface-variant/80 dark:text-dark-on-surface-variant/80">La que empieza primero</span>
                    </th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold">
                      <span className="sr-only">Detalle</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
                  {pageRows.map((row) => {
                    const selected = row.id === openId;
                    const tramo = TRAMO_LABELS[row.beforeMidnight ? 'before' : 'after'];
                    const principal = row.hours[0];
                    return (
                      <tr
                        key={row.id}
                        className={`align-top transition-colors ${
                          selected ? 'bg-orange-500 hover:bg-orange-600 text-slate-950' : 'hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60'
                        }`}
                      >
                        <td className={`px-5 py-3.5 font-semibold ${selected ? '' : 'text-light-title dark:text-dark-title'}`}>{row.client}</td>
                        <td className={`px-4 py-3.5 ${selected ? '' : 'text-light-on-surface dark:text-dark-on-surface'}`}>{row.dms}</td>
                        <td className={`px-4 py-3.5 ${selected ? '' : 'text-light-on-surface dark:text-dark-on-surface'}`}>{row.server}</td>
                        <td className="px-4 py-3.5">
                          <TramoPill beforeMidnight={row.beforeMidnight} />
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex px-2.5 py-0.5 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline font-mono text-xs text-light-title dark:text-dark-title tabular-nums">
                            {principal === undefined ? '—' : hourText(principal)}
                          </span>
                          <p className={`mt-1.5 text-xs ${selected ? 'text-slate-900' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
                            {executionsText(row.executions)} en este tramo
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            aria-haspopup="dialog"
                            aria-expanded={selected}
                            aria-label={`Ver más: ${row.client}, servidor ${row.server}, ${tramo}`}
                            onClick={() => setOpenId(row.id)}
                            className="min-h-[34px] px-3 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-xs font-label font-semibold text-light-title dark:text-dark-title hover:border-light-primary hover:text-light-primary transition-colors"
                          >
                            Ver más
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <footer className="px-4 py-3 sm:px-5 border-t border-light-outline dark:border-dark-outline bg-light-surface-container/35 dark:bg-dark-surface-container/25 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <p className="flex items-start gap-2 text-[11px] leading-snug text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl">
                <Info className="w-3.5 h-3.5 text-navy dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true" />
                <span>{NOTE}</span>
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[11px]">Filas por página</span>
                  <select
                    value={pageSize}
                    onChange={(event) => changePageSize(Number(event.target.value))}
                    className="min-h-11 lg:min-h-[30px] px-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-title dark:text-dark-title"
                  >
                    {NIGHT_PAGE_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="font-mono text-[11px] tabular-nums">
                  Mostrando {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, visible.length)} de {visible.length}
                </span>
                <div className="inline-flex items-center gap-1">
                  <button type="button" disabled={safePage <= 1} onClick={() => setPage(1)} aria-label="Primera página" className={PAGE_BUTTON}>
                    <ChevronsLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button type="button" disabled={safePage <= 1} onClick={() => setPage(Math.max(1, safePage - 1))} aria-label="Página anterior" className={PAGE_BUTTON}>
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="px-2 font-mono text-[11px] tabular-nums text-light-title dark:text-dark-title">
                    {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage(Math.min(totalPages, safePage + 1))}
                    aria-label="Página siguiente"
                    className={PAGE_BUTTON}
                  >
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(totalPages)} aria-label="Última página" className={PAGE_BUTTON}>
                    <ChevronsRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </footer>
          </>
        )}
      </DcaCard>

      <CargasNocheDrawer
        row={openRow}
        onClose={() => setOpenId(null)}
        onOpenAnalysis={onOpenAnalysis}
      />
    </div>
  );
}
