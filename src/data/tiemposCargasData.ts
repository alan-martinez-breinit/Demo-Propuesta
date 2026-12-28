export type DurationBucketId =
  | 'lt-30s'
  | '30s-1m'
  | '1m-2m'
  | '2m-5m'
  | '5m-10m'
  | '10m-30m'
  | 'gt-30m';

export interface DurationBucketDef {
  id: DurationBucketId;
  shortLabel: string;
  label: string;
  count: number;
  maxSeconds: number;
  tone: 'slate' | 'sky' | 'navy' | 'teal' | 'amber' | 'rose';
}

export interface LogStepTiming {
  id: string;
  nombre: string;
  clave: string;
  linea: number;
  transcurridoSec: number;
  parteLenta: string;
  parteLentaSec: number;
  parteLentaLinea?: number;
  rangoHora?: string;
}

export interface SlowestItem {
  id: string;
  tipo: 'Espera sin registro' | 'Paso del proceso' | 'Consulta';
  queFue: string;
  detalle: string;
  apartado: string;
  linea: number;
  duracionSec: number;
}

export interface QueryErrorItem {
  codigo: string;
  mensaje: string;
  consulta: string;
  apartado: string;
  linea: number;
}

export interface LoadExecutionDetail {
  executionId: string;
  label: string; // e.g. 'Ejecución 1 de 2' or 'Ejecución única'
  empezo: string;
  termino: string;
  rangoCarga: string;
  duracionSec: number;
  extraccionSec: number;
  extraccionRango: string;
  cargaCuboSec: number;
  cargaCuboRango: string;
  estatus: 'Exitoso' | 'No exitoso' | 'Otro rango';
  stageBreakdown: { label: string; seconds: number }[];
  logSteps: LogStepTiming[];
  slowestItems: SlowestItem[];
  queryErrors: QueryErrorItem[];
  topQueries: SlowestItem[];
  logCarga: string[];
  logStage: string[];
}

export interface LoadTaskRow {
  id: string;
  tareaId: string;
  nombre: string;
  servidor: string;
  cubo: string;
  responsable: string;
  ejecuciones: number;
  duracionMaxSec: number;
  executions: LoadExecutionDetail[];
}

export interface LoadAccountRow {
  id: string;
  cuenta: string;
  totalTareas: number;
  totalEjecuciones: number;
  duracionMaxSec: number;
  tasks: LoadTaskRow[];
}

export const TIEMPOS_DATES = [
  { value: '2026-12-28', label: '28 Dic 2026' },
  { value: '2026-12-27', label: '27 Dic 2026' },
  { value: '2026-12-26', label: '26 Dic 2026' },
] as const;

export const DURATION_BUCKETS: DurationBucketDef[] = [
  { id: 'lt-30s', shortLabel: '< 30 s', label: 'Menos de 30 segundos', count: 0, maxSeconds: 30, tone: 'slate' },
  { id: '30s-1m', shortLabel: '30 s – 1 m', label: '30 segundos a 1 minuto', count: 109, maxSeconds: 60, tone: 'sky' },
  { id: '1m-2m', shortLabel: '1 – 2 min', label: '1 a 2 minutos', count: 1183, maxSeconds: 120, tone: 'navy' },
  { id: '2m-5m', shortLabel: '2 – 5 min', label: '2 a 5 minutos', count: 586, maxSeconds: 300, tone: 'teal' },
  { id: '5m-10m', shortLabel: '5 – 10 min', label: '5 a 10 minutos', count: 113, maxSeconds: 600, tone: 'amber' },
  { id: '10m-30m', shortLabel: '10 – 30 min', label: '10 a 30 minutos', count: 44, maxSeconds: 1800, tone: 'amber' },
  { id: 'gt-30m', shortLabel: '+30 min', label: 'Más de 30 minutos', count: 7, maxSeconds: 3600, tone: 'rose' },
];

