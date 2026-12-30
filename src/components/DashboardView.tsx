import React, { useMemo, useState } from 'react';
import { ChartColumn, ChevronDown } from 'lucide-react';
import { BotonPlegar } from './BotonPlegar';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  LabelList,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  getDashboardSnapshot,
  KpiCell,
  PeriodKey,
} from '../data/dashboardData';
import { RouteId, UserRole } from '../types';
import { CubeLoadsModal } from './CubeLoadsModal';
import { TopBreakdownModal } from './TopBreakdownModal';

interface DashboardViewProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onRefresh: () => void;
  onNavigate: (route: RouteId) => void;
  onNotify: (msg: string) => void;
  period: PeriodKey;
  onChangePeriod: (p: PeriodKey) => void;
  client: string;
}

type StatusTab = 'estatus' | 'causas' | 'hora';

// Calm, low-saturation institutional palette
const COLOR_SUCCESS = '#1e8e68';
const COLOR_FAILURE = '#c94a58';
// «Exitoso Alerta»: lima, el mismo tono que usa el proyecto real para su punto de alerta.
const COLOR_ALERT = '#84cc16';
const COLOR_NAVY_LINE = '#092f87';
const COLOR_NAVY_LINE_DARK = '#73c3f1';
const COLOR_BAR_PRIMARY = '#1e56a0';
const COLOR_BAR_PRIMARY_DARK = '#60a5fa';

function formatSecondsToMinSec(total: number): string {
  const m = Math.floor(total / 60);
  return `${m} min`;
}

