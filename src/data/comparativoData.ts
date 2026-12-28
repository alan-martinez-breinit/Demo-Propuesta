export interface StatusPeriodMetrics {
  diaFallidas: number | null;
  diaExito: number;
  diaFallidasVar?: number | null; // % change vs Mes Actual
  diaExitoVar?: number | null; // pp change vs Mes Actual
  acumFallidas: number | null;
  acumExito: number;
  acumFallidasVar?: number | null;
  acumExitoVar?: number | null;
}

export interface TimePeriodMetrics {
  cantidadTareas: number;
  exitosasMin: number;
  exitosasVar?: number | null; // % change
  fallidasMin: number; // 0 means '—'
  fallidasVar?: number | null; // % change
  promedioHoras: number;
}

export interface ComparativoMonthlyFailure {
  id: string;
  ejecucionId: string;
  fechaHora: string;
  periodo: string;
  causa: string;
  etapa: 'Carga' | 'Extracción' | 'Stage';
  motivo: string;
  logPreview: string[];
}

export interface ComparativoCubeTask {
  id: string;
  servidor: string;
  erp: string;
  tarea: string;
  cuandoCorrio: string;
  periodoCarga: string;
  ejecuciones: number;
  fallidas: number;
  exito: number;
  estatus: 'Exitoso' | 'Fallido' | 'Con advertencia';
  extraidos: number;
  insertados: number;
  fallasMes: ComparativoMonthlyFailure[];
}

export interface ComparativoCubeRow {
  id: string;
  name: string;
  status: {
    actual: StatusPeriodMetrics;
    m1: StatusPeriodMetrics;
    m2: StatusPeriodMetrics;
  };
  times: {
    actual: TimePeriodMetrics;
    m1: TimePeriodMetrics;
    m2: TimePeriodMetrics;
  };
  tasks: ComparativoCubeTask[];
}

export interface ComparativoAccountRow {
  id: string;
  name: string;
  cubeCount: number;
  status: {
    actual: StatusPeriodMetrics;
    m1: StatusPeriodMetrics;
    m2: StatusPeriodMetrics;
  };
  times: {
    actual: TimePeriodMetrics;
    m1: TimePeriodMetrics;
    m2: TimePeriodMetrics;
  };
  cubes: ComparativoCubeRow[];
}

export const COMPARATIVO_DATES = [
  { value: '2026-12-28', label: '28 Dic 2026', m1Label: '28 Nov 2026', m2Label: '28 Oct 2026', dayNum: '28', monthName: 'Dic 2026', scale: 1 },
  { value: '2026-12-27', label: '27 Dic 2026', m1Label: '27 Nov 2026', m2Label: '27 Oct 2026', dayNum: '27', monthName: 'Dic 2026', scale: 0.94 },
  { value: '2026-12-26', label: '26 Dic 2026', m1Label: '26 Nov 2026', m2Label: '26 Oct 2026', dayNum: '26', monthName: 'Dic 2026', scale: 0.91 },
] as const;

export const COMPARATIVO_TOTAL_STATUS = {
  actual: {
    diaFallidas: 408,
    diaExito: 83.3,
    acumFallidas: 12415,
    acumExito: 82.9,
  },
  m1: {
    diaFallidas: 453,
    diaFallidasVar: -9.9,
    diaExito: 83.1,
    diaExitoVar: 0.2,
    acumFallidas: 14463,
    acumFallidasVar: -14.2,
    acumExito: 82.2,
    acumExitoVar: 0.7,
  },
  m2: {
    diaFallidas: 263,
    diaFallidasVar: 55.1,
    diaExito: 89.7,
    diaExitoVar: -6.4,
    acumFallidas: 21400,
    acumFallidasVar: -42.0,
    acumExito: 81.4,
    acumExitoVar: 1.5,
  },
};

export const COMPARATIVO_TOTAL_TIMES = {
  actual: { cantidadTareas: 2450, exitosasMin: 87 * 60 + 4, fallidasMin: 13 * 60 + 23, promedioHoras: 90.3 },
  m1: { cantidadTareas: 2685, exitosasMin: 92 * 60 + 1, exitosasVar: -5.4, fallidasMin: 12 * 60 + 40, fallidasVar: 5.7, promedioHoras: 112.6 },
  m2: { cantidadTareas: 2556, exitosasMin: 94 * 60 + 40, exitosasVar: -8.0, fallidasMin: 11 * 60 + 15, fallidasVar: 19.0, promedioHoras: 108.4 },
};

export const COMPARATIVO_KPIS = {
  tasaExito: { value: '77.3%', delta: '-5.8 pp', negative: true },
  totalTareas: { value: '396', delta: '-1,774 (-81.8%)', neutral: true },
  totalEjecuciones: { value: '436', delta: '-2,249 (-83.8%)', neutral: true },
  exitosas: { value: '337', delta: '-1,895 (-84.9%)', negative: true },
  fallidas: { value: '99', delta: '-354 (-78.1%)', negative: false },
};

