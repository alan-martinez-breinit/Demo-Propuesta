import { NAV_SECTIONS } from './mockData';
import type { NavItem, RouteId, UserRole, VistasPorRol } from '../types';

export const USER_ROLES: readonly UserRole[] = [
  'Superadministrador',
  'Administrador',
  'Coordinador',
  'Soporte Senior',
  'Soporte Junior',
  'Revisión Diaria',
  'Backup',
];

const itemsDe = (sectionIds: string[]): NavItem[] =>
  NAV_SECTIONS.filter((section) => sectionIds.includes(section.id)).flatMap((section) => section.items);

// Las vistas salen del menú lateral: así los editores y el menú no se desalinean.
export const VISTAS_ETL = itemsDe(['revisiones', 'monitoreo', 'evaluaciones']);
// Como en la app real: Roles y Noticias son del superadministrador y Bitácora sigue a «Reportes», así que no se reparten.
export const VISTAS_ADMIN = itemsDe(['administracion', 'registros']).filter((item) =>
  ['usuarios', 'cuentas', 'reportes'].includes(item.id),
);

const ETL = VISTAS_ETL.map((vista) => vista.id);
export const TODAS_LAS_VISTAS: RouteId[] = [...ETL, ...VISTAS_ADMIN.map((vista) => vista.id)];

export const VISTAS_POR_ROL_INICIAL: VistasPorRol = {
  Superadministrador: TODAS_LAS_VISTAS,
  Administrador: TODAS_LAS_VISTAS,
  Coordinador: [...ETL, 'cuentas', 'reportes'],
  'Soporte Senior': [...ETL, 'reportes'],
  'Soporte Junior': ['dashboard'],
  'Revisión Diaria': ['dashboard', 'analisis-filtrado', 'alertas', 'evaluacion-carga', 'cargas-noche'],
  Backup: ['dashboard', 'alertas', 'cubos-detenidos'],
};

/** Si el menú muestra esa pantalla a un rol. Perfil y Configuración son de todos. */
export function puedeVer(ruta: RouteId, rol: UserRole, vistas: RouteId[]): boolean {
  if (rol === 'Superadministrador' || ruta === 'perfil' || ruta === 'configuracion') return true;
  if (ruta === 'bitacora') return rol === 'Administrador' && vistas.includes('reportes');
  return vistas.includes(ruta);
}
