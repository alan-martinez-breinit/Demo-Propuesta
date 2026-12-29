import React, { useMemo, useState } from 'react';
import { ArrowUpDown, AlertTriangle, ChevronDown, Eye, Search } from 'lucide-react';
import { StoppedCube } from '../types';
import { DcaCard } from './DcaCard';

/** Tarea con ritmo bajo frente a su historial, dentro de un cubo. Datos ficticios de la demo. */
export interface PartialTask {
  id: string;
  cubo: string;
  cliente: string;
  nombre: string;
  motor: string;
  desdeHora: string;
  minutos: number;
  motivo: string;
}

export const PARTIAL_TASKS: PartialTask[] = [
  { id: 'TSK-118', cubo: 'CUB_VENTAS_VALLE', cliente: 'Concesionaria del Valle', nombre: 'Carga de refacciones diaria', motor: 'BPro Finanzas 2', desdeHora: '06:40:10', minutos: 21, motivo: 'Ritmo bajo: 40% de sus filas habituales.' },
  { id: 'TSK-122', cubo: 'CUB_INVENTARIO_NORTE', cliente: 'Grupo Norte Matriz', nombre: 'Cierre de inventario', motor: 'DCA TXT', desdeHora: '06:12:55', minutos: 49, motivo: 'Sin avance desde hace 49 min.' },
  { id: 'TSK-123', cubo: 'CUB_INVENTARIO_NORTE', cliente: 'Grupo Norte Matriz', nombre: 'Existencias por sucursal', motor: 'DCA TXT', desdeHora: '06:25:17', minutos: 36, motivo: 'Ritmo bajo frente a su historial.' },
  { id: 'TSK-125', cubo: 'CUB_CAJA_NORTE', cliente: 'Grupo Norte Matriz', nombre: 'Movimientos de caja', motor: 'SQL Server ERP', desdeHora: '06:30:03', minutos: 31, motivo: 'Ritmo bajo frente a su historial.' },
  { id: 'TSK-131', cubo: 'CUB_FACTURACION_GDL', cliente: 'Autos Guadalajara Centro', nombre: 'Facturación consolidada', motor: 'Orquestador DCA', desdeHora: '06:44:18', minutos: 17, motivo: 'Esperando recursos del servidor.' },
  { id: 'TSK-140', cubo: 'CUB_COMISIONES', cliente: 'Automotriz del Norte', nombre: 'Comisiones por vendedor', motor: 'BPro Finanzas 2', desdeHora: '05:58:30', minutos: 64, motivo: 'Ritmo bajo frente a su historial.' },
  { id: 'TSK-144', cubo: 'CUB_CARTERA_OLMOS', cliente: 'Casa Olmos', nombre: 'Cartera vencida', motor: 'DCA TXT', desdeHora: '06:20:41', minutos: 27, motivo: 'Sin registros nuevos en 27 min.' },
];

/** Total de tareas de cada cubo parcial, para mostrar «N de M tareas detenidas». Datos ficticios. */
export const PARTIAL_CUBO_TOTALS: Record<string, number> = {
  CUB_VENTAS_VALLE: 23,
  CUB_INVENTARIO_NORTE: 23,
  CUB_CAJA_NORTE: 15,
  CUB_FACTURACION_GDL: 3,
  CUB_COMISIONES: 24,
  CUB_CARTERA_OLMOS: 5,
};

/** Combinación de Análisis Filtrado que corresponde a cada cubo. Datos ficticios, alineados a INTEGRATION_TASKS. */
export interface AnalisisRef {
  cuenta: string;
  servidor: string;
  cubo: string;
  tarea: string;
}