function makeTasksForCube(cubeName: string, accountName: string): ComparativoCubeTask[] {
  if (cubeName === 'CxC' && accountName === 'Plasencia II') {
    return [
      {
        id: 'CXC-01',
        servidor: 'Changan Colima',
        erp: 'BPRO',
        tarea: 'CxC - CHANGAN Colima',
        cuandoCorrio: '28 Dic 2026 · 00:51',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 0,
        exito: 100.0,
        estatus: 'Exitoso',
        extraidos: 12814,
        insertados: 12814,
        fallasMes: [
          {
            id: 'F-15604060',
            ejecucionId: '15604060',
            fechaHora: '02 Dic 2026 · 01:04',
            periodo: '01 Dic 2026 a 02 Dic 2026',
            causa: 'Sin borrado previo',
            etapa: 'Carga',
            motivo: 'Esta falla no tiene una causa guardada.',
            logPreview: [
              '[01:03:58] INFO  Iniciando carga CxC - CHANGAN Colima (ID 15604060)',
              '[01:04:01] INFO  Extraídos desde BPRO: 12,490 filas',
              '[01:04:02] WARN  DELETE previo reportó 0 registros afectados',
              '[01:04:04] ERROR Validación de integridad: posible duplicidad en período 01 Dic – 02 Dic',
            ],
          },
        ],
      },
      {
        id: 'CXC-02',
        servidor: 'Changan GG',
        erp: 'BPRO',
        tarea: 'CxC - CHANGAN GG',
        cuandoCorrio: '28 Dic 2026 · 00:53',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 0,
        exito: 100.0,
        estatus: 'Exitoso',
        extraidos: 12687,
        insertados: 12687,
        fallasMes: [
          {
            id: 'F-15604088',
            ejecucionId: '15604088',
            fechaHora: '09 Dic 2026 · 00:55',
            periodo: '01 Dic 2026 a 09 Dic 2026',
            causa: 'Sin borrado previo',
            etapa: 'Carga',
            motivo: 'La tabla destino no liberó el candado antes del borrado del período.',
            logPreview: [
              '[00:54:51] INFO  Ejecutando DELETE rango 2026-12-01..2026-12-09',
              '[00:55:03] ERROR Lock wait timeout exceeded; try restarting transaction',
            ],
          },
        ],
      },
      {
        id: 'CXC-03',
        servidor: 'Changan Tepic',
        erp: 'BPRO',
        tarea: 'CxC - CHANGAN Tepic',
        cuandoCorrio: '28 Dic 2026 · 00:55',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 0,
        exito: 100.0,
        estatus: 'Exitoso',
        extraidos: 12621,
        insertados: 12621,
        fallasMes: [
          {
            id: 'F-15604101',
            ejecucionId: '15604101',
            fechaHora: '05 Dic 2026 · 01:12',
            periodo: '01 Dic 2026 a 05 Dic 2026',
            causa: 'Timeout de conexión',
            etapa: 'Extracción',
            motivo: 'El servidor BPRO no respondió dentro de la ventana de 120 segundos.',
            logPreview: [
              '[01:10:02] INFO  Conectando a origen BPRO Changan Tepic...',
              '[01:12:03] ERROR Connection timed out after 120000 ms',
            ],
          },
          {
            id: 'F-15609912',
            ejecucionId: '15609912',
            fechaHora: '19 Dic 2026 · 01:08',
            periodo: '01 Dic 2026 a 19 Dic 2026',
            causa: 'Sin borrado previo',
            etapa: 'Carga',
            motivo: 'Esta falla no tiene una causa guardada.',
            logPreview: [
              '[01:07:55] WARN  Conteo de borrados = 0 con 12,110 filas extraídas',
              '[01:08:01] ERROR Abortando inserción para evitar registros duplicados',
            ],
          },
        ],
      },
      {
        id: 'CXC-04',
        servidor: 'Ford Guadalajara',
        erp: 'Intellisis',
        tarea: 'CxC - DCA Intellisis - Ford Guadalajara - FORDGDL-DB',
        cuandoCorrio: '28 Dic 2026 · 01:27',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 0,
        exito: 100.0,
        estatus: 'Exitoso',
        extraidos: 9364,
        insertados: 9364,
        fallasMes: [
          {
            id: 'F-15605120',
            ejecucionId: '15605120',
            fechaHora: '11 Dic 2026 · 01:30',
            periodo: '01 Dic 2026 a 11 Dic 2026',
            causa: 'Sin inserciones de datos',
            etapa: 'Carga',
            motivo: 'Se extrajeron 9,102 registros pero el proceso Stage devolvió 0 filas válidas.',
            logPreview: [
              '[01:29:44] INFO  Extraídos desde Intellisis: 9,102 filas',
              '[01:30:02] ERROR Stage mapping rejected batch (0 inserted)',
            ],
          },
        ],
      },
      {
        id: 'CXC-05',
        servidor: 'FORD MAZATLAN',
        erp: 'Intellisis',
        tarea: 'CxC - DCA Intellisis - FORD MAZATLAN - FORDMAZ-DB1',
        cuandoCorrio: '28 Dic 2026 · 01:31',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 0,
        exito: 100.0,
        estatus: 'Exitoso',
        extraidos: 870,
        insertados: 870,
        fallasMes: [
          {
            id: 'F-15606110',
            ejecucionId: '15606110',
            fechaHora: '14 Dic 2026 · 01:33',
            periodo: '01 Dic 2026 a 14 Dic 2026',
            causa: 'Sin borrado previo',
            etapa: 'Carga',
            motivo: 'Esta falla no tiene una causa guardada.',
            logPreview: [
              '[01:33:05] WARN  Registros borrados: 0 | Extraídos: 855',
              '[01:33:06] ERROR Ciclo detenido por política de limpieza previa',
            ],
          },
        ],
      },
      {
        id: 'CXC-06',
        servidor: 'Ford Motors',
        erp: 'Intellisis',
        tarea: 'CxC - DCA Intellisis - Ford Motors - FORDTEPVTA-DB2',
        cuandoCorrio: '28 Dic 2026 · 01:30',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 0,
        exito: 100.0,
        estatus: 'Exitoso',
        extraidos: 822,
        insertados: 822,
        fallasMes: [
          {
            id: 'F-15606144',
            ejecucionId: '15606144',
            fechaHora: '16 Dic 2026 · 01:31',
            periodo: '01 Dic 2026 a 16 Dic 2026',
            causa: 'Valor de fecha incorrecto',
            etapa: 'Stage',
            motivo: 'Columna FechaFactura recibió cadena vacía en 2 registros.',
            logPreview: [
              '[01:31:02] ERROR Invalid date format "" in row 418 (FechaFactura)',
            ],
          },
        ],
      },
      {
        id: 'CXC-07',
        servidor: 'Ford Nayarit',
        erp: 'Intellisis',
        tarea: 'CxC - DCA Intellisis - Ford Nayarit - FORDTEPVTA-DB2',
        cuandoCorrio: '28 Dic 2026 · 01:28',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 0,
        exito: 100.0,
        estatus: 'Exitoso',
        extraidos: 2603,
        insertados: 2603,
        fallasMes: [],
      },
      {
        id: 'CXC-08',
        servidor: 'MG Colima',
        erp: 'BPRO',
        tarea: 'CxC - MG Colima',
        cuandoCorrio: '28 Dic 2026 · 01:14',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 0,
        exito: 100.0,
        estatus: 'Exitoso',
        extraidos: 4118,
        insertados: 4118,
        fallasMes: [],
      },
      {
        id: 'CXC-09',
        servidor: 'Omoda Zapopan',
        erp: 'BPRO',
        tarea: 'CxC - Omoda Zapopan',
        cuandoCorrio: '28 Dic 2026 · 01:19',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 1,
        exito: 0.0,
        estatus: 'Fallido',
        extraidos: 1920,
        insertados: 0,
        fallasMes: [
          {
            id: 'F-15612004',
            ejecucionId: '15612004',
            fechaHora: '28 Dic 2026 · 01:19',
            periodo: '01 Dic 2026 a 28 Dic 2026',
            causa: 'Sin inserciones de datos',
            etapa: 'Carga',
            motivo: 'El batch no completó commit en la tabla de hechos RIFACT.',
            logPreview: [
              '[01:19:04] INFO  Extraídos: 1,920 filas',
              '[01:19:12] ERROR Commit rolled back: table lock on rifact_cxc',
            ],
          },
        ],
      },
      {
        id: 'CXC-10',
        servidor: 'Lincoln Jalisco',
        erp: 'Intellisis',
        tarea: 'CxC - Lincoln Jalisco',
        cuandoCorrio: '28 Dic 2026 · 01:40',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 0,
        exito: 100.0,
        estatus: 'Exitoso',
        extraidos: 1142,
        insertados: 1142,
        fallasMes: [],
      },
      {
        id: 'CXC-11',
        servidor: 'Kumi Matriz',
        erp: 'DCA TXT',
        tarea: 'CxC - Kumi Matriz',
        cuandoCorrio: '28 Dic 2026 · 02:02',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 0,
        exito: 100.0,
        estatus: 'Exitoso',
        extraidos: 3480,
        insertados: 3480,
        fallasMes: [],
      },
      {
        id: 'CXC-12',
        servidor: 'Ford Vallarta',
        erp: 'Intellisis',
        tarea: 'CxC - Ford Vallarta',
        cuandoCorrio: '28 Dic 2026 · 02:11',
        periodoCarga: '01 Dic 2026 a 28 Dic 2026',
        ejecuciones: 1,
        fallidas: 0,
        exito: 100.0,
        estatus: 'Exitoso',
        extraidos: 1890,
        insertados: 1890,
        fallasMes: [],
      },
    ];
  }

  return [
    {
      id: `${accountName}-${cubeName}-1`,
      servidor: `${accountName} Matriz`,
      erp: 'BPRO',
      tarea: `${cubeName} - ${accountName} Matriz`,
      cuandoCorrio: '28 Dic 2026 · 01:20',
      periodoCarga: '01 Dic 2026 a 28 Dic 2026',
      ejecuciones: 1,
      fallidas: 0,
      exito: 100.0,
      estatus: 'Exitoso',
      extraidos: 8420,
      insertados: 8420,
      fallasMes: [
        {
          id: `FM-${cubeName}-1`,
          ejecucionId: '15608214',
          fechaHora: '07 Dic 2026 · 01:22',
          periodo: '01 Dic 2026 a 07 Dic 2026',
          causa: 'Sin borrado previo',
          etapa: 'Carga',
          motivo: 'Esta falla no tiene una causa guardada.',
          logPreview: [
            `[01:22:01] INFO  Ejecutando ${cubeName} - ${accountName} Matriz`,
            '[01:22:03] ERROR DELETE previo devolvió 0 filas',
          ],
        },
      ],
    },
    {
      id: `${accountName}-${cubeName}-2`,
      servidor: `${accountName} Sur`,
      erp: 'Intellisis',
      tarea: `${cubeName} - ${accountName} Sur`,
      cuandoCorrio: '28 Dic 2026 · 01:36',
      periodoCarga: '01 Dic 2026 a 28 Dic 2026',
      ejecuciones: 2,
      fallidas: 1,
      exito: 50.0,
      estatus: 'Fallido',
      extraidos: 4120,
      insertados: 0,
      fallasMes: [
        {
          id: `FM-${cubeName}-2`,
          ejecucionId: '15611402',
          fechaHora: '28 Dic 2026 · 01:36',
          periodo: '01 Dic 2026 a 28 Dic 2026',
          causa: 'Sin inserciones de datos',
          etapa: 'Carga',
          motivo: 'Tiempo máximo de espera excedido en carga al cubo.',
          logPreview: [
            '[01:36:11] ERROR Timeout inserting batch into target cube',
          ],
        },
      ],
    },
    {
      id: `${accountName}-${cubeName}-3`,
      servidor: `${accountName} Norte`,
      erp: 'BPRO',
      tarea: `${cubeName} - ${accountName} Norte`,
      cuandoCorrio: '28 Dic 2026 · 01:49',
      periodoCarga: '01 Dic 2026 a 28 Dic 2026',
      ejecuciones: 1,
      fallidas: 0,
      exito: 100.0,
      estatus: 'Exitoso',
      extraidos: 6215,
      insertados: 6215,
      fallasMes: [],
    },
  ];
}

