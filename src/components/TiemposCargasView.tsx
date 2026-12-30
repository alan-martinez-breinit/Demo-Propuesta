import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CornerDownRight,
  Info,
  Search,
} from 'lucide-react';
import {
  DURATION_BUCKETS,
  DurationBucketDef,
  DurationBucketId,
  formatSec,
  LOAD_ACCOUNTS_DATA,
  LoadExecutionDetail,
  TIEMPOS_DATES,
} from '../data/tiemposCargasData';
import { LoadDetailModal } from './LoadDetailModal';
import { formatDates } from '../utils/formatDates';
import { FechaEnTrozos } from '../utils/FechaEnTrozos';

interface TiemposCargasViewProps {
  dateKey: string;
  responsable: string;
  cuentaFilter: string;
  servidorFilter: string;
  cuboFilter: string;
}

const TONE_BAR_CLASSES: Record<DurationBucketDef['tone'], string> = {
  slate: 'bg-slate-400 dark:bg-slate-500',
  sky: 'bg-[#5b8cc4] dark:bg-sky-500',
  navy: 'bg-navy dark:bg-dark-primary',
  teal: 'bg-[#2e857a] dark:bg-teal-500',
  amber: 'bg-amber-600/85 dark:bg-amber-500',
  rose: 'bg-[#c94a58] dark:bg-rose-500',
};

const TONE_TEXT_CLASSES: Record<DurationBucketDef['tone'], string> = {
  slate: 'text-light-on-surface-variant',
  sky: 'text-[#316299] dark:text-sky-400',
  navy: 'text-navy dark:text-dark-primary',
  teal: 'text-[#216960] dark:text-teal-400',
  amber: 'text-amber-700 dark:text-amber-400',
  rose: 'text-[#b43c4b] dark:text-rose-400',
};

const porcentaje = (cuantas: number, total: number) => {
  const pct = total > 0 ? (cuantas / total) * 100 : 0;
  return pct > 0 ? `${pct.toFixed(pct < 1 ? 1 : 0)}%` : '0%';
};

