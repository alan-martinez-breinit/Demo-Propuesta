import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CalendarX2,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Database,
  FileX2,
  Hourglass,
  Info,
  Layers,
  Moon,
  Search,
  ServerOff,
  Terminal,
  Trash2,
  TrendingDown,
  Unlink,
  XCircle,
} from 'lucide-react';
import { AlertState, EtlAlert, RouteId } from '../types';

interface AlertasViewProps {
  alerts: EtlAlert[];
  onUpdateAlertState: (id: string, nextState: AlertState) => void;
  onNavigate?: (route: RouteId) => void;
  onNotify?: (msg: string) => void;
}

type TimeWindow = 'hoy' | 'semana' | 'mes';

interface AlertCategoryDef {
  id: string;
  label: string;
  icon: React.ElementType;
  description: string;
  fullCriteria: string;
  statusNote?: 'loading' | 'viewed';
  viewedCount?: number;
}

interface AlertRowItem {
  id: string;
  categoryId: string;
  cuenta: string;
  servidor: string;
  ultimaCarga: string;
  visto: boolean;
  window: TimeWindow;
}

const ALERT_CATEGORIES: AlertCategoryDef[] = [
  {
    id: 'antes-medianoche',
    label: 'Cargaron antes de media noche',
    icon: Moon,
    description:
      'Cuentas con ritmo habitual que hoy no registran ejecuciones porque su última carga terminó entre las 21:00 y las 23:59 h del día anterior.',
    fullCriteria:
      'Se detectan servidores activos con ejecución diaria que finalizaron su último ciclo entre 21:00 y 23:59 h del día previo y no muestran nueva corrida en la ventana nocturna actual (00:00–08:30 h).',
  },
  {
    id: 'mas-25-min',
    label: 'Ejecuciones de +25 min',
    icon: Clock,
    description:
      'Cargas cuya duración total superó el umbral operativo de 25 minutos en la ventana seleccionada.',
    fullCriteria:
      'Incluye todas las tareas terminadas o en curso cuya diferencia entre fin e inicio en BITAM exceda los 25 min 00 s. Permite detectar cuellos de botella en extracción o carga al cubo.',
  },
  {
    id: 'sin-borrado',
    label: 'Sin borrado previo',
    icon: Trash2,
    description:
      'Ejecuciones que insertaron registros sin limpiar previamente el rango de fechas en la tabla destino.',
    fullCriteria:
      'Se activa cuando el contador «Registros borrados» reporta 0 en una carga incremental o completa que sí extrajo e insertó filas, generando riesgo de duplicidad.',
  },
  {
    id: 'sin-rifact',
    label: 'Sin carga a RIFACT',
    icon: Unlink,
    description:
      'Tareas que completaron la fase de extracción pero reportaron 0 registros acumulados en RIFACT.',
    fullCriteria:
      'Compara el total histórico en RIFACT contra la última inserción. Un valor en 0 o sin incremento indica desconexión con el repositorio final.',
  },
  {
    id: 'sin-inserciones',
    label: 'Sin inserciones de datos',
    icon: Database,
    description:
      'Cargas que extrajeron información del ERP pero insertaron 0 registros en el cubo destino.',
    fullCriteria:
      'Marca tareas donde Extraídos > 0 e Insertados = 0. Suele estar asociado a bloqueos de tabla, errores de mapeo o validación de tipos.',
  },
  {
    id: 'sin-extraidos',
    label: 'Sin registros extraídos',
    icon: FileX2,
    description:
      'Ejecuciones sin registros leídos desde la fuente de origen.',
    fullCriteria:
      'Evalúa corridas con Extraídos = 0 en días hábiles para cuentas activas.',
  },
  {
    id: 'fecha-incorrecta',
    label: 'Valor de fecha incorrecto',
    icon: CalendarX2,
    description:
      'Cargas cuyo rango de fechas no coincide con el período esperado del calendario operativo.',
    fullCriteria:
      'Identifica fechas futuras, rangos invertidos (desde > hasta) o saltos mayores a 45 días respecto a la ventana nocturna configurada.',
  },
  {
    id: 'menos-registros',
    label: 'Menos registros',
    icon: TrendingDown,
    description:
      'Disminución del 10% o más en volumen insertado respecto al promedio móvil de los últimos 7 días.',
    fullCriteria:
      'Compara el total de registros insertados en la corrida actual contra el promedio semanal del mismo cubo y servidor.',
  },
  {
    id: 'dobles',
    label: 'Ejecuciones dobles',
    icon: Copy,
    description:
      'Tareas ejecutadas más de una vez para el mismo rango de fechas en menos de 60 minutos.',
    fullCriteria:
      'Previene sobrecargas detectando corridas superpuestas con idéntico ID de tarea y rango.',
  },
  {
    id: 'canceladas',
    label: 'Canceladas manualmente',
    icon: XCircle,
    description:
      'Procesos detenidos de forma manual desde la consola de operaciones.',
    fullCriteria:
      'Registra eventos con estatus «cancelled» emitidos por un operador autenticado.',
  },
  {
    id: 'logs-php5',
    label: 'Logs PHP 5',
    icon: Terminal,
    description:
      'Servidores que todavía reportan ejecuciones bajo entorno PHP 5 obsoleto.',
    fullCriteria:
      'Revisa el encabezado del Log Stage para detectar entornos heredados pendientes de migración a PHP 7/8.',
  },
  {
    id: 'fallas-ebavel',
    label: 'Fallas diarias de Ebavel',
    icon: AlertCircle,
    description:
      'Errores recurrentes reportados en conectores Ebavel durante la ventana nocturna.',
    fullCriteria:
      'Agrupa fallas de autenticación o timeout exclusivas de tareas vinculadas al ERP Ebavel.',
  },
  {
    id: 'cubos-detenidos',
    label: 'Cubos detenidos',
    icon: Layers,
    description:
      'Cubos sin actualización exitosa en las últimas 24 horas hábiles.',
    fullCriteria:
      'Evalúa la fecha de última carga exitosa por cubo; los que exceden 24 horas aparecen para revisión inmediata.',
  },
  {
    id: 'desactivaciones',
    label: 'Desactivaciones',
    icon: Hourglass,
    description:
      'Cuentas o tareas marcadas como inactivas en el último corte.',
    fullCriteria:
      'Consulta en curso contra el catálogo maestro de BITAM para confirmar bajas programadas.',
    statusNote: 'loading',
  },
  {
    id: 'sin-erp-dms',
    label: 'Tareas sin ERP o DMS',
    icon: ServerOff,
    description:
      'Tareas configuradas en BITAM que no tienen asignado un ERP o DMS en el catálogo.',
    fullCriteria:
      'Audita la integridad del inventario de tareas detectando campos ERP o DMS nulos o en blanco.',
    statusNote: 'viewed',
    viewedCount: 79,
  },
];