export function formatSec(sec: number): string {
  if (sec <= 0) return '0 s';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h} h ${m} min`;
  if (m > 0) return s > 0 ? `${m} min ${s} s` : `${m} min`;
  return `${s} s`;
}

function makeRichLogCarga(taskName: string, execId: string, start: string): string[] {
  return [
    `[05:34:20] INFO  === Inicio ejecución ${execId}: ${taskName} ===`,
    `[05:34:21] INFO  Conectando a origen ERP (${start})`,
    `[05:34:24] INFO  Extracción completada: 14,820 registros leídos`,
    `[05:34:25] INFO  [Línea 84] createUploadFileV2 iniciado`,
    `[05:34:26] INFO  [Línea 85] Archivo temporal generado (upload_15748411.csv)`,
    `[05:34:26] INFO  [Línea 113] Upload_Temp Time: 1 s — Stage: carga a las tablas temporales`,
    `[05:34:52] WARN  [Línea 114] Espera de 26 s en cola de bloqueos RIFACT`,
    `[05:34:52] INFO  [Línea 124] delete Time: 0 s — Borrado previo en la RIFACT`,
    `[05:34:57] INFO  [Línea 125] Fin pausa borrado previo (5 s)`,
    `[05:34:57] INFO  [Línea 256] Exists *NA?=YES comprobado`,
    `[05:34:59] INFO  [Línea 257] Paso PrevSQL completado (2 s)`,
    `[05:34:59] INFO  [Línea 266] Query: UPDATE temprifact_30070layout_001 (1 s)`,
    `[05:35:00] INFO  [Línea 270] Query: UPDATE temprifact_30070layout_001 (1 s)`,
    `[05:35:01] INFO  [Línea 279] Query: CREATE INDEX IXFIN1 ON temprifact_30070layout_001 (DSC_30233) (1 s)`,
    `[05:35:01] ERROR [Línea 281] Error 1054: Unknown column 'A.IND_30809' in 'SET' | UPDATE temprifact_30070layout_001 A, fbm_bmd_0179.dca_finanzas_bpro_vw B`,
    `[05:35:02] INFO  [Línea 288] Query: UPDATE temprifact_30070layout_001 A, fbm_bmd_0179.dca_sucursal_vw B (1 s)`,
    `[05:35:03] INFO  [Línea 289] Query: UPDATE temprifact_30070layout_001 (1 s)`,
    `[05:35:04] INFO  [Línea 295] prevSQL Time: 7 s — Script previo (PrevSQL)`,
    `[05:35:04] INFO  [Línea 473] Actualizar los datos en la tabla de dimension DSC_30221 (1 s)`,
    `[05:35:05] INFO  [Línea 1,137] catalog Time: 4 s — Catálogo y dimensiones`,
    `[05:35:08] INFO  [Línea 1,149] Temp Select: SELECT count(*) FROM TempRIFACT_30070LAYOUT_001 src (1 s)`,
    `[05:35:09] INFO  [Línea 1,166] Fact Time: 1 s — Inserción a la RIFACT`,
    `[05:35:09] INFO  [Línea 1,174] postSQL Time: 0 s — Script posterior (PostSQL)`,
    `[05:35:20] WARN  [Línea 1,189] Espera de 11 s después de «Dimensiones de opinión»`,
    `[05:35:23] INFO  === Fin de ejecución ${execId} ===`,
  ];
}

function makeRichLogStage(taskName: string, execId: string): string[] {
  return [
    `[Stage 001] Preparando entorno temporal para ${taskName} (ID ${execId})`,
    `[Stage 002] Validando esquema de columnas Layout 30070... OK`,
    `[Stage 003] Cargando CSV en temprifact_30070layout_001 (1 s)`,
    `[Stage 004] Ejecutando PrevSQL (4 s) — 18 instrucciones UPDATE / CREATE INDEX`,
    `[Stage 005] WARN  Columna opcional A.IND_30809 no encontrada (Error 1054 omitido en vista)`,
    `[Stage 006] Actualizando catálogos y dimensiones (3 s)`,
    `[Stage 007] Verificando integridad previa a RIFACT: 14,820 filas`,
    `[Stage 008] Inserción a RIFACT completada en 1 s`,
    `[Stage 009] PostSQL finalizado en 0 s`,
    `[Stage 010] Limpieza de tablas temporales completada.`,
  ];
}

function buildExecution(
  execId: string,
  label: string,
  taskName: string,
  empezo: string,
  termino: string,
  rangoCarga: string,
  duracionSec: number,
  extraccionSec: number,
  estatus: 'Exitoso' | 'No exitoso' | 'Otro rango' = 'Exitoso'
): LoadExecutionDetail {
  const cargaCuboSec = Math.max(1, duracionSec - extraccionSec - 1);
  return {
    executionId: execId,
    label,
    empezo,
    termino,
    rangoCarga,
    duracionSec,
    extraccionSec,
    extraccionRango: 'Empezó 06:33:21 · Terminó 06:34:01',
    cargaCuboSec,
    cargaCuboRango: 'Empezó 06:34:01 · Terminó 06:35:23',
    estatus,
    stageBreakdown: [
      { label: 'Script del proceso', seconds: 24 },
      { label: 'Script previo (PrevSQL)', seconds: 4 },
      { label: 'Catálogo y dimensiones', seconds: 3 },
      { label: 'Stage', seconds: 1 },
      { label: 'Inserción a la RIFACT', seconds: 1 },
      { label: 'Script posterior (PostSQL)', seconds: 0 },
    ],
    logSteps: [
      {
        id: 'st-1',
        nombre: 'Stage: carga a las tablas temporales',
        clave: 'Upload_Temp Time',
        linea: 113,
        transcurridoSec: 1,
        parteLenta: 'createUploadFileV2',
        parteLentaSec: 1,
        parteLentaLinea: 84,
        rangoHora: 'Entre la línea 84 (05:34:25) y la 85 (05:34:26)',
      },
      {
        id: 'st-2',
        nombre: 'Borrado previo en la RIFACT',
        clave: 'delete Time',
        linea: 124,
        transcurridoSec: 0,
        parteLenta: 'Sin pausas de más de 1 s',
        parteLentaSec: 0,
      },
      {
        id: 'st-3',
        nombre: 'Script previo (PrevSQL)',
        clave: 'prevSQL Time',
        linea: 295,
        transcurridoSec: 7,
        parteLenta: 'Exists *NA?=YES',
        parteLentaSec: 2,
        parteLentaLinea: 256,
        rangoHora: 'Entre la línea 256 (05:34:57) y la 257 (05:34:59)',
      },
      {
        id: 'st-4',
        nombre: 'Catálogo y dimensiones',
        clave: 'catalog Time',
        linea: 1137,
        transcurridoSec: 4,
        parteLenta: 'Actualizar los datos en la tabla de dimension DSC_30221',
        parteLentaSec: 1,
        parteLentaLinea: 473,
        rangoHora: 'Entre la línea 473 (05:35:04) y la 474 (05:35:05)',
      },
      {
        id: 'st-5',
        nombre: 'Inserción a la RIFACT',
        clave: 'Fact Time',
        linea: 1166,
        transcurridoSec: 1,
        parteLenta: 'Temp Select: SELECT count(*) FROM TempRIFACT_30070LAYOUT_001 src',
        parteLentaSec: 1,
        parteLentaLinea: 1149,
        rangoHora: 'Entre la línea 1,149 (05:35:08) y la 1,150 (05:35:09)',
      },
      {
        id: 'st-6',
        nombre: 'Script posterior (PostSQL)',
        clave: 'postSQL Time',
        linea: 1174,
        transcurridoSec: 0,
        parteLenta: 'Sin pausas de más de 1 s',
        parteLentaSec: 0,
      },
    ],
    slowestItems: [
      {
        id: 'sl-1',
        tipo: 'Espera sin registro',
        queFue: 'Espera después de «Stage: carga a las tablas temporales»',
        detalle: 'Entre la línea 113 (05:34:26) y la 114 (05:34:52)',
        apartado: 'Stage: carga a las tablas temporales',
        linea: 113,
        duracionSec: 26,
      },
      {
        id: 'sl-2',
        tipo: 'Espera sin registro',
        queFue: 'Espera después de «Dimensiones de opinión»',
        detalle: 'Entre la línea 1,189 (05:35:09) y la 1,190 (05:35:20)',
        apartado: 'Dimensiones de opinión',
        linea: 1189,
        duracionSec: 11,
      },
      {
        id: 'sl-3',
        tipo: 'Espera sin registro',
        queFue: 'Espera después de «Borrado previo en la RIFACT»',
        detalle: 'Entre la línea 124 (05:34:52) y la 125 (05:34:57)',
        apartado: 'Borrado previo en la RIFACT',
        linea: 124,
        duracionSec: 5,
      },
      {
        id: 'sl-4',
        tipo: 'Paso del proceso',
        queFue: 'Exists *NA?=YES',
        detalle: 'Entre la línea 256 (05:34:57) y la 257 (05:34:59)',
        apartado: 'Script previo (PrevSQL)',
        linea: 256,
        duracionSec: 2,
      },
      {
        id: 'sl-5',
        tipo: 'Paso del proceso',
        queFue: 'createUploadFileV2',
        detalle: 'Entre la línea 84 (05:34:25) y la 85 (05:34:26)',
        apartado: 'Stage: carga a las tablas temporales',
        linea: 84,
        duracionSec: 1,
      },
    ],
    queryErrors: [
      {
        codigo: '1054',
        mensaje: "Unknown column 'A.IND_30809' in 'SET'",
        consulta: 'Query: UPDATE temprifact_30070layout_001 A, fbm_bmd_0179.dca_finanzas_bpro_vw B',
        apartado: 'Script previo (PrevSQL)',
        linea: 281,
      },
    ],
    topQueries: [
      {
        id: 'q-1',
        tipo: 'Consulta',
        queFue: 'Query: UPDATE temprifact_30070layout_001',
        detalle: 'Entre la línea 266 (05:34:59) y la 267 (05:35:00)',
        apartado: 'Script previo (PrevSQL)',
        linea: 266,
        duracionSec: 1,
      },
      {
        id: 'q-2',
        tipo: 'Consulta',
        queFue: 'Query: UPDATE temprifact_30070layout_001',
        detalle: 'Entre la línea 270 (05:35:00) y la 271 (05:35:01)',
        apartado: 'Script previo (PrevSQL)',
        linea: 270,
        duracionSec: 1,
      },
      {
        id: 'q-3',
        tipo: 'Consulta',
        queFue: 'Query: CREATE INDEX IXFIN1 ON temprifact_30070layout_001 (DSC_30233)',
        detalle: 'Entre la línea 279 (05:35:01) y la 280 (05:35:02)',
        apartado: 'Script previo (PrevSQL)',
        linea: 279,
        duracionSec: 1,
      },
      {
        id: 'q-4',
        tipo: 'Consulta',
        queFue: 'Query: UPDATE temprifact_30070layout_001 A, fbm_bmd_0179.dca_sucursal_vw B',
        detalle: 'Entre la línea 288 (05:35:02) y la 289 (05:35:03)',
        apartado: 'Script previo (PrevSQL)',
        linea: 288,
        duracionSec: 1,
      },
    ],
    logCarga: makeRichLogCarga(taskName, execId, empezo),
    logStage: makeRichLogStage(taskName, execId),
  };
}

export const LOAD_ACCOUNTS_DATA: LoadAccountRow[] = [
  {
    id: 'plasencia-ii',
    cuenta: 'Plasencia II',
    totalTareas: 270,
    totalEjecuciones: 289,
    duracionMaxSec: 119,
    tasks: [
      {
        id: 't-54592',
        tareaId: '54592',
        nombre: 'Finanzas Inventarios Auxiliares - Motero',
        servidor: 'Mazda Motero',
        cubo: 'Finanzas Inventarios Auxiliares',
        responsable: 'Carlos Mendoza',
        ejecuciones: 2,
        duracionMaxSec: 123,
        executions: [
          buildExecution(
            '15748411',
            'Ejecución 1 de 2',
            'Finanzas Inventarios Auxiliares - Motero',
            '2026-12-28 06:33',
            '2026-12-28 06:35',
            '2026-11-01 a 2026-11-30',
            123,
            40,
            'Otro rango'
          ),
          buildExecution(
            '15748499',
            'Ejecución 2 de 2',
            'Finanzas Inventarios Auxiliares - Motero',
            '2026-12-28 06:45',
            '2026-12-28 06:47',
            '2026-12-01 a 2026-12-28',
            118,
            37,
            'Exitoso'
          ),
        ],
      },
      {
        id: 't-53669',
        tareaId: '53669',
        nombre: 'Inventario Refacciones - Mazda Colision Gdl Norte',
        servidor: 'Mazda Colision Gdl Norte',
        cubo: 'Inventario Refacciones',
        responsable: 'Ana Ruiz',
        ejecuciones: 1,
        duracionMaxSec: 114,
        executions: [
          buildExecution(
            '15747202',
            'Ejecución única',
            'Inventario Refacciones - Mazda Colision Gdl Norte',
            '2026-12-28 00:57',
            '2026-12-28 00:59',
            '2026-12-01 a 2026-12-28',
            114,
            36,
            'Exitoso'
          ),
        ],
      },
      {
        id: 't-51203',
        tareaId: '51203',
        nombre: 'CxP - CHANGAN Tepic',
        servidor: 'Changan Tepic',
        cubo: 'CxP',
        responsable: 'Carlos Mendoza',
        ejecuciones: 1,
        duracionMaxSec: 109,
        executions: [
          buildExecution(
            '15746812',
            'Ejecución única',
            'CxP - CHANGAN Tepic',
            '2026-12-28 01:47',
            '2026-12-28 01:49',
            '2026-12-01 a 2026-12-28',
            109,
            32,
            'Exitoso'
          ),
        ],
      },
      {
        id: 't-51198',
        tareaId: '51198',
        nombre: 'CxP - GAC Tepic',
        servidor: 'GAC Tepic',
        cubo: 'CxP',
        responsable: 'Ana Ruiz',
        ejecuciones: 1,
        duracionMaxSec: 98,
        executions: [
          buildExecution(
            '15746501',
            'Ejecución única',
            'CxP - GAC Tepic',
            '2026-12-28 01:36',
            '2026-12-28 01:38',
            '2026-12-01 a 2026-12-28',
            98,
            29,
            'Exitoso'
          ),
        ],
      },
      {
        id: 't-46812',
        tareaId: '46812',
        nombre: 'Inventario Refacciones - GWM Colima',
        servidor: 'GWM Colima',
        cubo: 'Inventario Refacciones',
        responsable: 'Luis Ortega',
        ejecuciones: 1,
        duracionMaxSec: 91,
        executions: [
          buildExecution(
            '15745209',
            'Ejecución única',
            'Inventario Refacciones - GWM Colima',
            '2026-12-28 00:42',
            '2026-12-28 00:44',
            '2026-12-01 a 2026-12-28',
            91,
            25,
            'Exitoso'
          ),
        ],
      },
    ],
  },
  {
    id: 'vanguardia',
    cuenta: 'Vanguardia',
    totalTareas: 109,
    totalEjecuciones: 132,
    duracionMaxSec: 118,
    tasks: [
      {
        id: 't-44102',
        tareaId: '44102',
        nombre: 'CxC - Vanguardia Matriz',
        servidor: 'Vanguardia Matriz',
        cubo: 'CxC',
        responsable: 'Ana Ruiz',
        ejecuciones: 1,
        duracionMaxSec: 118,
        executions: [
          buildExecution(
            '15743118',
            'Ejecución única',
            'CxC - Vanguardia Matriz',
            '2026-12-28 02:14',
            '2026-12-28 02:16',
            '2026-12-01 a 2026-12-28',
            118,
            39,
            'Exitoso'
          ),
        ],
      },
    ],
  },
  {
    id: 'continental',
    cuenta: 'Continental',
    totalTareas: 126,
    totalEjecuciones: 129,
    duracionMaxSec: 118,
    tasks: [
      {
        id: 't-43091',
        tareaId: '43091',
        nombre: 'Finanzas - Continental Norte',
        servidor: 'Continental Norte',
        cubo: 'Finanzas',
        responsable: 'Luis Ortega',
        ejecuciones: 1,
        duracionMaxSec: 118,
        executions: [
          buildExecution(
            '15742900',
            'Ejecución única',
            'Finanzas - Continental Norte',
            '2026-12-28 03:04',
            '2026-12-28 03:06',
            '2026-12-01 a 2026-12-28',
            118,
            41,
            'Exitoso'
          ),
        ],
      },
    ],
  },
  {
    id: 'soni',
    cuenta: 'Soni',
    totalTareas: 77,
    totalEjecuciones: 121,
    duracionMaxSec: 118,
    tasks: [
      {
        id: 't-41815',
        tareaId: '41815',
        nombre: 'Venta Servicio - Soni Altaria',
        servidor: 'ALTARIA MOTORS',
        cubo: 'Venta Servicio y Refacciones',
        responsable: 'Carlos Mendoza',
        ejecuciones: 1,
        duracionMaxSec: 118,
        executions: [
          buildExecution(
            '15741522',
            'Ejecución única',
            'Venta Servicio - Soni Altaria',
            '2026-12-28 01:12',
            '2026-12-28 01:14',
            '2026-12-01 a 2026-12-28',
            118,
            34,
            'Exitoso'
          ),
        ],
      },
    ],
  },
  {
    id: 'charur',
    cuenta: 'Charur',
    totalTareas: 80,
    totalEjecuciones: 82,
    duracionMaxSec: 119,
    tasks: [
      {
        id: 't-40220',
        tareaId: '40220',
        nombre: 'CxP - CharurMatriz',
        servidor: 'CharurMatriz',
        cubo: 'CxP',
        responsable: 'Ana Ruiz',
        ejecuciones: 1,
        duracionMaxSec: 119,
        executions: [
          buildExecution(
            '15740112',
            'Ejecución única',
            'CxP - CharurMatriz',
            '2026-12-28 02:38',
            '2026-12-28 02:40',
            '2026-12-01 a 2026-12-28',
            119,
            38,
            'Exitoso'
          ),
        ],
      },
    ],
  },
  {
    id: 'fame',
    cuenta: 'FAME',
    totalTareas: 72,
    totalEjecuciones: 72,
    duracionMaxSec: 119,
    tasks: [
      {
        id: 't-39812',
        tareaId: '39812',
        nombre: 'Inventario Refacciones - Fame Talisman',
        servidor: 'Fame Talisman',
        cubo: 'Inventario Refacciones',
        responsable: 'Luis Ortega',
        ejecuciones: 1,
        duracionMaxSec: 119,
        executions: [
          buildExecution(
            '15739812',
            'Ejecución única',
            'Inventario Refacciones - Fame Talisman',
            '2026-12-28 04:01',
            '2026-12-28 04:03',
            '2026-12-01 a 2026-12-28',
            119,
            35,
            'Exitoso'
          ),
        ],
      },
    ],
  },
  {
    id: 'gasme',
    cuenta: 'GASME',
    totalTareas: 30,
    totalEjecuciones: 30,
    duracionMaxSec: 115,
    tasks: [
      {
        id: 't-38100',
        tareaId: '38100',
        nombre: 'CxC - GASME Matriz',
        servidor: 'GASME Matriz',
        cubo: 'CxC',
        responsable: 'Carlos Mendoza',
        ejecuciones: 1,
        duracionMaxSec: 115,
        executions: [
          buildExecution(
            '15738100',
            'Ejecución única',
            'CxC - GASME Matriz',
            '2026-12-28 03:20',
            '2026-12-28 03:22',
            '2026-12-01 a 2026-12-28',
            115,
            33,
            'Exitoso'
          ),
        ],
      },
    ],
  },
  {
    id: 'autopolis',
    cuenta: 'Autopolis',
    totalTareas: 28,
    totalEjecuciones: 28,
    duracionMaxSec: 119,
    tasks: [
      {
        id: 't-37404',
        tareaId: '37404',
        nombre: 'Finanzas Carteras - Autopolis',
        servidor: 'Autopolis Matriz',
        cubo: 'Finanzas Carteras',
        responsable: 'Ana Ruiz',
        ejecuciones: 1,
        duracionMaxSec: 119,
        executions: [
          buildExecution(
            '15737404',
            'Ejecución única',
            'Finanzas Carteras - Autopolis',
            '2026-12-28 02:51',
            '2026-12-28 02:53',
            '2026-12-01 a 2026-12-28',
            119,
            37,
            'Exitoso'
          ),
        ],
      },
    ],
  },
  {
    id: 'gocar',
    cuenta: 'GOCAR',
    totalTareas: 28,
    totalEjecuciones: 28,
    duracionMaxSec: 114,
    tasks: [
      {
        id: 't-36902',
        tareaId: '36902',
        nombre: 'CxP - GOCAR Centro',
        servidor: 'GOCAR Centro',
        cubo: 'CxP',
        responsable: 'Luis Ortega',
        ejecuciones: 1,
        duracionMaxSec: 114,
        executions: [
          buildExecution(
            '15736902',
            'Ejecución única',
            'CxP - GOCAR Centro',
            '2026-12-28 01:44',
            '2026-12-28 01:46',
            '2026-12-01 a 2026-12-28',
            114,
            31,
            'Exitoso'
          ),
        ],
      },
    ],
  },
  {
    id: 'refran',
    cuenta: 'Refran',
    totalTareas: 28,
    totalEjecuciones: 28,
    duracionMaxSec: 105,
    tasks: [
      {
        id: 't-36100',
        tareaId: '36100',
        nombre: 'Inventario Refacciones - Refran Sur',
        servidor: 'Refran Sur',
        cubo: 'Inventario Refacciones',
        responsable: 'Carlos Mendoza',
        ejecuciones: 1,
        duracionMaxSec: 105,
        executions: [
          buildExecution(
            '15736100',
            'Ejecución única',
            'Inventario Refacciones - Refran Sur',
            '2026-12-28 01:19',
            '2026-12-28 01:21',
            '2026-12-01 a 2026-12-28',
            105,
            28,
            'Exitoso'
          ),
        ],
      },
    ],
  },
  {
    id: 'autosur',
    cuenta: 'Autosur',
    totalTareas: 24,
    totalEjecuciones: 27,
    duracionMaxSec: 117,
    tasks: [
      {
        id: 't-35100',
        tareaId: '35100',
        nombre: 'CxC - Autosur Mérida',
        servidor: 'AutosurMerida',
        cubo: 'CxC',
        responsable: 'Ana Ruiz',
        ejecuciones: 1,
        duracionMaxSec: 117,
        executions: [
          buildExecution(
            '15735100',
            'Ejecución única',
            'CxC - Autosur Mérida',
            '2026-12-28 02:29',
            '2026-12-28 02:31',
            '2026-12-01 a 2026-12-28',
            117,
            34,
            'Exitoso'
          ),
        ],
      },
    ],
  },
];
