import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CornerDownRight,
  Info,
} from 'lucide-react';
import {
  COMPARATIVO_ACCOUNTS,
  COMPARATIVO_DATES,
  COMPARATIVO_KPIS,
  COMPARATIVO_TOTAL_STATUS,
  COMPARATIVO_TOTAL_TIMES,
  ComparativoAccountRow,
  ComparativoCubeRow,
  formatDurationMinutes,
  formatVarPct,
  formatVarPp,
} from '../data/comparativoData';
import { ComparativoCubeModal } from './ComparativoModals';

type ComparativoTab = 'estatus' | 'tiempos';
type SortDir = 'desc' | 'asc' | null;

type SortField =
  | 'diaFallidas'
  | 'diaExito'
  | 'acumFallidas'
  | 'acumExito'
  | 'm1DiaFallidas'
  | 'm1DiaExito'
  | 'cantidadTareas'
  | 'exitosasMin'
  | 'fallidasMin'
  | 'promedioHoras';

function varColorClass(val: number | null | undefined, lowerIsBetter: boolean): string {
  if (val === null || val === undefined || val === 0) {
    return 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
  }
  const isGood = lowerIsBetter ? val < 0 : val > 0;
  return isGood
    ? 'text-[#187556] dark:text-emerald-400'
    : 'text-[#b43c4b] dark:text-rose-400';
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active || !dir) {
    return <ArrowUpDown className="w-3 h-3 opacity-55 shrink-0" aria-hidden="true" />;
  }
  return dir === 'desc' ? (
    <ArrowDown className="w-3 h-3 shrink-0" aria-hidden="true" />
  ) : (
    <ArrowUp className="w-3 h-3 shrink-0" aria-hidden="true" />
  );
}

function getSortValue(row: ComparativoAccountRow, field: SortField): number {
  switch (field) {
    case 'diaFallidas':
      return row.status.actual.diaFallidas ?? 0;
    case 'diaExito':
      return row.status.actual.diaExito;
    case 'acumFallidas':
      return row.status.actual.acumFallidas ?? 0;
    case 'acumExito':
      return row.status.actual.acumExito;
    case 'm1DiaFallidas':
      return row.status.m1.diaFallidas ?? 0;
    case 'm1DiaExito':
      return row.status.m1.diaExito;
    case 'cantidadTareas':
      return row.times.actual.cantidadTareas;
    case 'exitosasMin':
      return row.times.actual.exitosasMin;
    case 'fallidasMin':
      return row.times.actual.fallidasMin;
    case 'promedioHoras':
      return row.times.actual.promedioHoras;
  }
}

interface ComparativoViewProps {
  dateKey: string;
}

