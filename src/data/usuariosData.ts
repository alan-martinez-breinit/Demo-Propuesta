import { NAV_SECTIONS } from './mockData';
import type { NavItem, RouteId, UserRole } from '../types';

export const USER_ROLES: readonly UserRole[] = ['Superadministrador', 'Administrador', 'Soporte'];

const itemsDe = (sectionIds: string[]): NavItem[] =>
  NAV_SECTIONS.filter((section) => sectionIds.includes(section.id)).flatMap((section) => section.items);

// Las vistas salen del menú lateral: así el editor y el menú no se desalinean.
export const VISTAS_ETL = itemsDe(['revisiones', 'monitoreo', 'evaluaciones']);
export const VISTAS_ADMIN = itemsDe(['administracion', 'registros']);

export function vistasDeRol(rol: UserRole): RouteId[] {
  return [...VISTAS_ETL, ...VISTAS_ADMIN].filter((vista) => vista.roles.includes(rol)).map((vista) => vista.id);
}

export const CUENTAS_CLIENTE: readonly string[] = [
  'Autosur',
  'Bours',
  'Cajeme',
  'Campechana',
  'Carmen Motors',
  'Charur',
  'CHESA',
  'Chev del Rio',
  'Difrenosa',
  'Grupo CAR',
  'Grupo Rio',
  'GRUPO Tersa',
  'HONDA TEC',
  'PEREGRINA',
  'Plasencia',
  'Vanguardia',
];

export function inicialesDe(nombre: string): string {
  return nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? '')
    .join('');
}
