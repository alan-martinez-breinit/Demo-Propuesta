import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronUp,
  Info,
  Search,
  X,
} from 'lucide-react';

export interface BreakdownItem {
  name: string;
  exitosas: number;
  fallidas: number;
  pct: number;
}

const COLOR_SUCCESS = '#1e8e68';
const COLOR_FAILURE = '#c94a58';

const ALL_ACCOUNTS_DATA: BreakdownItem[] = [
  { name: 'Bours', exitosas: 10, fallidas: 14, pct: 41.7 },
  { name: 'Grupo CAR', exitosas: 7, fallidas: 8, pct: 46.7 },
  { name: 'HONDA TEC', exitosas: 13, fallidas: 13, pct: 50.0 },
  { name: 'Difrenosa', exitosas: 1, fallidas: 1, pct: 50.0 },
  { name: 'Autosur', exitosas: 18, fallidas: 16, pct: 52.9 },
  { name: 'Campechana', exitosas: 5, fallidas: 4, pct: 55.6 },
  { name: 'Chev del Rio', exitosas: 29, fallidas: 20, pct: 59.2 },
  { name: 'GRUPO Tersa', exitosas: 19, fallidas: 11, pct: 63.3 },
  { name: 'Cajeme', exitosas: 20, fallidas: 11, pct: 64.5 },
  { name: 'Grupo Rio', exitosas: 9, fallidas: 4, pct: 69.2 },
  { name: 'Plasencia', exitosas: 34, fallidas: 15, pct: 69.4 },
  { name: 'Carmen Motors', exitosas: 14, fallidas: 6, pct: 70.0 },
  { name: 'PEREGRINA', exitosas: 26, fallidas: 10, pct: 72.2 },
  { name: 'Charur', exitosas: 42, fallidas: 14, pct: 75.0 },
  { name: 'Grupo Dalton', exitosas: 28, fallidas: 9, pct: 75.7 },
  { name: 'Grupo Solana', exitosas: 19, fallidas: 6, pct: 76.0 },
  { name: 'Autoideal', exitosas: 23, fallidas: 7, pct: 76.7 },
  { name: 'Fame Motors', exitosas: 31, fallidas: 9, pct: 77.5 },
  { name: 'Gema Automotriz', exitosas: 18, fallidas: 5, pct: 78.3 },
  { name: 'Grupo Farrera', exitosas: 33, fallidas: 9, pct: 78.6 },
  { name: 'Alden', exitosas: 22, fallidas: 6, pct: 78.6 },
  { name: 'Grupo Herrera', exitosas: 27, fallidas: 7, pct: 79.4 },
  { name: 'Nissan Torres', exitosas: 24, fallidas: 6, pct: 80.0 },
  { name: 'Ford Zapata', exitosas: 20, fallidas: 5, pct: 80.0 },
  { name: 'Toyota Innova', exitosas: 29, fallidas: 7, pct: 80.6 },
  { name: 'Kia Nova', exitosas: 17, fallidas: 4, pct: 81.0 },
  { name: 'Mazda Premier', exitosas: 26, fallidas: 6, pct: 81.3 },
  { name: 'VW Central', exitosas: 35, fallidas: 8, pct: 81.4 },
  { name: 'Suzuki Norte', exitosas: 18, fallidas: 4, pct: 81.8 },
  { name: 'Hyundai Sur', exitosas: 23, fallidas: 5, pct: 82.1 },
  { name: 'Seat Laguna', exitosas: 19, fallidas: 4, pct: 82.6 },
  { name: 'Renault Bajío', exitosas: 25, fallidas: 5, pct: 83.3 },
  { name: 'Mitsubishi León', exitosas: 16, fallidas: 3, pct: 84.2 },
  { name: 'Honda Centro', exitosas: 31, fallidas: 5, pct: 86.1 },
  { name: 'Kumi Motors', exitosas: 28, fallidas: 4, pct: 87.5 },
  { name: 'Autoplaza', exitosas: 39, fallidas: 3, pct: 92.9 },
];