function defaultCubes(accountName: string): ComparativoCubeRow[] {
  return [
    {
      id: `${accountName}-cxc`,
      name: 'CxC',
      status: {
        actual: { diaFallidas: 1, diaExito: 97.4, acumFallidas: 75, acumExito: 92.9 },
        m1: { diaFallidas: 1, diaFallidasVar: 0.0, diaExito: 97.4, diaExitoVar: 0.0, acumFallidas: 81, acumFallidasVar: -7.4, acumExito: 92.6, acumExitoVar: 0.3 },
        m2: { diaFallidas: 6, diaFallidasVar: -83.3, diaExito: 86.4, diaExitoVar: 11.0, acumFallidas: 267, acumFallidasVar: -71.9, acumExito: 85.2, acumExitoVar: 7.7 },
      },
      times: {
        actual: { cantidadTareas: 39, exitosasMin: 74, fallidasMin: 4, promedioHoras: 1.4 },
        m1: { cantidadTareas: 38, exitosasMin: 79, exitosasVar: -6.3, fallidasMin: 2, fallidasVar: 100.0, promedioHoras: 1.6 },
        m2: { cantidadTareas: 36, exitosasMin: 71, exitosasVar: 4.2, fallidasMin: 6, fallidasVar: -33.3, promedioHoras: 1.5 },
      },
      tasks: makeTasksForCube('CxC', accountName),
    },
    {
      id: `${accountName}-cxp`,
      name: 'CxP',
      status: {
        actual: { diaFallidas: 2, diaExito: 94.9, acumFallidas: 98, acumExito: 90.8 },
        m1: { diaFallidas: 2, diaFallidasVar: 0.0, diaExito: 94.9, diaExitoVar: 0.0, acumFallidas: 113, acumFallidasVar: -13.3, acumExito: 89.7, acumExitoVar: 1.1 },
        m2: { diaFallidas: 6, diaFallidasVar: -66.7, diaExito: 86.0, diaExitoVar: 8.9, acumFallidas: 274, acumFallidasVar: -64.2, acumExito: 84.1, acumExitoVar: 6.7 },
      },
      times: {
        actual: { cantidadTareas: 39, exitosasMin: 68, fallidasMin: 9, promedioHoras: 1.3 },
        m1: { cantidadTareas: 39, exitosasMin: 72, exitosasVar: -5.6, fallidasMin: 3, fallidasVar: 200.0, promedioHoras: 1.4 },
        m2: { cantidadTareas: 37, exitosasMin: 65, exitosasVar: 4.6, fallidasMin: 8, fallidasVar: 12.5, promedioHoras: 1.4 },
      },
      tasks: makeTasksForCube('CxP', accountName),
    },
    {
      id: `${accountName}-inv-ref`,
      name: 'Inventario Refacciones',
      status: {
        actual: { diaFallidas: 1, diaExito: 97.1, acumFallidas: 64, acumExito: 93.3 },
        m1: { diaFallidas: null, diaFallidasVar: null, diaExito: 100.0, diaExitoVar: -2.9, acumFallidas: 55, acumFallidasVar: 16.4, acumExito: 94.4, acumExitoVar: -1.1 },
        m2: { diaFallidas: null, diaFallidasVar: null, diaExito: 100.0, diaExitoVar: -2.9, acumFallidas: 211, acumFallidasVar: -69.7, acumExito: 88.2, acumExitoVar: 5.1 },
      },
      times: {
        actual: { cantidadTareas: 34, exitosasMin: 56, fallidasMin: 3, promedioHoras: 1.1 },
        m1: { cantidadTareas: 34, exitosasMin: 58, exitosasVar: -3.4, fallidasMin: 0, fallidasVar: null, promedioHoras: 1.1 },
        m2: { cantidadTareas: 32, exitosasMin: 53, exitosasVar: 5.7, fallidasMin: 0, fallidasVar: null, promedioHoras: 1.0 },
      },
      tasks: makeTasksForCube('Inventario Refacciones', accountName),
    },
    {
      id: `${accountName}-venta-serv`,
      name: 'Venta Servicio y Refacciones',
      status: {
        actual: { diaFallidas: 1, diaExito: 97.1, acumFallidas: 62, acumExito: 93.4 },
        m1: { diaFallidas: null, diaFallidasVar: null, diaExito: 100.0, diaExitoVar: -2.9, acumFallidas: 46, acumFallidasVar: 34.8, acumExito: 95.3, acumExitoVar: -1.9 },
        m2: { diaFallidas: 1, diaFallidasVar: 0.0, diaExito: 97.1, diaExitoVar: 0.0, acumFallidas: 212, acumFallidasVar: -70.8, acumExito: 87.6, acumExitoVar: 5.8 },
      },
      times: {
        actual: { cantidadTareas: 35, exitosasMin: 61, fallidasMin: 5, promedioHoras: 1.2 },
        m1: { cantidadTareas: 35, exitosasMin: 63, exitosasVar: -3.2, fallidasMin: 0, fallidasVar: null, promedioHoras: 1.2 },
        m2: { cantidadTareas: 34, exitosasMin: 59, exitosasVar: 3.4, fallidasMin: 4, fallidasVar: 25.0, promedioHoras: 1.1 },
      },
      tasks: makeTasksForCube('Venta Servicio y Refacciones', accountName),
    },
    {
      id: `${accountName}-ajustes-inv`,
      name: 'Ajustes Inventario',
      status: {
        actual: { diaFallidas: 5, diaExito: 84.4, acumFallidas: 363, acumExito: 57.4 },
        m1: { diaFallidas: 18, diaFallidasVar: -72.2, diaExito: 41.9, diaExitoVar: 42.5, acumFallidas: 655, acumFallidasVar: -44.6, acumExito: 24.5, acumExitoVar: 32.9 },
        m2: { diaFallidas: 17, diaFallidasVar: -70.6, diaExito: 45.2, diaExitoVar: 39.2, acumFallidas: 665, acumFallidasVar: -45.4, acumExito: 23.8, acumExitoVar: 33.6 },
      },
      times: {
        actual: { cantidadTareas: 32, exitosasMin: 92, fallidasMin: 21, promedioHoras: 2.1 },
        m1: { cantidadTareas: 31, exitosasMin: 108, exitosasVar: -14.8, fallidasMin: 14, fallidasVar: 50.0, promedioHoras: 2.4 },
        m2: { cantidadTareas: 30, exitosasMin: 101, exitosasVar: -8.9, fallidasMin: 16, fallidasVar: 31.3, promedioHoras: 2.2 },
      },
      tasks: makeTasksForCube('Ajustes Inventario', accountName),
    },
  ];
}