function KpiBlock({
  cell,
  onNavigate,
  className = '',
}: {
  cell: KpiCell;
  onNavigate: (route: RouteId) => void;
  className?: string;
}) {
  // Unboxed, calm semantic text instead of loud colored pill badges & dot scatter
  const deltaTextColor: Record<'bad' | 'good' | 'neutral', string> = {
    bad: 'text-[#b43c4b] dark:text-rose-300',
    good: 'text-[#187556] dark:text-emerald-300',
    neutral: 'text-light-on-surface-variant dark:text-dark-on-surface-variant',
  };

  const isCriticalNonZero =
    cell.dot === 'red' && cell.value !== '0' && cell.value !== '0%';

  return (
    <div className={`px-2.5 py-2 sm:px-3 sm:py-2 flex flex-col justify-start gap-0.5 min-w-0 ${className}`}>
      <span className="font-label text-[10px] font-semibold leading-tight text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
        {cell.label}
      </span>

      <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
        <span
          className={`font-headline text-[18px] sm:text-[19px] leading-tight font-bold tabular-nums ${
            isCriticalNonZero
              ? 'text-[#0e3d73] dark:text-dark-title'
              : 'text-light-on-surface dark:text-dark-title'
          }`}
        >
          {cell.value}
        </span>
        {cell.delta && (
          <span
            className={`font-label text-[10px] font-semibold whitespace-nowrap tabular-nums ${
              deltaTextColor[cell.delta.tone]
            }`}
          >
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
              onClick={() => onNavigate(cell.linkRoute!)}
              className="text-light-primary dark:text-dark-primary hover:underline underline-offset-2 font-semibold transition-colors"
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

export function DashboardView({
  isDark,
  onNavigate,
  onNotify,
  period,
  onChangePeriod,
  client,
}: DashboardViewProps) {
  // En el teléfono el resumen empieza plegado; desde md se ve siempre.
  const [resumenAbierto, setResumenAbierto] = useState(false);
  const [statusTab, setStatusTab] = useState<StatusTab>('estatus');
  const [selectedCube, setSelectedCube] = useState<string | null>(null);
  const [breakdownModal, setBreakdownModal] = useState<'cuentas' | 'cubos' | null>(null);

  const snapshot = useMemo(() => getDashboardSnapshot(period, client), [period, client]);

  // «Exitoso Alerta» es cifra aparte: ni suma en Exitoso ni en No Exitoso, pero sí es parte de lo terminado.
  const totalBar = snapshot.exitosoCount + snapshot.exitosoAlertaCount + snapshot.noExitosoCount || 1;
  const okPct = ((snapshot.exitosoCount / totalBar) * 100).toFixed(1);
  const alertPct = ((snapshot.exitosoAlertaCount / totalBar) * 100).toFixed(1);
  const errPct = ((snapshot.noExitosoCount / totalBar) * 100).toFixed(1);

  const axisColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e2f4f' : '#e8ebf2';
  const lineColor = isDark ? COLOR_NAVY_LINE_DARK : COLOR_NAVY_LINE;
  const barPrimary = isDark ? COLOR_BAR_PRIMARY_DARK : COLOR_BAR_PRIMARY;
  const tooltipStyle = {
    backgroundColor: isDark ? '#111b30' : '#ffffff',
    borderColor: isDark ? '#2b3f66' : '#d8dee9',
    borderRadius: 8,
    color: isDark ? '#f1f5f9' : '#334155',
    fontSize: 12,
  };

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {/* Período selector placed above KPI cards */}
      <div className="flex items-center justify-between gap-2">
        <div className="relative inline-block">
          <select
            aria-label="Seleccionar período"
            value={period}
            onChange={(e) => onChangePeriod(e.target.value as PeriodKey)}
            className="appearance-none min-h-[36px] pl-3 pr-7 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-[#0e3d73] dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring cursor-pointer"
          >
            <option value="dia-anterior">Día anterior</option>
            <option value="7-dias">Últimos 7 días</option>
            <option value="30-dias">Últimos 30 días</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
        </div>
        <span className="text-[11px] font-body text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
          {snapshot.rangeText}
        </span>
      </div>

      {/* Main Top Section: Compact KPI Matrix (2-col on mobile!) + Estatus y Fallas */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-3 sm:gap-4 items-start">
        <article data-guia="resumen" className="xl:col-span-8 overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
          <div className="bg-panel text-white px-3.5 sm:px-5 py-1 md:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="font-title text-sm font-bold leading-snug">
                <span className="max-md:hidden">Resumen de Cargas</span>
                <BotonPlegar
                  abierto={resumenAbierto}
                  onClick={() => setResumenAbierto((abierto) => !abierto)}
                  controla="resumen-dashboard-cuerpo"
                  icono={<ChartColumn className="w-4 h-4 shrink-0" aria-hidden="true" />}
                >
                  <span className="truncate">Resumen de Cargas</span>
                </BotonPlegar>
              </h2>
              <p className="hidden md:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
                Indicadores principales, desglose por estatus, cargas por revisar y evaluación ({snapshot.rangeText}).
              </p>
            </div>
          </div>
          <div id="resumen-dashboard-cuerpo" className={resumenAbierto ? '' : 'max-md:hidden'}>

            {/* Row 1: 4 Primary KPIs — 2x2 grid on mobile for density */}
            <div className="grid grid-cols-2 lg:grid-cols-4 border-collapse">
              {snapshot.topMetrics.map((m, idx) => (
                <KpiBlock
                  key={m.label}
                  cell={m}
                  onNavigate={onNavigate}
                  className={`${idx % 2 === 1 ? 'border-l border-light-outline dark:border-dark-outline' : ''} ${
                    idx >= 2 ? 'border-t lg:border-t-0 lg:border-l border-light-outline dark:border-dark-outline' : ''
                  }`}
                />
              ))}
            </div>

            {/* Section: Desglose por Estatus */}
            <div className="border-t border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container/60 px-2.5 sm:px-3 py-1">
              <span className="font-label text-[10px] font-bold tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                DESGLOSE POR ESTATUS
              </span>
            </div>
            <div className="border-t border-light-outline dark:border-dark-outline grid grid-cols-2 sm:grid-cols-4">
              {snapshot.statusBreakdown.map((m, idx) => (
                <KpiBlock
                  key={m.label}
                  cell={m}
                  onNavigate={onNavigate}
                  className={`${idx >= 1 ? 'sm:border-l border-light-outline dark:border-dark-outline' : ''} ${
                    idx % 2 === 1 ? 'border-l border-light-outline dark:border-dark-outline' : ''
                  } ${idx >= 2 ? 'border-t sm:border-t-0 border-light-outline dark:border-dark-outline' : ''}`}
                />
              ))}
            </div>

            {/* Section: Cargas por Revisar — compact 2-col on mobile, 5x2 on desktop */}
            <div className="border-t border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container/60 px-2.5 sm:px-3 py-1">
              <span className="font-label text-[10px] font-bold tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                CARGAS POR REVISAR
              </span>
            </div>
            <div className="border-t border-light-outline dark:border-dark-outline grid grid-cols-2 lg:grid-cols-5">
              {[...snapshot.reviewLoadsRow1, ...snapshot.reviewLoadsRow2, ...snapshot.reviewLoadsRow3].map((m, idx) => (
                <KpiBlock
                  key={m.label}
                  cell={m}
                  onNavigate={onNavigate}
                  className={`border-b border-light-outline dark:border-dark-outline ${
                    idx % 2 === 1 ? 'border-l border-light-outline dark:border-dark-outline' : ''
                  } ${idx % 5 === 0 ? 'lg:border-l-0' : 'lg:border-l'} ${idx >= 5 ? 'lg:border-b-0' : ''} ${
                    idx >= 8 ? 'border-b-0' : ''
                  }`}
                />
              ))}
            </div>

            {/* Section: Cubos/Tareas Detenidos */}
            <div className="border-t border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container/60 px-2.5 sm:px-3 py-1">
              <span className="font-label text-[10px] font-bold tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                CUBOS/TAREAS DETENIDOS
              </span>
            </div>
            <div className="border-t border-light-outline dark:border-dark-outline">
              <KpiBlock cell={snapshot.stoppedTasks} onNavigate={onNavigate} />
            </div>

            {/* Section: Evaluación de Carga — 2x2 grid on mobile */}
            <div className="border-t border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container/60 px-2.5 sm:px-3 py-1">
              <span className="font-label text-[10px] font-bold tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                EVALUACIÓN DE CARGA
              </span>
            </div>
            <div className="border-t border-light-outline dark:border-dark-outline grid grid-cols-2 lg:grid-cols-4">
              {snapshot.evaluationMetrics.map((m, idx) => (
                <KpiBlock
                  key={m.label}
                  cell={m}
                  onNavigate={onNavigate}
                  className={`${idx % 2 === 1 ? 'border-l border-light-outline dark:border-dark-outline' : ''} ${
                    idx >= 2 ? 'border-t lg:border-t-0 lg:border-l border-light-outline dark:border-dark-outline' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        </article>

        {/* Right Side: Calm Estatus y Fallas Card */}
        <article data-guia="estatus" className="xl:col-span-4 overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
          <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-title text-sm font-bold leading-snug">
                Estatus y Fallas
              </h2>
              <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
                Distribución porcentual, causas y fallas por hora.
              </p>
            </div>
          </div>

          <div className="p-3.5 sm:p-5 flex flex-col gap-3">
            <div
              className="grid grid-cols-3 gap-1 p-1 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline"
              role="tablist"
              aria-label="Vista de estatus y fallas"
            >
              {(
                [
                  ['estatus', 'Estatus'],
                  ['causas', 'Causas'],
                  ['hora', 'Por hora'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={statusTab === key}
                  onClick={() => setStatusTab(key)}
                  className={`py-1.5 px-2 rounded-[6px] font-label text-xs font-semibold transition-colors whitespace-nowrap text-center ${
                    statusTab === key
                      ? 'bg-light-surface dark:bg-dark-surface text-[#0e3d73] dark:text-dark-title shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="pt-0.5">
            {statusTab === 'estatus' && (
              <div className="flex flex-col gap-2.5">
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Distribución porcentual de tareas terminadas en el período.
                </p>

                <div className="w-full h-5 sm:h-6 rounded-[4px] overflow-hidden flex gap-0.5 bg-light-surface-container dark:bg-dark-surface-container">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${okPct}%`, backgroundColor: COLOR_SUCCESS }}
                    title={`Exitoso: ${okPct}%`}
                  />
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${alertPct}%`, backgroundColor: COLOR_ALERT }}
                    title={`Exitoso Alerta: ${alertPct}%`}
                  />
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${errPct}%`, backgroundColor: COLOR_FAILURE }}
                    title={`No exitoso: ${errPct}%`}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-body text-light-on-surface dark:text-dark-on-surface">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: COLOR_SUCCESS }} aria-hidden="true" />
                    <span>
                      Exitoso: <strong>{snapshot.exitosoCount.toLocaleString('es-MX')}</strong> ({okPct}%)
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: COLOR_ALERT }} aria-hidden="true" />
                    <span>
                      Exitoso Alerta: <strong>{snapshot.exitosoAlertaCount.toLocaleString('es-MX')}</strong> ({alertPct}%)
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: COLOR_FAILURE }} aria-hidden="true" />
                    <span>
                      Fallidas: <strong>{snapshot.noExitosoCount.toLocaleString('es-MX')}</strong> ({errPct}%)
                    </span>
                  </span>
                </div>
              </div>
            )}

            {statusTab === 'causas' && (
              <div className="flex flex-col gap-2.5">
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Principales causas en tareas por revisar.
                </p>
                <div className="flex flex-col gap-2">
                  {snapshot.failureCauses.map((item, idx) => {
                    const max = snapshot.failureCauses[0]?.cantidad || 1;
                    return (
                      <div key={item.causa} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-light-on-surface dark:text-dark-on-surface truncate pr-2">
                            {item.causa}
                          </span>
                          <span className="font-mono font-semibold text-light-title dark:text-dark-title tabular-nums">
                            {item.cantidad}
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-pill bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                          <div
                            className="h-full rounded-pill"
                            style={{
                              width: `${(item.cantidad / max) * 100}%`,
                              backgroundColor: idx === 0 ? COLOR_FAILURE : isDark ? '#60a5fa' : '#475569',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {statusTab === 'hora' && (
              <div className="flex flex-col gap-2">
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Fallas por hora (ventana nocturna).
                </p>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={snapshot.hourlyBreakdown} margin={{ top: 6, right: 4, left: -24, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                      <XAxis dataKey="hora" tick={{ fill: axisColor, fontSize: 10 }} />
                      <YAxis tick={{ fill: axisColor, fontSize: 10 }} allowDecimals={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="noExitoso" name="Fallas" fill={COLOR_FAILURE} radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
            </div>
          </div>
        </article>
      </section>

      {/* Row 2: Top 10 Cuentas & Top 10 Cubos Combo Charts */}
      <section data-guia="rankings" className="grid grid-cols-1 xl:grid-cols-2 gap-3 sm:gap-4 items-stretch">
        {/* Top 10 Cuentas */}
        <article className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
          <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-title text-sm font-bold leading-snug">
                Top 10 Cuentas con Menor Éxito
              </h2>
              <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
                Ordenadas de menor a mayor porcentaje ({snapshot.rangeText}). Clic en una barra para ir a Análisis Filtrado.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBreakdownModal('cuentas')}
              className="inline-flex items-center justify-center min-h-[34px] px-3 rounded-btn bg-white text-navy dark:bg-navy dark:text-white font-label text-xs font-semibold hover:bg-slate-100 dark:hover:bg-navy-bright transition-colors whitespace-nowrap shrink-0"
            >
              Ver todas ({snapshot.totalCuentas})
            </button>
          </div>

          <div className="p-2.5 sm:p-5 flex-1 flex flex-col gap-1.5">
            <div className="flex items-center justify-end gap-3 text-[11px] font-label text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: COLOR_SUCCESS }} />
                Exitoso
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: COLOR_FAILURE }} />
                Fallas
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-0.5" style={{ backgroundColor: lineColor }} />
                Tasa %
              </span>
            </div>

            <div className="h-56 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={snapshot.topAccounts}
                  margin={{ top: 18, right: 2, left: -20, bottom: 42 }}
                  onClick={(state) => {
                    const label = state?.activeLabel;
                    if (label) {
                      onNotify(`Abriendo Análisis Filtrado para ${label}.`);
                      onNavigate('analisis-filtrado');
                    }
                  }}
                >
                  <CartesianGrid stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="name"
                    angle={-35}
                    textAnchor="end"
                    interval={0}
                    tick={{ fill: axisColor, fontSize: 10 }}
                    axisLine={{ stroke: gridColor }}
                  />
                  <YAxis yAxisId="left" tick={{ fill: axisColor, fontSize: 10.5 }} axisLine={false} tickLine={false} />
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
                  <Bar yAxisId="left" dataKey="exitoso" name="Exitoso" stackId="a" fill={COLOR_SUCCESS} maxBarSize={34} className="cursor-pointer" />
                  <Bar yAxisId="left" dataKey="noExitoso" name="No Exitoso" stackId="a" fill={COLOR_FAILURE} maxBarSize={34} className="cursor-pointer" />
                  <Line
                    yAxisId="right"
                    type="linear"
                    dataKey="tasa"
                    name="Tasa %"
                    stroke={lineColor}
                    strokeWidth={2}
                    dot={{ r: 3, fill: isDark ? '#111b30' : '#ffffff', stroke: lineColor, strokeWidth: 1.75 }}
                    activeDot={{ r: 5 }}
                  >
                    <LabelList
                      dataKey="tasa"
                      position="top"
                      offset={6}
                      formatter={(v: unknown) => `${Number(v).toFixed(0)}%`}
                      style={{ fill: isDark ? '#cbd5e1' : '#334155', fontSize: 9.5, fontWeight: 600 }}
                    />
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </article>

        {/* Top 10 Cubos */}
        <article className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
          <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-title text-sm font-bold leading-snug">
                Top 10 Cubos con Menor Éxito
              </h2>
              <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
                Cubos con fallas ({snapshot.rangeText}). Los de 0.0% se agrupan en la primera columna.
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

          <div className="p-2.5 sm:p-5 flex-1 flex flex-col gap-1.5">
            <div className="flex items-center justify-end gap-3 text-[11px] font-label text-light-on-surface-variant dark:text-dark-on-surface-variant px-1">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: COLOR_SUCCESS }} />
                Exitoso
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-[2px]" style={{ backgroundColor: COLOR_FAILURE }} />
                Fallas
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-3 h-0.5" style={{ backgroundColor: lineColor }} />
                Tasa %
              </span>
            </div>

            <div className="h-56 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={snapshot.topCubes} margin={{ top: 18, right: 2, left: -20, bottom: 52 }}>
                  <CartesianGrid stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="name"
                    angle={-35}
                    textAnchor="end"
                    interval={0}
                    tick={{ fill: axisColor, fontSize: 9.5 }}
                    axisLine={{ stroke: gridColor }}
                  />
                  <YAxis yAxisId="left" tick={{ fill: axisColor, fontSize: 10.5 }} axisLine={false} tickLine={false} />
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
                  <Bar yAxisId="left" dataKey="exitoso" name="Exitoso" stackId="a" fill={COLOR_SUCCESS} maxBarSize={32} />
                  <Bar yAxisId="left" dataKey="noExitoso" name="No Exitoso" stackId="a" fill={COLOR_FAILURE} maxBarSize={32} />
                  <Line
                    yAxisId="right"
                    type="linear"
                    dataKey="tasa"
                    name="Tasa %"
                    stroke={lineColor}
                    strokeWidth={2}
                    dot={{ r: 3, fill: isDark ? '#111b30' : '#ffffff', stroke: lineColor, strokeWidth: 1.75 }}
                  >
                    <LabelList
                      dataKey="tasa"
                      position="top"
                      offset={6}
                      formatter={(v: unknown) => `${Number(v).toFixed(0)}%`}
                      style={{ fill: isDark ? '#cbd5e1' : '#334155', fontSize: 9.5, fontWeight: 600 }}
                    />
                  </Line>
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </article>
      </section>

      {/* Row 3: Tendencia Histórica */}
      <article data-guia="tendencia" className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
        <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-title text-sm font-bold leading-snug">
              Tendencia Histórica (14 Dic 2026 a 27 Dic 2026)
            </h2>
            <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
              Tareas exitosas y fallidas por día con porcentaje de éxito (eje derecho).
            </p>
          </div>
        </div>

        <div className="p-2.5 sm:p-5 flex flex-col gap-2.5">
          <div className="h-56 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={snapshot.historical} margin={{ top: 12, right: 0, left: -16, bottom: 4 }}>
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
              <Bar yAxisId="left" dataKey="exitoso" name="Exitoso" stackId="h" fill={COLOR_SUCCESS} maxBarSize={36} />
              <Bar yAxisId="left" dataKey="noExitoso" name="No Exitoso" stackId="h" fill={COLOR_FAILURE} maxBarSize={36} />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="tasa"
                name="Tasa %"
                stroke={lineColor}
                strokeWidth={2}
                dot={{ r: 3, fill: isDark ? '#111b30' : '#ffffff', stroke: lineColor, strokeWidth: 1.75 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

          <p className="font-body text-[11.5px] sm:text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Día con menor tasa:{' '}
            <strong className="text-[#b43c4b] dark:text-rose-400 font-semibold">{snapshot.worstDayText}</strong>
          </p>
        </div>
      </article>

      {/* Row 4: Duración de Cargas & Tiempo por Cubos */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-3 sm:gap-4 items-stretch">
        {/* Duración de Cargas Diarias de Tareas */}
        <article className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
          <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-title text-sm font-bold leading-snug">
                Duración de Cargas Diarias
              </h2>
              <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
                Cargas por rango de tiempo ({snapshot.rangeText}). Clic en una barra para ver el desglose.
              </p>
            </div>
          </div>

          <div className="p-2.5 sm:p-5 flex-1 flex flex-col gap-2.5">
            <div className="h-52 sm:h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={snapshot.durationBuckets}
                margin={{ top: 20, right: 6, left: -20, bottom: 8 }}
                onClick={(state) => {
                  const lbl = state?.activeLabel;
                  if (lbl) {
                    onNotify(`Mostrando Tiempos de Cargas para rango ${lbl}.`);
                    onNavigate('tiempos-cargas');
                  }
                }}
              >
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fill: axisColor, fontSize: 9.5 }}
                  axisLine={{ stroke: gridColor }}
                />
                <YAxis tick={{ fill: axisColor, fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="tareas"
                  name="Tareas"
                  fill={barPrimary}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={38}
                  className="cursor-pointer"
                >
                  <LabelList
                    dataKey="tareas"
                    position="top"
                    offset={5}
                    style={{ fill: isDark ? '#cbd5e1' : '#334155', fontSize: 10.5, fontWeight: 600 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

            <p className="font-body text-[11px] sm:text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {snapshot.totalTerminadas.toLocaleString('es-MX')} cargas medidas en el log de BITAM.
            </p>
          </div>
        </article>

        {/* Tiempo por Cubos */}
        <article className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
          <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-title text-sm font-bold leading-snug">
                Tiempo por Cubos
              </h2>
              <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
                Tiempo promedio por carga nocturna en cada cubo. Clic en una barra para ver sus cargas.
              </p>
            </div>
          </div>

          <div className="p-2.5 sm:p-5 flex-1 flex flex-col gap-2.5">
            <div className="h-56 sm:h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={snapshot.cubeDurations}
                  margin={{ top: 24, right: 6, left: -12, bottom: 48 }}
                  onClick={(state) => {
                    const lbl = state?.activeLabel;
                    if (lbl) {
                      setSelectedCube(String(lbl));
                    }
                  }}
                >
                <CartesianGrid stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="cubo"
                  angle={-35}
                  textAnchor="end"
                  interval={0}
                  tick={{ fill: axisColor, fontSize: 9.5 }}
                  axisLine={{ stroke: gridColor }}
                />
                <YAxis
                  domain={[0, 1080]}
                  ticks={[0, 180, 360, 540, 720, 900, 1080]}
                  tickFormatter={formatSecondsToMinSec}
                  tick={{ fill: axisColor, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val: unknown) => {
                    const sec = Number(val);
                    const m = Math.floor(sec / 60);
                    const s = sec % 60;
                    return [`${m} min ${s} s`, 'Tiempo Promedio'];
                  }}
                />
                <Bar
                  dataKey="segundos"
                  name="Tiempo Promedio"
                  fill={barPrimary}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={30}
                  className="cursor-pointer"
                  onClick={(entry) => {
                    const cubo = (entry as unknown as { cubo?: string; payload?: { cubo?: string } })?.cubo
                      ?? (entry as unknown as { payload?: { cubo?: string } })?.payload?.cubo;
                    if (cubo) setSelectedCube(String(cubo));
                  }}
                >
                  <LabelList
                    dataKey="label"
                    position="top"
                    offset={5}
                    style={{ fill: isDark ? '#cbd5e1' : '#334155', fontSize: 9, fontWeight: 600 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="font-body text-[11px] sm:text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {snapshot.totalTerminadas.toLocaleString('es-MX')} cargas medidas con cubo asignado.
          </p>
          </div>
        </article>
      </section>

      <CubeLoadsModal
        key={selectedCube ?? 'none'}
        cubeShortName={selectedCube}
        onClose={() => setSelectedCube(null)}
      />

      <TopBreakdownModal
        key={breakdownModal ?? 'none'}
        mode={breakdownModal}
        totalCount={breakdownModal === 'cubos' ? 103 : 36}
        rangeText={snapshot.rangeText}
        onSelectItem={(name) => {
          onNotify(`Abriendo Análisis Filtrado para ${name}.`);
          onNavigate('analisis-filtrado');
        }}
        onClose={() => setBreakdownModal(null)}
      />
    </div>
  );
}
