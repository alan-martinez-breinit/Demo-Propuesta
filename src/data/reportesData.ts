import type { AccessRequest, FeedbackReport, FeedbackStatus, FeedbackType, UserRole } from '../types';

export const TIPOS_REPORTE: Record<FeedbackType, string> = {
  error: 'Error en pantalla',
  lenta: 'Carga lenta',
  dato: 'Dato que no cuadra',
  otra: 'Otra molestia',
};

export const ESTATUS_REPORTE: Record<FeedbackStatus, string> = {
  nuevo: 'Nuevo',
  revision: 'En revisión',
  resuelto: 'Resuelto',
};

/** Columnas del tablero, en orden. */
export const COLUMNAS: { estatus: FeedbackStatus; titulo: string; vacia: string }[] = [
  { estatus: 'nuevo', titulo: 'Nuevos', vacia: 'Sin reportes nuevos.' },
  { estatus: 'revision', titulo: 'En revisión', vacia: 'Nada en revisión.' },
  { estatus: 'resuelto', titulo: 'Resueltos', vacia: 'Todavía no hay resueltos.' },
];

/** A dónde puede pasar un reporte; el primero es el paso normal. */
export const SIGUIENTES: Record<FeedbackStatus, { estatus: FeedbackStatus; accion: string }[]> = {
  nuevo: [
    { estatus: 'revision', accion: 'Pasar a revisión' },
    { estatus: 'resuelto', accion: 'Marcar resuelto' },
  ],
  revision: [
    { estatus: 'resuelto', accion: 'Marcar resuelto' },
    { estatus: 'nuevo', accion: 'Regresar a nuevo' },
  ],
  resuelto: [{ estatus: 'revision', accion: 'Reabrir' }],
};

export const DETALLE_MINIMO = 3;
export const DETALLE_MAXIMO = 2000;

/** Lo que ofrece el bot: cada tipo, con lo que pregunta y frases para empezar. */
export const OPCIONES_BOT: { tipo: FeedbackType; titulo: string; ayuda: string; pregunta: string; frases: string[] }[] = [
  {
    tipo: 'error',
    titulo: 'Un error en pantalla',
    ayuda: 'No abre o muestra un mensaje',
    pregunta: '¿Qué estabas haciendo y qué error salió?',
    frases: ['La pantalla se queda en blanco.', 'Sale un mensaje de error.', 'Un botón no responde.'],
  },
  {
    tipo: 'lenta',
    titulo: 'Una carga lenta',
    ayuda: 'Algo tarda demasiado',
    pregunta: '¿Qué tardó y más o menos cuánto?',
    frases: ['La tabla tarda en aparecer.', 'El Excel tarda en descargarse.', 'Tarda al cambiar un filtro.'],
  },
  {
    tipo: 'dato',
    titulo: 'Un dato que no cuadra',
    ayuda: 'Una cifra o lista no coincide',
    pregunta: '¿Qué dato no cuadra y con qué lo comparas?',
    frases: ['No coincide con BITAM.', 'Faltan registros.', 'La fecha sale mal.'],
  },
  {
    tipo: 'otra',
    titulo: 'Otra molestia',
    ayuda: 'Algo que estorba o se puede mejorar',
    pregunta: 'Cuéntame qué te molestó o qué mejorarías.',
    frases: ['Sería útil poder…', 'Me confunde…', 'En el celular se ve mal.'],
  },
];

/** Datos técnicos del equipo en el momento del reporte. */
export function datosDelEquipo(ruta: string): [string, string][] {
  const agente = navigator.userAgent;
  const navegador = /(Edg|Firefox|Chrome|Version)\/(\d+)/.exec(agente);
  const nombre = navegador ? (navegador[1] === 'Edg' ? 'Edge' : navegador[1] === 'Version' ? 'Safari' : navegador[1]) : 'Navegador';
  const sistema = /Android/.test(agente) ? 'Android' : /iPhone|iPad/.test(agente) ? 'iOS' : /Windows/.test(agente) ? 'Windows' : /Mac OS/.test(agente) ? 'macOS' : 'Linux';
  return [
    ['Pantalla', ruta],
    ['Navegador', `${nombre} ${navegador?.[2] ?? ''} · ${sistema}`],
    ['Idioma', navigator.language],
    ['Con conexión', navigator.onLine ? 'Sí' : 'No'],
    ['Tamaño de la ventana', `${window.innerWidth} × ${window.innerHeight}`],
  ];
}