export function TiemposCargasView({
  dateKey,
  responsable,
  cuentaFilter,
  servidorFilter,
  cuboFilter,
}: TiemposCargasViewProps) {
  const [bucketId, setBucketId] = useState<DurationBucketId>('1m-2m');
  const [tareaIdQuery, setTareaIdQuery] = useState('');

  useEffect(() => {
    setPage(1);
  }, [responsable, cuentaFilter, servidorFilter, cuboFilter, dateKey]);
  const [expandedAccounts, setExpandedAccounts] = useState<Record<string, boolean>>({});
  const [expandedTasks, setExpandedTasks] = useState<Record<string, boolean>>({});
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedDetail, setSelectedDetail] = useState<{
    accountName: string;
    taskName: string;
    servidor: string;
    execution: LoadExecutionDetail;
  } | null>(null);

  const selectedDate =
    TIEMPOS_DATES.find((d) => d.value === dateKey) ?? TIEMPOS_DATES[0];
  const activeBucket =
    DURATION_BUCKETS.find((b) => b.id === bucketId) ?? DURATION_BUCKETS[2];

  const totalMeasured = useMemo(
    () => DURATION_BUCKETS.reduce((acc, b) => acc + b.count, 0),
    []
  );
  const maxBucketCount = Math.max(1, ...DURATION_BUCKETS.map((b) => b.count));

  const filteredAccounts = useMemo(() => {
    const q = tareaIdQuery.trim().toLowerCase();
    return LOAD_ACCOUNTS_DATA.map((acc) => {
      if (cuentaFilter !== 'Todas las Cuentas' && acc.cuenta !== cuentaFilter) {
        return null;
      }
      const matchingTasks = acc.tasks.filter((t) => {
        if (responsable !== 'Todos' && t.responsable !== responsable) return false;
        if (servidorFilter !== 'Todos los Servidores' && t.servidor !== servidorFilter) return false;
        if (cuboFilter !== 'Todos los Cubos' && t.cubo !== cuboFilter) return false;
        if (q && !t.tareaId.toLowerCase().includes(q) && !t.nombre.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      });
      if (matchingTasks.length === 0) return null;
      return { ...acc, tasks: matchingTasks };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  }, [responsable, cuentaFilter, servidorFilter, cuboFilter, tareaIdQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredAccounts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedAccounts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredAccounts.slice(start, start + pageSize);
  }, [filteredAccounts, safePage, pageSize]);

  const maxVisibleDuration = Math.max(
    1,
    activeBucket.maxSeconds,
    ...pagedAccounts.map((a) => a.duracionMaxSec)
  );

  const allExpanded =
    pagedAccounts.length > 0 && pagedAccounts.every((a) => expandedAccounts[a.id]);

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedAccounts({});
      setExpandedTasks({});
    } else {
      const nextA: Record<string, boolean> = {};
      const nextT: Record<string, boolean> = {};
      pagedAccounts.forEach((a) => {
        nextA[a.id] = true;
        a.tasks.forEach((t) => {
          if (t.executions.length > 1) nextT[t.id] = true;
        });
      });
      setExpandedAccounts(nextA);
      setExpandedTasks(nextT);
    }
  };

  const toggleAccount = (id: string) => {
    setExpandedAccounts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleTask = (id: string) => {
    setExpandedTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {/* Compact context line */}
      <p className="text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-snug px-0.5">
        Cuánto tardó cada carga del día <strong className="text-light-title dark:text-dark-title">{selectedDate.label}</strong> según el log real de BITAM. Elige un rango visual para filtrar, despliega una cuenta y abre el detalle de cualquier ejecución.
      </p>

      {/* Visual Rango de duración histogram selector */}
      <article data-guia="rangos" className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
        <div className="bg-panel text-white px-3.5 py-2 sm:px-4 sm:py-2.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-[13px] font-bold leading-snug">
            Distribución por rango de duración
          </h2>
          <span className="font-mono text-[10.5px] sm:text-[11px] text-white/85 tabular-nums">
            {totalMeasured.toLocaleString('en-US')} cargas medidas · Mediana: 1 min 48 s
          </span>
        </div>

        <div className="p-2.5 sm:p-3.5 flex flex-col gap-2.5">
          {/* Proportional single-strip overview bar */}
          <div className="max-lg:hidden w-full h-2.5 rounded-full overflow-hidden flex bg-light-surface-container dark:bg-dark-surface-container">
            {DURATION_BUCKETS.map((b) => {
              if (b.count === 0) return null;
              const pct = (b.count / totalMeasured) * 100;
              return (
                <button
                  key={`strip-${b.id}`}
                  type="button"
                  onClick={() => {
                    setBucketId(b.id);
                    setPage(1);
                  }}
                  title={`${b.label}: ${b.count.toLocaleString('en-US')} (${pct.toFixed(1)}%)`}
                  style={{ width: `${Math.max(1.2, pct)}%` }}
                  className={`${TONE_BAR_CLASSES[b.tone]} transition-opacity ${
                    b.id === bucketId ? 'opacity-100' : 'opacity-60 hover:opacity-90'
                  }`}
                  aria-label={`Seleccionar rango ${b.label}`}
                />
              );
            })}
          </div>

          {/* Bajo lg cada rango es un renglón con su barra: se comparan de un vistazo y no quedan huecos. */}
          <ul className="lg:hidden flex flex-col gap-1.5">
            {DURATION_BUCKETS.map((b) => {
              const isActive = b.id === bucketId;
              const ancho = b.count > 0 ? Math.max(3, (b.count / maxBucketCount) * 100) : 0;
              return (
                <li key={b.id}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setBucketId(b.id);
                      setPage(1);
                    }}
                    className={`w-full min-h-11 grid grid-cols-[4.75rem_minmax(0,1fr)_3rem_2.25rem] items-center gap-2 px-2.5 rounded-btn border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                      isActive
                        ? 'bg-blue-50/85 dark:bg-sky-950/45 border-navy dark:border-dark-primary ring-1 ring-inset ring-navy/25 dark:ring-dark-primary/35'
                        : 'bg-light-surface dark:bg-dark-surface border-light-outline dark:border-dark-outline'
                    }`}
                  >
                    <span className="font-label text-[11.5px] font-semibold text-light-title dark:text-dark-title whitespace-nowrap">
                      {b.shortLabel}
                    </span>
                    <span className="h-2.5 rounded-sm bg-light-surface-container dark:bg-dark-surface-container overflow-hidden" aria-hidden="true">
                      <span style={{ width: `${ancho}%` }} className={`block h-full rounded-r-sm ${TONE_BAR_CLASSES[b.tone]}`} />
                    </span>
                    <span className={`font-mono text-sm font-bold tabular-nums text-right ${isActive ? 'text-navy dark:text-dark-title' : TONE_TEXT_CLASSES[b.tone]}`}>
                      {b.count.toLocaleString('en-US')}
                    </span>
                    <span className="sr-only"> cargas, </span>
                    <span className="font-mono text-[10.5px] tabular-nums text-right text-slate-600 dark:text-slate-300">
                      {porcentaje(b.count, totalMeasured)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Interactive Histogram Bucket Cards */}
          <div className="hidden lg:grid lg:grid-cols-7 gap-2">
            {DURATION_BUCKETS.map((b) => {
              const isActive = b.id === bucketId;
              const barHeightPct = b.count > 0 ? Math.max(14, (b.count / maxBucketCount) * 100) : 0;

              return (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setBucketId(b.id);
                    setPage(1);
                  }}
                  className={`p-2.5 rounded-btn border text-left flex flex-col justify-between gap-2 transition-all ${
                    isActive
                      ? 'bg-blue-50/85 dark:bg-sky-950/45 border-navy dark:border-dark-primary ring-1 ring-inset ring-navy/25 dark:ring-dark-primary/35 shadow-sm'
                      : b.count === 0
                        ? 'bg-light-surface-container/35 dark:bg-dark-surface-container/25 border-light-outline dark:border-dark-outline opacity-60 hover:opacity-90'
                        : 'bg-light-surface dark:bg-dark-surface border-light-outline dark:border-dark-outline hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="font-label text-[10px] font-bold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight">
                      {b.shortLabel}
                    </span>
                    <span className="font-mono text-[10px] text-light-on-surface-variant tabular-nums">
                      {porcentaje(b.count, totalMeasured)}
                    </span>
                  </div>

                  {/* Mini proportional column */}
                  <div className="flex items-end justify-between gap-2 h-8">
                    <span
                      className={`font-title text-lg font-bold tabular-nums leading-none ${
                        isActive ? 'text-navy dark:text-dark-title' : TONE_TEXT_CLASSES[b.tone]
                      }`}
                    >
                      {b.count.toLocaleString('en-US')}
                    </span>
                    <div className="w-6 h-full rounded-sm bg-light-surface-container/80 dark:bg-dark-surface-container flex items-end overflow-hidden shrink-0">
                      <div
                        style={{ height: `${barHeightPct}%` }}
                        className={`w-full rounded-t-sm transition-all ${TONE_BAR_CLASSES[b.tone]}`}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </article>

      {/* Unified Card 3: Cuentas en "{rango}" */}
      <article data-guia="cargas" className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
        <div className="bg-panel text-white px-3.5 py-2.5 sm:px-5 sm:py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="font-title text-sm font-bold leading-snug">
              Cuentas en «{activeBucket.label}» ({filteredAccounts.length})
            </h2>
            <p className="font-body text-[11.5px] text-white/80 mt-0.5 leading-snug">
              {activeBucket.count.toLocaleString('en-US')} tareas en este rango — despliega una cuenta para ver sus cargas y abre su detalle.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleExpandAll}
            className="max-lg:min-h-11 max-lg:px-4 px-3 py-1.5 rounded-btn bg-white text-navy dark:bg-navy dark:text-white font-label text-xs font-semibold hover:bg-slate-100 dark:hover:bg-navy-bright transition-colors whitespace-nowrap shrink-0"
          >
            {allExpanded ? 'Contraer todas' : 'Expandir todas'}
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-3.5 py-2.5 sm:px-5 border-b border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs text-light-on-surface-variant flex-1 sm:flex-none">
            <span className="font-label font-semibold whitespace-nowrap">Filtrar por Tarea Id</span>
            <span className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={tareaIdQuery}
                onChange={(e) => {
                  setTareaIdQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Ej. 54592 o CxP..."
                className="w-full min-h-[32px] max-lg:min-h-11 pl-8 pr-2.5 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs text-light-title dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring"
              />
            </span>
          </label>
        </div>

        {/* Mobile Responsive Cards */}
        <div className="lg:hidden divide-y divide-light-outline dark:divide-dark-outline">
          {pagedAccounts.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs text-light-on-surface-variant">
              No hay cargas que coincidan con los filtros seleccionados.
            </div>
          ) : (
            pagedAccounts.map((acc) => {
              const accOpen = !!expandedAccounts[acc.id];
              const accPct = Math.min(100, Math.max(12, (acc.duracionMaxSec / maxVisibleDuration) * 100));
              return (
                <div key={`m-${acc.id}`} className="bg-light-surface dark:bg-dark-surface">
                  <button
                    type="button"
                    aria-expanded={accOpen}
                    onClick={() => toggleAccount(acc.id)}
                    className="w-full p-3.5 text-left flex flex-col gap-2 hover:bg-light-surface-container/50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <span className="w-5 h-5 rounded bg-info-container/80 dark:bg-dark-surface-container flex items-center justify-center text-navy dark:text-dark-primary shrink-0">
                          {accOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                        </span>
                        <span className="font-semibold text-[13px] text-navy dark:text-dark-primary truncate">
                          {acc.cuenta}
                        </span>
                      </span>
                      <span className="font-mono text-xs font-bold text-light-title dark:text-dark-title tabular-nums shrink-0">
                        {formatSec(acc.duracionMaxSec)}
                      </span>
                    </div>

                    <div className="pl-6 flex items-center justify-between gap-3 text-[11px] text-light-on-surface-variant">
                      <span className="font-mono tabular-nums">
                        {acc.totalTareas} tareas · {acc.totalEjecuciones} ejec.
                      </span>
                      <div className="w-24 h-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden shrink-0">
                        <div
                          style={{ width: `${accPct}%` }}
                          className={`h-full rounded-full ${TONE_BAR_CLASSES[activeBucket.tone]}`}
                        />
                      </div>
                    </div>
                  </button>

                  {accOpen && (
                    <div className="border-t border-light-outline/70 dark:border-dark-outline/70 bg-slate-50/75 dark:bg-dark-surface-container/25 divide-y divide-light-outline/60 dark:divide-dark-outline/60">
                      {acc.tasks.map((task) => {
                        const isMulti = task.executions.length > 1;
                        const taskOpen = !!expandedTasks[task.id];
                        return (
                          <div key={`m-${task.id}`} className="p-3 pl-6 flex flex-col gap-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-light-title dark:text-dark-title leading-snug">
                                  {task.nombre}
                                </p>
                                <p className="font-mono text-[10.5px] text-light-on-surface-variant mt-0.5">
                                  Tarea Id {task.tareaId} · {task.servidor} · {task.cubo}
                                </p>
                              </div>
                              <span className="font-mono text-[11.5px] font-bold text-light-title dark:text-dark-title tabular-nums shrink-0">
                                {formatSec(task.duracionMaxSec)}
                              </span>
                            </div>

                            {isMulti ? (
                              <button
                                type="button"
                                aria-expanded={taskOpen}
                                onClick={() => toggleTask(task.id)}
                                className="self-start inline-flex items-center gap-1 min-h-11 px-3 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant text-[11px] font-semibold text-navy dark:text-dark-primary"
                              >
                                {taskOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                                {task.executions.length} ejecuciones ({taskOpen ? 'ocultar' : 'ver'})
                              </button>
                            ) : (
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[10.5px] text-light-on-surface-variant tabular-nums">
                                  {formatDates(task.executions[0].empezo)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedDetail({
                                      accountName: acc.cuenta,
                                      taskName: task.nombre,
                                      servidor: task.servidor,
                                      execution: task.executions[0],
                                    })
                                  }
                                  className="min-h-11 px-4 rounded-btn bg-navy text-white font-label text-xs font-semibold hover:bg-navy/90 transition-colors"
                                >
                                  Ver detalles
                                </button>
                              </div>
                            )}

                            {isMulti && taskOpen && (
                              <div className="flex flex-col gap-1.5 pt-1 border-t border-light-outline/50">
                                {task.executions.map((exec) => (
                                  <div
                                    key={`m-${exec.executionId}`}
                                    className="p-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline/80 dark:border-dark-outline flex items-center justify-between gap-2"
                                  >
                                    <div className="min-w-0">
                                      <p className="text-[11px] font-semibold text-light-title dark:text-dark-title">
                                        {exec.label}
                                      </p>
                                      <p className="font-mono text-[10px] text-light-on-surface-variant tabular-nums">
                                        {formatDates(exec.empezo)} · {formatSec(exec.duracionSec)}
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSelectedDetail({
                                          accountName: acc.cuenta,
                                          taskName: task.nombre,
                                          servidor: task.servidor,
                                          execution: exec,
                                        })
                                      }
                                      className="min-h-11 px-3.5 rounded-btn bg-navy text-white font-label text-xs font-semibold shrink-0"
                                    >
                                      Ver detalles
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Desktop 3-Level Expandable Table */}
        <div className="hidden lg:block overflow-x-auto dca-scroll">
          <table className="w-full text-left border-collapse text-xs min-w-[640px] xl:min-w-[880px]">
            <thead>
              <tr className="bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline dark:border-dark-outline text-[10.5px] font-label font-bold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2.5 pl-5 pr-3">Cuenta / Tarea</th>
                <th className="max-xl:hidden py-2.5 px-2">Servidor</th>
                <th className="max-xl:hidden py-2.5 px-2">Cubo</th>
                <th className="py-2.5 px-2 whitespace-nowrap">Empezó</th>
                <th className="py-2.5 px-2 xl:whitespace-nowrap">Rango de carga</th>
                <th className="py-2.5 px-2 text-right whitespace-nowrap">
                  <span className="max-xl:hidden">Ejecuciones</span>
                  <abbr className="xl:hidden no-underline" title="Ejecuciones">Ejec.</abbr>
                </th>
                <th className="py-2.5 px-3 xl:w-36">Duración</th>
                <th className="py-2.5 pl-2 pr-3 text-right whitespace-nowrap">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
              {pagedAccounts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-light-on-surface-variant">
                    No hay cargas que coincidan con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                pagedAccounts.map((acc) => {
                  const accOpen = !!expandedAccounts[acc.id];
                  return (
                    <React.Fragment key={acc.id}>
                      {/* Level 1: Account */}
                      <tr className="bg-light-surface dark:bg-dark-surface hover:bg-light-surface-container/55 dark:hover:bg-dark-surface-container/45 transition-colors">
                        <td className="py-2.5 pl-5 pr-3">
                          <button
                            type="button"
                            onClick={() => toggleAccount(acc.id)}
                            className="inline-flex items-center gap-2 text-left"
                          >
                            <span className="w-5 h-5 rounded bg-info-container/80 dark:bg-dark-surface-container text-navy dark:text-dark-primary flex items-center justify-center shrink-0">
                              {accOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                            </span>
                            <span className="font-semibold text-navy dark:text-dark-primary hover:underline">
                              {acc.cuenta}
                            </span>
                            <span className="text-[11px] text-light-on-surface-variant font-mono">
                              {acc.totalTareas} tareas
                            </span>
                          </button>
                        </td>
                        <td className="max-xl:hidden py-2.5 px-2 text-light-on-surface-variant">—</td>
                        <td className="max-xl:hidden py-2.5 px-2 text-light-on-surface-variant">—</td>
                        <td className="py-2.5 px-2 text-light-on-surface-variant">—</td>
                        <td className="py-2.5 px-2 text-light-on-surface-variant">—</td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-light-title dark:text-dark-title">
                          {acc.totalEjecuciones}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-mono text-[11px] font-bold text-light-title dark:text-dark-title tabular-nums whitespace-nowrap">
                            {formatSec(acc.duracionMaxSec)}
                          </span>
                        </td>
                        <td className="py-2.5 pl-2 pr-3 text-right text-light-on-surface-variant">—</td>
                      </tr>

                      {/* Level 2: Tasks */}
                      {accOpen &&
                        acc.tasks.map((task) => {
                          const isMulti = task.executions.length > 1;
                          const taskOpen = !!expandedTasks[task.id];
                          return (
                            <React.Fragment key={task.id}>
                              <tr className="bg-slate-50/70 dark:bg-dark-surface-container/25 hover:bg-blue-50/60 dark:hover:bg-sky-950/30 transition-colors">
                                <td className="py-2.5 pl-6 pr-2 xl:pl-10 xl:pr-3">
                                  <div className="flex items-start gap-2">
                                    {isMulti ? (
                                      <button
                                        type="button"
                                        onClick={() => toggleTask(task.id)}
                                        className="w-5 h-5 mt-0.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline-variant flex items-center justify-center text-navy dark:text-dark-primary shrink-0"
                                        aria-label={taskOpen ? 'Ocultar ejecuciones' : 'Ver ejecuciones'}
                                      >
                                        {taskOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                                      </button>
                                    ) : (
                                      <CornerDownRight className="w-3.5 h-3.5 mt-0.5 text-light-on-surface-variant shrink-0" />
                                    )}
                                    <div className="min-w-0">
                                      <p className="font-semibold text-light-title dark:text-dark-title leading-snug">
                                        {task.nombre}
                                      </p>
                                      <p className="font-mono text-[10.5px] text-light-on-surface-variant leading-tight mt-0.5">
                                        Tarea Id {task.tareaId}
                                        <span className="xl:hidden"> · {task.servidor} · {task.cubo}</span>
                                      </p>
                                    </div>
                                  </div>
                                </td>
                                <td className="max-xl:hidden py-2.5 px-2 text-light-on-surface dark:text-dark-on-surface">
                                  {task.servidor}
                                </td>
                                <td className="max-xl:hidden py-2.5 px-2 text-light-on-surface-variant">
                                  {task.cubo}
                                </td>
                                <td className="py-2.5 px-2 font-mono text-[11px] text-light-on-surface-variant xl:whitespace-nowrap">
                                  {isMulti ? '—' : <FechaEnTrozos texto={task.executions[0].empezo} />}
                                </td>
                                <td className="py-2.5 px-2 font-mono text-[11px] text-light-on-surface-variant xl:whitespace-nowrap">
                                  {isMulti ? '—' : <FechaEnTrozos texto={task.executions[0].rangoCarga} />}
                                </td>
                                <td className="py-2.5 px-2 text-right font-mono tabular-nums text-light-title dark:text-dark-title">
                                  {task.ejecuciones}
                                </td>
                                <td className="py-2.5 px-3">
                                  <span className="font-mono text-[11px] font-semibold text-light-title dark:text-dark-title tabular-nums whitespace-nowrap">
                                    {formatSec(task.duracionMaxSec)}
                                  </span>
                                </td>
                                <td className="py-2.5 pl-2 pr-3 text-right whitespace-nowrap">
                                  {isMulti ? (
                                    <button
                                      type="button"
                                      onClick={() => toggleTask(task.id)}
                                      className="font-label text-[11px] font-semibold text-navy dark:text-dark-primary hover:underline"
                                    >
                                      {taskOpen ? 'Ocultar' : `Ver ${task.executions.length}`}
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSelectedDetail({
                                          accountName: acc.cuenta,
                                          taskName: task.nombre,
                                          servidor: task.servidor,
                                          execution: task.executions[0],
                                        })
                                      }
                                      className="px-2.5 py-1 rounded-btn bg-navy text-white font-label text-[11px] font-semibold hover:bg-navy/90 transition-colors"
                                    >
                                      Ver detalles
                                    </button>
                                  )}
                                </td>
                              </tr>

                              {/* Level 3: Executions */}
                              {isMulti &&
                                taskOpen &&
                                task.executions.map((exec) => {
                                  return (
                                    <tr
                                      key={exec.executionId}
                                      className="bg-light-surface dark:bg-dark-surface hover:bg-blue-50/60 dark:hover:bg-sky-950/30 transition-colors"
                                    >
                                      <td className="py-2 pl-10 pr-2 xl:pl-16 xl:pr-3">
                                        <span className="inline-flex items-center gap-1.5 text-light-on-surface-variant">
                                          <CornerDownRight className="w-3.5 h-3.5 shrink-0" />
                                          <span className="font-medium text-light-title dark:text-dark-title">
                                            {exec.label}
                                          </span>
                                          {exec.estatus === 'Otro rango' && (
                                            <span className="font-mono text-[10px] text-light-on-surface-variant">
                                              · Otro rango
                                            </span>
                                          )}
                                        </span>
                                      </td>
                                      <td className="max-xl:hidden py-2 px-2" />
                                      <td className="max-xl:hidden py-2 px-2" />
                                      <td className="py-2 px-2 font-mono text-[11px] text-light-on-surface-variant xl:whitespace-nowrap">
                                        <FechaEnTrozos texto={exec.empezo} />
                                      </td>
                                      <td className="py-2 px-2 font-mono text-[11px] text-light-on-surface-variant xl:whitespace-nowrap">
                                        <FechaEnTrozos texto={exec.rangoCarga} />
                                      </td>
                                      <td className="py-2 px-2" />
                                      <td className="py-2 px-3">
                                        <span className="font-mono text-[11px] font-semibold text-light-title dark:text-dark-title tabular-nums whitespace-nowrap">
                                          {formatSec(exec.duracionSec)}
                                        </span>
                                      </td>
                                      <td className="py-2 pl-2 pr-3 text-right whitespace-nowrap">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setSelectedDetail({
                                              accountName: acc.cuenta,
                                              taskName: task.nombre,
                                              servidor: task.servidor,
                                              execution: exec,
                                            })
                                          }
                                          className="px-2.5 py-1 rounded-btn bg-navy text-white font-label text-[11px] font-semibold hover:bg-navy/90 transition-colors"
                                        >
                                          Ver detalles
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                            </React.Fragment>
                          );
                        })}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <footer className="px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-light-outline dark:border-dark-outline bg-light-surface-container/35 dark:bg-dark-surface-container/25 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <p className="flex items-start gap-2 text-[11px] leading-snug text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl">
            <Info className="w-3.5 h-3.5 text-navy dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              La duración de una cuenta equivale a su carga más lenta del rango; en tareas con varias ejecuciones se muestra la flecha para inspeccionar cada una y abrir su línea de tiempo y logs.
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-3 text-xs text-light-on-surface-variant shrink-0">
            <label className="inline-flex items-center gap-1.5">
              <span className="text-[11px]">Filas por página</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="min-h-[30px] max-lg:min-h-11 px-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-title dark:text-dark-title"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
              </select>
            </label>

            <span className="font-mono text-[11px] tabular-nums">
              Mostrando {filteredAccounts.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filteredAccounts.length)} de {filteredAccounts.length}
            </span>

            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage(1)}
                className="w-7 h-7 max-lg:w-11 max-lg:h-11 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center disabled:opacity-40 hover:border-navy transition-colors"
                aria-label="Primera página"
              >
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="w-7 h-7 max-lg:w-11 max-lg:h-11 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center disabled:opacity-40 hover:border-navy transition-colors"
                aria-label="Página anterior"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 font-mono text-[11px] tabular-nums text-light-title dark:text-dark-title">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="w-7 h-7 max-lg:w-11 max-lg:h-11 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center disabled:opacity-40 hover:border-navy transition-colors"
                aria-label="Página siguiente"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage(totalPages)}
                className="w-7 h-7 max-lg:w-11 max-lg:h-11 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center disabled:opacity-40 hover:border-navy transition-colors"
                aria-label="Última página"
              >
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </footer>
      </article>

      {/* Visual load inspection modal */}
      <LoadDetailModal
        accountName={selectedDetail?.accountName ?? ''}
        taskName={selectedDetail?.taskName ?? ''}
        servidor={selectedDetail?.servidor ?? ''}
        execution={selectedDetail?.execution ?? null}
        onClose={() => setSelectedDetail(null)}
      />
    </div>
  );
}
