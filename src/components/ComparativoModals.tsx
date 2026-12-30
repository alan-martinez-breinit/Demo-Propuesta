import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Info,
  Terminal,
  X,
} from 'lucide-react';
import { ComparativoCubeRow, ComparativoCubeTask } from '../data/comparativoData';

interface MonthlyFailuresModalProps {
  task: ComparativoCubeTask | null;
  monthLabel: string;
  dayNum: string;
  onClose: () => void;
}

export function MonthlyFailuresModal({
  task,
  monthLabel,
  dayNum,
  onClose,
}: MonthlyFailuresModalProps) {
  const [openLogIds, setOpenLogIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setOpenLogIds({});
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [task, onClose]);

  if (!task) return null;

  const groupedCauses = task.fallasMes.reduce<Record<string, { count: number; etapa: string }>>(
    (acc, f) => {
      if (!acc[f.causa]) acc[f.causa] = { count: 0, etapa: f.etapa };
      acc[f.causa].count += 1;
      return acc;
    },
    {}
  );

  const toggleLog = (id: string) => {
    setOpenLogIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Fallas de carga del mes"
    >
      <div
        className="w-full max-w-xl max-h-[88vh] flex flex-col overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Unified navy header */}
        <header className="bg-panel text-white px-4 py-3 sm:px-5 sm:py-3.5 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="font-title text-[15px] font-bold leading-snug">
              Fallas de carga del mes
            </h3>
            <p className="font-body text-[11.5px] text-white/80 mt-0.5 truncate">
              {task.servidor} · {task.tarea}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar fallas del mes"
            className="w-8 h-8 rounded-btn bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="p-4 sm:p-5 overflow-y-auto dca-scroll flex flex-col gap-4">
          {/* Cause summary */}
          <div>
            <p className="font-label text-[10.5px] font-bold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant mb-2">
              {task.fallasMes.length}{' '}
              {task.fallasMes.length === 1 ? 'falla' : 'fallas'} del 01 al {dayNum} de{' '}
              {monthLabel.toUpperCase()}, por causa
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(groupedCauses).map(([causa, info]) => (
                <div
                  key={causa}
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-xs"
                >
                  <span className="font-mono font-bold text-[#b43c4b] dark:text-rose-400 tabular-nums">
                    {info.count}
                  </span>
                  <span className="font-semibold text-light-title dark:text-dark-title">
                    {causa}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-label text-[10px] font-medium text-light-on-surface-variant">
                    {info.etapa}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Individual failure cards */}
          <div className="flex flex-col gap-2.5">
            <p className="font-label text-[10.5px] font-bold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Cada falla
            </p>
            {task.fallasMes.map((fail) => {
              const logOpen = !!openLogIds[fail.id];
              return (
                <div
                  key={fail.id}
                  className="rounded-btn border border-light-outline dark:border-dark-outline border-l-[3px] border-l-[#c94a58] bg-light-surface dark:bg-dark-surface p-3.5 flex flex-col gap-1.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#b43c4b] dark:text-rose-400 tabular-nums">
                      {fail.fechaHora}
                    </span>
                    <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      Período: {fail.periodo}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-semibold text-light-title dark:text-dark-title">
                      {fail.causa}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline font-label text-[10px] font-medium text-light-on-surface-variant">
                      {fail.etapa}
                    </span>
                  </div>

                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                    {fail.motivo}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 mt-0.5 border-t border-light-outline/70 dark:border-dark-outline/70">
                    <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      ID de ejecución {fail.ejecucionId}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleLog(fail.id)}
                      className="inline-flex items-center gap-1.5 min-h-[28px] px-2.5 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-[11px] font-semibold text-light-title dark:text-dark-title hover:border-navy transition-colors"
                    >
                      <Terminal className="w-3 h-3" aria-hidden="true" />
                      <span>{logOpen ? 'Ocultar log' : 'Ver log'}</span>
                    </button>
                  </div>

                  {logOpen && (
                    <pre className="mt-2 p-2.5 rounded-btn bg-slate-900 text-slate-100 font-mono text-[10.5px] leading-relaxed overflow-x-auto dca-scroll">
                      {fail.logPreview.join('\n')}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-[11px] italic text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed border-t border-light-outline dark:border-dark-outline pt-3">
            * Sale del historial de ejecuciones: la causa es la que se guardó al detectar la falla y el motivo explica qué significa esa causa. Una falla sin causa guardada no se pudo clasificar en su momento.
          </p>
        </div>
      </div>
    </div>
  );
}

interface ComparativoCubeModalProps {
  accountName: string;
  cube: ComparativoCubeRow | null;
  dateLabel: string;
  monthLabel: string;
  dayNum: string;
  onClose: () => void;
}

export function ComparativoCubeModal({
  accountName,
  cube,
  dateLabel,
  monthLabel,
  dayNum,
  onClose,
}: ComparativoCubeModalProps) {
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [activeFailureTask, setActiveFailureTask] = useState<ComparativoCubeTask | null>(null);

  useEffect(() => {
    setPage(1);
    setActiveFailureTask(null);
  }, [cube]);

  useEffect(() => {
    if (!cube) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !activeFailureTask) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cube, activeFailureTask, onClose]);

  const tasks = useMemo(() => cube?.tasks ?? [], [cube]);
  const totalPages = Math.max(1, Math.ceil(tasks.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return tasks.slice(start, start + pageSize);
  }, [tasks, safePage, pageSize]);

  if (!cube) return null;

  const totalExecs = tasks.reduce((acc, t) => acc + t.ejecuciones, 0);

  return (
    <>
      <div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-2.5 sm:p-4"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={`Detalle del cubo ${cube.name}`}
      >
        <div
          className="w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Unified navy header */}
          <header className="bg-panel text-white px-4 py-3 sm:px-5 sm:py-3.5 flex items-start justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <h2 className="font-title text-base font-bold leading-snug truncate">
                {cube.name}
              </h2>
              <p className="font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
                Tareas de este cubo en la cuenta <strong className="text-white">{accountName}</strong> — {dateLabel}: {tasks.length} tareas, {totalExecs} ejecuciones.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle de cubo"
              className="w-8 h-8 rounded-btn bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </header>

          {/* Mobile cards */}
          <div className="md:hidden flex-1 overflow-y-auto dca-scroll divide-y divide-light-outline dark:divide-dark-outline">
            {pageItems.map((task) => {
              const isOk = task.estatus === 'Exitoso';
              return (
                <div key={`m-${task.id}`} className="p-3.5 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[13px] text-light-title dark:text-dark-title leading-snug">
                        {task.servidor}
                      </p>
                      <p className="text-[11.5px] text-light-on-surface-variant truncate">
                        {task.erp} · {task.tarea}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                        isOk
                          ? 'text-[#187556] dark:text-emerald-400'
                          : 'text-[#b43c4b] dark:text-rose-400'
                      }`}
                    >
                      {isOk ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {task.estatus}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                    <div>
                      <span className="block font-label text-[9.5px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Cuándo corrió
                      </span>
                      <span className="font-mono tabular-nums text-light-title dark:text-dark-title">
                        {task.cuandoCorrio}
                      </span>
                    </div>
                    <div>
                      <span className="block font-label text-[9.5px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                        Período de carga
                      </span>
                      <span className="font-mono tabular-nums text-light-title dark:text-dark-title">
                        {task.periodoCarga}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-1 border-t border-light-outline/60 dark:border-dark-outline/60 text-[11.5px]">
                    <div>
                      <span className="block font-label text-[9.5px] uppercase text-light-on-surface-variant">Éxito</span>
                      <span className="font-mono font-semibold tabular-nums text-[#187556] dark:text-emerald-400">
                        {task.exito.toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="block font-label text-[9.5px] uppercase text-light-on-surface-variant">Extraídos</span>
                      <span className="font-mono tabular-nums text-light-title dark:text-dark-title">
                        {task.extraidos.toLocaleString('en-US')}
                      </span>
                    </div>
                    <div>
                      <span className="block font-label text-[9.5px] uppercase text-light-on-surface-variant">Insertados</span>
                      <span className="font-mono tabular-nums text-light-title dark:text-dark-title">
                        {task.insertados.toLocaleString('en-US')}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block font-label text-[9.5px] uppercase text-light-on-surface-variant">Fallas mes</span>
                      {task.fallasMes.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => setActiveFailureTask(task)}
                          className="font-mono font-bold underline decoration-dotted text-[#b43c4b] dark:text-rose-400 hover:opacity-80 tabular-nums"
                        >
                          {task.fallasMes.length}
                        </button>
                      ) : (
                        <span className="font-mono text-light-on-surface-variant">—</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop clean light-header table */}
          <div className="hidden md:block flex-1 overflow-auto dca-scroll">
            <table className="w-full text-left border-collapse min-w-[1060px]">
              <thead className="sticky top-0 z-10 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline dark:border-dark-outline text-[10.5px] font-label font-bold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <tr>
                  <th className="py-2.5 pl-4 pr-2.5">Servidor</th>
                  <th className="py-2.5 px-2.5">ERP</th>
                  <th className="py-2.5 px-2.5">Tarea</th>
                  <th className="py-2.5 px-2.5 whitespace-nowrap">Cuándo corrió</th>
                  <th className="py-2.5 px-2.5 whitespace-nowrap">Período de carga</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap">Ejecuciones</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap">Fallidas</th>
                  <th className="py-2.5 px-2 text-right whitespace-nowrap">Éxito</th>
                  <th className="py-2.5 px-2.5 whitespace-nowrap">Último estatus</th>
                  <th className="py-2.5 px-2.5 text-right whitespace-nowrap">
                    Fallas mes (01 al {dayNum})
                  </th>
                  <th className="py-2.5 px-2.5 text-right whitespace-nowrap">Extraídos</th>
                  <th className="py-2.5 pl-2.5 pr-4 text-right whitespace-nowrap">Insertados</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-xs">
                {pageItems.map((task) => {
                  const isOk = task.estatus === 'Exitoso';
                  const hasMonthFails = task.fallasMes.length > 0;
                  return (
                    <tr
                      key={task.id}
                      className="hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/50 transition-colors"
                    >
                      <td className="py-2.5 pl-4 pr-2.5 font-semibold text-light-title dark:text-dark-title">
                        {task.servidor}
                      </td>
                      <td className="py-2.5 px-2.5 text-light-on-surface-variant whitespace-nowrap">
                        {task.erp}
                      </td>
                      <td className="py-2.5 px-2.5 text-light-on-surface dark:text-dark-on-surface max-w-[230px]">
                        <span className="line-clamp-2">{task.tarea}</span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-[11.5px] tabular-nums text-light-on-surface-variant whitespace-nowrap">
                        {task.cuandoCorrio}
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-[11.5px] tabular-nums text-light-on-surface-variant whitespace-nowrap">
                        {task.periodoCarga}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums text-light-title dark:text-dark-title">
                        {task.ejecuciones}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                        {task.fallidas > 0 ? (
                          <span className="text-[#b43c4b] dark:text-rose-400 font-semibold">
                            {task.fallidas}
                          </span>
                        ) : (
                          <span className="text-light-on-surface-variant">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono font-semibold tabular-nums">
                        <span
                          className={
                            task.exito >= 90
                              ? 'text-[#187556] dark:text-emerald-400'
                              : task.exito >= 60
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-[#b43c4b] dark:text-rose-400'
                          }
                        >
                          {task.exito.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            isOk
                              ? 'text-[#187556] dark:text-emerald-400'
                              : 'text-[#b43c4b] dark:text-rose-400'
                          }`}
                        >
                          {isOk ? (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {task.estatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                        {hasMonthFails ? (
                          <button
                            type="button"
                            onClick={() => setActiveFailureTask(task)}
                            title={`Ver ${task.fallasMes.length} ${task.fallasMes.length === 1 ? 'falla' : 'fallas'} del mes`}
                            className="font-bold underline decoration-dotted underline-offset-2 text-[#b43c4b] dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 px-1.5 py-0.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          >
                            {task.fallasMes.length}
                          </button>
                        ) : (
                          <span className="text-light-on-surface-variant">—</span>
                        )}
                      </td>
                      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">
                        {task.extraidos.toLocaleString('en-US')}
                      </td>
                      <td className="py-2.5 pl-2.5 pr-4 text-right font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">
                        {task.insertados.toLocaleString('en-US')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <footer className="px-4 py-2.5 sm:px-5 sm:py-3 border-t border-light-outline dark:border-dark-outline bg-light-surface-container/40 dark:bg-dark-surface-container/30 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 shrink-0">
            <p className="flex items-start gap-2 text-[11px] leading-snug text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl">
              <Info className="w-3.5 h-3.5 text-navy dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                La cifra de <strong>Fallas mes</strong> abre cada falla del 01 al {dayNum} con su causa, motivo y log. Clic en cualquier número subrayado para inspeccionarla.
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
                  className="min-h-[30px] px-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-mono text-light-title dark:text-dark-title"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                </select>
              </label>

              <span className="font-mono text-[11px] tabular-nums">
                Mostrando {tasks.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, tasks.length)} de {tasks.length}
              </span>

              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage(1)}
                  className="w-7 h-7 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center disabled:opacity-40 hover:border-navy transition-colors"
                  aria-label="Primera página"
                >
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="w-7 h-7 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center disabled:opacity-40 hover:border-navy transition-colors"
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
                  className="w-7 h-7 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center disabled:opacity-40 hover:border-navy transition-colors"
                  aria-label="Página siguiente"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage(totalPages)}
                  className="w-7 h-7 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center disabled:opacity-40 hover:border-navy transition-colors"
                  aria-label="Última página"
                >
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Nested modal for monthly failures breakdown */}
      <MonthlyFailuresModal
        task={activeFailureTask}
        monthLabel={monthLabel}
        dayNum={dayNum}
        onClose={() => setActiveFailureTask(null)}
      />
    </>
  );
}