export const COMPARATIVO_ACCOUNTS: ComparativoAccountRow[] = [
  {
    id: 'autopolis',
    name: 'Autopolis',
    cubeCount: 23,
    status: {
      actual: { diaFallidas: 5, diaExito: 88.6, acumFallidas: 370, acumExito: 82.0 },
      m1: { diaFallidas: 7, diaFallidasVar: -28.6, diaExito: 90.3, diaExitoVar: -1.7, acumFallidas: 373, acumFallidasVar: -0.8, acumExito: 84.2, acumExitoVar: -2.2 },
      m2: { diaFallidas: 6, diaFallidasVar: -16.7, diaExito: 91.4, diaExitoVar: -2.8, acumFallidas: 649, acumFallidasVar: -43.0, acumExito: 83.1, acumExitoVar: -1.1 },
    },
    times: {
      actual: { cantidadTareas: 72, exitosasMin: 215, fallidasMin: 8, promedioHoras: 3.3 },
      m1: { cantidadTareas: 72, exitosasMin: 210, exitosasVar: 2.4, fallidasMin: 2, fallidasVar: 224.4, promedioHoras: 3.9 },
      m2: { cantidadTareas: 70, exitosasMin: 191, exitosasVar: 12.6, fallidasMin: 4, fallidasVar: 100.0, promedioHoras: 3.6 },
    },
    cubes: defaultCubes('Autopolis'),
  },
  {
    id: 'soni',
    name: 'Soni',
    cubeCount: 15,
    status: {
      actual: { diaFallidas: 14, diaExito: 68.2, acumFallidas: 1375, acumExito: 81.3 },
      m1: { diaFallidas: 48, diaFallidasVar: -70.8, diaExito: 82.7, diaExitoVar: -14.5, acumFallidas: 1586, acumFallidasVar: -13.3, acumExito: 82.3, acumExitoVar: -1.0 },
      m2: { diaFallidas: 22, diaFallidasVar: -36.4, diaExito: 91.5, diaExitoVar: -23.3, acumFallidas: 1068, acumFallidasVar: 28.7, acumExito: 84.6, acumExitoVar: -3.3 },
    },
    times: {
      actual: { cantidadTareas: 206, exitosasMin: 286, fallidasMin: 2, promedioHoras: 7.4 },
      m1: { cantidadTareas: 277, exitosasMin: 348, exitosasVar: -17.9, fallidasMin: 22, fallidasVar: -87.1, promedioHoras: 13.7 },
      m2: { cantidadTareas: 260, exitosasMin: 319, exitosasVar: -10.3, fallidasMin: 11, fallidasVar: -81.8, promedioHoras: 11.8 },
    },
    cubes: defaultCubes('Soni'),
  },
  {
    id: 'plasencia-ii',
    name: 'Plasencia II',
    cubeCount: 29,
    status: {
      actual: { diaFallidas: 4, diaExito: 87.1, acumFallidas: 1764, acumExito: 85.3 },
      m1: { diaFallidas: 32, diaFallidasVar: -87.5, diaExito: 93.0, diaExitoVar: -5.9, acumFallidas: 2139, acumFallidasVar: -17.5, acumExito: 84.5, acumExitoVar: 0.8 },
      m2: { diaFallidas: 39, diaFallidasVar: -89.7, diaExito: 90.9, diaExitoVar: -3.8, acumFallidas: 3483, acumFallidasVar: -49.4, acumExito: 83.1, acumExitoVar: 2.2 },
    },
    times: {
      actual: { cantidadTareas: 464, exitosasMin: 848, fallidasMin: 97, promedioHoras: 14.9 },
      m1: { cantidadTareas: 460, exitosasMin: 959, exitosasVar: -11.6, fallidasMin: 11, fallidasVar: 785.0, promedioHoras: 23.9 },
      m2: { cantidadTareas: 427, exitosasMin: 716, exitosasVar: 18.4, fallidasMin: 18, fallidasVar: 438.9, promedioHoras: 19.6 },
    },
    cubes: defaultCubes('Plasencia II'),
  },
  {
    id: 'vanguardia',
    name: 'Vanguardia',
    cubeCount: 27,
    status: {
      actual: { diaFallidas: 3, diaExito: 89.7, acumFallidas: 732, acumExito: 85.3 },
      m1: { diaFallidas: 18, diaFallidasVar: -83.3, diaExito: 90.7, diaExitoVar: -1.0, acumFallidas: 797, acumFallidasVar: -8.2, acumExito: 86.4, acumExitoVar: -1.1 },
      m2: { diaFallidas: 21, diaFallidasVar: -85.7, diaExito: 90.0, diaExitoVar: -0.3, acumFallidas: 1526, acumFallidasVar: -52.0, acumExito: 84.8, acumExitoVar: 0.5 },
    },
    times: {
      actual: { cantidadTareas: 177, exitosasMin: 326, fallidasMin: 53, promedioHoras: 5.6 },
      m1: { cantidadTareas: 193, exitosasMin: 390, exitosasVar: -16.5, fallidasMin: 40, fallidasVar: 31.0, promedioHoras: 6.1 },
      m2: { cantidadTareas: 210, exitosasMin: 412, exitosasVar: -20.9, fallidasMin: 32, fallidasVar: 65.6, promedioHoras: 6.4 },
    },
    cubes: defaultCubes('Vanguardia'),
  },
  {
    id: 'charur',
    name: 'Charur',
    cubeCount: 12,
    status: {
      actual: { diaFallidas: 7, diaExito: 75.0, acumFallidas: 190, acumExito: 94.1 },
      m1: { diaFallidas: 2, diaFallidasVar: 250.0, diaExito: 98.4, diaExitoVar: -23.4, acumFallidas: 454, acumFallidasVar: -58.1, acumExito: 88.0, acumExitoVar: 6.1 },
      m2: { diaFallidas: 2, diaFallidasVar: 250.0, diaExito: 98.5, diaExitoVar: -23.5, acumFallidas: 902, acumFallidasVar: -78.9, acumExito: 86.7, acumExitoVar: 7.4 },
    },
    times: {
      actual: { cantidadTareas: 132, exitosasMin: 261, fallidasMin: 9, promedioHoras: 4.2 },
      m1: { cantidadTareas: 128, exitosasMin: 284, exitosasVar: -7.9, fallidasMin: 0, fallidasVar: null, promedioHoras: 4.4 },
      m2: { cantidadTareas: 134, exitosasMin: 285, exitosasVar: -8.4, fallidasMin: 0, fallidasVar: null, promedioHoras: 4.5 },
    },
    cubes: defaultCubes('Charur'),
  },
  {
    id: 'continental',
    name: 'Continental',
    cubeCount: 27,
    status: {
      actual: { diaFallidas: 2, diaExito: 91.3, acumFallidas: 1477, acumExito: 81.5 },
      m1: { diaFallidas: 41, diaFallidasVar: -95.1, diaExito: 86.9, diaExitoVar: 4.4, acumFallidas: 1752, acumFallidasVar: -15.7, acumExito: 80.9, acumExitoVar: 0.6 },
      m2: { diaFallidas: 48, diaFallidasVar: -95.8, diaExito: 84.3, diaExitoVar: 7.0, acumFallidas: 2884, acumFallidasVar: -48.8, acumExito: 79.4, acumExitoVar: 2.1 },
    },
    times: {
      actual: { cantidadTareas: 302, exitosasMin: 746, fallidasMin: 50, promedioHoras: 11.7 },
      m1: { cantidadTareas: 313, exitosasMin: 715, exitosasVar: 4.3, fallidasMin: 46, fallidasVar: 8.2, promedioHoras: 13.0 },
      m2: { cantidadTareas: 306, exitosasMin: 769, exitosasVar: -3.0, fallidasMin: 38, fallidasVar: 31.6, promedioHoras: 12.6 },
    },
    cubes: defaultCubes('Continental'),
  },
  {
    id: 'fame',
    name: 'FAME',
    cubeCount: 18,
    status: {
      actual: { diaFallidas: 7, diaExito: 66.7, acumFallidas: 805, acumExito: 83.0 },
      m1: { diaFallidas: 13, diaFallidasVar: -46.2, diaExito: 92.4, diaExitoVar: -25.7, acumFallidas: 676, acumFallidasVar: 19.1, acumExito: 86.6, acumExitoVar: -3.6 },
      m2: { diaFallidas: 14, diaFallidasVar: -50.0, diaExito: 92.3, diaExitoVar: -25.6, acumFallidas: 1326, acumFallidasVar: -39.3, acumExito: 84.2, acumExitoVar: -1.2 },
    },
    times: {
      actual: { cantidadTareas: 158, exitosasMin: 345, fallidasMin: 75, promedioHoras: 6.5 },
      m1: { cantidadTareas: 172, exitosasMin: 407, exitosasVar: -15.4, fallidasMin: 29, fallidasVar: 159.7, promedioHoras: 6.9 },
      m2: { cantidadTareas: 183, exitosasMin: 394, exitosasVar: -12.4, fallidasMin: 24, fallidasVar: 212.5, promedioHoras: 6.7 },
    },
    cubes: defaultCubes('FAME'),
  },
  {
    id: 'chev-del-rio',
    name: 'Chev del Rio',
    cubeCount: 20,
    status: {
      actual: { diaFallidas: 3, diaExito: 85.0, acumFallidas: 125, acumExito: 89.7 },
      m1: { diaFallidas: 1, diaFallidasVar: 200.0, diaExito: 97.4, diaExitoVar: -12.4, acumFallidas: 90, acumFallidasVar: 38.9, acumExito: 93.4, acumExitoVar: -3.7 },
      m2: { diaFallidas: 1, diaFallidasVar: 200.0, diaExito: 97.8, diaExitoVar: -12.8, acumFallidas: 390, acumFallidasVar: -67.9, acumExito: 88.2, acumExitoVar: 1.5 },
    },
    times: {
      actual: { cantidadTareas: 64, exitosasMin: 142, fallidasMin: 14, promedioHoras: 2.5 },
      m1: { cantidadTareas: 68, exitosasMin: 151, exitosasVar: -6.0, fallidasMin: 5, fallidasVar: 180.0, promedioHoras: 2.7 },
      m2: { cantidadTareas: 65, exitosasMin: 146, exitosasVar: -2.7, fallidasMin: 3, fallidasVar: 366.7, promedioHoras: 2.6 },
    },
    cubes: defaultCubes('Chev del Rio'),
  },
  {
    id: 'refran',
    name: 'Refran',
    cubeCount: 12,
    status: {
      actual: { diaFallidas: 3, diaExito: 83.3, acumFallidas: 313, acumExito: 88.6 },
      m1: { diaFallidas: 155, diaFallidasVar: -98.1, diaExito: 37.5, diaExitoVar: 45.8, acumFallidas: 1407, acumFallidasVar: -77.8, acumExito: 65.3, acumExitoVar: 23.3 },
      m2: { diaFallidas: 22, diaFallidasVar: -86.4, diaExito: 79.4, diaExitoVar: 3.9, acumFallidas: 992, acumFallidasVar: -68.4, acumExito: 78.8, acumExitoVar: 9.8 },
    },
    times: {
      actual: { cantidadTareas: 108, exitosasMin: 121, fallidasMin: 6, promedioHoras: 2.0 },
      m1: { cantidadTareas: 248, exitosasMin: 138, exitosasVar: -12.9, fallidasMin: 260, fallidasVar: -97.6, promedioHoras: 2.0 },
      m2: { cantidadTareas: 107, exitosasMin: 101, exitosasVar: 19.8, fallidasMin: 12, fallidasVar: -50.0, promedioHoras: 1.9 },
    },
    cubes: defaultCubes('Refran'),
  },
  {
    id: 'plasencia',
    name: 'Plasencia',
    cubeCount: 12,
    status: {
      actual: { diaFallidas: 9, diaExito: 43.8, acumFallidas: 413, acumExito: 80.0 },
      m1: { diaFallidas: 12, diaFallidasVar: -25.0, diaExito: 85.4, diaExitoVar: -41.6, acumFallidas: 472, acumFallidasVar: -12.5, acumExito: 79.6, acumExitoVar: 0.4 },
      m2: { diaFallidas: 7, diaFallidasVar: 28.6, diaExito: 91.5, diaExitoVar: -47.7, acumFallidas: 612, acumFallidasVar: -32.5, acumExito: 81.2, acumExitoVar: -1.2 },
    },
    times: {
      actual: { cantidadTareas: 81, exitosasMin: 167, fallidasMin: 69, promedioHoras: 2.9 },
      m1: { cantidadTareas: 82, exitosasMin: 181, exitosasVar: -8.1, fallidasMin: 25, fallidasVar: 174.1, promedioHoras: 2.8 },
      m2: { cantidadTareas: 82, exitosasMin: 201, exitosasVar: -16.9, fallidasMin: 19, fallidasVar: 263.2, promedioHoras: 3.1 },
    },
    cubes: defaultCubes('Plasencia'),
  },
  {
    id: 'gocar',
    name: 'GOCAR',
    cubeCount: 12,
    status: {
      actual: { diaFallidas: 4, diaExito: 86.2, acumFallidas: 218, acumExito: 87.5 },
      m1: { diaFallidas: 6, diaFallidasVar: -33.3, diaExito: 89.4, diaExitoVar: -3.2, acumFallidas: 245, acumFallidasVar: -11.0, acumExito: 86.9, acumExitoVar: 0.6 },
      m2: { diaFallidas: 5, diaFallidasVar: -20.0, diaExito: 90.1, diaExitoVar: -3.9, acumFallidas: 310, acumFallidasVar: -29.7, acumExito: 85.4, acumExitoVar: 2.1 },
    },
    times: {
      actual: { cantidadTareas: 60, exitosasMin: 160, fallidasMin: 20, promedioHoras: 2.2 },
      m1: { cantidadTareas: 51, exitosasMin: 122, exitosasVar: 31.4, fallidasMin: 0, fallidasVar: null, promedioHoras: 2.3 },
      m2: { cantidadTareas: 64, exitosasMin: 105, exitosasVar: 52.4, fallidasMin: 0, fallidasVar: null, promedioHoras: 2.1 },
    },
    cubes: defaultCubes('GOCAR'),
  },
  {
    id: 'bours',
    name: 'Bours',
    cubeCount: 14,
    status: {
      actual: { diaFallidas: 11, diaExito: 62.1, acumFallidas: 492, acumExito: 74.3 },
      m1: { diaFallidas: 14, diaFallidasVar: -21.4, diaExito: 68.5, diaExitoVar: -6.4, acumFallidas: 520, acumFallidasVar: -5.4, acumExito: 75.8, acumExitoVar: -1.5 },
      m2: { diaFallidas: 9, diaFallidasVar: 22.2, diaExito: 78.2, diaExitoVar: -16.1, acumFallidas: 615, acumFallidasVar: -20.0, acumExito: 76.1, acumExitoVar: -1.8 },
    },
    times: {
      actual: { cantidadTareas: 54, exitosasMin: 118, fallidasMin: 34, promedioHoras: 2.4 },
      m1: { cantidadTareas: 56, exitosasMin: 124, exitosasVar: -4.8, fallidasMin: 28, fallidasVar: 21.4, promedioHoras: 2.6 },
      m2: { cantidadTareas: 52, exitosasMin: 112, exitosasVar: 5.4, fallidasMin: 21, fallidasVar: 61.9, promedioHoras: 2.3 },
    },
    cubes: defaultCubes('Bours'),
  },
];

export function formatDurationMinutes(totalMinutes: number): string {
  if (!totalMinutes || totalMinutes <= 0) return '—';
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m} min`;
  return `${h} h ${m} min`;
}

export function formatVarPct(val?: number | null): string {
  if (val === undefined || val === null) return '—';
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1)}%`;
}

export function formatVarPp(val?: number | null): string {
  if (val === undefined || val === null) return '—';
  const sign = val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1)} pp`;
}