export const ANALISIS_POR_CUBO: Record<string, AnalisisRef> = {
  CUB_INVENTARIO_VALLE: { cuenta: 'Charur', servidor: 'CharurMatriz', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2' },
  CUB_REFACCIONES_NORTE: { cuenta: 'Plasencia', servidor: 'Kumi Tepic', cubo: 'Inventario Refacciones', tarea: 'DCA TXT' },
  CUB_VENTAS_CANCUN: { cuenta: 'Bours', servidor: 'BoursObregon', cubo: 'F and I Fame', tarea: 'API REST DMS' },
  JOB_CONSOLIDACION_FIN: { cuenta: 'Bours', servidor: 'BoursObregon', cubo: 'F and I Fame', tarea: 'API REST DMS' },
  CUB_VENTAS_VALLE: { cuenta: 'Charur', servidor: 'CharurMatamoros', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2' },
  CUB_INVENTARIO_NORTE: { cuenta: 'Plasencia', servidor: 'Kumi Guzman', cubo: 'Inventario Refacciones', tarea: 'DCA TXT' },
  CUB_CAJA_NORTE: { cuenta: 'Campechana', servidor: 'CampMatriz01', cubo: 'Casofin Fact y Cobr', tarea: 'SQL Server ERP' },
  CUB_FACTURACION_GDL: { cuenta: 'Charur', servidor: 'CharurCarrera', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2' },
  CUB_COMISIONES: { cuenta: 'Charur', servidor: 'CharurInfiniti', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2' },
  CUB_CARTERA_OLMOS: { cuenta: 'Campechana', servidor: 'CampMatriz01', cubo: 'Casofin Fact y Cobr', tarea: 'SQL Server ERP' },
};

export type CubosFilter = 'todos' | 'cubos' | 'tareas';
export type CubosSort = 'impacto' | 'nombre';

/** Un renglón de la tabla de un cliente: un cubo detenido, o un cubo parcial con sus tareas. */
interface CuboRow {
  key: string;
  nombre: string;
  stopped?: StoppedCube;
  tareas: PartialTask[];
  totalTareas: number;
  maxMin: number;
}

interface ClientGroup {
  cliente: string;
  rows: CuboRow[];
  maxMin: number;
}

function plural(n: number, singular: string, pluralForm: string) {
  return `${n} ${n === 1 ? singular : pluralForm}`;
}

function Chip({ tone, children }: { tone: 'rose' | 'amber'; children: React.ReactNode }) {
  const toneClass =
    tone === 'rose'
      ? 'bg-rose-50 border-rose-200 text-[#b43c4b] dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300'
      : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300';
  const dotClass = tone === 'rose' ? 'bg-[#c94a58]' : 'bg-amber-500';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill border text-[11px] font-semibold whitespace-nowrap ${toneClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
      {children}
    </span>
  );
}

function Kpi({
  label,
  value,
  sub,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  sub: string;
  tone?: 'rose' | 'amber' | 'neutral';
}) {
  const valueClass =
    tone === 'rose'
      ? 'text-[#b43c4b] dark:text-rose-300'
      : tone === 'amber'
        ? 'text-amber-700 dark:text-amber-300'
        : 'text-light-title dark:text-dark-title';
  return (
    <DcaCard className="px-3.5 py-2.5 flex flex-col gap-1 min-w-0">
      <span className="font-label text-[10px] font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant sm:truncate">
        {label}
      </span>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-2 min-w-0">
        <span className={`whitespace-nowrap font-mono text-lg font-bold tabular-nums leading-none ${valueClass}`}>{value}</span>
        <span className="text-[11px] leading-snug text-light-on-surface-variant dark:text-dark-on-surface-variant sm:truncate max-sm:[overflow-wrap:anywhere]">{sub}</span>
      </div>
    </DcaCard>
  );
}

/** Buscador, filtro por tipo y orden. Se muestra en la barra superior de la sección. */
export function CubosDetenidosFilters({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  sort,
  onSortChange,
  cubesCount,
  tasksCount,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  filter: CubosFilter;
  onFilterChange: (value: CubosFilter) => void;
  sort: CubosSort;
  onSortChange: (value: CubosSort) => void;
  cubesCount: number;
  tasksCount: number;
}) {
  // En el teléfono cada tipo es un botón con su cifra arriba, en el color que tiene en el resumen.
  const filterOptions: { id: CubosFilter; label: string; short: string; count: number; tone: string }[] = [
    { id: 'todos', label: 'Todos', short: 'Todos', count: cubesCount + tasksCount, tone: 'max-sm:text-light-title dark:max-sm:text-dark-title' },
    { id: 'cubos', label: 'Cubos detenidos', short: 'Cubos detenidos', count: cubesCount, tone: 'max-sm:text-[#b43c4b] dark:max-sm:text-rose-300' },
    { id: 'tareas', label: 'Tareas con ritmo bajo', short: 'Ritmo bajo', count: tasksCount, tone: 'max-sm:text-amber-700 dark:max-sm:text-amber-300' },
  ];
  const sortOptions = (
    <>
      <option value="impacto">Mayor tiempo</option>
      <option value="nombre">Nombre (A–Z)</option>
    </>
  );

  return (
    <div className="flex flex-col md:flex-row md:items-center gap-2 w-full xl:w-auto">
      <div className="flex gap-2 w-full md:w-auto md:flex-1 xl:flex-none xl:w-64 min-w-0">
      <div className="relative flex-1 min-w-0">
        <Search className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          aria-label="Buscar cliente, cubo o tarea"
          placeholder="Buscar cliente, cubo o tarea…"
          className="w-full min-h-11 sm:min-h-[32px] pl-8 pr-3 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm sm:text-xs text-ellipsis placeholder:text-xs focus:outline-none focus:ring-2 focus:ring-focus-ring"
        />
      </div>
        <div className="relative shrink-0 sm:hidden">
          <ArrowUpDown className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <select
            aria-label="Ordenar"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as CubosSort)}
            className="w-34 min-h-11 pl-7 pr-1 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-title dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring cursor-pointer"
          >
            {sortOptions}
          </select>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap md:flex-nowrap sm:items-center gap-2 min-w-0 w-full sm:w-auto">
        <div role="group" aria-label="Filtrar por tipo" className="grid grid-cols-3 gap-1.5 sm:gap-0 sm:inline-flex w-full sm:w-auto sm:p-0.5 sm:rounded-btn sm:bg-light-surface-container sm:dark:bg-dark-surface-container sm:border border-light-outline dark:border-dark-outline shrink-0">
          {filterOptions.map((opt) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                aria-label={`${opt.label}: ${opt.count}`}
                onClick={() => onFilterChange(opt.id)}
                className={`flex flex-col sm:flex-row items-center justify-center gap-x-1 gap-y-0.5 px-1.5 sm:px-2.5 py-1.5 sm:py-1 min-h-14 sm:min-h-[26px] rounded-input sm:rounded-[6px] border sm:border-0 font-label text-[11px] font-semibold text-center leading-tight sm:whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring ${
                  active
                    ? 'bg-light-primary border-light-primary text-white shadow-sm'
                    : 'max-sm:bg-light-surface dark:max-sm:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-title dark:hover:text-dark-title'
                }`}
              >
                <span className="max-sm:hidden">{opt.label}</span>
                <span
                  className={`font-mono tabular-nums max-sm:order-first max-sm:text-lg max-sm:font-bold max-sm:leading-none ${
                    active ? 'text-white/85 max-sm:text-white' : `text-light-on-surface-variant ${opt.tone}`
                  }`}
                >
                  {opt.count}
                </span>
                <span className="sm:hidden">{opt.short}</span>
              </button>
            );
          })}
        </div>

        <label className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
          Ordenar
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as CubosSort)}
            className="min-h-[32px] pl-2 pr-6 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-[11px] font-semibold text-light-title dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring cursor-pointer"
          >
            {sortOptions}
          </select>
        </label>
      </div>
    </div>
  );
}

