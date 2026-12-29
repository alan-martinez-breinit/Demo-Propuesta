import React, { useMemo, useState } from 'react';
import { ChevronRight, CircleAlert, CircleCheck, Gauge, Info, LayoutGrid, List, TriangleAlert, Users, X } from 'lucide-react';
import { DcaCard } from './DcaCard';
import type { EvaluacionCargaState } from './evaluacionCargaState';
import {
  BANDS,
  CRITERIA,
  EVAL_CLIENTS,
  bandOf,
  clientRowOf,
  cubeScore,
  dmsScore,
  formatScore,
  isRatedCube,
  levelOf,
  scoreValueOf,
  type ClientEntry,
  type ClientRow,
  type CubeEntry,
  type LevelId,
  type Points,
} from '../data/evaluacionCargaData';
import { NotApplicableNote, PointsCell, pointsTone } from './EvaluacionCargaCells';
import { CriterionDetailModal, type CriterionDetail } from './EvaluacionCriterionModal';
import { EvaluacionDmsPage } from './EvaluacionDmsPage';
import { EvaluacionPuntosMovil, FIXED_CELL, PointsViewSwitch } from './EvaluacionPuntosMovil';

type ViewMode = 'lista' | 'tarjetas';

const LEVEL_PILL: Record<LevelId, { text: string; box: string; dot: string; bar: string; textClass: string }> = {
  critico: {
    text: 'Crítico',
    box: 'bg-rose-50 border-rose-200 text-[#b43c4b] dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300',
    dot: 'bg-[#e11d48]',
    bar: 'bg-[#f43f5e]',
    textClass: 'text-[#b43c4b] dark:text-rose-300',
  },
  sinEvaluar: {
    text: 'Crítico · Sin evaluar',
    box: 'bg-rose-50 border-rose-200 text-[#b43c4b] dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300',
    dot: 'bg-[#e11d48]',
    bar: 'bg-[#f43f5e]',
    textClass: 'text-[#b43c4b] dark:text-rose-300',
  },
  regular: {
    text: 'Regular',
    box: 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300',
    dot: 'bg-amber-500',
    bar: 'bg-amber-400',
    textClass: 'text-amber-700 dark:text-amber-300',
  },
  bueno: {
    text: 'Bueno',
    box: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300',
    dot: 'bg-blue-500',
    bar: 'bg-blue-500',
    textClass: 'text-blue-700 dark:text-blue-300',
  },
  excelente: {
    text: 'Excelente',
    box: 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    bar: 'bg-emerald-500',
    textClass: 'text-emerald-700 dark:text-emerald-400',
  },
};

function LevelPill({ level }: { level: LevelId }) {
  const meta = LEVEL_PILL[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill border text-[11px] font-semibold whitespace-nowrap ${meta.box}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} aria-hidden="true" />
      {meta.text}
    </span>
  );
}

function ScoreBar({ score, level }: { score: number; level: LevelId }) {
  return (
    <div className="h-2 w-full rounded-pill bg-light-surface-container dark:bg-dark-surface-container overflow-hidden" aria-hidden="true">
      <div className={`h-full rounded-pill ${LEVEL_PILL[level].bar}`} style={{ width: `${Math.min(100, score * 10)}%` }} />
    </div>
  );
}

function DmsChips({ dms }: { dms: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {dms.map((name) => (
        <span
          key={name}
          className="px-2 py-0.5 rounded-btn border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface"
        >
          {name}
        </span>
      ))}
    </div>
  );
}

function scoreLabel(row: ClientRow): string {
  return levelOf(row) === 'sinEvaluar' ? '0' : formatScore(row.score);
}

function clientSubtitle(row: ClientRow): string {
  if (row.cubesEvaluated === 0) return 'Sin cubos evaluados';
  if (row.criticalCubes > 0) return `${row.criticalCubes} ${row.criticalCubes === 1 ? 'cubo' : 'cubos'} en nivel crítico`;
  return '';
}