const INITIAL_ALERT_ROWS: AlertRowItem[] = [
  // Cargaron antes de media noche (7 exact rows from screenshot)
  { id: 'AM-01', categoryId: 'antes-medianoche', cuenta: 'Soni', servidor: '*NA', ultimaCarga: '21 Dic 2026 · 23:00 h (hace 7 días)', visto: false, window: 'hoy' },
  { id: 'AM-02', categoryId: 'antes-medianoche', cuenta: 'FAME', servidor: 'Fame Talisman', ultimaCarga: '27 Dic 2026 · 23:00 h (hace 1 día)', visto: false, window: 'hoy' },
  { id: 'AM-03', categoryId: 'antes-medianoche', cuenta: 'Soni', servidor: 'ALTARIA MOTORS', ultimaCarga: '27 Dic 2026 · 22:00 h (hace 1 día)', visto: false, window: 'hoy' },
  { id: 'AM-04', categoryId: 'antes-medianoche', cuenta: 'Soni', servidor: 'AUTOS ECA', ultimaCarga: '27 Dic 2026 · 23:00 h (hace 1 día)', visto: false, window: 'hoy' },
  { id: 'AM-05', categoryId: 'antes-medianoche', cuenta: 'Soni', servidor: 'AUTOS ECA2', ultimaCarga: '27 Dic 2026 · 23:00 h (hace 1 día)', visto: false, window: 'hoy' },
  { id: 'AM-06', categoryId: 'antes-medianoche', cuenta: 'Soni', servidor: 'GSAU ARGENTA', ultimaCarga: '27 Dic 2026 · 23:00 h (hace 1 día)', visto: false, window: 'hoy' },
  { id: 'AM-07', categoryId: 'antes-medianoche', cuenta: 'Soni', servidor: 'GWM AGUASCALIENTES', ultimaCarga: '27 Dic 2026 · 22:00 h (hace 1 día)', visto: false, window: 'hoy' },

  // Ejecuciones de +25 min (5)
  { id: 'M25-01', categoryId: 'mas-25-min', cuenta: 'Autosur', servidor: 'Quiter', ultimaCarga: '28 Dic 2026 · 06:22 h (31 min 14 s)', visto: false, window: 'hoy' },
  { id: 'M25-02', categoryId: 'mas-25-min', cuenta: 'Plasencia', servidor: 'Kumi Matriz', ultimaCarga: '28 Dic 2026 · 05:18 h (28 min 40 s)', visto: false, window: 'hoy' },
  { id: 'M25-03', categoryId: 'mas-25-min', cuenta: 'Charur', servidor: 'CharurCarrera', ultimaCarga: '28 Dic 2026 · 04:49 h (27 min 05 s)', visto: false, window: 'hoy' },
  { id: 'M25-04', categoryId: 'mas-25-min', cuenta: 'GRUPO Tersa', servidor: 'TersaBaja', ultimaCarga: '28 Dic 2026 · 03:55 h (26 min 12 s)', visto: false, window: 'hoy' },
  { id: 'M25-05', categoryId: 'mas-25-min', cuenta: 'Cajeme', servidor: 'CajemeNorte', ultimaCarga: '28 Dic 2026 · 02:41 h (25 min 38 s)', visto: false, window: 'hoy' },

  // Sin borrado previo (representative sample)
  { id: 'SB-01', categoryId: 'sin-borrado', cuenta: 'Bours', servidor: 'BoursObregon', ultimaCarga: '28 Dic 2026 · 05:49 h (hace 3 horas)', visto: false, window: 'hoy' },
  { id: 'SB-02', categoryId: 'sin-borrado', cuenta: 'Grupo CAR', servidor: 'CarMatriz01', ultimaCarga: '28 Dic 2026 · 05:12 h (hace 3 horas)', visto: false, window: 'hoy' },
  { id: 'SB-03', categoryId: 'sin-borrado', cuenta: 'HONDA TEC', servidor: 'HondaSur', ultimaCarga: '28 Dic 2026 · 04:33 h (hace 4 horas)', visto: false, window: 'hoy' },
  { id: 'SB-04', categoryId: 'sin-borrado', cuenta: 'Difrenosa', servidor: 'DifreMTY', ultimaCarga: '28 Dic 2026 · 04:10 h (hace 4 horas)', visto: false, window: 'hoy' },

  // Sin carga a RIFACT
  { id: 'SR-01', categoryId: 'sin-rifact', cuenta: 'Campechana', servidor: 'CampMatriz01', ultimaCarga: '28 Dic 2026 · 06:18 h (RIFACT en 0)', visto: false, window: 'hoy' },

  // Sin inserciones de datos
  { id: 'SI-01', categoryId: 'sin-inserciones', cuenta: 'Bours', servidor: 'BoursNavojoa', ultimaCarga: '28 Dic 2026 · 05:40 h (412 ext / 0 ins)', visto: false, window: 'hoy' },
  { id: 'SI-02', categoryId: 'sin-inserciones', cuenta: 'Autosur', servidor: 'AutosurMerida', ultimaCarga: '28 Dic 2026 · 04:55 h (215 ext / 0 ins)', visto: false, window: 'hoy' },
  { id: 'SI-03', categoryId: 'sin-inserciones', cuenta: 'Plasencia', servidor: 'Kumi Pacific', ultimaCarga: '28 Dic 2026 · 03:28 h (160 ext / 0 ins)', visto: false, window: 'hoy' },

  // Valor de fecha incorrecto
  { id: 'FI-01', categoryId: 'fecha-incorrecta', cuenta: 'Chev del Rio', servidor: 'RioCentral', ultimaCarga: '28 Dic 2026 · 06:04 h (rango futuro)', visto: false, window: 'hoy' },
  { id: 'FI-02', categoryId: 'fecha-incorrecta', cuenta: 'GRUPO Tersa', servidor: 'TersaMexicali', ultimaCarga: '28 Dic 2026 · 05:22 h (rango > 45 días)', visto: false, window: 'hoy' },

  // Menos registros
  { id: 'MR-01', categoryId: 'menos-registros', cuenta: 'Grupo Rio', servidor: 'RioMatriz', ultimaCarga: '28 Dic 2026 · 04:15 h (−24% vs promedio)', visto: false, window: 'hoy' },

  // Cubos detenidos
  { id: 'CD-01', categoryId: 'cubos-detenidos', cuenta: 'Campechana', servidor: 'CampMatriz01', ultimaCarga: '27 Dic 2026 · 03:10 h (Carga Diaria)', visto: false, window: 'hoy' },
  { id: 'CD-02', categoryId: 'cubos-detenidos', cuenta: 'Bours', servidor: 'BoursObregon', ultimaCarga: '27 Dic 2026 · 02:44 h (Casofin Seguros)', visto: false, window: 'hoy' },
  { id: 'CD-03', categoryId: 'cubos-detenidos', cuenta: 'Difrenosa', servidor: 'DifreMTY', ultimaCarga: '26 Dic 2026 · 23:12 h (CRM)', visto: false, window: 'hoy' },
  { id: 'CD-04', categoryId: 'cubos-detenidos', cuenta: 'Grupo CAR', servidor: 'CarMatriz01', ultimaCarga: '26 Dic 2026 · 21:55 h (Comisiones)', visto: false, window: 'hoy' },

  // Tareas sin ERP o DMS (ya vistas)
  { id: 'SE-01', categoryId: 'sin-erp-dms', cuenta: 'Plasencia', servidor: 'Kumi Gallo', ultimaCarga: '28 Dic 2026 · 09:02 h', visto: true, window: 'hoy' },
  { id: 'SE-02', categoryId: 'sin-erp-dms', cuenta: 'Charur', servidor: 'CharurLinares', ultimaCarga: '28 Dic 2026 · 09:12 h', visto: true, window: 'hoy' },
];

