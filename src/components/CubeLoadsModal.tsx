import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CornerDownRight,
  Info,
  X,
} from 'lucide-react';

export interface CubeExecution {
  index: number;
  empezo: string;
  termino: string;
  rangoCarga: string;
  duracion: string;
}

export interface CubeTaskItem {
  id: string;
  nombre: string;
  tareaId: string;
  servidor: string;
  ejecuciones: CubeExecution[];
  duracionMax: string;
}

export interface CubeAccountGroup {
  cuenta: string;
  tareas: CubeTaskItem[];
  totalEjecuciones: number;
  duracionMax: string;
}

const CUBE_FULL_NAMES: Record<string, string> = {
  'Finanzas Carte...': 'Finanzas Carteras',
  'Finanzas Gasto...': 'Finanzas Gastos',
  'Lealtad Predic...': 'Lealtad Predictivo',
  'Finanzas Auxil...': 'Finanzas Auxiliares',
  'Ventas Llanter...': 'Ventas Llanteras',
  Retencion: 'Retención',
  'Pedido Sugerid...': 'Pedido Sugerido',
  'Venta Servicio...': 'Venta Servicio',
  Finanzas: 'Finanzas',
  'Flujo Efectivo': 'Flujo Efectivo',
};

export function getCubeDisplayName(shortName: string): string {
  return CUBE_FULL_NAMES[shortName] || shortName.replace('...', '');
}

function buildCubeGroups(cubeName: string): CubeAccountGroup[] {
  if (cubeName === 'Finanzas Carteras') {
    return [
      {
        cuenta: 'Autosur',
        totalEjecuciones: 2,
        duracionMax: '15 min 24 s',
        tareas: [
          {
            id: 't-1',
            nombre: 'Finanzas Carteras - DCA QUITER - Quiter - QBI',
            tareaId: '42082',
            servidor: 'Quiter',
            duracionMax: '15 min 24 s',
            ejecuciones: [
              {
                index: 1,
                empezo: '12-28 06:07',
                termino: '—',
                rangoCarga: '2026-11-01 a 2026-11-30',
                duracion: '14 min 41 s',
              },
              {
                index: 2,
                empezo: '12-28 06:22',
                termino: '—',
                rangoCarga: '2026-12-01 a 2026-12-28',
                duracion: '15 min 24 s',
              },
            ],
          },
        ],
      },
    ];
  }

  return [
    {
      cuenta: 'Autosur',
      totalEjecuciones: 2,
      duracionMax: '11 min 18 s',
      tareas: [
        {
          id: `${cubeName}-t1`,
          nombre: `${cubeName} - DCA QUITER - Quiter - QBI`,
          tareaId: '42114',
          servidor: 'Quiter',
          duracionMax: '11 min 18 s',
          ejecuciones: [
            {
              index: 1,
              empezo: '12-28 05:42',
              termino: '12-28 05:52',
              rangoCarga: '2026-11-01 a 2026-11-30',
              duracion: '10 min 09 s',
            },
            {
              index: 2,
              empezo: '12-28 05:55',
              termino: '12-28 06:06',
              rangoCarga: '2026-12-01 a 2026-12-28',
              duracion: '11 min 18 s',
            },
          ],
        },
      ],
    },
    {
      cuenta: 'Plasencia',
      totalEjecuciones: 1,
      duracionMax: '6 min 45 s',
      tareas: [
        {
          id: `${cubeName}-t2`,
          nombre: `${cubeName} - DCA BPro - KumiMatriz`,
          tareaId: '52145',
          servidor: 'KumiMatriz',
          duracionMax: '6 min 45 s',
          ejecuciones: [
            {
              index: 1,
              empezo: '12-28 06:10',
              termino: '12-28 06:16',
              rangoCarga: '2026-12-01 a 2026-12-28',
              duracion: '6 min 45 s',
            },
          ],
        },
      ],
    },
  ];
}

interface CubeLoadsModalProps {
  cubeShortName: string | null;
  onClose: () => void;
}