/** Tarjeta compacta de resumen; si trae `onClick` funciona como filtro. */
function SummaryCard({
  label,
  value,
  unit,
  icon: Icon,
  valueClass,
  active,
  onClick,
  className = '',
}: {
  label: string;
  value: string;
  unit: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
  valueClass: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const body = (
    <>
      <span className="flex items-center justify-between gap-2 text-[11px] font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <span className="truncate">{label}</span>
        <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden={true} />
      </span>
      <span className="flex items-baseline gap-1.5 min-w-0">
        <span className={`font-mono text-lg font-bold tabular-nums leading-none ${valueClass}`}>{value}</span>
        <span className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">{unit}</span>
      </span>
    </>
  );
  const base =
    `${className} flex flex-col gap-1 min-w-0 rounded-card bg-light-surface dark:bg-dark-surface border px-3 py-2 text-left shadow-[0_1px_3px_rgba(9,47,135,0.06),0_1px_2px_rgba(9,47,135,0.04)] dark:shadow-none`;
  if (!onClick) {
    return <div className={`${base} border-light-outline dark:border-dark-outline`}>{body}</div>;
  }
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`${base} transition-colors hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
        active ? 'border-light-primary ring-2 ring-light-primary/25' : 'border-light-outline dark:border-dark-outline'
      }`}
    >
      {body}
    </button>
  );
}

function statusOf(points: Points): { text: string; className: string } {
  if (points === null) return { text: 'Sin dato', className: 'text-light-on-surface-variant dark:text-dark-on-surface-variant' };
  if (points === 'NA') return { text: 'No aplica', className: 'text-violet-700 dark:text-violet-300' };
  return { text: `${points} / 10`, className: pointsTone(points) };
}

/** Miga «Clientes > cliente» para el topbar; solo aparece con un cliente abierto. */
export function EvaluacionCargaBreadcrumb({ state }: { state: EvaluacionCargaState }) {
  const { openClient, goToClients, openDms, closeDms } = state;
  if (!openClient) return null;
  return (
    <>
      <ChevronRight className="w-3 h-3 text-light-on-surface-variant/60" aria-hidden="true" />
      <button
        type="button"
        onClick={goToClients}
        className="text-[11.5px] font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
      >
        Clientes
      </button>
      <ChevronRight className="w-3 h-3 text-light-on-surface-variant/60" aria-hidden="true" />
      {openDms ? (
        <button
          type="button"
          onClick={closeDms}
          className="text-[11.5px] font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
        >
          {openClient}
        </button>
      ) : (
        <span className="px-2 py-0.5 rounded-btn bg-light-primary/10 dark:bg-dark-primary/15 text-[11.5px] font-label font-semibold text-[#0e3d73] dark:text-dark-title">
          {openClient}
        </span>
      )}
      {openDms && (
        <>
          <ChevronRight className="w-3 h-3 text-light-on-surface-variant/60" aria-hidden="true" />
          <span className="text-[11.5px] font-label font-semibold text-light-title dark:text-dark-title">{openDms.cube}</span>
          <ChevronRight className="w-3 h-3 text-light-on-surface-variant/60" aria-hidden="true" />
          <span className="px-2 py-0.5 rounded-btn bg-light-primary/10 dark:bg-dark-primary/15 text-[11.5px] font-label font-semibold text-[#0e3d73] dark:text-dark-title">
            {openDms.dms}
          </span>
        </>
      )}
    </>
  );
}

