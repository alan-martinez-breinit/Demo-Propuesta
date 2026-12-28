export interface ReviewLoadRow {
  cuenta: string;
  servidor: string;
  cubo: string;
  /** Nombre de la tarea (ERP), igual al filtro «Tarea» del Análisis Filtrado. */
  tarea: string;
  cuandoCorrio: string;
  detalle: string;
}

export interface ReviewLoadInfo {
  descripcion: string;
  filas: ReviewLoadRow[];
}

/**
 * Detalle de cada tarjeta de «Cargas por revisar», indexado por su etiqueta.
 * Cada fila usa una combinación cuenta/servidor/cubo/tarea que existe en INTEGRATION_TASKS,
 * para que al tocarla el Análisis Filtrado muestre esa carga. Datos ficticios.
 */
export const REVIEW_LOAD_DETAIL: Record<string, ReviewLoadInfo> = {
  'NINGUN LOGS ENCONTRADO': {
    descripcion: 'Ejecuciones que terminaron sin archivo de log de carga para revisar.',
    filas: [
      { cuenta: 'Charur', servidor: 'CharurCarrera', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2', cuandoCorrio: '28 Dic 2026 · 06:22', detalle: 'Carpeta de logs vacía.' },
      { cuenta: 'Plasencia', servidor: 'Kumi Tepic', cubo: 'Inventario Refacciones', tarea: 'DCA TXT', cuandoCorrio: '28 Dic 2026 · 05:18', detalle: 'Log no generado; ejecución cerrada en 6 min.' },
      { cuenta: 'Campechana', servidor: 'CampMatriz01', cubo: 'Casofin Fact y Cobr', tarea: 'SQL Server ERP', cuandoCorrio: '28 Dic 2026 · 04:49', detalle: 'Sin archivo log en la ejecución.' },
    ],
  },
  'LOG DE CARGA NO ENCONTRADO': {
    descripcion: 'Existe el log stage, pero no el log de carga de la misma ejecución.',
    filas: [
      { cuenta: 'Bours', servidor: 'BoursObregon', cubo: 'F and I Fame', tarea: 'API REST DMS', cuandoCorrio: '28 Dic 2026 · 05:12', detalle: 'Log de carga ausente en la ventana.' },
      { cuenta: 'Charur', servidor: 'CharurMatriz', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2', cuandoCorrio: '28 Dic 2026 · 05:49', detalle: 'La ruta del log cambió tras el reinicio.' },
      { cuenta: 'Plasencia', servidor: 'Kumi Pacific', cubo: 'Inventario Refacciones', tarea: 'DCA TXT', cuandoCorrio: '27 Dic 2026 · 23:12', detalle: 'Sin log de carga en la ventana nocturna.' },
    ],
  },
  'LOG STAGE NO ENCONTRADO': {
    descripcion: 'Ejecuciones sin archivo log stage.',
    filas: [],
  },
  'CRÍTICO RANGO ERRÓNEO': {
    descripcion: 'Cargas cuyo rango de fechas está fuera de lo esperado.',
    filas: [],
  },
  'CLIENTES CON CARGAS > 25 MIN': {
    descripcion: 'Cargas que tardaron más de 25 minutos en el día.',
    filas: [
      { cuenta: 'Charur', servidor: 'CharurMatriz', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2', cuandoCorrio: '28 Dic 2026 · 06:22', detalle: 'Duración: 31 min 14 s' },
      { cuenta: 'Plasencia', servidor: 'Kumi Guzman', cubo: 'Inventario Refacciones', tarea: 'DCA TXT', cuandoCorrio: '28 Dic 2026 · 05:18', detalle: 'Duración: 28 min 40 s' },
      { cuenta: 'Charur', servidor: 'CharurInfiniti', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2', cuandoCorrio: '28 Dic 2026 · 04:49', detalle: 'Duración: 27 min 05 s' },
      { cuenta: 'Plasencia', servidor: 'Kumi Gallo', cubo: 'Inventario Refacciones', tarea: 'DCA TXT', cuandoCorrio: '28 Dic 2026 · 03:55', detalle: 'Duración: 26 min 12 s' },
      { cuenta: 'Campechana', servidor: 'CampMatriz01', cubo: 'Casofin Fact y Cobr', tarea: 'SQL Server ERP', cuandoCorrio: '28 Dic 2026 · 02:41', detalle: 'Duración: 25 min 38 s' },
    ],
  },
  'MENOS REGISTROS': {
    descripcion: 'Cargas que extrajeron bastante menos registros que su promedio.',
    filas: [
      { cuenta: 'Charur', servidor: 'CharurLinares', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2', cuandoCorrio: '28 Dic 2026 · 04:15', detalle: '−24% frente al promedio.' },
    ],
  },
  'SIN BORRADO PREVIO': {
    descripcion: 'Cargas que insertaron datos sin borrar antes el rango.',
    filas: [
      { cuenta: 'Bours', servidor: 'BoursObregon', cubo: 'F and I Fame', tarea: 'API REST DMS', cuandoCorrio: '28 Dic 2026 · 05:49', detalle: 'No borró antes de insertar.' },
      { cuenta: 'Charur', servidor: 'CharurMadero', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2', cuandoCorrio: '28 Dic 2026 · 05:12', detalle: 'No borró antes de insertar.' },
      { cuenta: 'Plasencia', servidor: 'Kumi Tepic', cubo: 'Inventario Refacciones', tarea: 'DCA TXT', cuandoCorrio: '28 Dic 2026 · 04:33', detalle: 'No borró antes de insertar.' },
      { cuenta: 'Charur', servidor: 'CharurMatamoros', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2', cuandoCorrio: '28 Dic 2026 · 04:10', detalle: 'No borró antes de insertar.' },
    ],
  },
  'SIN CARGA A RIFACT': {
    descripcion: 'Cargas que terminaron sin enviar datos a RIFACT.',
    filas: [
      { cuenta: 'Campechana', servidor: 'CampMatriz01', cubo: 'Casofin Fact y Cobr', tarea: 'SQL Server ERP', cuandoCorrio: '28 Dic 2026 · 06:18', detalle: 'RIFACT en 0.' },
      { cuenta: 'Bours', servidor: 'BoursObregon', cubo: 'F and I Fame', tarea: 'API REST DMS', cuandoCorrio: '28 Dic 2026 · 05:40', detalle: 'RIFACT en 0.' },
      { cuenta: 'Plasencia', servidor: 'Kumi Pacific', cubo: 'Inventario Refacciones', tarea: 'DCA TXT', cuandoCorrio: '28 Dic 2026 · 03:28', detalle: 'RIFACT en 0.' },
    ],
  },
  'SIN INSERCIONES DE DATOS': {
    descripcion: 'Cargas que extrajeron registros pero no insertaron ninguno.',
    filas: [
      { cuenta: 'Bours', servidor: 'BoursObregon', cubo: 'F and I Fame', tarea: 'API REST DMS', cuandoCorrio: '28 Dic 2026 · 05:40', detalle: '412 extraídos / 0 insertados.' },
      { cuenta: 'Charur', servidor: 'CharurInfiniti', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2', cuandoCorrio: '28 Dic 2026 · 04:55', detalle: '215 extraídos / 0 insertados.' },
      { cuenta: 'Plasencia', servidor: 'Kumi Gallo', cubo: 'Inventario Refacciones', tarea: 'DCA TXT', cuandoCorrio: '28 Dic 2026 · 03:28', detalle: '160 extraídos / 0 insertados.' },
    ],
  },
  'SIN REGISTROS EXTRAÍDOS': {
    descripcion: 'Cargas que no extrajeron ningún registro del origen.',
    filas: [
      { cuenta: 'Charur', servidor: 'CharurMatriz', cubo: 'Finanzas', tarea: 'DCA BPro Finanzas 2', cuandoCorrio: '28 Dic 2026 · 05:12', detalle: '0 extraídos.' },
      { cuenta: 'Plasencia', servidor: 'Kumi Guzman', cubo: 'Inventario Refacciones', tarea: 'DCA TXT', cuandoCorrio: '27 Dic 2026 · 23:12', detalle: '0 extraídos.' },
    ],
  },
};
