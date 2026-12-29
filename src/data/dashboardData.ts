export type PeriodKey = 'dia-anterior' | '7-dias' | '30-dias';

export interface KpiDelta {
  text: string;
  tone: 'bad' | 'good' | 'neutral';
}

export interface KpiCell {
  label: string;
  dot: 'red' | 'green' | 'amber' | 'neutral' | 'alert';
  value: string;
  delta?: KpiDelta;
  subText: string;
  linkLabel?: string;
  linkRoute?: 'analisis-filtrado' | 'alertas' | 'tiempos-cargas' | 'cubos-detenidos' | 'evaluacion-carga' | 'cuentas';
  prevText?: string;
}

export interface TopAccountRow {
  name: string;
  exitoso: number;
  noExitoso: number;
  tasa: number;
}

export interface TopCubeRow {
  name: string;
  exitoso: number;
  noExitoso: number;
  tasa: number;
}

export interface HistoricalDayRow {
  dia: string;
  exitoso: number;
  noExitoso: number;
  tasa: number;
}

export interface DurationBucketRow {
  rango: string;
  shortLabel: string;
  tareas: number;
}

export interface CubeDurationRow {
  cubo: string;
  segundos: number;
  label: string;
}

export interface DashboardSnapshot {
  periodLabel: string;
  rangeText: string;
  successRate: number;
  exitosoCount: number;
  // «Exitoso Alerta»: cifra aparte de Exitoso y No Exitoso; en la tasa de éxito cuenta como cargada.
  exitosoAlertaCount: number;
  noExitosoCount: number;
  totalTerminadas: number;
  totalCuentas: number;
  totalCubos: number;
  topMetrics: KpiCell[];
  statusBreakdown: KpiCell[];
  reviewLoadsRow1: KpiCell[];
  reviewLoadsRow2: KpiCell[];
  reviewLoadsRow3: KpiCell[];
  stoppedTasks: KpiCell;
  evaluationMetrics: KpiCell[];
  failureCauses: { causa: string; cantidad: number; color: string }[];
  hourlyBreakdown: { hora: string; exitoso: number; noExitoso: number }[];
  topAccounts: TopAccountRow[];
  topCubes: TopCubeRow[];
  historical: HistoricalDayRow[];
  worstDayText: string;
  durationBuckets: DurationBucketRow[];
  cubeDurations: CubeDurationRow[];
}

export const CLIENT_OPTIONS = [
  'Todos los clientes',
  'Cajeme',
  'Campechana',
  'Bours',
  'HONDA TEC',
  'Grupo CAR',
  'Difrenosa',
  'Plasencia',
  'PEREGRINA',
  'Carmen Motors',
  'GRUPO Tersa',
];