export function EvaluacionCargaView({ state }: { state: EvaluacionCargaState }) {
  const { filters, patchFilters, openClient, openClientDetail, openDms, openDmsDetail } = state;
  // En móvil se abre en «Tarjetas»: la tabla de clientes en 350 px no cabe. La tabla no se toca; sigue disponible con «Lista».
  const [view, setView] = useState<ViewMode>(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches ? 'tarjetas' : 'lista',
  );
  const [openCube, setOpenCube] = useState<string | null>(null);
  // En el teléfono, los puntos salen por cubo; la tabla completa queda a un toque.
  const [fullTable, setFullTable] = useState(false);
  const [hideNotApplicable, setHideNotApplicable] = useState(true);
  const [hideUnrated, setHideUnrated] = useState(true);
  // El número de la matriz cuyo «por qué salió» está abierto (null = ninguno).
  const [detail, setDetail] = useState<CriterionDetail | null>(null);

  const allRows = useMemo(() => EVAL_CLIENTS.map(clientRowOf), []);

  const visibleRows = useMemo(
    () =>
      allRows
        .filter((row) => {
          const { client } = row;
          if (filters.responsable !== 'Todos' && !client.responsables.includes(filters.responsable)) return false;
          if (filters.clientes.length > 0 && !filters.clientes.includes(client.name)) return false;
          if (filters.dms.length > 0 && !client.dms.some((name) => filters.dms.includes(name))) return false;
          if (filters.calificaciones.length > 0 && !filters.calificaciones.includes(scoreValueOf(row.score))) return false;
          return true;
        })
        .sort((a, b) => a.score - b.score || a.client.name.localeCompare(b.client.name, 'es')),
    [allRows, filters],
  );

  // El cliente abierto con «Ver cubos». Los filtros de la lista no lo quitan: la miga del topbar lo muestra.
  const activeRow: ClientRow | null = openClient
    ? (allRows.find((row) => row.client.name === openClient) ?? null)
    : null;
  const activeClient: ClientEntry | null = activeRow ? activeRow.client : null;

  const activeCubes: CubeEntry[] = activeClient
    ? activeClient.cubes.filter((cube) => filters.cubos === 'todos' || isRatedCube(cube))
    : [];

  // Una columna por cada DMS de cada cubo, en el orden de los cubos.
  const columns = activeCubes.flatMap((cube) =>
    cube.evaluations.map((evaluation) => ({ cube: cube.name, dms: evaluation.dms, points: evaluation.points, evaluation })),
  );
  const shownColumns = hideUnrated ? columns.filter((column) => column.points.some((point) => point !== null)) : columns;
  const shownRows = CRITERIA.map((_, index) => index).filter(
    (index) =>
      !hideNotApplicable || shownColumns.length === 0 || !shownColumns.every((column) => column.points[index] === 'NA'),
  );
  const groups = shownColumns.reduce<{ cube: string; columns: typeof shownColumns }[]>((acc, column) => {
    const last = acc[acc.length - 1];
    if (last && last.cube === column.cube) last.columns.push(column);
    else acc.push({ cube: column.cube, columns: [column] });
    return acc;
  }, []);

  function totalOf(index: number): number | null {
    const numbers = shownColumns
      .map((column) => column.points[index])
      .filter((point): point is number => typeof point === 'number');
    if (numbers.length === 0) return null;
    return numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
  }

  const checklistCube = openCube ? (activeCubes.find((cube) => cube.name === openCube) ?? null) : null;

  // Los cubos del cliente sin ninguna calificación: no cuentan y se avisan al pie de la matriz.
  const ignoredCubes = activeClient ? activeClient.cubes.filter((cube) => cubeScore(cube) === null) : [];
  // Calificación de cada columna (su DMS dentro del cubo) y de la matriz: el promedio de las columnas calificadas.
  const footerColumnScores = shownColumns.map((column) => dmsScore(column.points));
  const footerRatedScores = footerColumnScores.filter((score): score is number => score !== null);
  const footerOverall =
    footerRatedScores.length > 0 ? footerRatedScores.reduce((sum, value) => sum + value, 0) / footerRatedScores.length : null;

  const totalAverage = allRows.length > 0 ? allRows.reduce((sum, row) => sum + row.score, 0) / allRows.length : 0;
  const selectedScores = filters.calificaciones;

  // El DMS abierto (si lo hay) ocupa la pantalla, como su página de puntos por servidor.
  const dmsCube = openDms && activeClient ? (activeClient.cubes.find((cube) => cube.name === openDms.cube) ?? null) : null;
  const dmsEvaluation =
    openDms && dmsCube ? (dmsCube.evaluations.find((evaluation) => evaluation.dms === openDms.dms) ?? null) : null;
  if (activeClient && dmsCube && dmsEvaluation) {
    return (
      <EvaluacionDmsPage
        key={`${dmsCube.name}|${dmsEvaluation.dms}`}
        client={activeClient}
        cube={dmsCube}
        evaluation={dmsEvaluation}
      />
    );
  }

  function handleOpenClient(name: string) {
    setOpenCube(null);
    setDetail(null);
    openClientDetail(name);
  }

  function toggleCube(name: string) {
    setOpenCube((current) => (current === name ? null : name));
  }

  function toggleBand(values: string[]) {
    const same = values.length === selectedScores.length && values.every((value) => selectedScores.includes(value));
    patchFilters({ calificaciones: same ? [] : values });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className={`${activeRow ? 'hidden md:flex' : 'flex'} flex-wrap items-center gap-x-3 gap-y-1`}>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-[11px] font-semibold text-light-on-surface dark:text-dark-on-surface">
          <Gauge className="w-3 h-3" aria-hidden="true" />
          Escala de 10 pts
        </span>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Calificación diaria de calidad de carga por cliente y su detalle por cubo.
        </p>
      </div>

      {!activeRow && (
        <div data-guia="rangos-calidad" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          <SummaryCard
            className="col-span-2 lg:col-span-1"
            label="Total clientes"
            value={String(allRows.length)}
            unit={`cuentas · prom. ${formatScore(totalAverage)}`}
            icon={Users}
            valueClass="text-light-title dark:text-dark-title"
          />
          {BANDS.map((band) => {
            const count = allRows.filter((row) => bandOf(row) === band.id).length;
            const percent = allRows.length > 0 ? ((count / allRows.length) * 100).toFixed(1) : '0.0';
            const icon = band.id === 'critico' ? CircleAlert : band.id === 'regular' ? TriangleAlert : band.id === 'bueno' ? CircleCheck : Gauge;
            const valueClass =
              band.id === 'critico'
                ? 'text-[#b43c4b] dark:text-rose-300'
                : band.id === 'regular'
                  ? 'text-amber-700 dark:text-amber-300'
                  : band.id === 'bueno'
                    ? 'text-blue-700 dark:text-blue-300'
                    : 'text-emerald-700 dark:text-emerald-400';
            return (
              <SummaryCard
                key={band.id}
                label={band.label}
                value={String(count)}
                unit={`clientes · ${percent}%`}
                icon={icon}
                valueClass={valueClass}
                active={band.values.length === selectedScores.length && band.values.every((value) => selectedScores.includes(value))}
                onClick={() => toggleBand(band.values)}
              />
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className={`${activeRow ? 'flex' : 'hidden lg:flex'} flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1.5 text-[11px] font-label font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant`}>
          <span className="max-sm:sr-only">Rango de calidad:</span>
          <span className="inline-flex items-center gap-1.5 normal-case tracking-normal"><span className="w-2 h-2 rounded-full bg-[#e11d48]" aria-hidden="true" />0–5 Crítico</span>
          <span className="inline-flex items-center gap-1.5 normal-case tracking-normal"><span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />6–7 Regular</span>
          <span className="inline-flex items-center gap-1.5 normal-case tracking-normal"><span className="w-2 h-2 rounded-full bg-blue-500" aria-hidden="true" />8–9 Bueno</span>
          <span className="inline-flex items-center gap-1.5 normal-case tracking-normal"><span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />10 Excelente</span>
        </div>
        {!activeRow && (
          <div role="group" aria-label="Vista" className="flex w-full sm:w-auto p-0.5 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline">
            {(
              [
                { id: 'lista', label: 'Lista', icon: List },
                { id: 'tarjetas', label: 'Tarjetas', icon: LayoutGrid },
              ] as const
            ).map((option) => {
              const Icon = option.icon;
              const active = view === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setView(option.id)}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-11 lg:min-h-[30px] rounded-[6px] text-xs font-label font-semibold transition-colors ${
                    active ? 'bg-light-primary text-white shadow-sm' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-title dark:hover:text-dark-title'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {option.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!activeRow && (
        <DcaCard guia="calificaciones" className="overflow-hidden p-0">
          <div className="px-4 sm:px-5 py-3.5 border-b border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-title text-sm font-bold text-light-title dark:text-dark-title">Calificación por cliente</h2>
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {visibleRows.length} {visibleRows.length === 1 ? 'cliente' : 'clientes'}
              </span>
            </div>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Ordenado por prioridad de atención (críticos primero).
            </span>
          </div>

          {visibleRows.length === 0 ? (
            <p className="py-12 px-5 text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No hay clientes con esos filtros.
            </p>
          ) : view === 'lista' ? (
            <>
            <ul aria-label="Calificación por cliente" className="lg:hidden divide-y divide-light-outline dark:divide-dark-outline">
              {visibleRows.map((row) => {
                const level = levelOf(row);
                return (
                  <li key={row.client.name} className="relative flex items-center gap-3 px-4 py-3 active:bg-light-surface-container dark:active:bg-dark-surface-container">
                    <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                      <h3 className="text-sm font-bold text-light-title dark:text-dark-title [overflow-wrap:anywhere]">
                        <button
                          type="button"
                          onClick={() => handleOpenClient(row.client.name)}
                          className="text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus-ring"
                        >
                          {row.client.name}
                          <span className="sr-only">, ver cubos</span>
                        </button>
                      </h3>
                      <p className={`flex items-center gap-1.5 text-xs font-semibold ${LEVEL_PILL[level].textClass}`}>
                        <span className={`w-1.5 h-1.5 shrink-0 rounded-full ${LEVEL_PILL[level].dot}`} aria-hidden="true" />
                        {LEVEL_PILL[level].text}
                      </p>
                      <p className="text-xs text-light-on-surface dark:text-dark-on-surface">
                        {row.cubesEvaluated} de {row.cubesTotal} cubos
                        {row.criticalCubes > 0 && ` · ${row.criticalCubes} en nivel crítico`}
                      </p>
                      <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant [overflow-wrap:anywhere]">
                        <span className="sr-only">DMS: </span>
                        {row.client.dms.join(' · ')}
                      </p>
                    </div>
                    <p className="shrink-0 min-w-11 text-right">
                      <span className="sr-only">Calificación del día: </span>
                      <span className={`block font-mono text-xl font-bold tabular-nums leading-tight ${LEVEL_PILL[level].textClass}`}>{scoreLabel(row)}</span>
                      <span className="block text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">de 10</span>
                    </p>
                    <ChevronRight className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
                  </li>
                );
              })}
            </ul>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <caption className="sr-only">Calificación del día por cliente</caption>
                <thead>
                  <tr className="border-b border-light-outline dark:border-dark-outline text-left text-[11px] font-label font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <th scope="col" className="px-5 py-2.5 font-semibold">Cliente</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">DMS</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Cubos evaluados</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Calificación del día</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Nivel de calidad</th>
                    <th scope="col" className="px-5 py-2.5 font-semibold text-right">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => {
                    const level = levelOf(row);
                    return (
                      <tr key={row.client.name} className="border-b border-light-outline dark:border-dark-outline last:border-b-0 hover:bg-light-surface-container/50 dark:hover:bg-dark-surface-container/40">
                        <td className="px-5 py-3">
                          <p className="font-semibold text-light-title dark:text-dark-title">{row.client.name}</p>
                          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{clientSubtitle(row)}</p>
                        </td>
                        <td className="px-3 py-3"><DmsChips dms={row.client.dms} /></td>
                        <td className="px-3 py-3 font-mono text-xs tabular-nums whitespace-nowrap text-light-on-surface dark:text-dark-on-surface">
                          {row.cubesEvaluated} de {row.cubesTotal} cubos
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3 min-w-[180px]">
                            <div className="flex-1"><ScoreBar score={row.score} level={level} /></div>
                            <span className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${LEVEL_PILL[level].textClass}`}>
                              {scoreLabel(row)} / 10
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-3"><LevelPill level={level} /></td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleOpenClient(row.client.name)}
                            aria-label={`Ver cubos de ${row.client.name}`}
                            className="inline-flex items-center gap-1 whitespace-nowrap min-h-[34px] px-3 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-xs font-label font-semibold text-light-title dark:text-dark-title hover:border-light-primary hover:text-light-primary transition-colors"
                          >
                            Ver cubos
                            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            </>
          ) : (
            <ul aria-label="Calificación por cliente" className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 xl:grid-cols-3 gap-2.5 p-2.5 sm:p-3 lg:gap-3 lg:p-4">
              {visibleRows.map((row) => {
                const level = levelOf(row);
                return (
                  <li key={row.client.name} className="rounded-card border border-light-outline-variant dark:border-dark-outline-variant p-3.5 lg:p-4 flex flex-col gap-3 bg-light-surface dark:bg-dark-surface">
                    <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1.5">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm text-light-title dark:text-dark-title [overflow-wrap:anywhere]">{row.client.name}</h3>
                        <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{clientSubtitle(row)}</p>
                      </div>
                      <LevelPill level={level} />
                    </div>
                    <DmsChips dms={row.client.dms} />
                    <div className="mt-auto flex items-center gap-3">
                      <div className="flex-1"><ScoreBar score={row.score} level={level} /></div>
                      <span className={`font-mono text-sm lg:text-xs font-semibold tabular-nums ${LEVEL_PILL[level].textClass}`}>{scoreLabel(row)} / 10</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline dark:border-dark-outline">
                      <span className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {row.cubesEvaluated} de {row.cubesTotal} cubos
                      </span>
                      <button
                        type="button"
                        onClick={() => handleOpenClient(row.client.name)}
                        aria-label={`Ver cubos de ${row.client.name}`}
                        className="inline-flex items-center gap-1 min-h-11 lg:min-h-[34px] px-4 lg:px-3 rounded-btn border border-slate-500 lg:border-light-outline-variant dark:lg:border-dark-outline-variant text-sm lg:text-xs font-label font-semibold text-light-title dark:text-dark-title hover:border-light-primary hover:text-light-primary transition-colors"
                      >
                        Ver cubos
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </DcaCard>
      )}

      {activeRow && activeClient && (
        <>
          <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
            <DcaCard className="lg:col-span-5 p-4 md:p-5 flex flex-col justify-between gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-1 basis-44 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-btn border border-light-primary/20 bg-light-primary/10 dark:bg-dark-primary/15 font-title text-xl font-semibold text-[#0e3d73] dark:text-dark-title"
                  >
                    {Array.from(activeClient.name)[0]?.toUpperCase() ?? '?'}
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <h3 className="font-title text-base font-bold text-light-title dark:text-dark-title [overflow-wrap:anywhere]">{activeClient.name}</h3>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      DMS: {activeClient.dms.join(', ')} · Calificando {activeRow.cubesEvaluated} de {activeRow.cubesTotal} cubos
                    </p>
                  </div>
                </div>
                <span className="hidden md:inline-block shrink-0 whitespace-nowrap rounded-pill bg-light-surface-container dark:bg-dark-surface-container px-2.5 py-1 text-xs font-medium text-light-on-surface dark:text-dark-on-surface">
                  Por el momento
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Calificación del día
                    <span className="block md:hidden text-xs font-normal">Por el momento</span>
                  </span>
                  <span className={`font-mono text-[22px] font-semibold tabular-nums ${LEVEL_PILL[levelOf(activeRow)].textClass}`}>
                    {scoreLabel(activeRow)}
                    <span className="text-xs font-normal text-light-on-surface-variant dark:text-dark-on-surface-variant"> de 10 pts</span>
                  </span>
                </div>
                <ScoreBar score={activeRow.score} level={levelOf(activeRow)} />
              </div>
            </DcaCard>

            <DcaCard className="lg:col-span-7 p-4 md:p-5 flex flex-col gap-3 md:gap-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
                  <h3 className="font-title text-sm font-bold text-light-title dark:text-dark-title">Responsables asignados</h3>
                </div>
                <span className="font-mono text-[11px] rounded-pill bg-light-surface-container dark:bg-dark-surface-container px-2.5 py-0.5 text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {activeClient.responsables.length} {activeClient.responsables.length === 1 ? 'persona' : 'personas'}
                </span>
              </div>
              <ul className="grid grid-cols-2 gap-2">
                {activeClient.responsables.map((name) => (
                  <li
                    key={name}
                    className="flex min-w-0 items-center gap-2 md:gap-3 rounded-btn border border-light-outline dark:border-dark-outline bg-light-surface-container/60 dark:bg-dark-surface-container/60 p-2 md:p-3"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-navy/10 dark:bg-dark-primary/15 font-label text-xs font-semibold text-navy dark:text-dark-primary"
                    >
                      {name.split(' ').map((part) => part[0]).slice(0, 2).join('')}
                    </span>
                    <span className="min-w-0 text-sm font-medium leading-tight text-light-title dark:text-dark-title [overflow-wrap:anywhere]">{name}</span>
                  </li>
                ))}
              </ul>
            </DcaCard>
          </div>

          <DcaCard className="overflow-hidden p-0">
            <div className="px-4 md:px-5 py-3 border-b border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 md:gap-y-3">
              <div className="flex flex-wrap items-center gap-x-4 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <label className="inline-flex items-center gap-2 min-h-11 md:min-h-0 cursor-pointer">
                  <input type="checkbox" checked={hideNotApplicable} onChange={(e) => setHideNotApplicable(e.target.checked)} className="size-4 md:size-auto shrink-0 accent-[#0e3d73]" />
                  Ocultar filas donde todo es «No aplica»
                </label>
                <label className="inline-flex items-center gap-2 min-h-11 md:min-h-0 cursor-pointer">
                  <input type="checkbox" checked={hideUnrated} onChange={(e) => setHideUnrated(e.target.checked)} className="size-4 md:size-auto shrink-0 accent-[#0e3d73]" />
                  Ocultar cubos/DMS sin calificación
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#e11d48]" aria-hidden="true" />0 = Con fallas</span>
                <span>— Pendiente / Sin dato</span>
                <span className="inline-flex whitespace-nowrap px-2 py-0.5 rounded-pill bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300 font-semibold">No aplica</span>
              </div>
            </div>

            {shownColumns.length === 0 ? (
              <p className="py-12 px-5 text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Este cliente no tiene cubos que mostrar con estos filtros.
              </p>
            ) : (
              <>
              <PointsViewSwitch label="Por cubo" full={fullTable} onChange={setFullTable} />
              {!fullTable && (
                <div className="md:hidden border-t border-light-outline dark:border-dark-outline">
                  <EvaluacionPuntosMovil
                    average={{ title: 'Promedio de todos los cubos', score: footerOverall, points: CRITERIA.map((_, index) => totalOf(index)) }}
                    rows={shownRows}
                    sections={shownColumns.map((column, columnIndex) => ({
                      key: `${column.cube}|${column.dms}`,
                      title: column.cube,
                      subtitle: column.dms,
                      score: footerColumnScores[columnIndex],
                      points: column.points,
                      onOpen: (index) => setDetail({ cube: column.cube, evaluation: column.evaluation, index }),
                      action: { label: `Ver servidores de ${column.dms}`, onClick: () => openDmsDetail(column.cube, column.dms) },
                    }))}
                  />
                </div>
              )}
              {fullTable && shownColumns.length > 2 && (
                <p className="md:hidden px-4 pb-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Desliza hacia los lados para ver todos los cubos.
                </p>
              )}
              <div
                role="region"
                aria-label="Tabla de puntos por criterio y cubo"
                tabIndex={0}
                className={`${fullTable ? 'block' : 'hidden'} md:block overflow-x-auto dca-scroll max-md:border-t border-light-outline dark:border-dark-outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring`}
              >
                <table className="w-full md:min-w-[640px] text-sm max-md:text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline dark:border-dark-outline text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <th scope="col" rowSpan={2} className={`${FIXED_CELL} px-3 md:px-5 py-2.5 text-left font-semibold align-bottom max-md:text-slate-600 dark:max-md:text-slate-300`}>Puntos de criterio</th>
                      <th scope="col" rowSpan={2} className="px-3 py-2.5 text-center font-semibold align-bottom">Totales</th>
                      {groups.map((group) => {
                        const open = openCube === group.cube;
                        return (
                          <th key={group.cube} scope="colgroup" colSpan={group.columns.length} className="px-2 py-2 border-l border-light-outline dark:border-dark-outline">
                            <button
                              type="button"
                              aria-pressed={open}
                              onClick={() => toggleCube(group.cube)}
                              className={`w-full px-2 py-1 rounded-btn font-semibold text-xs text-center transition-colors ${
                                open ? 'bg-light-primary text-white' : 'text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                              }`}
                            >
                              {group.cube}
                            </button>
                          </th>
                        );
                      })}
                    </tr>
                    <tr className="border-b border-light-outline dark:border-dark-outline text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {shownColumns.map((column, index) => (
                        <th key={`${column.cube}-${column.dms}-${index}`} scope="col" className={`px-2 py-2 text-center font-medium ${index === 0 || shownColumns[index - 1].cube !== column.cube ? 'border-l border-light-outline dark:border-dark-outline' : ''}`}>
                          <button
                            type="button"
                            onClick={() => openDmsDetail(column.cube, column.dms)}
                            aria-label={`Ver los servidores de ${column.dms} en ${column.cube}`}
                            className="rounded-md px-1.5 py-0.5 font-mono transition-colors hover:bg-light-surface-container hover:text-light-primary dark:hover:bg-dark-surface-container dark:hover:text-dark-primary"
                          >
                            {column.dms}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {shownRows.map((index) => {
                      const total = totalOf(index);
                      return (
                        <tr key={CRITERIA[index]} className="border-b border-light-outline dark:border-dark-outline last:border-b-0">
                          <td className={`${FIXED_CELL} max-md:w-32 max-md:min-w-32 px-3 md:px-5 py-2.5 text-light-title dark:text-dark-title`}>
                            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-md:text-slate-600 dark:max-md:text-slate-300 mr-2">{String(index + 1).padStart(2, '0')}</span>
                            {CRITERIA[index]}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            {total === null ? (
                              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">—</span>
                            ) : (
                              <span className={`font-mono font-semibold tabular-nums ${pointsTone(total)}`}>{formatScore(total)}</span>
                            )}
                          </td>
                          {shownColumns.map((column, columnIndex) => (
                            <td key={`${column.cube}-${column.dms}-${columnIndex}`} className={`px-2 py-2.5 text-center ${columnIndex === 0 || shownColumns[columnIndex - 1].cube !== column.cube ? 'border-l border-light-outline dark:border-dark-outline' : ''}`}>
                              <PointsCell
                                points={column.points[index]}
                                onOpen={() => setDetail({ cube: column.cube, evaluation: column.evaluation, index })}
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-light-outline dark:border-dark-outline bg-light-surface-container/60 dark:bg-dark-surface-container/60">
                      <th scope="row" className={`${FIXED_CELL} px-3 md:px-5 py-3 text-left text-sm max-md:text-xs font-semibold text-light-title dark:text-dark-title`}>
                        Calificación (de 10)
                      </th>
                      <td
                        className={`px-3 py-3 text-center font-mono text-sm font-semibold tabular-nums ${
                          footerOverall === null ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant' : pointsTone(footerOverall)
                        }`}
                      >
                        {footerOverall === null ? '—' : formatScore(footerOverall)}
                      </td>
                      {shownColumns.map((column, columnIndex) => {
                        const score = footerColumnScores[columnIndex];
                        const startsCube = columnIndex === 0 || shownColumns[columnIndex - 1].cube !== column.cube;
                        return (
                          <td
                            key={`${column.cube}-${column.dms}-${columnIndex}`}
                            className={`px-2 py-3 text-center font-mono text-sm font-semibold tabular-nums ${
                              score === null ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant' : pointsTone(score)
                            } ${startsCube ? 'border-l border-light-outline dark:border-dark-outline' : ''}`}
                          >
                            {score === null ? '—' : formatScore(score)}
                          </td>
                        );
                      })}
                    </tr>
                  </tfoot>
                </table>
              </div>
              </>
            )}
            <NotApplicableNote />
          </DcaCard>

          {ignoredCubes.length > 0 && (
            <p role="note" className="flex items-start gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <Info className="mt-px w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-light-title dark:text-dark-title">
                  {ignoredCubes.length === 1
                    ? '1 cubo no se tomó en cuenta porque no cuenta con información:'
                    : `${ignoredCubes.length} cubos no se tomaron en cuenta porque no cuentan con información:`}
                </strong>{' '}
                {ignoredCubes.map((cube) => cube.name).join(', ')}.
              </span>
            </p>
          )}

          {checklistCube && (
            <DcaCard className={`overflow-hidden p-0 ${fullTable ? '' : 'max-md:hidden'}`}>
              <div className="px-5 py-3 border-b border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-title text-sm font-bold text-light-title dark:text-dark-title">Lista de cotejo · {checklistCube.name}</h3>
                  <span className="px-2 py-0.5 rounded-btn bg-light-surface-container dark:bg-dark-surface-container text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {checklistCube.universo}
                  </span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    Calificación: {cubeScore(checklistCube) === null ? '—' : formatScore(cubeScore(checklistCube) ?? 0)} / 10
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenCube(null)}
                  aria-label="Cerrar lista de cotejo"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-title dark:hover:text-dark-title transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              {checklistCube.evaluations.length === 0 ? (
                <p className="py-10 px-5 text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Este cubo no tiene DMS evaluados.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full md:min-w-[560px] text-xs">
                    <thead>
                      <tr className="border-b border-light-outline dark:border-dark-outline text-left font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <th scope="col" className="px-5 py-2.5 font-semibold">Criterio</th>
                        {checklistCube.evaluations.map((evaluation) => {
                          const score = dmsScore(evaluation.points);
                          return (
                            <th key={evaluation.dms} scope="col" className="px-3 py-2.5 font-semibold text-center">
                              <span className="font-mono">{evaluation.dms}</span>
                              <span className="block font-normal text-[11px]">{score === null ? '—' : `${formatScore(score)} / 10`}</span>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {CRITERIA.map((criterion, index) => (
                        <tr key={criterion} className="border-b border-light-outline dark:border-dark-outline last:border-b-0">
                          <td className="px-5 py-2 text-sm text-light-title dark:text-dark-title">{criterion}</td>
                          {checklistCube.evaluations.map((evaluation) => {
                            const status = statusOf(evaluation.points[index]);
                            return (
                              <td key={evaluation.dms} className={`px-3 py-2 text-center font-medium ${status.className}`}>
                                {status.text}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </DcaCard>
          )}
        </>
      )}
      <CriterionDetailModal detail={detail} onClose={() => setDetail(null)} />
    </div>
  );
}
