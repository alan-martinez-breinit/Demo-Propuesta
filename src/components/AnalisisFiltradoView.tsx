import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CornerDownRight,
  FileText,
  Info,
  PanelRight,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { KpiCell } from '../data/dashboardData';
import {
  EstatusFiltrado,
  FILTERED_HISTORICAL,
  FILTERED_REVIEW_LOADS,
  FILTERED_STATUS_BREAKDOWN,
  FILTERED_STOPPED,
  FILTERED_TOP_METRICS,
  INTEGRATION_TASKS,
  IntegrationTask,
  TOP_ACCOUNTS_BARS,
  TOP_CUBES_BARS,
} from '../data/filteredAnalysisData';
import { RouteId } from '../types';
import { TaskDetailDrawer } from './TaskDetailDrawer';
import { TopBreakdownModal } from './TopBreakdownModal';
import { DateField } from './DateField';
import { BotonPlegar } from './BotonPlegar';
import { ReviewLoadModal } from './ReviewLoadModal';
import type { AnalisisRef } from './StoppedCubesView';

interface AnalisisFiltradoViewProps {
  isDark: boolean;
  onNavigate: (route: RouteId) => void;
  onNotify: (msg: string) => void;
  /** Filtro que llega de otra vista (p. ej. «Ver detalles» de Cubos/tareas detenidos). */
  initialFilter?: AnalisisRef | null;
  onInitialFilterApplied?: () => void;
}

const COLOR_SUCCESS = '#1e8e68';
const COLOR_FAILURE = '#c94a58';
const COLOR_ALERT = '#84cc16';
const COLOR_NAVY_LINE = '#092f87';
const COLOR_NAVY_LINE_DARK = '#73c3f1';

function CompactKpiCell({
  cell,
  onNavigate,
  className = '',
  onOpen,
}: {
  cell: KpiCell;
  onNavigate: (route: RouteId) => void;
  className?: string;
  onOpen?: () => void;
}) {
  const deltaColor: Record<'bad' | 'good' | 'neutral', string> = {
    bad: 'text-[#b43c4b] dark:text-rose-300',
    good: 'text-[#187556] dark:text-emerald-300',
    neutral: 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
  };

  const interactive = onOpen
    ? {
        role: 'button' as const,
        tabIndex: 0,
        onClick: onOpen,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen();
          }
        },
        'aria-label': `Ver detalle de ${cell.label.toLowerCase()}`,
      }
    : {};

  return (
    <div
      {...interactive}
      className={`px-2.5 py-2 sm:px-3 sm:py-2 flex flex-col justify-start gap-0.5 min-w-0 ${
        onOpen
          ? 'cursor-pointer transition-colors hover:bg-blue-50/70 dark:hover:bg-sky-950/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring'
          : ''
      } ${className}`}
    >
      <span className="font-label text-[10px] font-semibold leading-tight text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
        {cell.label}
      </span>
      <div className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="font-headline text-[18px] sm:text-[19px] leading-tight font-bold text-[#0e3d73] dark:text-dark-title tabular-nums">
          {cell.value}
        </span>
        {cell.delta && (
          <span className={`font-label text-[10px] font-semibold whitespace-nowrap tabular-nums ${deltaColor[cell.delta.tone]}`}>
            {cell.delta.text}
          </span>
        )}
      </div>
      {(cell.subText || cell.linkLabel || cell.prevText) && (
        <p className="font-body text-[10.5px] leading-tight text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
          {cell.subText}
          {cell.linkLabel && cell.linkRoute && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate(cell.linkRoute!);
              }}
              className="text-light-primary dark:text-dark-primary hover:underline font-semibold"
            >
              {cell.linkLabel}
            </button>
          )}
          {cell.prevText && (
            <span className="text-light-on-surface-variant/75 dark:text-dark-on-surface-variant/75 tabular-nums">
              {cell.subText || cell.linkLabel ? ' · ' : ''}
              {cell.prevText}
            </span>
          )}
        </p>
      )}
    </div>
  );
}

const FAILURE_CAUSES = [
  { causa: 'Sin borrado previo', cantidad: 111 },
  { causa: 'Sin inserciones de datos', cantidad: 79 },
  { causa: 'Ningun Logs Encontrado', cantidad: 48 },
  { causa: 'Log de Carga No Encontrado', cantidad: 20 },
  { causa: 'Sin carga a RIFact', cantidad: 5 },
  { causa: 'Sin registros extraídos', cantidad: 5 },
];

const HOURLY_MINI = [
  { hora: '20h', exitoso: 110, noExitoso: 24 },
  { hora: '22h', exitoso: 240, noExitoso: 52 },
  { hora: '00h', exitoso: 295, noExitoso: 66 },
  { hora: '02h', exitoso: 265, noExitoso: 54 },
  { hora: '04h', exitoso: 210, noExitoso: 46 },
  { hora: '06h', exitoso: 280, noExitoso: 58 },
  { hora: '08h', exitoso: 261, noExitoso: 61 },
];