const DIA_ANTERIOR_SNAPSHOT: DashboardSnapshot = {
  periodLabel: 'Día anterior',
  rangeText: '27 Dic 2026, 20:00 a 28 Dic 2026',
  successRate: 80.9,
  exitosoCount: 1023,
  exitosoAlertaCount: 37,
  noExitosoCount: 251,
  totalTerminadas: 1060,
  totalCuentas: 36,
  totalCubos: 75,
  topMetrics: [
    {
      label: 'TASA DE ÉXITO',
      dot: 'red',
      value: '80.9%',
      delta: { text: '↘ -2.7 pp', tone: 'bad' },
      subText: 'sobre terminadas — ',
      linkLabel: 'ver detalle',
      linkRoute: 'analisis-filtrado',
    },
    {
      label: 'TOTAL TAREAS',
      dot: 'neutral',
      value: '1,115',
      delta: { text: '↘ -1,029 (-48.0%)', tone: 'neutral' },
      subText: '',
      prevText: 'antes 2,144',
    },
    {
      label: 'TOTAL EJECUCIONES',
      dot: 'neutral',
      value: '1,311',
      delta: { text: '↘ -1,242 (-48.6%)', tone: 'neutral' },
      subText: '',
      prevText: 'antes 2,553',
    },
    {
      label: 'CUENTAS CON FALLAS',
      dot: 'red',
      value: '32',
      delta: { text: '↘ -2 (-5.9%)', tone: 'good' },
      subText: 'de 36 activas — ',
      linkLabel: 'ver lista',
      linkRoute: 'analisis-filtrado',
      prevText: 'antes 34',
    },
  ],
  statusBreakdown: [
    {
      label: 'EXITOSO',
      dot: 'green',
      value: '1,023',
      delta: { text: '↘ -1,070 (-51.1%)', tone: 'bad' },
      subText: '',
      prevText: 'antes 2,093',
    },
    {
      label: 'EXITOSO ALERTA',
      dot: 'alert',
      value: '37',
      delta: { text: '↘ -4 (-9.8%)', tone: 'good' },
      subText: '',
      prevText: 'antes 41',
    },
    {
      label: 'NO EXITOSO',
      dot: 'red',
      value: '251',
      delta: { text: '↘ -168 (-40.1%)', tone: 'good' },
      subText: '',
      prevText: 'antes 419',
    },
    {
      label: 'EN EJECUCIÓN',
      dot: 'amber',
      value: '0',
      delta: { text: 'sin cambio', tone: 'neutral' },
      subText: '',
      linkLabel: 'ver en Monitor',
      linkRoute: 'cubos-detenidos',
      prevText: 'antes 0',
    },
  ],
  reviewLoadsRow1: [
    {
      label: 'NINGUN LOGS ENCONTRADO',
      dot: 'red',
      value: '34',
      delta: { text: '↗ +6 (+21.4%)', tone: 'bad' },
      subText: 'en 11 cuentas (Ningun Logs Encontrado) — ',
      linkLabel: 'ver fallas',
      linkRoute: 'alertas',
      prevText: 'antes 28',
    },
    {
      label: 'LOG DE CARGA NO ENCONTRADO',
      dot: 'red',
      value: '19',
      delta: { text: '↗ +6 (+46.2%)', tone: 'bad' },
      subText: 'en 7 cuentas (Log de Carga No Encontrado) — ',
      linkLabel: 'ver fallas',
      linkRoute: 'alertas',
      prevText: 'antes 13',
    },
    {
      label: 'LOG STAGE NO ENCONTRADO',
      dot: 'green',
      value: '0',
      delta: { text: 'sin cambio', tone: 'neutral' },
      subText: 'todas con su Log Stage',
      prevText: 'antes 0',
    },
    {
      label: 'CRÍTICO RANGO ERRÓNEO',
      dot: 'green',
      value: '0',
      delta: { text: 'sin cambio', tone: 'neutral' },
      subText: 'ningún rango erróneo',
      prevText: 'antes 0',
    },
  ],
  reviewLoadsRow2: [
    {
      label: 'CLIENTES CON CARGAS > 25 MIN',
      dot: 'red',
      value: '4',
      delta: { text: '↘ -1 (-20.0%)', tone: 'good' },
      subText: '5 tareas — ',
      linkLabel: 'ver lista',
      linkRoute: 'tiempos-cargas',
      prevText: 'antes 5',
    },
    {
      label: 'MENOS REGISTROS',
      dot: 'green',
      value: '0',
      delta: { text: 'sin cambio', tone: 'neutral' },
      subText: 'ninguna carga',
      prevText: 'antes 0',
    },
    {
      label: 'SIN BORRADO PREVIO',
      dot: 'red',
      value: '110',
      delta: { text: '↗ +1 (+0.9%)', tone: 'bad' },
      subText: 'en 30 cuentas (no borraron antes de cargar) — ',
      linkLabel: 'ver en Alertas',
      linkRoute: 'alertas',
      prevText: 'antes 109',
    },
    {
      label: 'SIN CARGA A RIFACT',
      dot: 'red',
      value: '5',
      delta: { text: 'sin cambio', tone: 'neutral' },
      subText: 'en 3 cuentas (RIFact en 0) — ',
      linkLabel: 'ver en Alertas',
      linkRoute: 'alertas',
      prevText: 'antes 5',
    },
  ],
  reviewLoadsRow3: [
    {
      label: 'SIN INSERCIONES DE DATOS',
      dot: 'red',
      value: '77',
      delta: { text: 'sin cambio', tone: 'neutral' },
      subText: 'en 20 cuentas (insertó 0 registros) — ',
      linkLabel: 'ver en Alertas',
      linkRoute: 'alertas',
      prevText: 'antes 77',
    },
    {
      label: 'SIN REGISTROS EXTRAÍDOS',
      dot: 'red',
      value: '5',
      delta: { text: 'sin cambio', tone: 'neutral' },
      subText: 'en 3 cuentas (extrajo 0 registros) — ',
      linkLabel: 'ver en Alertas',
      linkRoute: 'alertas',
      prevText: 'antes 5',
    },
  ],
  stoppedTasks: {
    label: 'TAREAS DETENIDAS',
    dot: 'red',
    value: '38',
    subText: 'en 31 cubos — ',
    linkLabel: 'ver lista',
    linkRoute: 'cubos-detenidos',
  },
  evaluationMetrics: [
    {
      label: 'BAJA CALIFICACIÓN',
      dot: 'red',
      value: '2',
      subText: 'clientes — ',
      linkLabel: 'ver en Evaluación de Carga',
      linkRoute: 'evaluacion-carga',
    },
    {
      label: 'REGULAR CALIFICACIÓN',
      dot: 'amber',
      value: '22',
      subText: 'clientes — ',
      linkLabel: 'ver en Evaluación de Carga',
      linkRoute: 'evaluacion-carga',
    },
    {
      label: 'BUENA CALIFICACIÓN',
      dot: 'green',
      value: '12',
      subText: 'clientes — ',
      linkLabel: 'ver en Evaluación de Carga',
      linkRoute: 'evaluacion-carga',
    },
    {
      label: 'EXCELENTE CALIFICACIÓN',
      dot: 'green',
      value: '0',
      subText: 'clientes — ',
      linkLabel: 'ver en Evaluación de Carga',
      linkRoute: 'evaluacion-carga',
    },
  ],
  failureCauses: [
    { causa: 'Sin borrado previo', cantidad: 110, color: '#ef4444' },
    { causa: 'Sin inserciones de datos', cantidad: 77, color: '#f97316' },
    { causa: 'Ningun Logs Encontrado', cantidad: 34, color: '#dc2626' },
    { causa: 'Log de Carga No Encontrado', cantidad: 19, color: '#b45309' },
    { causa: 'Sin carga a RIFact', cantidad: 5, color: '#6366f1' },
    { causa: 'Sin registros extraídos', cantidad: 5, color: '#0ea5e9' },
  ],
  hourlyBreakdown: [
    { hora: '20h', exitoso: 68, noExitoso: 18 },
    { hora: '21h', exitoso: 95, noExitoso: 24 },
    { hora: '22h', exitoso: 142, noExitoso: 31 },
    { hora: '23h', exitoso: 176, noExitoso: 44 },
    { hora: '00h', exitoso: 164, noExitoso: 38 },
    { hora: '01h', exitoso: 121, noExitoso: 29 },
    { hora: '02h', exitoso: 98, noExitoso: 25 },
    { hora: '03h', exitoso: 76, noExitoso: 19 },
    { hora: '04h', exitoso: 48, noExitoso: 14 },
    { hora: '05h', exitoso: 35, noExitoso: 9 },
  ],
  topAccounts: [
    { name: 'Cajeme', exitoso: 1, noExitoso: 4, tasa: 20.0 },
    { name: 'Campechana', exitoso: 1, noExitoso: 2, tasa: 33.3 },
    { name: 'Bours', exitoso: 10, noExitoso: 14, tasa: 41.7 },
    { name: 'HONDA TEC', exitoso: 9, noExitoso: 9, tasa: 50.0 },
    { name: 'Grupo CAR', exitoso: 2, noExitoso: 2, tasa: 50.0 },
    { name: 'Difrenosa', exitoso: 1, noExitoso: 1, tasa: 50.0 },
    { name: 'Plasencia', exitoso: 25, noExitoso: 17, tasa: 59.5 },
    { name: 'PEREGRINA', exitoso: 10, noExitoso: 5, tasa: 66.7 },
    { name: 'Carmen Motors', exitoso: 2, noExitoso: 1, tasa: 66.7 },
    { name: 'GRUPO Tersa', exitoso: 12, noExitoso: 5, tasa: 70.6 },
  ],
  topCubes: [
    { name: '13 cubos con 0.0%', exitoso: 0, noExitoso: 28, tasa: 0.0 },
    { name: 'F and I Fame', exitoso: 1, noExitoso: 7, tasa: 12.5 },
    { name: 'Compras Vehiculos', exitoso: 2, noExitoso: 4, tasa: 33.3 },
    { name: 'Estadisticas Uso', exitoso: 2, noExitoso: 4, tasa: 33.3 },
    { name: 'Casofin Fact y Cobr', exitoso: 1, noExitoso: 2, tasa: 33.3 },
    { name: 'CargaDiaria', exitoso: 3, noExitoso: 3, tasa: 50.0 },
    { name: 'Finanzas Bancos Auxiliares', exitoso: 3, noExitoso: 3, tasa: 50.0 },
    { name: 'Ventas Vs Dias Inv Mayor', exitoso: 12, noExitoso: 9, tasa: 57.1 },
    { name: 'Compras Refacciones', exitoso: 4, noExitoso: 3, tasa: 57.1 },
    { name: 'Lealtad Predictivo', exitoso: 10, noExitoso: 6, tasa: 62.5 },
  ],
  historical: [
    { dia: '14 Dic', exitoso: 2150, noExitoso: 400, tasa: 84.3 },
    { dia: '15 Dic', exitoso: 2390, noExitoso: 370, tasa: 86.6 },
    { dia: '16 Dic', exitoso: 2310, noExitoso: 340, tasa: 87.2 },
    { dia: '17 Dic', exitoso: 2480, noExitoso: 470, tasa: 84.1 },
    { dia: '18 Dic', exitoso: 2530, noExitoso: 390, tasa: 86.6 },
    { dia: '19 Dic', exitoso: 2260, noExitoso: 310, tasa: 87.9 },
    { dia: '20 Dic', exitoso: 2280, noExitoso: 325, tasa: 87.5 },
    { dia: '21 Dic', exitoso: 2510, noExitoso: 420, tasa: 85.7 },
    { dia: '22 Dic', exitoso: 2370, noExitoso: 345, tasa: 87.3 },
    { dia: '23 Dic', exitoso: 2180, noExitoso: 430, tasa: 83.5 },
    { dia: '24 Dic', exitoso: 2140, noExitoso: 420, tasa: 83.6 },
    { dia: '25 Dic', exitoso: 1230, noExitoso: 240, tasa: 83.7 },
    { dia: '27 Dic', exitoso: 2075, noExitoso: 416, tasa: 83.3 },
  ],
  worstDayText: '27 Dic 2026 (83.3%)',
  durationBuckets: [
    { rango: 'Menos de 30 segundos', shortLabel: 'Menos de 30 segundos', tareas: 0 },
    { rango: '30 seg – 1 min', shortLabel: '30s–1 min', tareas: 69 },
    { rango: '1–2 min', shortLabel: '1–2 min', tareas: 599 },
    { rango: '2–5 min', shortLabel: '2–5 min', tareas: 265 },
    { rango: '5–10 min', shortLabel: '5–10 min', tareas: 63 },
    { rango: '10–30 min', shortLabel: '10–30 min', tareas: 22 },
    { rango: '+30 min', shortLabel: '+30 min', tareas: 5 },
  ],
  cubeDurations: [
    { cubo: 'Finanzas Carte...', segundos: 903, label: '15 min 3 s' },
    { cubo: 'Finanzas Gasto...', segundos: 789, label: '13 min 9 s' },
    { cubo: 'Lealtad Predic...', segundos: 476, label: '7 min 56 s' },
    { cubo: 'Finanzas Auxil...', segundos: 366, label: '6 min 6 s' },
    { cubo: 'Ventas Llanter...', segundos: 339, label: '5 min 39 s' },
    { cubo: 'Retencion', segundos: 280, label: '4 min 40 s' },
    { cubo: 'Pedido Sugerid...', segundos: 271, label: '4 min 31 s' },
    { cubo: 'Venta Servicio...', segundos: 266, label: '4 min 26 s' },
    { cubo: 'Finanzas', segundos: 260, label: '4 min 20 s' },
    { cubo: 'Flujo Efectivo', segundos: 207, label: '3 min 27 s' },
  ],
};