export function CubosDetenidosView({
  cubes,
  onVerDetalles,
  filter,
  query,
  sort,
  onReset,
}: {
  cubes: StoppedCube[];
  onVerDetalles: (ref: AnalisisRef) => void;
  filter: CubosFilter;
  query: string;
  sort: CubosSort;
  onReset: () => void;
}) {
  const groups = useMemo<ClientGroup[]>(() => {
    const map = new Map<string, ClientGroup>();
    const ensure = (cliente: string) => {
      let group = map.get(cliente);
      if (!group) {
        group = { cliente, rows: [], maxMin: 0 };
        map.set(cliente, group);
      }
      return group;
    };

    cubes.forEach((cube) => {
      const group = ensure(cube.concesionario);
      group.rows.push({
        key: `stop-${cube.id}`,
        nombre: cube.nombre,
        stopped: cube,
        tareas: [],
        totalTareas: 0,
        maxMin: cube.tiempoDetenidoMin,
      });
      group.maxMin = Math.max(group.maxMin, cube.tiempoDetenidoMin);
    });

    const porCubo = new Map<string, PartialTask[]>();
    PARTIAL_TASKS.forEach((task) => {
      const list = porCubo.get(task.cubo) ?? [];
      list.push(task);
      porCubo.set(task.cubo, list);
    });
    porCubo.forEach((tareas, cubo) => {
      const maxMin = Math.max(...tareas.map((t) => t.minutos));
      const group = ensure(tareas[0].cliente);
      group.rows.push({
        key: `parc-${cubo}`,
        nombre: cubo,
        tareas,
        totalTareas: PARTIAL_CUBO_TOTALS[cubo] ?? tareas.length,
        maxMin,
      });
      group.maxMin = Math.max(group.maxMin, maxMin);
    });

    return Array.from(map.values());
  }, [cubes]);

  // Por defecto se abre el cliente de mayor impacto para que el contenido se vea de inmediato.
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const top = [...groups].sort((a, b) => b.maxMin - a.maxMin)[0];
    return new Set(top ? [top.cliente] : []);
  });
  // Renglones de cubo cuyas tareas afectadas están desplegadas.
  const [tareasOpen, setTareasOpen] = useState<Set<string>>(() => new Set());

  const visibleGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hit = (...texts: string[]) => !q || texts.some((t) => t.toLowerCase().includes(q));
    const list = groups
      .map((g) => ({
        ...g,
        rows: g.rows.filter((r) => {
          if (filter === 'cubos' && !r.stopped) return false;
          if (filter === 'tareas' && r.stopped) return false;
          return hit(g.cliente, r.nombre, r.stopped?.motivo ?? '', ...r.tareas.flatMap((t) => [t.nombre, t.motivo]));
        }),
      }))
      .filter((g) => g.rows.length > 0);
    return sort === 'impacto'
      ? list.sort((a, b) => b.maxMin - a.maxMin)
      : list.sort((a, b) => a.cliente.localeCompare(b.cliente, 'es'));
  }, [groups, filter, query, sort]);

  const clientsCount = groups.length;
  const visibleCubos = visibleGroups.reduce((n, g) => n + g.rows.length, 0);
  const parcialKeys = visibleGroups.flatMap((g) => g.rows.filter((r) => r.tareas.length > 0).map((r) => r.key));
  const allOpen =
    visibleGroups.length > 0 &&
    visibleGroups.every((g) => expanded.has(g.cliente)) &&
    parcialKeys.every((k) => tareasOpen.has(k));

  const longest = useMemo(() => {
    const items = [
      ...cubes.map((c) => ({ nombre: c.nombre, min: c.tiempoDetenidoMin })),
      ...PARTIAL_TASKS.map((t) => ({ nombre: t.nombre, min: t.minutos })),
    ];
    return items.sort((a, b) => b.min - a.min)[0];
  }, [cubes]);

  const toggleClient = (cliente: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(cliente)) next.delete(cliente);
      else next.add(cliente);
      return next;
    });

  const toggleTareas = (key: string) =>
    setTareasOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  // «Expandir todos» abre clientes y tareas afectadas; «Colapsar todos» cierra ambos.
  const toggleAll = () => {
    if (allOpen) {
      setExpanded(new Set());
      setTareasOpen(new Set());
    } else {
      setExpanded(new Set(visibleGroups.map((g) => g.cliente)));
      setTareasOpen(new Set(parcialKeys));
    }
  };

  // Piezas de un cubo que se usan igual en la tabla (desde md) y en la tarjeta.
  const renderEstado = (r: CuboRow) =>
    r.stopped ? (
      r.stopped.estado === 'Detenido' ? (
        <Chip tone="rose">Detenido</Chip>
      ) : (
        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          {r.stopped.estado === 'Reanudando' ? 'Iniciando…' : 'En operación'}
        </span>
      )
    ) : (
      <Chip tone="amber">Parcial</Chip>
    );

  const renderTareasAfectadas = (r: CuboRow) =>
    r.stopped ? (
      <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
        Desde {r.stopped.detenidoDesde} · {r.stopped.tiempoDetenidoMin} min
      </span>
    ) : (
      <button
        type="button"
        aria-expanded={tareasOpen.has(r.key)}
        onClick={() => toggleTareas(r.key)}
        className="inline-flex items-center gap-1.5 whitespace-nowrap min-h-11 md:min-h-[28px] text-sm text-light-title dark:text-dark-title hover:text-light-primary dark:hover:text-dark-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring rounded"
      >
        <span className="font-mono tabular-nums">
          {r.tareas.length} de {r.totalTareas}
        </span>
        tareas detenidas
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${tareasOpen.has(r.key) ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>
    );

  const renderVerDetalles = (r: CuboRow, fullWidth: boolean) => (
    <button
      type="button"
      onClick={() => onVerDetalles(ANALISIS_POR_CUBO[r.nombre])}
      aria-label={`Ver detalles de ${r.nombre} en Análisis Filtrado`}
      className={`${fullWidth ? 'flex w-full min-h-11' : 'inline-flex min-h-[34px]'} items-center justify-center gap-1.5 whitespace-nowrap px-3 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-title dark:text-dark-title font-label text-xs font-semibold hover:border-light-primary hover:text-light-primary dark:hover:text-dark-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring`}
    >
      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
      Ver detalles
    </button>
  );

  // Cada tarea lleva su «Ver detalles»: por ahora abre el análisis de su cubo (no hay detalle por tarea en el demo).
  const renderTareaVerDetalles = (r: CuboRow, t: CuboRow['tareas'][number]) => (
    <button
      type="button"
      onClick={() => onVerDetalles(ANALISIS_POR_CUBO[r.nombre])}
      aria-label={`Ver detalles de la tarea ${t.nombre} en Análisis Filtrado`}
      className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap min-h-11 md:min-h-[30px] px-2.5 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-title dark:text-dark-title font-label text-xs font-semibold hover:border-light-primary hover:text-light-primary dark:hover:text-dark-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
    >
      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
      Ver detalles
    </button>
  );

  const renderTareasList = (r: CuboRow) => (
    <ul className="divide-y divide-light-outline dark:divide-dark-outline">
      {r.tareas.map((t) => (
        <li key={t.id} className="py-2.5 flex flex-col gap-1.5">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {t.id} · {t.motor}
            </p>
            <p className="text-sm font-semibold text-light-title dark:text-dark-title">{t.nombre}</p>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{t.motivo}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Desde {t.desdeHora} · {t.minutos} min
            </span>
            {renderTareaVerDetalles(r, t)}
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-1.5">
        {cubes.length > 0 && (
          <div>
            <Chip tone="rose">
              <AlertTriangle className="w-3 h-3" aria-hidden="true" />
              Incidencia crítica
            </Chip>
          </div>
        )}
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-2xl">
          Cubos que dejaron de cargar por completo y tareas con ritmo bajo frente a su historial, agrupados por cliente.
        </p>
      </header>

      <div data-guia="detenidos-resumen" className="grid grid-cols-2 xl:grid-cols-4 gap-2">
        <Kpi
          label="Cubos detenidos"
          value={String(cubes.length)}
          sub="Sin avance en todo el cubo"
          tone={cubes.length > 0 ? 'rose' : 'neutral'}
        />
        <Kpi
          label="Tareas con ritmo bajo"
          value={String(PARTIAL_TASKS.length)}
          sub="Por debajo de lo habitual"
          tone={PARTIAL_TASKS.length > 0 ? 'amber' : 'neutral'}
        />
        <Kpi label="Clientes afectados" value={String(clientsCount)} sub="Con al menos un pendiente" />
        <Kpi
          label="Mayor tiempo detenido"
          value={longest ? `${longest.min} min` : '0 min'}
          sub={longest ? longest.nombre : 'Sin pendientes'}
        />
      </div>

      <DcaCard guia="detenidos-lista" className="overflow-hidden p-0">
        <div className="px-5 py-3 border-b border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <h2 className="font-title text-sm font-bold text-light-title dark:text-dark-title">Listado detallado por cliente</h2>
            <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {visibleCubos} cubos · {visibleGroups.length} de {clientsCount} clientes
            </span>
          </div>
          <button
            type="button"
            onClick={toggleAll}
            disabled={visibleGroups.length === 0}
            aria-pressed={allOpen}
            className="min-h-[32px] px-3 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant text-xs font-label font-semibold text-light-title dark:text-dark-title hover:bg-light-surface-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
          >
            {allOpen ? 'Colapsar todos' : 'Expandir todos'}
          </button>
        </div>

        {visibleGroups.length === 0 ? (
          <div className="py-12 px-5 flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No hay cubos ni tareas que coincidan con el filtro.
            </p>
            <button
              type="button"
              onClick={onReset}
              className="min-h-[36px] px-3.5 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant text-xs font-label font-semibold text-light-title dark:text-dark-title hover:bg-light-surface-container transition-colors"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          visibleGroups.map((g) => {
            const isOpen = expanded.has(g.cliente);
            const detailId = `detalle-${g.cliente.replace(/\s+/g, '-').toLowerCase()}`;
            const stoppedCount = g.rows.filter((r) => r.stopped).length;
            const taskCount = g.rows.reduce((n, r) => n + r.tareas.length, 0);
            return (
              <div key={g.cliente} className="border-b border-light-outline dark:border-dark-outline last:border-b-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={detailId}
                  onClick={() => toggleClient(g.cliente)}
                  className="w-full flex items-center gap-3 px-5 py-3 text-left hover:bg-light-surface-container/50 dark:hover:bg-dark-surface-container/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring"
                >
                  <span className="w-9 h-9 rounded-pill bg-navy/10 dark:bg-dark-primary/15 text-navy dark:text-dark-primary font-label text-sm font-bold flex items-center justify-center shrink-0">
                    {g.cliente.charAt(0).toUpperCase()}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-light-title dark:text-dark-title truncate">{g.cliente}</p>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Mayor tiempo detenido: <span className="font-mono font-semibold tabular-nums">{g.maxMin} min</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-1.5 sm:hidden">
                      {stoppedCount > 0 && <Chip tone="rose">{plural(stoppedCount, 'cubo detenido', 'cubos detenidos')}</Chip>}
                      {taskCount > 0 && <Chip tone="amber">{plural(taskCount, 'tarea con ritmo bajo', 'tareas con ritmo bajo')}</Chip>}
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 shrink-0">
                    {stoppedCount > 0 && <Chip tone="rose">{plural(stoppedCount, 'cubo detenido', 'cubos detenidos')}</Chip>}
                    {taskCount > 0 && <Chip tone="amber">{plural(taskCount, 'tarea con ritmo bajo', 'tareas con ritmo bajo')}</Chip>}
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-light-on-surface-variant shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div id={detailId} className="bg-light-surface-container/35 dark:bg-dark-surface-container/25 px-5 py-3">
                    {/* Bajo md cada cubo es una tarjeta, porque las cuatro columnas de la tabla no caben. */}
                    <ul className="md:hidden flex flex-col gap-2.5">
                      {g.rows.map((r) => (
                        <li
                          key={r.key}
                          className="rounded-btn border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-3.5 flex flex-col gap-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                            <div className="min-w-0">
                              <p className="font-mono text-sm font-bold text-light-title dark:text-dark-title break-all">{r.nombre}</p>
                              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                                {r.stopped ? `${r.stopped.id} · ${r.stopped.motor}` : r.tareas[0].motor}
                              </p>
                            </div>
                            <div className="shrink-0">{renderEstado(r)}</div>
                          </div>
                          <div className="flex flex-col gap-1">
                            <span className="text-[10.5px] font-label font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              Tareas afectadas
                            </span>
                            <div>{renderTareasAfectadas(r)}</div>
                          </div>
                          {renderVerDetalles(r, true)}
                          {!r.stopped && tareasOpen.has(r.key) && (
                            <div className="border-t border-light-outline dark:border-dark-outline pt-1">{renderTareasList(r)}</div>
                          )}
                        </li>
                      ))}
                    </ul>

                    <div className="hidden md:block overflow-x-auto rounded-btn border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface">
                      <table className="w-full min-w-[620px] text-sm">
                        <thead>
                          <tr className="border-b border-light-outline dark:border-dark-outline text-left text-[11px] font-label font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            <th scope="col" className="px-2.5 xl:px-4 py-2.5 font-semibold">Cubo</th>
                            <th scope="col" className="px-2.5 xl:px-4 py-2.5 font-semibold">Estado</th>
                            <th scope="col" className="px-2.5 xl:px-4 py-2.5 font-semibold">Tareas afectadas</th>
                            <th scope="col" className="px-2.5 xl:px-4 py-2.5 font-semibold text-right">Acción</th>
                          </tr>
                        </thead>
                        <tbody>
                          {g.rows.map((r) => {
                            const open = tareasOpen.has(r.key);
                            const stopped = r.stopped;
                            return (
                              <React.Fragment key={r.key}>
                                <tr className="border-b border-light-outline dark:border-dark-outline align-middle">
                                  <td className="px-2.5 xl:px-4 py-3">
                                    <p className="font-mono text-sm font-bold text-light-title dark:text-dark-title whitespace-nowrap">{r.nombre}</p>
                                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                                      {stopped ? `${stopped.id} · ${stopped.motor}` : r.tareas[0].motor}
                                    </p>
                                  </td>
                                  <td className="px-2.5 xl:px-4 py-3">{renderEstado(r)}</td>
                                  <td className="px-2.5 xl:px-4 py-3">{renderTareasAfectadas(r)}</td>
                                  <td className="px-2.5 xl:px-4 py-3 text-right">{renderVerDetalles(r, false)}</td>
                                </tr>

                                {!stopped && open && r.tareas.map((t) => (
                                  <tr
                                    key={`${r.key}-${t.id}`}
                                    className="border-b border-light-outline dark:border-dark-outline bg-light-surface-container/40 dark:bg-dark-surface-container/30 align-middle"
                                  >
                                    <td className="pl-6 pr-2.5 xl:pl-10 xl:pr-4 py-2.5">
                                      <p className="font-mono text-[11px] whitespace-nowrap text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                        {t.id} · {t.motor}
                                      </p>
                                      <p className="text-sm font-semibold text-light-title dark:text-dark-title">{t.nombre}</p>
                                    </td>
                                    <td className="px-2.5 xl:px-4 py-2.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{t.motivo}</td>
                                    <td className="px-2.5 xl:px-4 py-2.5 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                                      Desde {t.desdeHora} · {t.minutos} min
                                    </td>
                                    <td className="px-2.5 xl:px-4 py-2.5 text-right">{renderTareaVerDetalles(r, t)}</td>
                                  </tr>
                                ))}
                              </React.Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </DcaCard>
    </div>
  );
}