const SEED_CUBES: BreakdownItem[] = [
  { name: 'Carga Diaria', exitosas: 0, fallidas: 14, pct: 0.0 },
  { name: 'CRM', exitosas: 0, fallidas: 3, pct: 0.0 },
  { name: 'Casofin Seguros', exitosas: 0, fallidas: 2, pct: 0.0 },
  { name: 'Comisiones', exitosas: 0, fallidas: 2, pct: 0.0 },
  { name: 'Finanzas Sabana', exitosas: 0, fallidas: 2, pct: 0.0 },
  { name: 'Casofin Solicitudes', exitosas: 0, fallidas: 1, pct: 0.0 },
  { name: 'Comisiones Postventa', exitosas: 0, fallidas: 1, pct: 0.0 },
  { name: 'FRM_0E5BB788', exitosas: 0, fallidas: 1, pct: 0.0 },
  { name: 'FRM_1272CA31', exitosas: 0, fallidas: 1, pct: 0.0 },
  { name: 'FRM_7573DACF', exitosas: 0, fallidas: 1, pct: 0.0 },
  { name: 'FRM_89C1AB40', exitosas: 0, fallidas: 1, pct: 0.0 },
  { name: 'FRM_A442E109', exitosas: 0, fallidas: 1, pct: 0.0 },
  { name: 'Compras Vehículos', exitosas: 2, fallidas: 4, pct: 33.3 },
  { name: 'Casofin Fact y Cobr', exitosas: 1, fallidas: 2, pct: 33.3 },
  { name: 'Estadisticas Uso', exitosas: 2, fallidas: 3, pct: 40.0 },
  { name: 'F and I Fame', exitosas: 3, fallidas: 3, pct: 50.0 },
  { name: 'Finanzas Bancos Auxiliares', exitosas: 3, fallidas: 3, pct: 50.0 },
  { name: 'Retencion', exitosas: 4, fallidas: 4, pct: 50.0 },
  { name: 'Control Comercial', exitosas: 5, fallidas: 5, pct: 50.0 },
  { name: 'Ventas Vs Dias Inv Mayor', exitosas: 9, fallidas: 7, pct: 56.3 },
  { name: 'Compras Refacciones', exitosas: 4, fallidas: 3, pct: 57.1 },
  { name: 'Lealtad Predictivo', exitosas: 13, fallidas: 7, pct: 65.0 },
  { name: 'Finanzas Carteras', exitosas: 22, fallidas: 9, pct: 71.0 },
  { name: 'Finanzas Gastos', exitosas: 26, fallidas: 8, pct: 76.5 },
  { name: 'Inventario Refacciones', exitosas: 48, fallidas: 11, pct: 81.4 },
  { name: 'Ventas Llanteras', exitosas: 19, fallidas: 4, pct: 82.6 },
  { name: 'Pedido Sugerido', exitosas: 25, fallidas: 5, pct: 83.3 },
  { name: 'Flujo Efectivo', exitosas: 31, fallidas: 5, pct: 86.1 },
  { name: 'Venta Servicio', exitosas: 37, fallidas: 5, pct: 88.1 },
  { name: 'Finanzas', exitosas: 62, fallidas: 7, pct: 89.9 },
];

function buildAllCubes(totalCount: number): BreakdownItem[] {
  const result = [...SEED_CUBES];
  const prefixes = [
    'Análisis',
    'Auditoria',
    'Balance',
    'Cartera',
    'Citas',
    'Cobranza',
    'Comisiones',
    'Compras',
    'Costos',
    'Cuentas',
    'Facturación',
    'Garantías',
    'Inventario',
    'Margen',
    'Nomina',
    'Órdenes',
    'Postventa',
    'Presupuesto',
    'Refacciones',
    'Rentabilidad',
    'Seguimiento',
    'Servicio',
    'Taller',
    'Tesorería',
    'Ventas',
  ];
  const suffixes = ['Norte', 'Sur', 'Centro', 'Mayor', 'Menudeo', 'QBI', 'Diario', 'Mensual'];
  let idx = 0;
  while (result.length < totalCount) {
    const p = prefixes[idx % prefixes.length];
    const s = suffixes[Math.floor(idx / prefixes.length) % suffixes.length];
    const num = idx + 1;
    const fallidas = Math.max(0, 6 - (idx % 7));
    const exitosas = 12 + ((idx * 5) % 45);
    const pct = Number(((exitosas / (exitosas + fallidas)) * 100).toFixed(1));
    result.push({
      name: `${p} ${s} ${num}`,
      exitosas,
      fallidas,
      pct,
    });
    idx++;
  }
  return result.slice(0, totalCount);
}