export function ComparativoView({ dateKey }: ComparativoViewProps) {
  const [activeTab, setActiveTab] = useState<ComparativoTab>('estatus');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>(null);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);
  const [selectedCubeModal, setSelectedCubeModal] = useState<{
    accountName: string;
    cube: ComparativoCubeRow;
  } | null>(null);

  const selectedDate =
    COMPARATIVO_DATES.find((d) => d.value === dateKey) ?? COMPARATIVO_DATES[0];

  const handleSort = (field: SortField) => {
    if (sortField !== field) {
      setSortField(field);
      setSortDir('desc');
      return;
    }
    if (sortDir === 'desc') {
      setSortDir('asc');
    } else {
      setSortField(null);
      setSortDir(null);
    }
  };

  const sortedAccounts = useMemo(() => {
    const base = [...COMPARATIVO_ACCOUNTS];
    if (!sortField || !sortDir) return base;
    base.sort((a, b) => {
      const av = getSortValue(a, sortField);
      const bv = getSortValue(b, sortField);
      return sortDir === 'desc' ? bv - av : av - bv;
    });
    return base;
  }, [sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedAccounts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedAccounts = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedAccounts.slice(start, start + pageSize);
  }, [sortedAccounts, safePage, pageSize]);

  const allExpanded =
    pagedAccounts.length > 0 && pagedAccounts.every((acc) => expandedIds[acc.id]);

  const toggleExpandAll = () => {
    if (allExpanded) {
      setExpandedIds({});
    } else {
      const next: Record<string, boolean> = {};
      pagedAccounts.forEach((acc) => {
        next[acc.id] = true;
      });
      setExpandedIds(next);
    }
  };

  const toggleAccount = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const kpis = [
    {
      label: 'TASA DE ÉXITO',
      value: COMPARATIVO_KPIS.tasaExito.value,
      delta: COMPARATIVO_KPIS.tasaExito.delta,
      deltaColor: 'text-[#b43c4b] dark:text-rose-400',
    },
    {
      label: 'TOTAL TAREAS',
      value: COMPARATIVO_KPIS.totalTareas.value,
      delta: COMPARATIVO_KPIS.totalTareas.delta,
      deltaColor: 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
    },
    {
      label: 'TOTAL EJECUCIONES',
      value: COMPARATIVO_KPIS.totalEjecuciones.value,
      delta: COMPARATIVO_KPIS.totalEjecuciones.delta,
      deltaColor: 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
    },
    {
      label: 'EXITOSAS',
      value: COMPARATIVO_KPIS.exitosas.value,
      delta: COMPARATIVO_KPIS.exitosas.delta,
      deltaColor: 'text-[#b43c4b] dark:text-rose-400',
    },
    {
      label: 'FALLIDAS',
      value: COMPARATIVO_KPIS.fallidas.value,
      delta: COMPARATIVO_KPIS.fallidas.delta,
      deltaColor: 'text-[#187556] dark:text-emerald-400',
    },
  ];

  const renderEstatusHeader = () => (
    <thead className="text-[10.5px] font-label font-semibold">
      {/* Row 1: Period groups */}
      <tr className="bg-panel text-white">
        <th
          rowSpan={3}
          className="sticky left-0 z-20 bg-panel py-2.5 pl-4 pr-3 text-left border-r border-white/15 min-w-[215px]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[11px] uppercase tracking-wider whitespace-nowrap">
              Cuenta / Cubo
            </span>
            <button
              type="button"
              onClick={toggleExpandAll}
              className="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 text-[10px] font-semibold text-white whitespace-nowrap transition-colors"
            >
              {allExpanded ? 'Contraer' : 'Expandir todas'}
            </button>
          </div>
        </th>
        <th colSpan={4} className="py-2 px-2 text-center border-r border-white/15">
          <div className="font-bold text-[11px]">Mes Actual</div>
          <div className="font-normal text-[10px] text-white/75">{selectedDate.monthName}</div>
        </th>
        <th colSpan={8} className="py-2 px-2 text-center border-r border-white/15">
          <div className="font-bold text-[11px]">Hace 1 mes</div>
          <div className="font-normal text-[10px] text-white/75">{selectedDate.m1Label}</div>
        </th>
        <th colSpan={8} className="py-2 px-2 text-center">
          <div className="font-bold text-[11px]">Hace 2 meses</div>
          <div className="font-normal text-[10px] text-white/75">{selectedDate.m2Label}</div>
        </th>
      </tr>

      {/* Row 2: Del día / Acumulado */}
      <tr className="bg-[#144a8a] dark:bg-panel-bright text-white border-t border-white/15">
        <th colSpan={2} className="py-1.5 px-2 text-center border-r border-white/15">
          Del día
        </th>
        <th colSpan={2} className="py-1.5 px-2 text-center border-r border-white/15">
          Acumulado (01 a {selectedDate.dayNum})
        </th>
        <th colSpan={4} className="py-1.5 px-2 text-center border-r border-white/15">
          Del día
        </th>
        <th colSpan={4} className="py-1.5 px-2 text-center border-r border-white/15">
          Acumulado (01 a {selectedDate.dayNum})
        </th>
        <th colSpan={4} className="py-1.5 px-2 text-center border-r border-white/15">
          Del día
        </th>
        <th colSpan={4} className="py-1.5 px-2 text-center">
          Acumulado (01 a {selectedDate.dayNum})
        </th>
      </tr>

      {/* Row 3: Metric headers */}
      <tr className="bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-b border-light-outline dark:border-dark-outline text-[10px] uppercase tracking-wide">
        <th className="py-1.5 px-2 text-right whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleSort('diaFallidas')}
            className="inline-flex items-center gap-1 hover:text-navy dark:hover:text-dark-title"
          >
            Fallidas <SortIcon active={sortField === 'diaFallidas'} dir={sortDir} />
          </button>
        </th>
        <th className="py-1.5 px-2 text-right border-r border-light-outline dark:border-dark-outline whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleSort('diaExito')}
            className="inline-flex items-center gap-1 hover:text-navy dark:hover:text-dark-title"
          >
            Éxito % <SortIcon active={sortField === 'diaExito'} dir={sortDir} />
          </button>
        </th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleSort('acumFallidas')}
            className="inline-flex items-center gap-1 hover:text-navy dark:hover:text-dark-title"
          >
            Fallidas <SortIcon active={sortField === 'acumFallidas'} dir={sortDir} />
          </button>
        </th>
        <th className="py-1.5 px-2 text-right border-r border-light-outline dark:border-dark-outline whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleSort('acumExito')}
            className="inline-flex items-center gap-1 hover:text-navy dark:hover:text-dark-title"
          >
            Éxito % <SortIcon active={sortField === 'acumExito'} dir={sortDir} />
          </button>
        </th>

        {/* M1 */}
        <th className="py-1.5 px-2 text-right whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleSort('m1DiaFallidas')}
            className="inline-flex items-center gap-1 hover:text-navy dark:hover:text-dark-title"
          >
            Fallidas <SortIcon active={sortField === 'm1DiaFallidas'} dir={sortDir} />
          </button>
        </th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Var</th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleSort('m1DiaExito')}
            className="inline-flex items-center gap-1 hover:text-navy dark:hover:text-dark-title"
          >
            Éxito % <SortIcon active={sortField === 'm1DiaExito'} dir={sortDir} />
          </button>
        </th>
        <th className="py-1.5 px-2 text-right border-r border-light-outline dark:border-dark-outline whitespace-nowrap">
          Var
        </th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Fallidas</th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Var</th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Éxito %</th>
        <th className="py-1.5 px-2 text-right border-r border-light-outline dark:border-dark-outline whitespace-nowrap">
          Var
        </th>

        {/* M2 */}
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Fallidas</th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Var</th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Éxito %</th>
        <th className="py-1.5 px-2 text-right border-r border-light-outline dark:border-dark-outline whitespace-nowrap">
          Var
        </th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Fallidas</th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Var</th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Éxito %</th>
        <th className="py-1.5 pr-4 pl-2 text-right whitespace-nowrap">Var</th>
      </tr>
    </thead>
  );

  const renderTiemposHeader = () => (
    <thead className="text-[10.5px] font-label font-semibold">
      <tr className="bg-panel text-white">
        <th
          rowSpan={3}
          className="sticky left-0 z-20 bg-panel py-2.5 pl-4 pr-3 text-left border-r border-white/15 min-w-[215px]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[11px] uppercase tracking-wider whitespace-nowrap">
              Cuenta / Cubo
            </span>
            <button
              type="button"
              onClick={toggleExpandAll}
              className="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 text-[10px] font-semibold text-white whitespace-nowrap transition-colors"
            >
              {allExpanded ? 'Contraer' : 'Expandir todas'}
            </button>
          </div>
        </th>
        <th colSpan={4} className="py-2 px-2 text-center border-r border-white/15">
          <div className="font-bold text-[11px]">Mes Actual</div>
          <div className="font-normal text-[10px] text-white/75">{selectedDate.monthName}</div>
        </th>
        <th colSpan={6} className="py-2 px-2 text-center border-r border-white/15">
          <div className="font-bold text-[11px]">Hace 1 mes</div>
          <div className="font-normal text-[10px] text-white/75">{selectedDate.m1Label}</div>
        </th>
        <th colSpan={6} className="py-2 px-2 text-center">
          <div className="font-bold text-[11px]">Hace 2 meses</div>
          <div className="font-normal text-[10px] text-white/75">{selectedDate.m2Label}</div>
        </th>
      </tr>

      <tr className="bg-[#144a8a] dark:bg-panel-bright text-white border-t border-white/15">
        <th rowSpan={2} className="py-1.5 px-2.5 text-right border-r border-white/15 whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleSort('cantidadTareas')}
            className="inline-flex items-center gap-1 hover:text-white/80"
          >
            Tareas <SortIcon active={sortField === 'cantidadTareas'} dir={sortDir} />
          </button>
        </th>
        <th colSpan={2} className="py-1.5 px-2 text-center border-r border-white/15">
          Tiempo de Carga
        </th>
        <th rowSpan={2} className="py-1.5 px-2.5 text-right border-r border-white/15 whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleSort('promedioHoras')}
            className="inline-flex items-center gap-1 hover:text-white/80"
          >
            Prom. h <SortIcon active={sortField === 'promedioHoras'} dir={sortDir} />
          </button>
        </th>

        <th rowSpan={2} className="py-1.5 px-2.5 text-right border-r border-white/15 whitespace-nowrap">
          Tareas
        </th>
        <th colSpan={4} className="py-1.5 px-2 text-center border-r border-white/15">
          Tiempo de Carga
        </th>
        <th rowSpan={2} className="py-1.5 px-2.5 text-right border-r border-white/15 whitespace-nowrap">
          Prom. h
        </th>

        <th rowSpan={2} className="py-1.5 px-2.5 text-right border-r border-white/15 whitespace-nowrap">
          Tareas
        </th>
        <th colSpan={4} className="py-1.5 px-2 text-center border-r border-white/15">
          Tiempo de Carga
        </th>
        <th rowSpan={2} className="py-1.5 pr-4 pl-2.5 text-right whitespace-nowrap">
          Prom. h
        </th>
      </tr>

      <tr className="bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border-b border-light-outline dark:border-dark-outline text-[10px] uppercase tracking-wide">
        <th className="py-1.5 px-2.5 text-right whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleSort('exitosasMin')}
            className="inline-flex items-center gap-1 hover:text-navy dark:hover:text-dark-title"
          >
            Exitosas <SortIcon active={sortField === 'exitosasMin'} dir={sortDir} />
          </button>
        </th>
        <th className="py-1.5 px-2.5 text-right border-r border-light-outline dark:border-dark-outline whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleSort('fallidasMin')}
            className="inline-flex items-center gap-1 hover:text-navy dark:hover:text-dark-title"
          >
            Fallidas <SortIcon active={sortField === 'fallidasMin'} dir={sortDir} />
          </button>
        </th>

        <th className="py-1.5 px-2.5 text-right whitespace-nowrap">Exitosas</th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Var</th>
        <th className="py-1.5 px-2.5 text-right whitespace-nowrap">Fallidas</th>
        <th className="py-1.5 px-2 text-right border-r border-light-outline dark:border-dark-outline whitespace-nowrap">
          Var
        </th>

        <th className="py-1.5 px-2.5 text-right whitespace-nowrap">Exitosas</th>
        <th className="py-1.5 px-2 text-right whitespace-nowrap">Var</th>
        <th className="py-1.5 px-2.5 text-right whitespace-nowrap">Fallidas</th>
        <th className="py-1.5 px-2 text-right border-r border-light-outline dark:border-dark-outline whitespace-nowrap">
          Var
        </th>
      </tr>
    </thead>
  );

  const renderEstatusCells = (
    data: ComparativoAccountRow['status'],
    isTotal = false
  ) => (
    <>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap ${isTotal ? 'font-bold' : ''}`}>
        {data.actual.diaFallidas === null ? '—' : data.actual.diaFallidas.toLocaleString('en-US')}
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap ${isTotal ? 'font-bold' : ''}`}>
        {data.actual.diaExito.toFixed(1)}%
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap ${isTotal ? 'font-bold' : ''}`}>
        {data.actual.acumFallidas === null ? '—' : data.actual.acumFallidas.toLocaleString('en-US')}
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap ${isTotal ? 'font-bold' : ''}`}>
        {data.actual.acumExito.toFixed(1)}%
      </td>

      {/* M1 */}
      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
        {data.m1.diaFallidas === null ? '—' : data.m1.diaFallidas.toLocaleString('en-US')}
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap font-semibold ${varColorClass(data.m1.diaFallidasVar, true)}`}>
        {formatVarPct(data.m1.diaFallidasVar)}
      </td>
      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
        {data.m1.diaExito.toFixed(1)}%
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap font-semibold ${varColorClass(data.m1.diaExitoVar, false)}`}>
        {formatVarPp(data.m1.diaExitoVar)}
      </td>
      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
        {data.m1.acumFallidas === null ? '—' : data.m1.acumFallidas.toLocaleString('en-US')}
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap font-semibold ${varColorClass(data.m1.acumFallidasVar, true)}`}>
        {formatVarPct(data.m1.acumFallidasVar)}
      </td>
      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
        {data.m1.acumExito.toFixed(1)}%
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap font-semibold ${varColorClass(data.m1.acumExitoVar, false)}`}>
        {formatVarPp(data.m1.acumExitoVar)}
      </td>

      {/* M2 */}
      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
        {data.m2.diaFallidas === null ? '—' : data.m2.diaFallidas.toLocaleString('en-US')}
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap font-semibold ${varColorClass(data.m2.diaFallidasVar, true)}`}>
        {formatVarPct(data.m2.diaFallidasVar)}
      </td>
      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
        {data.m2.diaExito.toFixed(1)}%
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap font-semibold ${varColorClass(data.m2.diaExitoVar, false)}`}>
        {formatVarPp(data.m2.diaExitoVar)}
      </td>
      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
        {data.m2.acumFallidas === null ? '—' : data.m2.acumFallidas.toLocaleString('en-US')}
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap font-semibold ${varColorClass(data.m2.acumFallidasVar, true)}`}>
        {formatVarPct(data.m2.acumFallidasVar)}
      </td>
      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
        {data.m2.acumExito.toFixed(1)}%
      </td>
      <td className={`py-2.5 pr-4 pl-2 text-right font-mono tabular-nums whitespace-nowrap font-semibold ${varColorClass(data.m2.acumExitoVar, false)}`}>
        {formatVarPp(data.m2.acumExitoVar)}
      </td>
    </>
  );

  const renderTiemposCells = (
    data: ComparativoAccountRow['times'],
    isTotal = false
  ) => (
    <>
      <td className={`py-2.5 px-2.5 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap ${isTotal ? 'font-bold' : ''}`}>
        {data.actual.cantidadTareas.toLocaleString('en-US')}
      </td>
      <td className={`py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap ${isTotal ? 'font-bold' : ''}`}>
        {formatDurationMinutes(data.actual.exitosasMin)}
      </td>
      <td className={`py-2.5 px-2.5 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap ${isTotal ? 'font-bold' : ''}`}>
        {formatDurationMinutes(data.actual.fallidasMin)}
      </td>
      <td className={`py-2.5 px-2.5 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap ${isTotal ? 'font-bold' : ''}`}>
        {data.actual.promedioHoras.toFixed(1)} h
      </td>

      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap">
        {data.m1.cantidadTareas.toLocaleString('en-US')}
      </td>
      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
        {formatDurationMinutes(data.m1.exitosasMin)}
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap font-semibold ${varColorClass(data.m1.exitosasVar, true)}`}>
        {formatVarPct(data.m1.exitosasVar)}
      </td>
      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
        {formatDurationMinutes(data.m1.fallidasMin)}
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap font-semibold ${varColorClass(data.m1.fallidasVar, true)}`}>
        {formatVarPct(data.m1.fallidasVar)}
      </td>
      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap">
        {data.m1.promedioHoras.toFixed(1)} h
      </td>

      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap">
        {data.m2.cantidadTareas.toLocaleString('en-US')}
      </td>
      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
        {formatDurationMinutes(data.m2.exitosasMin)}
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap font-semibold ${varColorClass(data.m2.exitosasVar, true)}`}>
        {formatVarPct(data.m2.exitosasVar)}
      </td>
      <td className="py-2.5 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
        {formatDurationMinutes(data.m2.fallidasMin)}
      </td>
      <td className={`py-2.5 px-2 text-right font-mono tabular-nums border-r border-light-outline dark:border-dark-outline whitespace-nowrap font-semibold ${varColorClass(data.m2.fallidasVar, true)}`}>
        {formatVarPct(data.m2.fallidasVar)}
      </td>
      <td className="py-2.5 pr-4 pl-2.5 text-right font-mono tabular-nums whitespace-nowrap">
        {data.m2.promedioHoras.toFixed(1)} h
      </td>
    </>
  );

  return (
    <div className="flex flex-col gap-3">
      {/* Compact context line */}
      <p className="text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-snug px-0.5">
        <strong className="text-light-title dark:text-dark-title">Hoy</strong> ({selectedDate.label}) contra{' '}
        <strong className="text-light-title dark:text-dark-title">el mismo día de hace 1 mes</strong> ({selectedDate.m1Label}): total de un solo día contra otro día, <span className="font-medium">no acumulado del mes</span>.
      </p>

      {/* Unified Card 1: Compressed KPI Summary Strip */}
      <article data-guia="comparativo-resumen" className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
        <div className="bg-panel text-white px-3.5 py-1.5 sm:px-4 sm:py-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-[13px] font-bold leading-snug">
            Resumen comparativo del día
          </h2>
          <span className="font-mono text-[10.5px] text-white/85 tabular-nums">
            vs Hace 1 mes · {selectedDate.m1Label}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-x divide-y lg:divide-y-0 divide-light-outline dark:divide-dark-outline">
          {kpis.map((kpi, idx) => (
            <div
              key={kpi.label}
              className={`px-3 py-2 sm:px-3.5 sm:py-2.5 flex flex-col gap-0.5 min-w-0 ${
                idx === 4 ? 'col-span-2 sm:col-span-1' : ''
              }`}
            >
              <span className="font-label text-[9.5px] font-bold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                {kpi.label}
              </span>
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <span className="font-title text-lg font-bold text-light-title dark:text-dark-title tabular-nums leading-tight">
                  {kpi.value}
                </span>
                <span className={`font-mono text-[10.5px] font-semibold tabular-nums whitespace-nowrap ${kpi.deltaColor}`}>
                  {kpi.delta}
                </span>
              </div>
            </div>
          ))}
        </div>
      </article>

      {/* Unified Card 2: Detalle por cuenta y cubo */}
      <article data-guia="comparativo-detalle" className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
        <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="font-title text-sm font-bold leading-snug">
              Detalle por cuenta y cubo
            </h2>
            <p className="font-body text-[11.5px] text-white/80 mt-0.5 leading-snug">
              {activeTab === 'estatus'
                ? 'Tareas, fallidas y tasa de éxito de cada período. Clic en una cuenta para ver sus cubos y en un cubo para su detalle.'
                : `Tareas corridas y tiempo de carga del día; el promedio de horas abarca del 01 al ${selectedDate.dayNum}. Clic en una cuenta para ver sus cubos.`}
            </p>
          </div>

          <div
            className="inline-grid grid-cols-2 p-1 rounded-btn bg-white/15 shrink-0 self-start sm:self-auto"
            role="tablist"
            aria-label="Modo de tabla comparativa"
          >
            {(
              [
                ['estatus', 'Estatus'],
                ['tiempos', 'Tiempos'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => {
                  setActiveTab(key);
                  setSortField(null);
                  setSortDir(null);
                }}
                className={`px-3.5 py-1 rounded-[6px] font-label text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === key
                    ? 'bg-white text-navy shadow-sm dark:bg-navy dark:text-white'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile complete comparison cards (100% parity with desktop) */}
        <div className="md:hidden">
          <div className="px-3 py-2 bg-light-surface-container/45 dark:bg-dark-surface-container/35 border-b border-light-outline dark:border-dark-outline flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {selectedDate.monthName} · {selectedDate.m1Label} · {selectedDate.m2Label}
            </span>
            <button
              type="button"
              onClick={toggleExpandAll}
              className="shrink-0 px-2.5 py-1 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-[10.5px] font-semibold text-navy dark:text-dark-primary whitespace-nowrap"
            >
              {allExpanded ? 'Contraer' : 'Expandir todas'}
            </button>
          </div>

          {(() => {
            const renderMobileMetrics = (
              statusData: ComparativoAccountRow['status'],
              timesData: ComparativoAccountRow['times']
            ) => {
              if (activeTab === 'estatus') {
                const sections = [
                  {
                    title: 'Del día',
                    rows: [
                      {
                        label: 'Mes actual',
                        fallidas: statusData.actual.diaFallidas,
                        fallidasVar: undefined,
                        exito: statusData.actual.diaExito,
                        exitoVar: undefined,
                      },
                      {
                        label: 'Hace 1 mes',
                        fallidas: statusData.m1.diaFallidas,
                        fallidasVar: statusData.m1.diaFallidasVar,
                        exito: statusData.m1.diaExito,
                        exitoVar: statusData.m1.diaExitoVar,
                      },
                      {
                        label: 'Hace 2 meses',
                        fallidas: statusData.m2.diaFallidas,
                        fallidasVar: statusData.m2.diaFallidasVar,
                        exito: statusData.m2.diaExito,
                        exitoVar: statusData.m2.diaExitoVar,
                      },
                    ],
                  },
                  {
                    title: `Acumulado (01 a ${selectedDate.dayNum})`,
                    rows: [
                      {
                        label: 'Mes actual',
                        fallidas: statusData.actual.acumFallidas,
                        fallidasVar: undefined,
                        exito: statusData.actual.acumExito,
                        exitoVar: undefined,
                      },
                      {
                        label: 'Hace 1 mes',
                        fallidas: statusData.m1.acumFallidas,
                        fallidasVar: statusData.m1.acumFallidasVar,
                        exito: statusData.m1.acumExito,
                        exitoVar: statusData.m1.acumExitoVar,
                      },
                      {
                        label: 'Hace 2 meses',
                        fallidas: statusData.m2.acumFallidas,
                        fallidasVar: statusData.m2.acumFallidasVar,
                        exito: statusData.m2.acumExito,
                        exitoVar: statusData.m2.acumExitoVar,
                      },
                    ],
                  },
                ];

                return (
                  <div className="flex flex-col gap-2">
                    {sections.map((section) => (
                      <div
                        key={section.title}
                        className="rounded-btn border border-light-outline/80 dark:border-dark-outline overflow-hidden"
                      >
                        <div className="grid grid-cols-[90px_1fr_1fr] px-2.5 py-1 bg-light-surface-container/60 dark:bg-dark-surface-container/60 border-b border-light-outline/70 dark:border-dark-outline font-label text-[9.5px] font-bold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          <span className="truncate">{section.title}</span>
                          <span className="text-right">Fallidas</span>
                          <span className="text-right">Éxito %</span>
                        </div>
                        <div className="divide-y divide-light-outline/50 dark:divide-dark-outline/50 bg-light-surface dark:bg-dark-surface">
                          {section.rows.map((r, rIdx) => (
                            <div
                              key={r.label}
                              className={`grid grid-cols-[90px_1fr_1fr] items-baseline px-2.5 py-1.5 text-[11px] font-mono tabular-nums gap-1 ${
                                rIdx === 0 ? 'font-semibold text-light-title dark:text-dark-title' : 'text-light-on-surface dark:text-dark-on-surface'
                              }`}
                            >
                              <span className="font-body text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                                {r.label}
                              </span>
                              <span className="text-right leading-tight">
                                <span className="font-semibold">
                                  {r.fallidas === null ? '—' : r.fallidas.toLocaleString('en-US')}
                                </span>
                                {rIdx > 0 && (
                                  <span
                                    className={`block text-[9.5px] font-semibold ${varColorClass(
                                      r.fallidasVar,
                                      true
                                    )}`}
                                  >
                                    {formatVarPct(r.fallidasVar)}
                                  </span>
                                )}
                              </span>
                              <span className="text-right leading-tight">
                                <span className="font-semibold">{r.exito.toFixed(1)}%</span>
                                {rIdx > 0 && (
                                  <span
                                    className={`block text-[9.5px] font-semibold ${varColorClass(
                                      r.exitoVar,
                                      false
                                    )}`}
                                  >
                                    {formatVarPp(r.exitoVar)}
                                  </span>
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              }

              const timePeriods = [
                {
                  label: 'Mes actual',
                  tasks: timesData.actual.cantidadTareas,
                  ok: timesData.actual.exitosasMin,
                  okVar: undefined,
                  fail: timesData.actual.fallidasMin,
                  failVar: undefined,
                  avg: timesData.actual.promedioHoras,
                },
                {
                  label: 'Hace 1 mes',
                  tasks: timesData.m1.cantidadTareas,
                  ok: timesData.m1.exitosasMin,
                  okVar: timesData.m1.exitosasVar,
                  fail: timesData.m1.fallidasMin,
                  failVar: timesData.m1.fallidasVar,
                  avg: timesData.m1.promedioHoras,
                },
                {
                  label: 'Hace 2 meses',
                  tasks: timesData.m2.cantidadTareas,
                  ok: timesData.m2.exitosasMin,
                  okVar: timesData.m2.exitosasVar,
                  fail: timesData.m2.fallidasMin,
                  failVar: timesData.m2.fallidasVar,
                  avg: timesData.m2.promedioHoras,
                },
              ];

              return (
                <div className="rounded-btn border border-light-outline/80 dark:border-dark-outline overflow-hidden divide-y divide-light-outline/60 dark:divide-dark-outline/60 bg-light-surface dark:bg-dark-surface">
                  {timePeriods.map((p, pIdx) => (
                    <div key={p.label} className="px-2.5 py-2 flex flex-col gap-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-body text-[10.5px] font-bold text-navy dark:text-dark-primary">
                          {p.label}
                        </span>
                        <span className="font-mono text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {p.tasks.toLocaleString('en-US')} tareas · Prom.{' '}
                          <strong className="text-light-title dark:text-dark-title">
                            {p.avg.toFixed(1)} h
                          </strong>
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono tabular-nums">
                        <div>
                          <span className="block font-label text-[9px] uppercase tracking-wide text-light-on-surface-variant">
                            Exitosas
                          </span>
                          <span className="font-semibold text-light-title dark:text-dark-title">
                            {formatDurationMinutes(p.ok)}
                          </span>
                          {pIdx > 0 && (
                            <span
                              className={`ml-1.5 text-[9.5px] font-semibold ${varColorClass(
                                p.okVar,
                                true
                              )}`}
                            >
                              {formatVarPct(p.okVar)}
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="block font-label text-[9px] uppercase tracking-wide text-light-on-surface-variant">
                            Fallidas / no ejec.
                          </span>
                          <span className="font-semibold text-light-title dark:text-dark-title">
                            {formatDurationMinutes(p.fail)}
                          </span>
                          {pIdx > 0 && (
                            <span
                              className={`ml-1.5 text-[9.5px] font-semibold ${varColorClass(
                                p.failVar,
                                true
                              )}`}
                            >
                              {formatVarPct(p.failVar)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            };

            return (
              <div className="divide-y divide-light-outline dark:divide-dark-outline">
                {/* Mobile Total Card */}
                <div className="p-3 bg-light-surface-container/35 dark:bg-dark-surface-container/25 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-[13px] font-bold text-light-title dark:text-dark-title">
                      Total ({sortedAccounts.length} cuentas)
                    </span>
                    <span className="font-label text-[10px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                      {activeTab === 'estatus' ? 'Estatus' : 'Tiempos'}
                    </span>
                  </div>
                  {renderMobileMetrics(COMPARATIVO_TOTAL_STATUS, COMPARATIVO_TOTAL_TIMES)}
                </div>

                {/* Mobile Account + Nested Cube Cards */}
                {pagedAccounts.map((acc) => {
                  const isOpen = !!expandedIds[acc.id];
                  return (
                    <div key={`m-${acc.id}`} className="bg-light-surface dark:bg-dark-surface">
                      <div className="p-3 flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => toggleAccount(acc.id)}
                          className="w-full flex items-center justify-between gap-2 text-left"
                        >
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <span className="w-5 h-5 rounded bg-info-container/80 dark:bg-dark-surface-container flex items-center justify-center text-navy dark:text-dark-primary shrink-0">
                              {isOpen ? (
                                <ChevronDown className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5" />
                              )}
                            </span>
                            <span className="font-semibold text-[13px] text-navy dark:text-dark-primary truncate">
                              {acc.name}
                            </span>
                            <span className="font-mono text-[11px] text-light-on-surface-variant">
                              ({acc.cubeCount})
                            </span>
                          </span>
                          <span className="font-label text-[10.5px] font-semibold text-navy dark:text-dark-primary shrink-0">
                            {isOpen ? 'Ocultar cubos' : 'Ver cubos'}
                          </span>
                        </button>

                        {renderMobileMetrics(acc.status, acc.times)}
                      </div>

                      {isOpen && (
                        <div className="border-t border-light-outline dark:border-dark-outline bg-slate-50/80 dark:bg-dark-surface-container/30 divide-y divide-light-outline/70 dark:divide-dark-outline/70">
                          {acc.cubes.map((cube) => (
                            <div key={`m-${cube.id}`} className="p-3 pl-5 flex flex-col gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedCubeModal({ accountName: acc.name, cube })}
                                className="w-full flex items-center justify-between gap-2 text-left"
                              >
                                <span className="inline-flex items-center gap-1.5 min-w-0">
                                  <CornerDownRight className="w-3.5 h-3.5 text-light-on-surface-variant shrink-0" />
                                  <span className="text-xs font-bold text-light-title dark:text-dark-title truncate">
                                    {cube.name}
                                  </span>
                                </span>
                                <span className="font-label text-[10.5px] font-semibold text-navy dark:text-dark-primary whitespace-nowrap shrink-0">
                                  Ver tareas →
                                </span>
                              </button>
                              {renderMobileMetrics(cube.status, cube.times)}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>

        {/* Desktop multi-level grouped table */}
        <div className="hidden md:block overflow-x-auto dca-scroll">
          <table className="w-full border-collapse text-xs">
            {activeTab === 'estatus' ? renderEstatusHeader() : renderTiemposHeader()}
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
              {/* Total summary row */}
              <tr className="bg-light-surface-container/55 dark:bg-dark-surface-container/45 text-light-title dark:text-dark-title">
                <td className="sticky left-0 z-10 bg-light-surface-container dark:bg-dark-surface-container py-2.5 pl-4 pr-3 font-bold border-r border-light-outline dark:border-dark-outline">
                  Total
                </td>
                {activeTab === 'estatus'
                  ? renderEstatusCells(COMPARATIVO_TOTAL_STATUS, true)
                  : renderTiemposCells(COMPARATIVO_TOTAL_TIMES, true)}
              </tr>

              {/* Account + nested cube rows */}
              {pagedAccounts.map((acc) => {
                const isOpen = !!expandedIds[acc.id];
                return (
                  <React.Fragment key={acc.id}>
                    <tr className="group bg-light-surface dark:bg-dark-surface hover:bg-light-surface-container/55 dark:hover:bg-dark-surface-container/45 transition-colors text-light-title dark:text-dark-title">
                      <td className="sticky left-0 z-10 bg-light-surface dark:bg-dark-surface group-hover:bg-light-surface-container/55 dark:group-hover:bg-dark-surface-container/45 py-2.5 pl-4 pr-3 border-r border-light-outline dark:border-dark-outline">
                        <button
                          type="button"
                          onClick={() => toggleAccount(acc.id)}
                          className="inline-flex items-center gap-2 text-left max-w-full"
                        >
                          <span className="w-5 h-5 rounded bg-info-container/80 dark:bg-dark-surface-container text-navy dark:text-dark-primary flex items-center justify-center shrink-0">
                            {isOpen ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </span>
                          <span className="font-semibold text-navy dark:text-dark-primary hover:underline truncate">
                            {acc.name}
                          </span>
                          <span className="font-mono text-[11px] text-light-on-surface-variant shrink-0">
                            ({acc.cubeCount})
                          </span>
                        </button>
                      </td>
                      {activeTab === 'estatus'
                        ? renderEstatusCells(acc.status)
                        : renderTiemposCells(acc.times)}
                    </tr>

                    {isOpen &&
                      acc.cubes.map((cube) => (
                        <tr
                          key={cube.id}
                          onClick={() => setSelectedCubeModal({ accountName: acc.name, cube })}
                          className="group cursor-pointer bg-slate-50/75 dark:bg-dark-surface-container/25 hover:bg-blue-50/75 dark:hover:bg-sky-950/35 transition-colors text-light-on-surface dark:text-dark-on-surface"
                        >
                          <td className="sticky left-0 z-10 bg-slate-50 dark:bg-dark-surface-container group-hover:bg-blue-50 dark:group-hover:bg-sky-950/50 py-2 pl-9 pr-3 border-r border-light-outline dark:border-dark-outline">
                            <span className="inline-flex items-center gap-2 min-w-0">
                              <CornerDownRight className="w-3.5 h-3.5 text-light-on-surface-variant shrink-0" />
                              <span className="font-medium text-light-title dark:text-dark-title group-hover:text-navy dark:group-hover:text-dark-primary group-hover:underline truncate">
                                {cube.name}
                              </span>
                            </span>
                          </td>
                          {activeTab === 'estatus'
                            ? renderEstatusCells(cube.status)
                            : renderTiemposCells(cube.times)}
                        </tr>
                      ))}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <footer className="px-3.5 py-2.5 sm:px-5 sm:py-3 border-t border-light-outline dark:border-dark-outline bg-light-surface-container/35 dark:bg-dark-surface-container/25 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <p className="flex items-start gap-2 text-[11px] leading-snug text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl">
            <Info className="w-3.5 h-3.5 text-navy dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              {activeTab === 'estatus'
                ? 'Acum. = acumulado del mes, del día 01 al día elegido. Clic en un encabezado para ordenar las cuentas de mayor a menor.'
                : `Cantidad Tareas y tiempo de carga corresponden al día de cada columna; el promedio de horas abarca del 01 al ${selectedDate.dayNum}.`}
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
                className="min-h-[30px] px-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs text-light-title dark:text-dark-title"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
              </select>
            </label>

            <span className="font-mono text-[11px] tabular-nums">
              Mostrando {sortedAccounts.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, sortedAccounts.length)} de {sortedAccounts.length}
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
      </article>

      {/* Cube task detail modal (with nested monthly failures modal) */}
      <ComparativoCubeModal
        accountName={selectedCubeModal?.accountName ?? ''}
        cube={selectedCubeModal?.cube ?? null}
        dateLabel={selectedDate.label}
        monthLabel={selectedDate.monthName}
        dayNum={selectedDate.dayNum}
        onClose={() => setSelectedCubeModal(null)}
      />
    </div>
  );
}
