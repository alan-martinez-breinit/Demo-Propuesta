export type UserRole =
  | 'Superadministrador'
  | 'Administrador'
  | 'Coordinador'
  | 'Soporte Senior'
  | 'Soporte Junior'
  | 'Revisión Diaria'
  | 'Backup';

export type RouteId =
  | 'dashboard'
  | 'analisis-filtrado'
  | 'alertas'
  | 'comparativo'
  | 'tiempos-cargas'
  | 'cubos-detenidos'
  | 'evaluacion-carga'
  | 'cargas-noche'
  | 'usuarios'
  | 'roles'
  | 'cuentas'
  | 'bitacora'
  | 'noticias'
  | 'reportes'
  | 'perfil'
  | 'configuracion';

/** Qué vistas reparte cada rol a las personas que lo tienen. */
export type VistasPorRol = Record<UserRole, RouteId[]>;

export interface NavItem {
  id: RouteId;
  label: string;
  icon: string;
  badgeKey?: 'alertas' | 'reportes';
  badgeTone?: 'error' | 'accent';
}

export interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
}

export type LoadStatus = 'Éxito' | 'Advertencia' | 'Error' | 'En curso';

export interface EtlLoad {
  id: string;
  concesionario: string;
  grupo: string;
  region: 'Norte' | 'Centro' | 'Bajío' | 'Occidente' | 'Sur';
  cubo: string;
  inicio: string;
  fin: string;
  duracionMin: number;
  slaMin: number;
  registros: number;
  estado: LoadStatus;
  porcentaje: number;
  mensaje: string;
}

export type AlertSeverity = 'Crítica' | 'Alta' | 'Media';
export type AlertState = 'Abierta' | 'En revisión' | 'Resuelta';

export interface EtlAlert {
  id: string;
  titulo: string;
  concesionario: string;
  etlId: string;
  severidad: AlertSeverity;
  estado: AlertState;
  fecha: string;
  detalle: string;
}

export interface StoppedCube {
  id: string;
  nombre: string;
  concesionario: string;
  motor: string;
  detenidoDesde: string;
  tiempoDetenidoMin: number;
  motivo: string;
  estado: 'Detenido' | 'Reanudando' | 'Activo';
}

export interface AppUser {
  id: string;
  nombre: string;
  correo: string;
  rol: UserRole;
  departamento: string;
  activo: boolean;
  ultimoAcceso: string;
  /** Fecha de alta, dd/mm/aaaa. */
  alta?: string;
  /** Vistas del menú que puede abrir; si falta, las de su rol. */
  vistas?: RouteId[];
  /** Cuentas de cliente que atiende. */
  cuentas?: string[];
}

export interface ClientAccount {
  id: string;
  nombre: string;
  /** Cuenta (correo) con la que BITAM nombra al cliente; '' si no tiene. */
  correo: string;
  top: 1 | 2 | 3;
  activo: boolean;
  dms: string[];
  dmsSuspendidos: string[];
  erpSuspendidos: string[];
  tareasInactivas: number[];
  /** Genera el catálogo de ejemplo; los clientes nuevos no tienen. */
  semilla?: number;
}

export interface AuditEntry {
  id: string;
  fecha: string;
  usuario: string;
  rol: UserRole;
  accion: string;
  modulo: string;
  detalle: string;
}

export type NewsKind = 'info' | 'advertencia' | 'critica';

/** Aviso que cada persona ve al entrar, del primer al último día (los dos incluidos). */
export interface NewsItem {
  id: string;
  titulo: string;
  texto: string;
  tipo: NewsKind;
  /** AAAA-MM-DD */
  desde: string;
  hasta: string;
  /** Apagada no se muestra aunque esté en fechas. */
  activa: boolean;
  /** Roles y personas (ids) se suman; las dos listas vacías = todos. */
  roles: UserRole[];
  usuarios: string[];
}

export type FeedbackType = 'error' | 'lenta' | 'dato' | 'otra';
export type FeedbackStatus = 'nuevo' | 'revision' | 'resuelto';

export interface FeedbackEvent {
  estatus: FeedbackStatus;
  /** null = el envío del reporte. */
  anterior: FeedbackStatus | null;
  usuario: string;
  /** AAAA-MM-DDTHH:MM:SS */
  momento: string;
}

/** Falla o molestia que un usuario manda desde el bot de la plataforma. */
export interface FeedbackReport {
  id: number;
  usuario: string;
  correo: string;
  rol: UserRole;
  tipo: FeedbackType;
  modulo: string;
  ruta: string;
  detalle: string;
  /** El bot adjuntó el incidente que captó solo. */
  automatico: boolean;
  estatus: FeedbackStatus;
  momento: string;
  /** Datos técnicos captados, como pares nombre y valor. */
  datos: [string, string][] | null;
  incidente: [string, string][] | null;
  historial: FeedbackEvent[];
}

/** Quien olvidó su contraseña y pidió ayuda desde el inicio de sesión. */
export interface AccessRequest {
  id: number;
  usuario: string;
  correo: string;
  mensaje: string;
  momento: string;
  atendidaPor: string | null;
  atendidaEn: string | null;
}

export type TemaElegido = 'claro' | 'oscuro' | 'sistema';

export interface UserPreferences {
  /** Avisos del navegador; además hace falta que el navegador dé permiso. */
  avisosNavegador: boolean;
  emailAlertas: boolean;
  resumenDiario: boolean;
  alertasCriticasPush: boolean;
}