function getRateColorClass(pct: number): string {
  if (pct >= 80) return 'text-[#187556] dark:text-emerald-400';
  if (pct >= 60) return 'text-light-title dark:text-dark-title';
  return 'text-[#b43c4b] dark:text-rose-400';
}

interface TopBreakdownModalProps {
  mode: 'cuentas' | 'cubos' | null;
  totalCount?: number;
  rangeText?: string;
  onSelectItem?: (name: string) => void;
  onClose: () => void;
}

export function TopBreakdownModal({
  mode,
  totalCount,
  rangeText = '27 Dic 2026, 20:00 a 28 Dic 2026',
  onSelectItem,
  onClose,
}: TopBreakdownModalProps) {
  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');

  useEffect(() => {
    if (!mode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, onClose]);

  const items = useMemo(() => {
    if (!mode) return [];
    if (mode === 'cuentas') return ALL_ACCOUNTS_DATA;
    return buildAllCubes(totalCount ?? 103);
  }, [mode, totalCount]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q ? items.filter((it) => it.name.toLowerCase().includes(q)) : items;
    return [...list].sort((a, b) => {
      if (a.pct !== b.pct) return sortAsc ? a.pct - b.pct : b.pct - a.pct;
      if (b.fallidas !== a.fallidas) return sortAsc ? b.fallidas - a.fallidas : a.fallidas - b.fallidas;
      return a.name.localeCompare(b.name);
    });
  }, [items, search, sortAsc]);

  if (!mode) return null;

  const isAccounts = mode === 'cuentas';
  const title = isAccounts
    ? `Todas las cuentas (${items.length})`
    : `Todos los cubos (${items.length})`;
  const colLabel = isAccounts ? 'Cuenta' : 'Cubo';
  const placeholder = isAccounts ? 'Buscar cuenta...' : 'Buscar cubo...';

  const totalPages = Math.max(1, Math.ceil(filtered.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage);

  const handleJump = () => {
    const parsed = parseInt(pageInput, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(1, Math.min(totalPages, parsed));
      setPage(clamped);
      setPageInput(String(clamped));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-dark-background/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="top-breakdown-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-modal overflow-hidden bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Unified Navy Header Band */}
        <header className="bg-panel text-white px-4 sm:px-6 py-3.5 sm:py-4 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2
              id="top-breakdown-title"
              className="font-title text-sm sm:text-base font-bold leading-snug"
            >
              {title}
            </h2>
            <p className="font-body text-[11.5px] sm:text-xs text-white/85 mt-0.5 leading-snug">
              Porcentaje de éxito ({rangeText}). Clic en «% de éxito» para cambiar el orden.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="inline-flex items-center justify-center min-h-[34px] min-w-[34px] rounded-btn bg-white/15 hover:bg-white/25 text-white transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        {/* Search & Quick Sort Bar */}
        <div className="px-3.5 sm:px-5 py-3 border-b border-light-outline dark:border-dark-outline flex flex-col sm:flex-row sm:items-center gap-2 shrink-0 bg-light-surface dark:bg-dark-surface">
          <div className="relative flex-1">
            <Search
              className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
                setPageInput('1');
              }}
              placeholder={placeholder}
              className="w-full min-h-[38px] pl-9 pr-3 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
            />
          </div>

          <button
            type="button"
            onClick={() => setSortAsc((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-[#0e3d73] dark:text-dark-title hover:border-light-primary transition-colors whitespace-nowrap shrink-0"
          >
            <span>Orden: {sortAsc ? 'Menor éxito' : 'Mayor éxito'}</span>
            {sortAsc ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto dca-scroll flex-1">
          {/* Mobile Native Card List */}
          <div className="sm:hidden divide-y divide-light-outline dark:divide-dark-outline">
            {pageRows.length === 0 ? (
              <div className="py-10 px-4 text-center text-xs text-light-on-surface-variant">
                Sin resultados para «{search}».
              </div>
            ) : (
              pageRows.map((row) => (
                <button
                  key={`m-${row.name}`}
                  type="button"
                  onClick={() => {
                    if (onSelectItem) {
                      onSelectItem(row.name);
                      onClose();
                    }
                  }}
                  className="w-full text-left p-3.5 flex flex-col gap-2 hover:bg-blue-50/70 dark:hover:bg-sky-950/30 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[13px] text-light-title dark:text-dark-title truncate">
                      {row.name}
                    </span>
                    <span
                      className={`font-mono text-xs font-bold tabular-nums shrink-0 ${getRateColorClass(
                        row.pct
                      )}`}
                    >
                      {row.pct.toFixed(1)}%
                    </span>
                  </div>
                  <div
                    className="w-full h-2 rounded-pill overflow-hidden flex"
                    style={{ backgroundColor: COLOR_FAILURE }}
                  >
                    <div
                      className="h-full transition-all duration-200"
                      style={{ width: `${row.pct}%`, backgroundColor: COLOR_SUCCESS }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span>
                      Exitosas:{' '}
                      <strong className="text-[#187556] dark:text-emerald-400">
                        {row.exitosas.toLocaleString('es-MX')}
                      </strong>
                    </span>
                    <span>
                      Fallidas:{' '}
                      <strong
                        className={
                          row.fallidas > 0
                            ? 'text-[#b43c4b] dark:text-rose-400'
                            : 'text-light-title dark:text-dark-title'
                        }
                      >
                        {row.fallidas.toLocaleString('es-MX')}
                      </strong>
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Desktop Clean Modern Table */}
          <table className="hidden sm:table w-full text-left border-collapse">
            <thead className="sticky top-0 z-10 bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline dark:border-dark-outline">
              <tr className="text-[11px] font-label font-bold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2.5 pl-5 pr-3 w-12 text-right">#</th>
                <th className="py-2.5 px-3">{colLabel}</th>
                <th className="py-2.5 px-3 w-56">Distribución</th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => setSortAsc((v) => !v)}
                    className="inline-flex items-center gap-1 hover:text-navy dark:hover:text-dark-primary transition-colors uppercase"
                  >
                    <span>% de éxito</span>
                    {sortAsc ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">Exitosas</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Fallidas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-xs">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-light-on-surface-variant">
                    Sin resultados para «{search}».
                  </td>
                </tr>
              ) : (
                pageRows.map((row, idx) => {
                  const rank = (safePage - 1) * rowsPerPage + idx + 1;
                  return (
                    <tr
                      key={row.name}
                      onClick={() => {
                        if (onSelectItem) {
                          onSelectItem(row.name);
                          onClose();
                        }
                      }}
                      className={`${
                        onSelectItem ? 'cursor-pointer' : ''
                      } hover:bg-blue-50/75 dark:hover:bg-sky-950/35 transition-colors`}
                    >
                      <td className="py-2.5 pl-5 pr-3 text-right font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                        {rank}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-light-title dark:text-dark-title">
                        {row.name}
                      </td>
                      <td className="py-2.5 px-3">
                        <div
                          className="w-full h-2 rounded-pill overflow-hidden flex"
                          style={{ backgroundColor: COLOR_FAILURE }}
                        >
                          <div
                            className="h-full transition-all duration-200"
                            style={{ width: `${row.pct}%`, backgroundColor: COLOR_SUCCESS }}
                          />
                        </div>
                      </td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono tabular-nums font-bold ${getRateColorClass(
                          row.pct
                        )}`}
                      >
                        {row.pct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-[#187556] dark:text-emerald-400">
                        {row.exitosas.toLocaleString('es-MX')}
                      </td>
                      <td
                        className={`py-2.5 pl-3 pr-5 text-right font-mono tabular-nums font-semibold ${
                          row.fallidas > 0
                            ? 'text-[#b43c4b] dark:text-rose-400'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {row.fallidas.toLocaleString('es-MX')}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Note + Pagination */}
        <footer className="px-3.5 sm:px-5 py-3 border-t border-light-outline dark:border-dark-outline bg-light-surface-container/40 dark:bg-dark-surface-container/30 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
          <p className="flex items-start gap-2 max-w-md">
            <Info className="w-3.5 h-3.5 mt-0.5 text-navy dark:text-dark-primary shrink-0" aria-hidden="true" />
            <span>
              Ordenado por porcentaje de éxito: exitosas entre el total de tareas terminadas.
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="inline-flex items-center gap-1.5">
              <span>Filas</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setPage(1);
                  setPageInput('1');
                }}
                className="min-h-[30px] px-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-title dark:text-dark-title"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </label>

            <span className="font-mono tabular-nums">
              {filtered.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1}–
              {Math.min(safePage * rowsPerPage, filtered.length)} de {filtered.length}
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
        </footer>
      </div>
    </div>
  );
}