const BASE_UNREAD_OVERRIDE: Record<string, number> = {
  'sin-borrado': 29,
  'sin-inserciones': 17,
  'fecha-incorrecta': 20,
};

export function AlertasView({ alerts, onUpdateAlertState, onNavigate, onNotify }: AlertasViewProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('antes-medianoche');
  const [timeWindow, setTimeWindow] = useState<TimeWindow>('hoy');
  const [search, setSearch] = useState('');
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [showCriteria, setShowCriteria] = useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [rows, setRows] = useState<AlertRowItem[]>(INITIAL_ALERT_ROWS);

  const selectedCategory =
    ALERT_CATEGORIES.find((c) => c.id === selectedCategoryId) ?? ALERT_CATEGORIES[0];
  const SelectedIcon = selectedCategory.icon;

  const getCategoryUnread = (catId: string): number => {
    const catRows = rows.filter((r) => r.categoryId === catId);
    const localUnread = catRows.filter((r) => !r.visto).length;
    if (BASE_UNREAD_OVERRIDE[catId] && catRows.length > 0) {
      const localRead = catRows.filter((r) => r.visto).length;
      return Math.max(0, BASE_UNREAD_OVERRIDE[catId] - localRead);
    }
    return localUnread;
  };

  const totalUnread = useMemo(
    () =>
      ALERT_CATEGORIES.reduce((acc, cat) => {
        if (cat.statusNote) return acc;
        return acc + getCategoryUnread(cat.id);
      }, 0),
    [rows]
  );

  const activeCategoryRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (r.categoryId !== selectedCategoryId) return false;
      if (onlyUnread && r.visto) return false;
      if (
        q &&
        !r.cuenta.toLowerCase().includes(q) &&
        !r.servidor.toLowerCase().includes(q) &&
        !r.ultimaCarga.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [rows, selectedCategoryId, onlyUnread, search]);

  const activeWithActivity = ALERT_CATEGORIES.filter(
    (c) => c.statusNote === 'viewed' || (!c.statusNote && getCategoryUnread(c.id) > 0)
  ).length;

  const toggleRowRead = (id: string) => {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, visto: !r.visto } : r))
    );
    const matchingExternal = alerts.find((a) => a.estado === 'Abierta');
    if (matchingExternal) {
      onUpdateAlertState(matchingExternal.id, 'Resuelta');
    } else if (onNotify) {
      onNotify('Estado de lectura actualizado.');
    }
  };

  const markAllCategoryRead = () => {
    setRows((prev) =>
      prev.map((r) => (r.categoryId === selectedCategoryId ? { ...r, visto: true } : r))
    );
    onNotify?.(`Alertas de «${selectedCategory.label}» marcadas como vistas.`);
  };

  const unreadInSelected = activeCategoryRows.filter((r) => !r.visto).length;
  const selectedUnread = getCategoryUnread(selectedCategory.id);

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {/* Unified Card 1: Categorías de alertas (compact collapsible on mobile, balanced 5-col grid on desktop) */}
      <article data-guia="tipos" className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
        <div className="bg-panel text-white px-3 py-2 sm:px-4 sm:py-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h2 className="font-title text-[13px] sm:text-[13.5px] font-bold leading-snug whitespace-nowrap">
              Categorías de alertas
            </h2>
            <span className="hidden md:inline font-body text-[11px] text-white/75 truncate">
              Selecciona una regla para revisar su detalle
            </span>
          </div>
          <span className="font-mono text-[10.5px] sm:text-[11px] font-semibold text-white/90 tabular-nums whitespace-nowrap">
            {ALERT_CATEGORIES.length} reglas ·{' '}
            <span className="hidden sm:inline">{activeWithActivity} con actividad · </span>
            {totalUnread} sin ver
          </span>
        </div>

        {/* Mobile compact active-category selector bar */}
        <button
          type="button"
          onClick={() => setMobileCategoriesOpen((open) => !open)}
          aria-expanded={mobileCategoriesOpen}
          className="sm:hidden w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left bg-light-surface dark:bg-dark-surface hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/50 transition-colors"
        >
          <span className="flex items-center gap-2 min-w-0">
            <SelectedIcon className="w-4 h-4 shrink-0 text-navy dark:text-dark-primary" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-xs font-bold text-[#0e3d73] dark:text-dark-title truncate">
                {selectedCategory.label}
              </span>
              <span className="block font-mono text-[10.5px] font-semibold tabular-nums">
                {selectedCategory.statusNote === 'loading' ? (
                  <span className="font-body font-normal italic text-light-on-surface-variant">
                    Consultando...
                  </span>
                ) : selectedCategory.statusNote === 'viewed' ? (
                  <span className="text-[#187556] dark:text-emerald-400">
                    {selectedCategory.viewedCount} · Visto
                  </span>
                ) : selectedUnread > 0 ? (
                  <span className="inline-flex items-center gap-1 text-[#b43c4b] dark:text-rose-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#c94a58]" aria-hidden="true" />
                    {selectedUnread} sin ver
                  </span>
                ) : (
                  <span className="text-light-on-surface-variant/80">Sin alertas</span>
                )}
              </span>
            </span>
          </span>

          <span className="inline-flex items-center gap-1 shrink-0 px-2.5 py-1 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-[11px] font-semibold text-light-title dark:text-dark-title">
            <span>{mobileCategoriesOpen ? 'Cerrar' : 'Cambiar'}</span>
            {mobileCategoriesOpen ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </span>
        </button>

        <div
          className={`p-2 sm:p-2.5 ${
            mobileCategoriesOpen
              ? 'block border-t border-light-outline dark:border-dark-outline max-h-[320px] overflow-y-auto dca-scroll sm:max-h-none sm:overflow-visible'
              : 'hidden sm:block'
          }`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-1.5">
            {ALERT_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = cat.id === selectedCategoryId;
              const unread = getCategoryUnread(cat.id);
              const isZero = !cat.statusNote && unread === 0;

              return (
                <button
                  key={cat.id}
                  type="button"
                  title={cat.label}
                  onClick={() => {
                    setSelectedCategoryId(cat.id);
                    setShowCriteria(false);
                    setSearch('');
                    setMobileCategoriesOpen(false);
                  }}
                  className={`w-full px-2.5 py-1.5 sm:py-2 rounded-btn border text-left flex items-center justify-between gap-2 sm:flex-col sm:items-stretch sm:justify-between sm:gap-1 transition-colors ${
                    isSelected
                      ? 'bg-blue-50/90 dark:bg-sky-950/45 border-navy dark:border-dark-primary ring-1 ring-inset ring-navy/20 dark:ring-dark-primary/30'
                      : isZero
                        ? 'bg-light-surface-container/35 dark:bg-dark-surface-container/25 border-light-outline dark:border-dark-outline opacity-65 hover:opacity-100'
                        : 'bg-light-surface dark:bg-dark-surface border-light-outline dark:border-dark-outline hover:bg-light-surface-container/70 dark:hover:bg-dark-surface-container/60'
                  }`}
                >
                  {/* Top row on sm+: icon + calm unboxed counter */}
                  <span className="flex items-center justify-between gap-2 min-w-0 sm:w-full">
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected
                            ? 'text-navy dark:text-dark-primary'
                            : isZero
                              ? 'text-light-on-surface-variant'
                              : 'text-[#64748b] dark:text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      {/* Mobile label inline for slim vertical rhythm */}
                      <span
                        className={`sm:hidden text-xs truncate ${
                          isSelected
                            ? 'font-bold text-[#0e3d73] dark:text-dark-title'
                            : isZero
                              ? 'font-medium text-light-on-surface-variant'
                              : 'font-semibold text-light-title dark:text-dark-title'
                        }`}
                      >
                        {cat.label}
                      </span>
                    </span>

                    <span className="hidden sm:inline-flex shrink-0 font-mono text-[10.5px] font-semibold tabular-nums whitespace-nowrap">
                      {cat.statusNote === 'loading' ? (
                        <span className="font-body font-normal italic text-light-on-surface-variant">
                          Consultando...
                        </span>
                      ) : cat.statusNote === 'viewed' ? (
                        <span className="text-[#187556] dark:text-emerald-400">
                          {cat.viewedCount} · Visto
                        </span>
                      ) : unread > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[#b43c4b] dark:text-rose-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#c94a58]" aria-hidden="true" />
                          {unread} sin ver
                        </span>
                      ) : (
                        <span className="text-light-on-surface-variant/80">0</span>
                      )}
                    </span>
                  </span>

                  {/* Desktop/tablet label below icon+count for zero wasted width */}
                  <span
                    className={`hidden sm:block text-[11.5px] leading-tight line-clamp-1 ${
                      isSelected
                        ? 'font-bold text-[#0e3d73] dark:text-dark-title'
                        : isZero
                          ? 'font-medium text-light-on-surface-variant'
                          : 'font-semibold text-light-title dark:text-dark-title'
                    }`}
                  >
                    {cat.label}
                  </span>

                  {/* Mobile right-aligned count */}
                  <span className="sm:hidden shrink-0 font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap">
                    {cat.statusNote === 'loading' ? (
                      <span className="font-body font-normal italic text-light-on-surface-variant">
                        Consultando...
                      </span>
                    ) : cat.statusNote === 'viewed' ? (
                      <span className="text-[#187556] dark:text-emerald-400">
                        {cat.viewedCount} · Visto
                      </span>
                    ) : unread > 0 ? (
                      <span className="inline-flex items-center gap-1.5 text-[#b43c4b] dark:text-rose-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#c94a58]" aria-hidden="true" />
                        {unread} sin ver
                      </span>
                    ) : (
                      <span className="text-light-on-surface-variant/80">0</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </article>

      {/* Unified Card 2: Active Category Alerts Detail */}
      <article data-guia="casos" className="overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline flex flex-col">
        <div className="bg-panel text-white px-3.5 py-3 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-title text-sm font-bold leading-snug truncate">
              {selectedCategory.label}
            </h2>
            <p className="hidden sm:block font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
              {selectedCategory.description}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCriteria((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3 rounded-btn bg-white text-navy dark:bg-navy dark:text-white font-label text-xs font-semibold hover:bg-slate-100 dark:hover:bg-navy-bright transition-colors whitespace-nowrap shrink-0"
          >
            <Info className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showCriteria ? 'Ocultar criterio' : 'Ver criterio'}</span>
          </button>
        </div>

        {/* Optional expandable criteria note */}
        {showCriteria && (
          <div className="px-3.5 sm:px-5 py-2.5 bg-blue-50/70 dark:bg-sky-950/30 border-b border-light-outline dark:border-dark-outline flex items-start gap-2 text-xs text-light-on-surface dark:text-dark-on-surface">
            <AlertTriangle className="w-4 h-4 text-navy dark:text-dark-primary mt-0.5 shrink-0" aria-hidden="true" />
            <p className="leading-relaxed">{selectedCategory.fullCriteria}</p>
          </div>
        )}

        {/* Toolbar */}
        <div className="p-3 sm:px-5 sm:py-3 border-b border-light-outline dark:border-dark-outline flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 min-w-0">
            <div
              className="inline-grid grid-cols-3 p-1 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline shrink-0"
              role="tablist"
              aria-label="Ventana de alertas"
            >
              {(
                [
                  ['hoy', 'Hoy'],
                  ['semana', 'Esta semana'],
                  ['mes', 'Este mes'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={timeWindow === key}
                  onClick={() => setTimeWindow(key)}
                  className={`px-2.5 py-1.5 rounded-[6px] font-label text-xs font-semibold transition-colors whitespace-nowrap ${
                    timeWindow === key
                      ? 'bg-navy text-white shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-title dark:hover:text-dark-title'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 sm:max-w-xs">
              <Search className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar cuenta o servidor..."
                className="w-full min-h-[36px] pl-8 pr-3 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 shrink-0">
            <label className="inline-flex items-center gap-2 text-xs font-label font-medium text-light-on-surface dark:text-dark-on-surface cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyUnread}
                onChange={(e) => setOnlyUnread(e.target.checked)}
                className="w-4 h-4 rounded border-light-outline-variant accent-navy cursor-pointer"
              />
              <span>Solo sin ver</span>
            </label>

            <button
              type="button"
              disabled={unreadInSelected === 0}
              onClick={markAllCategoryRead}
              className="inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-light-title dark:text-dark-title hover:border-navy transition-colors disabled:opacity-45 whitespace-nowrap"
            >
              <CheckCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Marcar todo como visto</span>
            </button>
          </div>
        </div>

        {/* Mobile concise description */}
        <p className="sm:hidden px-3.5 py-2 text-[11.5px] leading-snug text-light-on-surface-variant dark:text-dark-on-surface-variant border-b border-light-outline dark:border-dark-outline bg-light-surface-container/35 dark:bg-dark-surface-container/25">
          {selectedCategory.description}
        </p>

        {/* Mobile Card List */}
        <div className="md:hidden divide-y divide-light-outline dark:divide-dark-outline">
          {activeCategoryRows.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs text-light-on-surface-variant">
              {selectedCategory.statusNote === 'loading'
                ? 'Consultando desactivaciones en BITAM...'
                : 'No hay alertas en esta categoría con los filtros actuales.'}
            </div>
          ) : (
            activeCategoryRows.map((item) => (
              <div
                key={`m-${item.id}`}
                className="p-3.5 flex flex-col gap-2.5 bg-light-surface dark:bg-dark-surface"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[13px] text-light-title dark:text-dark-title leading-snug">
                      {item.cuenta}
                    </p>
                    <p className="font-mono text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {item.servidor}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                      item.visto
                        ? 'text-[#187556] dark:text-emerald-400'
                        : 'text-[#b43c4b] dark:text-rose-400'
                    }`}
                  >
                    {item.visto ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#c94a58]" aria-hidden="true" />
                    )}
                    {item.visto ? 'Visto' : 'Sin ver'}
                  </span>
                </div>

                <div>
                  <span className="block font-label text-[9.5px] font-semibold uppercase tracking-wide text-light-on-surface-variant">
                    Última carga registrada
                  </span>
                  <span className="font-mono text-[11.5px] text-light-title dark:text-dark-title tabular-nums">
                    {item.ultimaCarga}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      onNotify?.(`Abriendo Análisis Filtrado para ${item.cuenta}.`);
                      onNavigate?.('analisis-filtrado');
                    }}
                    className="min-h-[34px] px-2.5 rounded-btn bg-info-container/70 dark:bg-dark-surface-container border border-light-primary/25 dark:border-dark-outline-variant font-label text-xs font-semibold text-navy dark:text-dark-primary transition-colors"
                  >
                    Ver en Análisis
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleRowRead(item.id)}
                    className="inline-flex items-center justify-center gap-1 min-h-[34px] px-2.5 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-light-title dark:text-dark-title transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{item.visto ? 'Visto' : 'Marcar visto'}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Clean Table */}
        <div className="hidden md:block overflow-x-auto dca-scroll">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container dark:bg-dark-surface-container border-b border-light-outline dark:border-dark-outline text-[11px] font-label font-bold uppercase tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2.5 pl-5 pr-3">Cuenta</th>
                <th className="py-2.5 px-3">Servidor</th>
                <th className="py-2.5 px-3">Última carga registrada</th>
                <th className="py-2.5 px-3">Lectura</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-xs">
              {activeCategoryRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-light-on-surface-variant">
                    {selectedCategory.statusNote === 'loading'
                      ? 'Consultando desactivaciones en BITAM...'
                      : 'No hay alertas en esta categoría con los filtros actuales.'}
                  </td>
                </tr>
              ) : (
                activeCategoryRows.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-light-surface-container/60 dark:hover:bg-dark-surface-container/50 transition-colors"
                  >
                    <td className="py-3 pl-5 pr-3 font-semibold text-light-title dark:text-dark-title whitespace-nowrap">
                      {item.cuenta}
                    </td>
                    <td className="py-3 px-3 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface">
                      {item.servidor}
                    </td>
                    <td className="py-3 px-3 font-mono text-[12px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                      {item.ultimaCarga}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          item.visto
                            ? 'text-[#187556] dark:text-emerald-400'
                            : 'text-[#b43c4b] dark:text-rose-400'
                        }`}
                      >
                        {item.visto ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#c94a58]" aria-hidden="true" />
                        )}
                        {item.visto ? 'Visto' : 'Sin ver'}
                      </span>
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onNotify?.(`Abriendo Análisis Filtrado para ${item.cuenta}.`);
                            onNavigate?.('analisis-filtrado');
                          }}
                          className="min-h-[30px] px-2.5 rounded-btn bg-info-container/70 dark:bg-dark-surface-container border border-light-primary/25 dark:border-dark-outline-variant font-label text-xs font-semibold text-navy dark:text-dark-primary hover:border-light-primary transition-colors"
                        >
                          Ver en Análisis
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleRowRead(item.id)}
                          className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-light-title dark:text-dark-title hover:border-navy transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{item.visto ? 'Marcar sin ver' : 'Marcar visto'}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <footer className="px-3.5 sm:px-5 py-2.5 border-t border-light-outline dark:border-dark-outline bg-light-surface-container/35 dark:bg-dark-surface-container/25 text-[11.5px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          Mostrando {activeCategoryRows.length === 0 ? 0 : 1}–{activeCategoryRows.length} de{' '}
          {activeCategoryRows.length} alertas
        </footer>
      </article>
    </div>
  );
}