export function CubeLoadsModal({ cubeShortName, onClose }: CubeLoadsModalProps) {
  const cubeName = cubeShortName ? getCubeDisplayName(cubeShortName) : '';
  const groups = useMemo(() => (cubeName ? buildCubeGroups(cubeName) : []), [cubeName]);

  const [taskIdFilter, setTaskIdFilter] = useState('');
  const [expandedAccounts, setExpandedAccounts] = useState<Set<string>>(() => {
    const firstAccount = groups[0]?.cuenta;
    return firstAccount ? new Set([firstAccount]) : new Set();
  });
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(() => {
    const firstTask = groups[0]?.tareas[0]?.id;
    return firstTask ? new Set([firstTask]) : new Set();
  });
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');

  useEffect(() => {
    if (!cubeShortName) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cubeShortName, onClose]);

  if (!cubeShortName) return null;

  const totalExecs = groups.reduce((acc, g) => acc + g.totalEjecuciones, 0);

  const filteredGroups = groups
    .map((g) => {
      const q = taskIdFilter.trim().toLowerCase();
      if (!q) return g;
      const matched = g.tareas.filter((t) => t.tareaId.toLowerCase().includes(q));
      if (matched.length === 0) return null;
      return {
        ...g,
        tareas: matched,
        totalEjecuciones: matched.reduce((a, t) => a + t.ejecuciones.length, 0),
      };
    })
    .filter((g): g is CubeAccountGroup => g !== null);

  const totalPages = Math.max(1, Math.ceil(filteredGroups.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const pageGroups = filteredGroups.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage);

  const toggleAccount = (cuenta: string) => {
    setExpandedAccounts((prev) => {
      const next = new Set(prev);
      if (next.has(cuenta)) next.delete(cuenta);
      else next.add(cuenta);
      return next;
    });
  };

  const toggleTask = (taskId: string) => {
    setExpandedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  const handleJump = () => {
    const num = parseInt(pageInput, 10);
    if (!Number.isNaN(num)) {
      const clamped = Math.max(1, Math.min(totalPages, num));
      setPage(clamped);
      setPageInput(String(clamped));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-dark-background/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cube-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-modal overflow-hidden bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <header className="px-4 sm:px-6 py-4 border-b border-light-outline dark:border-dark-outline flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2
              id="cube-modal-title"
              className="font-headline text-base sm:text-xl font-bold text-[#0e3d73] dark:text-dark-title"
            >
              Cargas de &ldquo;{cubeName}&rdquo; ({totalExecs})
            </h2>
            <p className="font-body text-xs sm:text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              {groups.length} {groups.length === 1 ? 'cuenta' : 'cuentas'} — despliega una cuenta para ver sus tareas, de mayor a menor tiempo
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

        {/* Scrollable Body */}
        <div className="p-3 sm:p-5 overflow-y-auto dca-scroll flex-1">
          <div className="rounded-modal overflow-hidden border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface">
            {/* Filter by Tarea Id */}
            <div className="px-3.5 py-2.5 border-b border-light-outline dark:border-dark-outline flex flex-wrap items-center gap-2.5">
              <label
                htmlFor="cube-task-id-filter"
                className="font-label text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Filtrar por Tarea Id
              </label>
              <input
                id="cube-task-id-filter"
                type="text"
                value={taskIdFilter}
                onChange={(e) => {
                  setTaskIdFilter(e.target.value);
                  setPage(1);
                  setPageInput('1');
                }}
                placeholder="Ej. 52145"
                className="min-h-[34px] w-40 px-3 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs text-light-on-surface dark:text-dark-on-surface font-mono focus:outline-none focus:ring-2 focus:ring-focus-ring"
              />
            </div>

            {/* Tree Table */}
            <div className="overflow-x-auto dca-scroll">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead>
                  <tr className="bg-navy text-white text-xs font-label font-semibold">
                    <th className="py-2.5 px-3.5">Cuenta / Tarea</th>
                    <th className="py-2.5 px-3">Tarea Id</th>
                    <th className="py-2.5 px-3">Servidor</th>
                    <th className="py-2.5 px-3">Empezó</th>
                    <th className="py-2.5 px-3">Terminó</th>
                    <th className="py-2.5 px-3">Rango de carga</th>
                    <th className="py-2.5 px-3 text-right">Ejecuciones</th>
                    <th className="py-2.5 px-3.5 text-right">Duración</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-xs">
                  {pageGroups.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-light-on-surface-variant">
                        No hay tareas con ese Tarea Id.
                      </td>
                    </tr>
                  ) : (
                    pageGroups.map((group) => {
                      const acctOpen = expandedAccounts.has(group.cuenta) || taskIdFilter.trim().length > 0;
                      return (
                        <React.Fragment key={group.cuenta}>
                          {/* Level 1: Cuenta */}
                          <tr className="bg-light-surface dark:bg-dark-surface hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/60">
                            <td className="py-2.5 px-3.5">
                              <button
                                type="button"
                                onClick={() => toggleAccount(group.cuenta)}
                                className="inline-flex items-center gap-2 text-left"
                              >
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-btn bg-info-container dark:bg-dark-surface-container text-navy dark:text-dark-primary">
                                  {acctOpen ? (
                                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                                  )}
                                </span>
                                <span className="font-semibold text-light-primary dark:text-dark-primary">
                                  {group.cuenta}
                                </span>
                                <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  {group.tareas.length} {group.tareas.length === 1 ? 'tarea' : 'tareas'}
                                </span>
                              </button>
                            </td>
                            <td className="py-2.5 px-3 text-light-on-surface-variant">—</td>
                            <td className="py-2.5 px-3 text-light-on-surface-variant">—</td>
                            <td className="py-2.5 px-3 text-light-on-surface-variant">—</td>
                            <td className="py-2.5 px-3 text-light-on-surface-variant">—</td>
                            <td className="py-2.5 px-3 text-light-on-surface-variant">—</td>
                            <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">
                              {group.totalEjecuciones}
                            </td>
                            <td className="py-2.5 px-3.5 text-right">
                              <span className="inline-block px-2 py-0.5 rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline font-mono text-[11px] font-medium text-light-title dark:text-dark-title tabular-nums">
                                {group.duracionMax}
                              </span>
                            </td>
                          </tr>

                          {/* Level 2: Tareas */}
                          {acctOpen &&
                            group.tareas.map((task) => {
                              const taskOpen =
                                expandedTasks.has(task.id) ||
                                (task.ejecuciones.length > 1 && taskIdFilter.trim().length > 0);
                              return (
                                <React.Fragment key={task.id}>
                                  <tr className="bg-light-surface-container/40 dark:bg-dark-surface-container/30 hover:bg-light-surface-container/80 dark:hover:bg-dark-surface-container/60">
                                    <td className="py-2.5 pl-5 pr-3.5">
                                      <button
                                        type="button"
                                        onClick={() => toggleTask(task.id)}
                                        className="inline-flex items-center gap-2 text-left"
                                      >
                                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-btn bg-info-container dark:bg-dark-surface-container text-navy dark:text-dark-primary shrink-0">
                                          {taskOpen ? (
                                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                                          ) : (
                                            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                                          )}
                                        </span>
                                        <span className="font-semibold text-light-title dark:text-dark-title leading-snug">
                                          {task.nombre}
                                        </span>
                                      </button>
                                    </td>
                                    <td className="py-2.5 px-3">
                                      <span className="inline-block px-2 py-0.5 rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline font-mono text-[11px] text-light-on-surface-variant">
                                        {task.tareaId}
                                      </span>
                                    </td>
                                    <td className="py-2.5 px-3 font-mono text-[11.5px] text-light-on-surface dark:text-dark-on-surface">
                                      {task.servidor}
                                    </td>
                                    <td className="py-2.5 px-3 text-light-on-surface-variant">—</td>
                                    <td className="py-2.5 px-3 text-light-on-surface-variant">—</td>
                                    <td className="py-2.5 px-3 text-light-on-surface-variant">—</td>
                                    <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">
                                      {task.ejecuciones.length}
                                    </td>
                                    <td className="py-2.5 px-3.5 text-right">
                                      <span className="inline-block px-2 py-0.5 rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline font-mono text-[11px] font-medium text-light-title dark:text-dark-title tabular-nums">
                                        {task.duracionMax}
                                      </span>
                                    </td>
                                  </tr>

                                  {/* Level 3: Ejecuciones */}
                                  {taskOpen &&
                                    task.ejecuciones.map((exec) => (
                                      <tr
                                        key={`${task.id}-${exec.index}`}
                                        className="bg-light-surface-container/60 dark:bg-dark-surface-container/50 text-[11.5px]"
                                      >
                                        <td className="py-2 pl-12 pr-3.5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                          <span className="inline-flex items-center gap-1.5">
                                            <CornerDownRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                                            Ejecución {exec.index} de {task.ejecuciones.length}
                                          </span>
                                        </td>
                                        <td className="py-2 px-3" />
                                        <td className="py-2 px-3" />
                                        <td className="py-2 px-3 font-mono tabular-nums whitespace-nowrap text-light-on-surface dark:text-dark-on-surface">
                                          {exec.empezo}
                                        </td>
                                        <td className="py-2 px-3 font-mono text-light-on-surface-variant">
                                          {exec.termino}
                                        </td>
                                        <td className="py-2 px-3 font-mono tabular-nums whitespace-nowrap text-light-on-surface dark:text-dark-on-surface">
                                          {exec.rangoCarga}
                                        </td>
                                        <td className="py-2 px-3" />
                                        <td className="py-2 px-3.5 text-right">
                                          <span className="inline-block px-2 py-0.5 rounded-[6px] bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-mono text-[11px] font-medium text-light-title dark:text-dark-title tabular-nums">
                                            {exec.duracion}
                                          </span>
                                        </td>
                                      </tr>
                                    ))}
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

            {/* Footer Note + Pagination */}
            <div className="p-3 sm:px-4 border-t border-light-outline dark:border-dark-outline bg-light-surface-container/40 dark:bg-dark-surface-container/30 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <p className="flex items-start gap-2 max-w-2xl">
                <Info className="w-4 h-4 mt-0.5 text-navy dark:text-dark-primary shrink-0" aria-hidden="true" />
                <span>
                  Duración de una cuenta = su carga más lenta del rango; la de una tarea con varias ejecuciones = su ejecución más lenta. Una tarea que corrió varias veces trae una flecha para ver cada ejecución: salen todas las del día, también las fallidas («No exitoso») y las de otro rango («Otro rango»), que no cuentan en el rango.
                </span>
              </p>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <label className="inline-flex items-center gap-1.5">
                  <span>Filas por página</span>
                  <select
                    value={rowsPerPage}
                    onChange={(e) => {
                      setRowsPerPage(Number(e.target.value));
                      setPage(1);
                      setPageInput('1');
                    }}
                    className="min-h-[30px] px-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-title dark:text-dark-title"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                  </select>
                </label>

                <span className="font-mono tabular-nums">
                  Mostrando {filteredGroups.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1}–
                  {Math.min(safePage * rowsPerPage, filteredGroups.length)} de {filteredGroups.length}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => { setPage(1); setPageInput('1'); }}
                    aria-label="Primera página"
                    className="p-1.5 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant disabled:opacity-40"
                  >
                    <ChevronsLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => { const p = Math.max(1, safePage - 1); setPage(p); setPageInput(String(p)); }}
                    aria-label="Página anterior"
                    className="p-1.5 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <span className="ml-1">Página</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={pageInput}
                    onChange={(e) => setPageInput(e.target.value)}
                    aria-label="Número de página"
                    className="w-10 min-h-[30px] text-center rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs"
                  />
                  <span>de {totalPages}</span>
                  <button
                    type="button"
                    onClick={handleJump}
                    className="min-h-[30px] px-2.5 rounded-btn bg-navy text-white text-xs font-semibold hover:bg-navy-bright"
                  >
                    Ir
                  </button>
                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => { const p = Math.min(totalPages, safePage + 1); setPage(p); setPageInput(String(p)); }}
                    aria-label="Página siguiente"
                    className="p-1.5 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant disabled:opacity-40"
                  >
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => { setPage(totalPages); setPageInput(String(totalPages)); }}
                    aria-label="Última página"
                    className="p-1.5 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant disabled:opacity-40"
                  >
                    <ChevronsRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