export function getDashboardSnapshot(period: PeriodKey, client: string): DashboardSnapshot {
  if (period === 'dia-anterior' && client === 'Todos los clientes') {
    return DIA_ANTERIOR_SNAPSHOT;
  }

  const multiplier = period === '7-dias' ? 6.8 : period === '30-dias' ? 28.4 : 1;
  const clientScale = client === 'Todos los clientes' ? 1 : 0.14;
  const factor = multiplier * clientScale;

  const fmt = (n: number) => Math.round(n * factor).toLocaleString('es-MX');
  const rateShift = period === '7-dias' ? 4.2 : period === '30-dias' ? 5.8 : client === 'Todos los clientes' ? 0 : -11.4;
  const rate = Math.max(20, Math.min(99, +(80.9 + rateShift).toFixed(1)));
  const exitoso = Math.max(1, Math.round(1023 * factor));
  const exitosoAlerta = Math.max(1, Math.round(37 * factor));
  const noExitoso = Math.max(1, Math.round(251 * factor * (client === 'Todos los clientes' ? (period === '7-dias' ? 0.78 : period === '30-dias' ? 0.7 : 1) : 1.3)));

  return {
    ...DIA_ANTERIOR_SNAPSHOT,
    periodLabel: period === '7-dias' ? 'Últimos 7 días' : period === '30-dias' ? 'Últimos 30 días' : 'Día anterior',
    rangeText:
      period === '7-dias'
        ? '21 Dic 2026 a 28 Dic 2026'
        : period === '30-dias'
          ? '28 Nov 2026 a 28 Dic 2026'
          : '27 Dic 2026, 20:00 a 28 Dic 2026',
    successRate: rate,
    exitosoCount: exitoso,
    exitosoAlertaCount: exitosoAlerta,
    noExitosoCount: noExitoso,
    totalTerminadas: exitoso + exitosoAlerta,
    topMetrics: [
      {
        ...DIA_ANTERIOR_SNAPSHOT.topMetrics[0],
        value: `${rate.toFixed(1)}%`,
        delta: {
          text: rate >= 83 ? '↗ +1.8 pp' : '↘ -3.0 pp',
          tone: rate >= 83 ? 'good' : 'bad',
        },
      },
      {
        ...DIA_ANTERIOR_SNAPSHOT.topMetrics[1],
        value: fmt(1115),
        prevText: `antes ${fmt(1240)}`,
      },
      {
        ...DIA_ANTERIOR_SNAPSHOT.topMetrics[2],
        value: fmt(1311),
        prevText: `antes ${fmt(1405)}`,
      },
      {
        ...DIA_ANTERIOR_SNAPSHOT.topMetrics[3],
        value: client === 'Todos los clientes' ? (period === '7-dias' ? '34' : '35') : '1',
      },
    ],
    statusBreakdown: [
      { ...DIA_ANTERIOR_SNAPSHOT.statusBreakdown[0], value: exitoso.toLocaleString('es-MX') },
      { ...DIA_ANTERIOR_SNAPSHOT.statusBreakdown[1], value: exitosoAlerta.toLocaleString('es-MX') },
      { ...DIA_ANTERIOR_SNAPSHOT.statusBreakdown[2], value: noExitoso.toLocaleString('es-MX') },
      DIA_ANTERIOR_SNAPSHOT.statusBreakdown[3],
    ],
    topAccounts:
      client === 'Todos los clientes'
        ? DIA_ANTERIOR_SNAPSHOT.topAccounts
        : DIA_ANTERIOR_SNAPSHOT.topAccounts.filter((a) => a.name === client),
    durationBuckets: DIA_ANTERIOR_SNAPSHOT.durationBuckets.map((b) => ({
      ...b,
      tareas: Math.round(b.tareas * factor),
    })),
  };
}