const NAVEGADOR = 'Chrome 141 · Windows';

const equipo = (ruta: string, ventana: string): [string, string][] => [
  ['Pantalla', ruta],
  ['Navegador', NAVEGADOR],
  ['Idioma', 'es-MX'],
  ['Con conexión', 'Sí'],
  ['Tamaño de la ventana', ventana],
];

interface Persona {
  usuario: string;
  correo: string;
  rol: UserRole;
}

const LAURA: Persona = { usuario: 'Laura Pérez', correo: 'l.perez@dca-bitam.mx', rol: 'Administrador' };
const JAVIER: Persona = { usuario: 'Javier Torres', correo: 'j.torres@dca-bitam.mx', rol: 'Soporte Senior' };
const SOFIA: Persona = { usuario: 'Sofía Ramírez', correo: 's.ramirez@dca-bitam.mx', rol: 'Administrador' };
const DIEGO: Persona = { usuario: 'Diego Morales', correo: 'd.morales@dca-bitam.mx', rol: 'Soporte Junior' };
const CARLOS: Persona = { usuario: 'Carlos Mendoza', correo: 'c.mendoza@dca-bitam.mx', rol: 'Superadministrador' };

export const INITIAL_FEEDBACK: FeedbackReport[] = [
  {
    id: 46,
    ...JAVIER,
    tipo: 'lenta',
    modulo: 'Análisis Filtrado',
    ruta: '/analisis-filtrado',
    detalle: 'Al pedir todo diciembre la tabla tarda mucho en aparecer. Con una semana sí responde rápido.',
    automatico: true,
    estatus: 'nuevo',
    momento: '2026-12-29T10:12:00',
    datos: equipo('/analisis-filtrado', '1920 × 945'),
    incidente: [
      ['Clase', 'Carga lenta'],
      ['Petición', '/api/etl/task-groups'],
      ['Duración', '14.2 s'],
    ],
    historial: [{ estatus: 'nuevo', anterior: null, usuario: JAVIER.usuario, momento: '2026-12-29T10:12:00' }],
  },
  {
    id: 45,
    ...DIEGO,
    tipo: 'dato',
    modulo: 'Tiempos de Cargas',
    ruta: '/tiempos-cargas',
    detalle: 'El tiempo de carga de Vanguardia no coincide con lo que dice el log de BITAM, sale casi el doble.',
    automatico: false,
    estatus: 'nuevo',
    momento: '2026-12-29T08:40:00',
    datos: equipo('/tiempos-cargas', '1366 × 657'),
    incidente: null,
    historial: [{ estatus: 'nuevo', anterior: null, usuario: DIEGO.usuario, momento: '2026-12-29T08:40:00' }],
  },
  {
    id: 44,
    ...SOFIA,
    tipo: 'error',
    modulo: 'Cuentas',
    ruta: '/cuentas',
    detalle: 'Al abrir el catálogo de tareas de un cliente la pantalla se queda en blanco y tengo que recargar.',
    automatico: true,
    estatus: 'revision',
    momento: '2026-12-28T17:05:00',
    datos: equipo('/cuentas', '1536 × 739'),
    incidente: [
      ['Clase', 'Error al pintar la pantalla'],
      ['Mensaje', "Cannot read properties of undefined (reading 'nombre')"],
    ],
    historial: [
      { estatus: 'nuevo', anterior: null, usuario: SOFIA.usuario, momento: '2026-12-28T17:05:00' },
      { estatus: 'revision', anterior: 'nuevo', usuario: 'Carlos Mendoza', momento: '2026-12-29T09:02:00' },
    ],
  },
  {
    id: 43,
    ...LAURA,
    tipo: 'otra',
    modulo: 'Cargas de noche',
    ruta: '/cargas-noche',
    detalle: 'Estaría bien que la pantalla recordara el cliente que elegí la última vez.',
    automatico: false,
    estatus: 'revision',
    momento: '2026-12-27T12:30:00',
    datos: null,
    incidente: null,
    historial: [
      { estatus: 'nuevo', anterior: null, usuario: LAURA.usuario, momento: '2026-12-27T12:30:00' },
      { estatus: 'revision', anterior: 'nuevo', usuario: 'Carlos Mendoza', momento: '2026-12-28T08:15:00' },
    ],
  },
  {
    id: 42,
    ...JAVIER,
    tipo: 'error',
    modulo: 'Dashboard',
    ruta: '/dashboard',
    detalle: 'La gráfica de causas de falla salía vacía aunque sí había cargas con error.',
    automatico: true,
    estatus: 'resuelto',
    momento: '2026-12-22T09:18:00',
    datos: equipo('/dashboard', '1920 × 945'),
    incidente: [
      ['Clase', 'Error del servidor'],
      ['Código HTTP', '500'],
      ['Petición', '/api/etl/summary'],
    ],
    historial: [
      { estatus: 'nuevo', anterior: null, usuario: JAVIER.usuario, momento: '2026-12-22T09:18:00' },
      { estatus: 'revision', anterior: 'nuevo', usuario: 'Carlos Mendoza', momento: '2026-12-22T10:02:00' },
      { estatus: 'resuelto', anterior: 'revision', usuario: 'Carlos Mendoza', momento: '2026-12-22T16:40:00' },
    ],
  },
  {
    id: 41,
    ...DIEGO,
    tipo: 'otra',
    modulo: 'Evaluación de Carga',
    ruta: '/evaluacion-carga',
    detalle: 'En el celular la lista de cotejo se veía cortada del lado derecho.',
    automatico: false,
    estatus: 'resuelto',
    momento: '2026-12-18T18:21:00',
    datos: equipo('/evaluacion-carga', '390 × 844'),
    incidente: null,
    historial: [
      { estatus: 'nuevo', anterior: null, usuario: DIEGO.usuario, momento: '2026-12-18T18:21:00' },
      { estatus: 'resuelto', anterior: 'nuevo', usuario: 'Carlos Mendoza', momento: '2026-12-21T11:05:00' },
    ],
  },
  {
    id: 40,
    ...CARLOS,
    tipo: 'dato',
    modulo: 'Comparativo',
    ruta: '/comparativo',
    detalle: 'El total de cargas de ayer en Comparativo no coincide con el del Dashboard.',
    automatico: false,
    estatus: 'revision',
    momento: '2026-12-24T11:20:00',
    datos: equipo('/comparativo', '1920 × 945'),
    incidente: null,
    historial: [
      { estatus: 'nuevo', anterior: null, usuario: CARLOS.usuario, momento: '2026-12-24T11:20:00' },
      { estatus: 'revision', anterior: 'nuevo', usuario: CARLOS.usuario, momento: '2026-12-24T13:05:00' },
    ],
  },
  {
    id: 39,
    ...CARLOS,
    tipo: 'otra',
    modulo: 'Usuarios',
    ruta: '/usuarios',
    detalle: 'Sería útil descargar la lista de usuarios ya filtrada.',
    automatico: false,
    estatus: 'resuelto',
    momento: '2026-12-15T10:00:00',
    datos: null,
    incidente: null,
    historial: [
      { estatus: 'nuevo', anterior: null, usuario: CARLOS.usuario, momento: '2026-12-15T10:00:00' },
      { estatus: 'resuelto', anterior: 'nuevo', usuario: CARLOS.usuario, momento: '2026-12-17T09:30:00' },
    ],
  },
];

export const INITIAL_SOLICITUDES: AccessRequest[] = [
  {
    id: 3,
    usuario: DIEGO.usuario,
    correo: DIEGO.correo,
    mensaje: 'Me dice que espere una hora y no recuerdo mi contraseña.',
    momento: '2026-12-29T09:14:00',
    atendidaPor: null,
    atendidaEn: null,
  },
  {
    id: 2,
    usuario: SOFIA.usuario,
    correo: SOFIA.correo,
    mensaje: 'Cambié de computadora y ya no me acuerdo de la contraseña.',
    momento: '2026-12-22T08:05:00',
    atendidaPor: 'Carlos Mendoza',
    atendidaEn: '2026-12-22T08:31:00',
  },
  {
    id: 1,
    usuario: JAVIER.usuario,
    correo: JAVIER.correo,
    mensaje: '',
    momento: '2026-12-15T07:48:00',
    atendidaPor: 'Carlos Mendoza',
    atendidaEn: '2026-12-15T09:10:00',
  },
];
