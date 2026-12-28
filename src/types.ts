export type UserRole = 'Superadministrador' | 'Administrador' | 'Soporte';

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

export interface NavItem {
  id: RouteId;
  label: string;
  icon: string;
  roles: UserRole[];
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

export interface LoadEvaluation {
  id: string;
  concesionario: string;
  periodo: string;
  puntualidad: number;
  integridad: number;
  completitud: number;
  estado: 'Aprobada' | 'Observaciones' | 'Pendiente';
  notas: string;
  evaluador: string;
}

export interface NightBatch {
  id: string;
  tarea: string;
  inicio: string;
  fin: string;
  duracionMin: number;
  registros: number;
  estado: LoadStatus;
}

export interface AppUser {
  id: string;
  nombre: string;
  correo: string;
  rol: UserRole;
  departamento: string;
  activo: boolean;
  ultimoAcceso: string;
}

export interface DealershipAccount {
  id: string;
  codigo: string;
  nombre: string;
  grupo: string;
  region: 'Norte' | 'Centro' | 'Bajío' | 'Occidente' | 'Sur';
  conector: string;
  estado: 'Conectado' | 'Intermitente' | 'Sin conexión';
  ultimaSincronizacion: string;
  cubosActivos: number;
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

export interface NewsItem {
  id: string;
  titulo: string;
  categoria: 'Mantenimiento' | 'Actualización' | 'Aviso operativo';
  fecha: string;
  autor: string;
  contenido: string;
  fijada: boolean;
}

export type ReportStatus = 'Abierto' | 'En progreso' | 'Cerrado';

export interface BugReport {
  id: string;
  titulo: string;
  modulo: string;
  prioridad: 'Alta' | 'Media' | 'Baja';
  estado: ReportStatus;
  reportadoPor: string;
  fecha: string;
  descripcion: string;
}

export interface UserPreferences {
  emailAlertas: boolean;
  resumenDiario: boolean;
  alertasCriticasPush: boolean;
  intervaloRefresco: '1m' | '5m' | '15m' | 'manual';
  zonaHoraria: string;
}