export function AnalisisFiltradoView({
  isDark,
  onNavigate,
  onNotify,
  initialFilter = null,
  onInitialFilterApplied,
}: AnalisisFiltradoViewProps) {
  // Multi-filter controls. Si llega un filtro de otra vista, arranca ya filtrado por él.
  // En el teléfono los filtros empiezan plegados; desde md se ven siempre.
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
  const [resumenAbierto, setResumenAbierto] = useState(false);
  const [responsable, setResponsable] = useState('Todos');
  const [cuenta, setCuenta] = useState(initialFilter?.cuenta ?? 'Todas');
  const [servidor, setServidor] = useState(initialFilter?.servidor ?? 'Todos');
  const [cubo, setCubo] = useState(initialFilter?.cubo ?? 'Todos');
  const [tareaFilter, setTareaFilter] = useState(initialFilter?.tarea ?? 'Todas');

  // El filtro externo solo aplica una vez: al montar la vista se limpia para que no se repita.
  useEffect(() => {
    if (initialFilter) onInitialFilterApplied?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [estatus, setEstatus] = useState<'Todos' | EstatusFiltrado>('Todos');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [comparacion, setComparacion] = useState('Día anterior');

  // Table state
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'estatus' | 'cuenta' | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['TSK-08']));
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [detailTask, setDetailTask] = useState<IntegrationTask | null>(null);
  const [detailRunId, setDetailRunId] = useState<string | null>(null);
  const [breakdownModal, setBreakdownModal] = useState<'cuentas' | 'cubos' | null>(null);
  const [reviewCard, setReviewCard] = useState<KpiCell | null>(null);

  // Right status card tab
  const [statusTab, setStatusTab] = useState<'estatus' | 'causas' | 'hora'>('estatus');

  const responsables = useMemo(() => ['Todos', ...Array.from(new Set(INTEGRATION_TASKS.map((t) => t.responsable)))], []);
  const cuentas = useMemo(() => ['Todas', ...Array.from(new Set(INTEGRATION_TASKS.map((t) => t.cuenta)))], []);
  const servidores = useMemo(() => ['Todos', ...Array.from(new Set(INTEGRATION_TASKS.map((t) => t.servidor)))], []);
  const cubos = useMemo(() => ['Todos', ...Array.from(new Set(INTEGRATION_TASKS.map((t) => t.cubo)))], []);
  const tareas = useMemo(() => ['Todas', ...Array.from(new Set(INTEGRATION_TASKS.map((t) => t.erp)))], []);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = INTEGRATION_TASKS.filter((t) => {
      if (responsable !== 'Todos' && t.responsable !== responsable) return false;
      if (cuenta !== 'Todas' && t.cuenta !== cuenta) return false;
      if (servidor !== 'Todos' && t.servidor !== servidor) return false;
      if (cubo !== 'Todos' && t.cubo !== cubo) return false;
      if (tareaFilter !== 'Todas' && t.erp !== tareaFilter) return false;
      if (estatus !== 'Todos' && t.estatus !== estatus) return false;
      if (
        q &&
        !t.proceso.toLowerCase().includes(q) &&
        !t.cuenta.toLowerCase().includes(q) &&
        !t.servidor.toLowerCase().includes(q) &&
        !t.cubo.toLowerCase().includes(q) &&
        !t.cuandoCorrio.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy) {
      return [...list].sort((a, b) => {
        const av = a[sortBy];
        const bv = b[sortBy];
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      });
    }
    return list;
  }, [responsable, cuenta, servidor, cubo, tareaFilter, estatus, search, sortBy, sortDir]);

  const multiRunTasks = useMemo(() => filteredTasks.filter((t) => t.runs.length > 1), [filteredTasks]);
  const totalRuns = useMemo(() => filteredTasks.reduce((acc, t) => acc + t.runs.length, 0), [filteredTasks]);
  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / rowsPerPage));
  const safePage = Math.min(page, totalPages);
  const pageRows = filteredTasks.slice((safePage - 1) * rowsPerPage, safePage * rowsPerPage);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allExpanded = multiRunTasks.length > 0 && multiRunTasks.every((t) => expandedIds.has(t.id));

  const toggleExpandAll = () => {
    if (allExpanded) setExpandedIds(new Set());
    else setExpandedIds(new Set(multiRunTasks.map((t) => t.id)));
  };

  const handleSort = (col: 'estatus' | 'cuenta') => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const clearFilters = () => {
    setResponsable('Todos');
    setCuenta('Todas');
    setServidor('Todos');
    setCubo('Todos');
    setTareaFilter('Todas');
    setEstatus('Todos');
    setFechaInicio('');
    setFechaFin('');
    setComparacion('Día anterior');
    setSearch('');
    setPage(1);
    setPageInput('1');
    onNotify('Filtros restablecidos.');
  };

  const jumpToPage = () => {
    const parsed = parseInt(pageInput, 10);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(1, Math.min(totalPages, parsed));
      setPage(clamped);
      setPageInput(String(clamped));
    }
  };

  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e2f4f' : '#e8ebf2';
  const lineColor = isDark ? COLOR_NAVY_LINE_DARK : COLOR_NAVY_LINE;
  const tooltipStyle = {
    backgroundColor: isDark ? '#111b30' : '#ffffff',
    borderColor: isDark ? '#2b3f66' : '#d8dee9',
    borderRadius: 8,
    color: isDark ? '#f1f5f9' : '#334155',
    fontSize: 12,
  };

  const selectClass =
    'appearance-none w-full min-h-[32px] max-md:min-h-11 pl-2.5 pr-7 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-[#0e3d73] dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring cursor-pointer truncate';

  const filterLabelClass =
    'font-label text-[10.5px] font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant';

  const activeFilterCount =
    (responsable !== 'Todos' ? 1 : 0) +
    (cuenta !== 'Todas' ? 1 : 0) +
    (servidor !== 'Todos' ? 1 : 0) +
    (cubo !== 'Todos' ? 1 : 0) +
    (tareaFilter !== 'Todas' ? 1 : 0) +
    (estatus !== 'Todos' ? 1 : 0) +
    (fechaInicio ? 1 : 0) +
    (fechaFin ? 1 : 0);

  const contadorFiltros = activeFilterCount > 0 && (
    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-pill bg-white/20 text-[10.5px] font-mono font-semibold tabular-nums shrink-0">
      {activeFilterCount}
    </span>
  );

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {/* Multi-Filter Bar matching unified navy-header card design */}
      <article data-guia="filtros" id="filtros-analisis" className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col scroll-mt-4">
        <div className="bg-panel text-white px-3 sm:px-4 py-1 md:py-2 flex items-center justify-between gap-2.5">
          <h2 className="min-w-0 flex-1 font-title text-sm font-bold leading-snug">
            <span className="max-md:hidden flex items-center gap-2">
              <span className="truncate">Filtros de Análisis</span>
              {contadorFiltros}
            </span>
            <BotonPlegar
              abierto={filtrosAbiertos}
              onClick={() => setFiltrosAbiertos((abiertos) => !abiertos)}
              controla="filtros-analisis-campos"
              icono={<SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />}
            >
              <span className="truncate">
                Filtros<span className="max-[360px]:sr-only"> de Análisis</span>
              </span>
              {contadorFiltros}
            </BotonPlegar>
          </h2>
          <button
            type="button"
            onClick={clearFilters}
            className={`${activeFilterCount === 0 ? 'max-md:hidden' : ''} inline-flex items-center justify-center gap-1 min-h-[28px] max-md:min-h-11 max-md:px-3 px-2 sm:px-2.5 rounded-btn bg-white text-navy dark:bg-navy dark:text-white font-label text-[11.5px] sm:text-xs font-semibold hover:bg-slate-100 dark:hover:bg-navy-bright transition-colors whitespace-nowrap shrink-0`}
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Limpiar</span>
            <span className="hidden sm:inline">filtros</span>
          </button>
        </div>

        <div id="filtros-analisis-campos" className={`${filtrosAbiertos ? '' : 'max-md:hidden'} p-2.5 sm:px-4 sm:py-2.5`}>
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-x-2 gap-y-2">
            <label className="flex flex-col gap-1 min-w-0">
              <span className={filterLabelClass}>Responsables</span>
              <div className="relative">
                <select value={responsable} onChange={(e) => { setResponsable(e.target.value); setPage(1); }} className={selectClass}>
                  {responsables.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
              </div>
            </label>

            <label className="flex flex-col gap-1 min-w-0">
              <span className={filterLabelClass}>Cuenta</span>
              <div className="relative">
                <select value={cuenta} onChange={(e) => { setCuenta(e.target.value); setPage(1); }} className={selectClass}>
                  {cuentas.map((c) => <option key={c} value={c}>{c === 'Todas' ? 'Todas las Cuentas' : c}</option>)}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
              </div>
            </label>

            <label className="flex flex-col gap-1 min-w-0">
              <span className={filterLabelClass}>Servidor</span>
              <div className="relative">
                <select value={servidor} onChange={(e) => { setServidor(e.target.value); setPage(1); }} className={selectClass}>
                  {servidores.map((s) => <option key={s} value={s}>{s === 'Todos' ? 'Todos los Servidores' : s}</option>)}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
              </div>
            </label>

            <label className="flex flex-col gap-1 min-w-0">
              <span className={filterLabelClass}>Cubo</span>
              <div className="relative">
                <select value={cubo} onChange={(e) => { setCubo(e.target.value); setPage(1); }} className={selectClass}>
                  {cubos.map((c) => <option key={c} value={c}>{c === 'Todos' ? 'Todos los Cubos' : c}</option>)}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
              </div>
            </label>

            <label className="flex flex-col gap-1 min-w-0">
              <span className={filterLabelClass}>Tarea</span>
              <div className="relative">
                <select value={tareaFilter} onChange={(e) => { setTareaFilter(e.target.value); setPage(1); }} className={selectClass}>
                  {tareas.map((t) => <option key={t} value={t}>{t === 'Todas' ? 'Todas las Tareas' : t}</option>)}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
              </div>
            </label>

            <label className="flex flex-col gap-1 min-w-0">
              <span className={filterLabelClass}>Estatus</span>
              <div className="relative">
                <select
                  value={estatus}
                  onChange={(e) => { setEstatus(e.target.value as 'Todos' | EstatusFiltrado); setPage(1); }}
                  className={selectClass}
                >
                  <option value="Todos">Todos los estatus</option>
                  <option value="Exitoso">Exitoso</option>
                  <option value="Exitoso Alerta">Exitoso Alerta</option>
                  <option value="No exitoso">No exitoso</option>
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
              </div>
            </label>

            <div className="col-span-2 md:col-span-2 xl:col-span-2 flex flex-col gap-1 min-w-0">
              <span className={filterLabelClass}>Período</span>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
                <DateField label="Fecha inicial" placeholder="Desde" value={fechaInicio} onChange={setFechaInicio} className="min-h-[32px] max-md:min-h-11 text-xs" />
                <span className="text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">a</span>
                <DateField label="Fecha final" placeholder="Hasta" value={fechaFin} onChange={setFechaFin} className="min-h-[32px] max-md:min-h-11 text-xs" />
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Comparación selector directly above KPI cards (matching Dashboard) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2">
          <span className="text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Comparación:
          </span>
          <div className="relative inline-block">
            <select
              aria-label="Seleccionar comparación"
              value={comparacion}
              onChange={(e) => setComparacion(e.target.value)}
              className="appearance-none min-h-[36px] pl-3 pr-7 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-[#0e3d73] dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring cursor-pointer"
            >
              <option value="Día anterior">Día anterior</option>
              <option value="Semana anterior">Semana anterior</option>
              <option value="Mes anterior">Mes anterior</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
          </div>
        </div>
        <span className="text-[11px] font-body text-light-on-surface-variant dark:text-dark-on-surface-variant">
          27 Dic 2026, 20:00 a 28 Dic 2026
        </span>
      </div>

      {/* Top KPI Matrix + Estatus y Fallas */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-3 sm:gap-4 items-start">
        <article className="xl:col-span-8 overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
          <div className="bg-panel text-white px-3.5 sm:px-5 py-1 md:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-title text-sm font-bold leading-snug">
                <span className="max-md:hidden">Resumen de Cargas</span>
                <BotonPlegar
                  abierto={resumenAbierto}
                  onClick={() => setResumenAbierto((abierto) => !abierto)}
                  controla="resumen-cargas-cuerpo"
                  icono={<ChartColumn className="w-4 h-4 shrink-0" aria-hidden="true" />}
                >
                  <span className="truncate">Resumen de Cargas</span>
                </BotonPlegar>
              </h2>
              <p className="hidden md:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
                Indicadores principales, desglose por estatus, cargas por revisar y detenidos (27 Dic 2026, 20:00 a 28 Dic 2026).
              </p>
            </div>
          </div>
          <div id="resumen-cargas-cuerpo" className={resumenAbierto ? '' : 'max-md:hidden'}>
            <div className="grid grid-cols-2 lg:grid-cols-4">
              {FILTERED_TOP_METRICS.map((m, idx) => (
                <CompactKpiCell
                  key={m.label}
                  cell={m}
                  onNavigate={onNavigate}
                  className={`${idx % 2 === 1 ? 'border-l border-light-outline dark:border-dark-outline' : ''} ${
                    idx >= 2 ? 'border-t lg:border-t-0 lg:border-l border-light-outline dark:border-dark-outline' : ''
                  }`}
                />
              ))}
            </div>

            <div className="border-t border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container/60 px-2.5 sm:px-3 py-1">
              <span className="font-label text-[10px] font-bold tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                DESGLOSE POR ESTATUS
              </span>
            </div>
            <div className="border-t border-light-outline dark:border-dark-outline grid grid-cols-2 sm:grid-cols-4">
              {FILTERED_STATUS_BREAKDOWN.map((m, idx) => (
                <CompactKpiCell
                  key={m.label}
                  cell={m}
                  onNavigate={onNavigate}
                  className={`${idx % 2 === 1 ? 'border-l border-light-outline dark:border-dark-outline' : ''} ${
                    idx >= 2 ? 'border-t sm:border-t-0 border-light-outline dark:border-dark-outline' : ''} ${idx >= 1 ? 'sm:border-l border-light-outline dark:border-dark-outline' : ''
                  }`}
                />
              ))}
            </div>

            <div className="border-t border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container/60 px-2.5 sm:px-3 py-1">
              <span className="font-label text-[10px] font-bold tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                CARGAS POR REVISAR
              </span>
            </div>
            <div className="border-t border-light-outline dark:border-dark-outline grid grid-cols-2 lg:grid-cols-5">
              {FILTERED_REVIEW_LOADS.map((m, idx) => (
                <CompactKpiCell
                  key={m.label}
                  cell={m}
                  onNavigate={onNavigate}
                  onOpen={() => setReviewCard(m)}
                  className={`border-b border-light-outline dark:border-dark-outline ${
                    idx % 2 === 1 ? 'border-l border-light-outline dark:border-dark-outline' : ''
                  } ${idx % 5 === 0 ? 'lg:border-l-0' : 'lg:border-l'} ${idx >= 5 ? 'lg:border-b-0' : ''} ${
                    idx >= 8 ? 'border-b-0' : ''
                  }`}
                />
              ))}
            </div>

            <div className="border-t border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container/60 px-2.5 sm:px-3 py-1">
              <span className="font-label text-[10px] font-bold tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                CUBOS/TAREAS DETENIDOS
              </span>
            </div>
            <div className="border-t border-light-outline dark:border-dark-outline">
              <CompactKpiCell cell={FILTERED_STOPPED} onNavigate={onNavigate} />
            </div>
          </div>
        </article>

        <article className="xl:col-span-4 overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
          <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-title text-sm font-bold leading-snug">
                Estatus y fallas
              </h2>
              <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
                Distribución porcentual, causas y fallas por hora.
              </p>
            </div>
          </div>

          <div className="p-3.5 sm:p-5 flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-1 p-1 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline">
              {([['estatus', 'Estatus'], ['causas', 'Causas'], ['hora', 'Por hora']] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusTab(key)}
                  className={`py-1.5 rounded-[6px] font-label text-xs font-semibold transition-colors ${
                    statusTab === key
                      ? 'bg-light-surface dark:bg-dark-surface text-[#0e3d73] dark:text-dark-title shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

          {statusTab === 'estatus' && (
            <div className="flex flex-col gap-2.5">
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Qué porcentaje de las tareas del período terminó en cada estatus.
              </p>
              <div className="w-full h-5 sm:h-6 rounded-[4px] overflow-hidden flex gap-0.5 bg-light-surface-container dark:bg-dark-surface-container">
                <div className="h-full" style={{ width: '80.2%', backgroundColor: COLOR_SUCCESS }} />
                <div className="h-full" style={{ width: '2.3%', backgroundColor: COLOR_ALERT }} />
                <div className="h-full" style={{ width: '17.4%', backgroundColor: COLOR_FAILURE }} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: COLOR_SUCCESS }} />
                  Exitoso: <strong>1,661</strong> (80.2%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: COLOR_ALERT }} />
                  Exitoso Alerta: <strong>48</strong> (2.3%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: COLOR_FAILURE }} />
                  No exitoso: <strong>361</strong> (17.4%)
                </span>
              </div>
            </div>
          )}

          {statusTab === 'causas' && (
            <div className="flex flex-col gap-2">
              {FAILURE_CAUSES.map((item, idx) => (
                <div key={item.causa} className="flex flex-col gap-1">
                  <div className="flex justify-between text-xs">
                    <span className="truncate pr-2">{item.causa}</span>
                    <span className="font-mono font-semibold tabular-nums">{item.cantidad}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-pill bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                    <div
                      className="h-full rounded-pill"
                      style={{
                        width: `${(item.cantidad / 111) * 100}%`,
                        backgroundColor: idx === 0 ? COLOR_FAILURE : isDark ? '#60a5fa' : '#475569',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {statusTab === 'hora' && (
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={HOURLY_MINI} margin={{ top: 6, right: 4, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="hora" tick={{ fill: axisColor, fontSize: 10 }} />
                  <YAxis tick={{ fill: axisColor, fontSize: 10 }} allowDecimals={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="noExitoso" name="Fallas" fill={COLOR_FAILURE} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          </div>
        </article>
      </section>

      {/* Expandable Tareas de Integración Table matching unified navy-header card design */}
      <article data-guia="tareas" className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
        <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <div className="min-w-0">
            <h2 className="font-title text-sm font-bold leading-snug">
              Tareas de Integración ({filteredTasks.length})
            </h2>
            <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
              {totalRuns} ejecuciones en total registradas. Las tareas con varias corridas se consolidan en filas desplegables.
            </p>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-auto">
            <div className="relative flex-1 sm:flex-none sm:w-64">
              <Search className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Buscar por tarea, cuenta, servidor o fecha..."
                className="w-full min-h-[34px] pl-8 pr-3 rounded-btn bg-white text-slate-800 placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-focus-ring"
              />
            </div>
            {multiRunTasks.length > 0 && (
              <button
                type="button"
                onClick={toggleExpandAll}
                className="inline-flex items-center justify-center min-h-[34px] px-3 rounded-btn bg-white text-navy dark:bg-navy dark:text-white font-label text-xs font-semibold hover:bg-slate-100 dark:hover:bg-navy-bright transition-colors whitespace-nowrap shrink-0"
              >
                {allExpanded ? 'Contraer todo' : `Desplegar todo (${multiRunTasks.length})`}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Native Card List (replaces horizontal scroll table on phones) */}
        <div className="md:hidden divide-y divide-light-outline dark:divide-dark-outline border-t border-light-outline dark:border-dark-outline">
          {pageRows.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No hay tareas que coincidan con los filtros seleccionados.
            </div>
          ) : (
            pageRows.map((task) => {
              const hasMultiple = task.runs.length > 1;
              const isExpanded = expandedIds.has(task.id);
              const isParentSelected = detailTask?.id === task.id && !detailRunId;

              return (
                <div key={`m-${task.id}`} className="flex flex-col">
                  <div
                    className={`p-3.5 flex flex-col gap-2.5 transition-colors ${
                      isParentSelected
                        ? 'bg-blue-100 dark:bg-sky-900/45 border-l-[3px] border-l-navy dark:border-l-dark-primary'
                        : 'bg-light-surface dark:bg-dark-surface'
                    }`}
                  >
                    {/* Header: task name + status pill */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[13px] text-light-title dark:text-dark-title leading-snug">
                          {task.proceso}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="text-[11.5px] font-semibold text-light-primary dark:text-dark-primary">
                            {task.cuenta}
                          </span>
                          <span className="text-light-outline-variant dark:text-dark-outline-variant">·</span>
                          <span className="inline-block px-1.5 py-0.5 rounded-[5px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-[10.5px] font-medium text-light-title dark:text-dark-title">
                            {task.cubo}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-pill border text-[10.5px] font-semibold whitespace-nowrap shrink-0 ${
                          task.estatus === 'Exitoso Alerta'
                            ? 'bg-lime-50 border-lime-200 text-lime-800 dark:bg-lime-950/40 dark:border-lime-800 dark:text-lime-300'
                            : task.estatus === 'Exitoso'
                            ? 'bg-emerald-50 border-emerald-200 text-[#187556] dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300'
                            : 'bg-rose-50 border-rose-200 text-[#b43c4b] dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300'
                        }`}
                      >
                        {task.estatus === 'Exitoso Alerta' ? (
<AlertTriangle className="w-3 h-3" aria-hidden="true" />
) : task.estatus === 'Exitoso' ? (
                          <Check className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="w-3 h-3" aria-hidden="true" />
                        )}
                        {task.estatus}
                      </span>
                    </div>

                    {/* Server / ERP / Failure cause */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span className="truncate">
                        {task.servidor} · {task.erp}
                      </span>
                      {task.causaFalla !== '—' && (
                        <span className="font-body text-[#b43c4b] dark:text-rose-400 font-medium">
                          {task.causaFalla}
                        </span>
                      )}
                    </div>

                    {/* Single-run quick stats */}
                    {!hasMultiple && (
                      <div className="rounded-input bg-light-surface-container/60 dark:bg-dark-surface-container/50 border border-light-outline dark:border-dark-outline p-2.5 flex flex-col gap-2">
                        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1.5 text-[10.5px]">
                          <div className="min-w-0">
                            <span className="block font-label text-[9.5px] font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              Cuándo corrió
                            </span>
                            <span className="font-mono font-medium text-light-title dark:text-dark-title tabular-nums">
                              {task.cuandoCorrio}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="block font-label text-[9.5px] font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              Rango de carga
                            </span>
                            <span className="font-mono font-medium text-light-title dark:text-dark-title tabular-nums">
                              {task.rangoCarga}
                            </span>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-light-outline dark:border-dark-outline text-center">
                          <div>
                            <p className="text-[10px] font-label text-light-on-surface-variant">Extraídos</p>
                            <p className="font-mono text-xs font-semibold tabular-nums text-light-title dark:text-dark-title">
                              {task.extraidos !== null ? task.extraidos.toLocaleString('es-MX') : '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-label text-light-on-surface-variant">Borrados</p>
                            <p className="font-mono text-xs font-semibold tabular-nums text-light-title dark:text-dark-title">
                              {task.borrados !== null ? task.borrados.toLocaleString('es-MX') : '—'}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-label text-light-on-surface-variant">Insertados</p>
                            <p className="font-mono text-xs font-semibold tabular-nums text-light-title dark:text-dark-title">
                              {task.insertados !== null ? task.insertados.toLocaleString('es-MX') : '—'}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action row */}
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      {hasMultiple ? (
                        <button
                          type="button"
                          onClick={() => toggleExpand(task.id)}
                          className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-btn bg-info-container/60 dark:bg-dark-surface-container text-xs font-semibold text-navy dark:text-dark-primary"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {task.runs.length} ejecuciones
                            {isExpanded ? ' (ocultar)' : ''}
                          </span>
                        </button>
                      ) : (
                        <span />
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setDetailTask(task);
                          setDetailRunId(null);
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-btn bg-info-container/70 dark:bg-dark-surface-container border border-light-primary/25 dark:border-dark-outline-variant text-xs font-semibold text-navy dark:text-dark-primary"
                      >
                        <span>Ver más</span>
                        <PanelRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded mobile execution sub-cards */}
                  {hasMultiple && isExpanded && (
                    <div className="divide-y divide-light-outline dark:divide-dark-outline border-t border-light-outline dark:border-dark-outline">
                      {task.runs.map((run, runIdx) => {
                        const isRunSelected = detailTask?.id === task.id && detailRunId === run.id;
                        return (
                          <div
                            key={`m-${run.id}`}
                            className={`pl-4 pr-3.5 py-2.5 flex flex-col gap-2 transition-colors ${
                              isRunSelected
                                ? 'bg-blue-100 dark:bg-sky-900/45 border-l-[3px] border-l-navy dark:border-l-dark-primary'
                                : `bg-light-surface-container/50 dark:bg-dark-surface-container/40 border-l-[3px] ${
                                    run.estatus === 'Exitoso Alerta'
                                      ? 'border-l-[#84cc16]'
                                      : run.estatus === 'Exitoso'
                                      ? 'border-l-[#1e8e68]'
                                      : 'border-l-[#c94a58]'
                                  }`
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-pill border text-[10.5px] font-semibold ${
                                  run.estatus === 'Exitoso Alerta'
                                    ? 'bg-lime-50/80 border-lime-200 text-lime-800 dark:bg-lime-950/30 dark:border-lime-800 dark:text-lime-300'
                                    : run.estatus === 'Exitoso'
                                    ? 'bg-emerald-50/80 border-emerald-200 text-[#187556] dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300'
                                    : 'bg-rose-50/80 border-rose-200 text-[#b43c4b] dark:bg-rose-950/30 dark:border-rose-800 dark:text-rose-300'
                                }`}
                              >
                                {run.estatus === 'Exitoso Alerta' ? (
<AlertTriangle className="w-3 h-3" aria-hidden="true" />
) : run.estatus === 'Exitoso' ? (
                                  <Check className="w-3 h-3" aria-hidden="true" />
                                ) : (
                                  <AlertCircle className="w-3 h-3" aria-hidden="true" />
                                )}
                                <span>{run.estatus}</span>
                                <span className="font-mono text-[10px] opacity-80">
                                  {runIdx + 1} de {task.runs.length}
                                </span>
                              </span>

                              <button
                                type="button"
                                onClick={() => {
                                  setDetailTask(task);
                                  setDetailRunId(run.id);
                                }}
                                className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-btn bg-info-container/70 dark:bg-dark-surface border border-light-primary/25 dark:border-dark-outline-variant text-[11px] font-semibold text-navy dark:text-dark-primary"
                              >
                                <span>Ver más</span>
                                <PanelRight className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>

                            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1.5 text-[10.5px]">
                              <div className="min-w-0">
                                <span className="block font-label text-[9.5px] font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  Cuándo corrió
                                </span>
                                <span className="font-mono font-medium text-light-title dark:text-dark-title tabular-nums">
                                  {run.cuandoCorrio}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <span className="block font-label text-[9.5px] font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                  Rango de carga
                                </span>
                                <span className="font-mono font-medium text-light-title dark:text-dark-title tabular-nums">
                                  {run.rangoCarga}
                                </span>
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center bg-light-surface/70 dark:bg-dark-surface/50 rounded-input py-1.5 px-2 border border-light-outline/70 dark:border-dark-outline">
                              <div>
                                <p className="text-[9.5px] font-label text-light-on-surface-variant">Extraídos</p>
                                <p className="font-mono text-[11.5px] font-semibold tabular-nums text-light-title dark:text-dark-title">
                                  {run.extraidos.toLocaleString('es-MX')}
                                </p>
                              </div>
                              <div>
                                <p className="text-[9.5px] font-label text-light-on-surface-variant">Borrados</p>
                                <p className="font-mono text-[11.5px] font-semibold tabular-nums text-light-title dark:text-dark-title">
                                  {run.borrados.toLocaleString('es-MX')}
                                </p>
                              </div>
                              <div>
                                <p className="text-[9.5px] font-label text-light-on-surface-variant">Insertados</p>
                                <p className="font-mono text-[11.5px] font-semibold tabular-nums text-light-title dark:text-dark-title">
                                  {run.insertados.toLocaleString('es-MX')}
                                </p>
                              </div>
                            </div>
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

        {/* Desktop Full Table */}
        <div className="hidden md:block overflow-x-auto dca-scroll">
          <table className="w-full text-left border-collapse min-w-[1040px]">
            <thead>
              <tr className="bg-panel text-white text-xs font-label font-semibold">
                <th className="py-2.5 px-3">Tarea / Proceso</th>
                <th className="py-2.5 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('estatus')}
                    className="inline-flex items-center gap-1 hover:text-accent transition-colors"
                  >
                    Estatus <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 px-3">Causa de falla</th>
                <th className="py-2.5 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('cuenta')}
                    className="inline-flex items-center gap-1 hover:text-accent transition-colors"
                  >
                    Cuenta <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-2.5 px-3">Cubo / Servidor / ERP</th>
                <th className="py-2.5 px-3">Cuándo corrió</th>
                <th className="py-2.5 px-3">Rango de carga</th>
                <th className="py-2.5 px-3 text-right">Extraídos</th>
                <th className="py-2.5 px-3 text-right">Borrados</th>
                <th className="py-2.5 px-3 text-right">Insertados</th>
                <th className="py-2.5 px-3 text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-xs">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-10 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No hay tareas que coincidan con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                pageRows.map((task) => {
                  const hasMultiple = task.runs.length > 1;
                  const isExpanded = expandedIds.has(task.id);
                  const isParentSelected = detailTask?.id === task.id && !detailRunId;

                  return (
                    <React.Fragment key={task.id}>
                      <tr
                        className={`transition-colors ${
                          isParentSelected
                            ? 'bg-blue-100 dark:bg-sky-900/45 shadow-[inset_3px_0_0_#092f87] dark:shadow-[inset_3px_0_0_#73c3f1]'
                            : 'hover:bg-light-surface-container/70 dark:hover:bg-dark-surface-container/60'
                        }`}
                      >
                        <td className="py-2.5 px-3 max-w-[270px]">
                          <div className="flex items-start gap-2.5">
                            {hasMultiple ? (
                              <button
                                type="button"
                                onClick={() => toggleExpand(task.id)}
                                aria-label={isExpanded ? 'Contraer ejecuciones' : 'Desplegar ejecuciones'}
                                className="mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-btn bg-info-container dark:bg-dark-surface-container text-navy dark:text-dark-primary hover:brightness-95 transition-all shrink-0"
                              >
                                {isExpanded ? (
                                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                                ) : (
                                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                              </button>
                            ) : (
                              <span className="mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-light-on-surface-variant/80 shrink-0">
                                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="font-semibold text-light-title dark:text-dark-title leading-snug">
                                {task.proceso}
                              </p>
                              {hasMultiple && (
                                <p className="text-[11px] font-medium text-light-primary dark:text-dark-primary mt-0.5">
                                  {task.runs.length} ejecuciones agrupadas
                                  {isExpanded ? ' (desplegadas abajo)' : ''}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill border text-[11px] font-semibold ${
                              task.estatus === 'Exitoso Alerta'
                                ? 'bg-lime-50 border-lime-200 text-lime-800 dark:bg-lime-950/40 dark:border-lime-800 dark:text-lime-300'
                                : task.estatus === 'Exitoso'
                                ? 'bg-emerald-50 border-emerald-200 text-[#187556] dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300'
                                : 'bg-rose-50 border-rose-200 text-[#b43c4b] dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300'
                            }`}
                          >
                            {task.estatus === 'Exitoso Alerta' ? (
<AlertTriangle className="w-3 h-3" aria-hidden="true" />
) : task.estatus === 'Exitoso' ? (
                              <Check className="w-3 h-3" aria-hidden="true" />
                            ) : (
                              <AlertCircle className="w-3 h-3" aria-hidden="true" />
                            )}
                            {task.estatus}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {task.causaFalla}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-light-primary dark:text-dark-primary whitespace-nowrap">
                          {task.cuenta}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="inline-block px-2 py-0.5 rounded-[5px] bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline text-[11px] font-medium text-light-title dark:text-dark-title">
                            {task.cubo}
                          </span>
                          <div className="font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface mt-1">
                            {task.servidor}
                          </div>
                          <div className="font-mono text-[10.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {task.erp}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {task.cuandoCorrio}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {task.rangoCarga}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {task.extraidos !== null ? task.extraidos.toLocaleString('es-MX') : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {task.borrados !== null ? task.borrados.toLocaleString('es-MX') : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {task.insertados !== null ? task.insertados.toLocaleString('es-MX') : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setDetailTask(task);
                              setDetailRunId(null);
                            }}
                            className="inline-flex items-center gap-1.5 min-h-[30px] px-2.5 rounded-btn bg-info-container/70 dark:bg-dark-surface-container border border-light-primary/25 dark:border-dark-outline-variant text-xs font-semibold text-navy dark:text-dark-primary hover:border-light-primary transition-colors"
                          >
                            <span>Ver más</span>
                            <PanelRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>

                      {hasMultiple &&
                        isExpanded &&
                        task.runs.map((run, runIdx) => {
                          const isRunSelected = detailTask?.id === task.id && detailRunId === run.id;
                          return (
                          <tr
                            key={run.id}
                            className={`text-[11.5px] transition-colors ${
                              isRunSelected
                                ? 'bg-blue-100 dark:bg-sky-900/45 border-l-[3px] border-l-navy dark:border-l-dark-primary'
                                : `bg-light-surface-container/45 dark:bg-dark-surface-container/40 hover:bg-light-surface-container/80 dark:hover:bg-dark-surface-container/60 ${
                                    run.estatus === 'Exitoso Alerta'
                                      ? 'border-l-[3px] border-l-[#84cc16]'
                                      : run.estatus === 'Exitoso'
                                      ? 'border-l-[3px] border-l-[#1e8e68]'
                                      : 'border-l-[3px] border-l-[#c94a58]'
                                  }`
                            }`}
                          >
                            <td className="py-2 pl-4 pr-3">
                              <div className="flex items-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                <CornerDownRight className="w-3.5 h-3.5 opacity-60 shrink-0" aria-hidden="true" />
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shrink-0">
                                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                                </span>
                              </div>
                            </td>
                            <td className="py-2 px-3 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill border text-[11px] font-semibold ${
                                  run.estatus === 'Exitoso Alerta'
                                    ? 'bg-lime-50/70 border-lime-200 text-lime-800 dark:bg-lime-950/30 dark:border-lime-800 dark:text-lime-300'
                                    : run.estatus === 'Exitoso'
                                    ? 'bg-emerald-50/70 border-emerald-200 text-[#187556] dark:bg-emerald-950/30 dark:border-emerald-800 dark:text-emerald-300'
                                    : 'bg-rose-50/70 border-rose-200 text-[#b43c4b] dark:bg-rose-950/30 dark:border-rose-800 dark:text-rose-300'
                                }`}
                              >
                                {run.estatus === 'Exitoso Alerta' ? (
<AlertTriangle className="w-3 h-3" aria-hidden="true" />
) : run.estatus === 'Exitoso' ? (
                                  <Check className="w-3 h-3" aria-hidden="true" />
                                ) : (
                                  <AlertCircle className="w-3 h-3" aria-hidden="true" />
                                )}
                                <span>{run.estatus}</span>
                                <span className="font-mono text-[10px] opacity-80 ml-0.5">
                                  {runIdx + 1} de {task.runs.length}
                                </span>
                              </span>
                            </td>
                            <td className="py-2 px-3 text-light-on-surface-variant">{run.causaFalla}</td>
                            <td className="py-2 px-3 text-light-on-surface-variant" />
                            <td className="py-2 px-3 text-light-on-surface-variant">—</td>
                            <td className="py-2 px-3 font-mono text-[11px] tabular-nums whitespace-nowrap text-light-on-surface dark:text-dark-on-surface">
                              {run.cuandoCorrio}
                            </td>
                            <td className="py-2 px-3 font-mono text-[11px] tabular-nums whitespace-nowrap text-light-on-surface dark:text-dark-on-surface">
                              {run.rangoCarga}
                            </td>
                            <td className="py-2 px-3 text-right font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">
                              {run.extraidos.toLocaleString('es-MX')}
                            </td>
                            <td className="py-2 px-3 text-right font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">
                              {run.borrados.toLocaleString('es-MX')}
                            </td>
                            <td className="py-2 px-3 text-right font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">
                              {run.insertados.toLocaleString('es-MX')}
                            </td>
                            <td className="py-2 px-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  setDetailTask(task);
                                  setDetailRunId(run.id);
                                }}
                                className="inline-flex items-center gap-1.5 min-h-[28px] px-2.5 rounded-btn bg-info-container/70 dark:bg-dark-surface-container border border-light-primary/25 dark:border-dark-outline-variant text-[11.5px] font-semibold text-navy dark:text-dark-primary hover:border-light-primary transition-colors"
                              >
                                <span>Ver más</span>
                                <PanelRight className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                          );
                        })}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Note + Pagination matching screenshot 3 */}
        <div className="p-3 sm:px-4 border-t border-light-outline dark:border-dark-outline flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <p className="flex items-start gap-2 max-w-2xl">
            <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
            <span>
              <strong>Una tarea con múltiples ejecuciones</strong> se consolida en una sola fila desplegable. Las cifras individuales, archivos y logs están disponibles al expandir o en «Ver más».
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
            <label className="inline-flex items-center gap-1.5">
              <span>Filas:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(1); setPageInput('1'); }}
                className="min-h-[30px] px-2 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-title dark:text-dark-title"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </label>

            <span className="font-mono tabular-nums">
              Mostrando {filteredTasks.length === 0 ? 0 : (safePage - 1) * rowsPerPage + 1}–
              {Math.min(safePage * rowsPerPage, filteredTasks.length)} de {filteredTasks.length}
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
                className="w-10 min-h-[30px] text-center rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs"
              />
              <span>de {totalPages}</span>
              <button
                type="button"
                onClick={jumpToPage}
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
      </article>

      {/* Historical Trend Chart (14 Dic 2026 a 28 Dic 2026) matching unified navy-header card design */}
      <article className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
        <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-title text-sm font-bold leading-snug">
              Tendencia histórica (14 Dic 2026 a 28 Dic 2026)
            </h2>
            <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
              Tareas exitosas y fallidas por día con porcentaje de éxito (eje derecho).
            </p>
          </div>
        </div>

        <div className="p-2.5 sm:p-5 flex flex-col gap-2.5">
          <div className="h-56 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={FILTERED_HISTORICAL} margin={{ top: 12, right: 2, left: -16, bottom: 4 }}>
              <CartesianGrid stroke={gridColor} vertical={false} />
              <XAxis dataKey="dia" tick={{ fill: axisColor, fontSize: 10 }} axisLine={{ stroke: gridColor }} />
              <YAxis
                yAxisId="left"
                domain={[0, 3000]}
                tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))}
                tick={{ fill: axisColor, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: axisColor, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />
              <Bar yAxisId="left" dataKey="exitoso" name="Exitoso" stackId="h" fill={COLOR_SUCCESS} maxBarSize={32} />
              <Bar yAxisId="left" dataKey="noExitoso" name="No Exitoso" stackId="h" fill={COLOR_FAILURE} maxBarSize={32} />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="tasa"
                name="Tasa %"
                stroke={lineColor}
                strokeWidth={2}
                dot={{ r: 3, fill: isDark ? '#111b30' : '#ffffff', stroke: lineColor, strokeWidth: 1.75 }}
                connectNulls
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
          <p className="font-body text-[11.5px] sm:text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Día con menor tasa de éxito: <strong className="text-[#b43c4b] dark:text-rose-400 font-semibold">28 Dic 2026 (81.9%)</strong>
          </p>
        </div>
      </article>

      {/* Top 10 Horizontal Stacked Bar Lists matching unified navy-header card design */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-3 sm:gap-4 items-stretch">
        <article className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
          <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-title text-sm font-bold leading-snug">
                Top 10 cuentas con menor éxito
              </h2>
              <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
                Ordenadas de menor a mayor tasa de éxito en el período.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBreakdownModal('cuentas')}
              className="inline-flex items-center justify-center min-h-[34px] px-3 rounded-btn bg-white text-navy dark:bg-navy dark:text-white font-label text-xs font-semibold hover:bg-slate-100 dark:hover:bg-navy-bright transition-colors whitespace-nowrap shrink-0"
            >
              Ver todas (36)
            </button>
          </div>

          <div className="p-3.5 sm:p-5 flex-1 flex flex-col gap-2">
            {TOP_ACCOUNTS_BARS.map((row) => (
              <button
                key={row.name}
                type="button"
                onClick={() => {
                  if (cuentas.includes(row.name)) setCuenta(row.name);
                  else setSearch(row.name);
                  onNotify(`Filtrando tabla por ${row.name}.`);
                }}
                className="grid grid-cols-[minmax(95px,135px)_1fr_48px] items-center gap-3 text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container px-1 py-0.5 rounded transition-colors"
              >
                <span className="font-body text-xs text-light-on-surface dark:text-dark-on-surface truncate">
                  {row.name}
                </span>
                <div className="w-full h-2.5 rounded-pill overflow-hidden flex" style={{ backgroundColor: COLOR_FAILURE }}>
                  <div className="h-full" style={{ width: `${row.pct}%`, backgroundColor: COLOR_SUCCESS }} />
                </div>
                <span className="font-mono text-xs font-semibold text-right tabular-nums text-[#b43c4b] dark:text-rose-400">
                  {row.pct.toFixed(1)}%
                </span>
              </button>
            ))}
          </div>
        </article>

        <article className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
          <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-title text-sm font-bold leading-snug">
                Top 10 cubos con menor éxito
              </h2>
              <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
                Cubos con mayor proporción de fallas en el período.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBreakdownModal('cubos')}
              className="inline-flex items-center justify-center min-h-[34px] px-3 rounded-btn bg-white text-navy dark:bg-navy dark:text-white font-label text-xs font-semibold hover:bg-slate-100 dark:hover:bg-navy-bright transition-colors whitespace-nowrap shrink-0"
            >
              Ver todos (103)
            </button>
          </div>

          <div className="p-3.5 sm:p-5 flex-1 flex flex-col gap-2">
            {TOP_CUBES_BARS.map((row) => (
              <button
                key={row.name}
                type="button"
                onClick={() => {
                  setSearch(row.name.replace('15 cubos con 0.0%', 'Casofin'));
                  onNotify(`Filtrando tabla por ${row.name}.`);
                }}
                className="grid grid-cols-[minmax(110px,160px)_1fr_48px] items-center gap-3 text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container px-1 py-0.5 rounded transition-colors"
              >
                <span className="font-body text-xs text-light-on-surface dark:text-dark-on-surface truncate">
                  {row.name}
                </span>
                <div className="w-full h-2.5 rounded-pill overflow-hidden flex" style={{ backgroundColor: COLOR_FAILURE }}>
                  <div className="h-full" style={{ width: `${row.pct}%`, backgroundColor: COLOR_SUCCESS }} />
                </div>
                <span className="font-mono text-xs font-semibold text-right tabular-nums text-[#b43c4b] dark:text-rose-400">
                  {row.pct.toFixed(1)}%
                </span>
              </button>
            ))}
          </div>
        </article>
      </section>

      {/* Right-side Slide-over Detail Drawer */}
      <ReviewLoadModal
        card={reviewCard}
        onClose={() => setReviewCard(null)}
        onPickRow={(row) => {
          setCuenta(row.cuenta);
          setServidor(row.servidor);
          setCubo(row.cubo);
          setTareaFilter(row.tarea);
          setSearch('');
          setPage(1);
          setPageInput('1');
          setReviewCard(null);
          onNotify(`Filtrado por ${row.cuenta} · ${row.servidor}.`);
          document.getElementById('filtros-analisis')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />

      <TaskDetailDrawer
        key={`${detailTask?.id ?? 'none'}-${detailRunId ?? 'all'}`}
        task={detailTask}
        initialRunId={detailRunId}
        onClose={() => {
          setDetailTask(null);
          setDetailRunId(null);
        }}
      />

      <TopBreakdownModal
        key={breakdownModal ?? 'none'}
        mode={breakdownModal}
        totalCount={breakdownModal === 'cubos' ? 103 : 36}
        onSelectItem={(name) => {
          if (breakdownModal === 'cuentas' && cuentas.includes(name)) {
            setCuenta(name);
          } else {
            setSearch(name);
          }
          setPage(1);
          onNotify(`Filtrando tabla por ${name}.`);
        }}
        onClose={() => setBreakdownModal(null)}
      />
    </div>
  );
}
