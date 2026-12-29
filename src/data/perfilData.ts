import type { UserRole } from '../types';

export const PERMISOS = [
  'Ver información',
  'Ver usuarios',
  'Crear usuarios de soporte',
  'Crear usuarios administrador',
  'Administrar el sistema',
  'Asignar responsables',
] as const;

export type Permiso = (typeof PERMISOS)[number];

/** Reparto de ejemplo: en la app real sale de la tabla de permisos. */
export const PERMISOS_POR_ROL: Record<UserRole, readonly Permiso[]> = {
  Superadministrador: PERMISOS,
  Administrador: ['Ver información', 'Ver usuarios', 'Crear usuarios de soporte', 'Asignar responsables'],
  Coordinador: ['Ver información', 'Ver usuarios'],
  'Soporte Senior': ['Ver información'],
  'Soporte Junior': ['Ver información'],
  'Revisión Diaria': ['Ver información'],
  Backup: ['Ver información'],
};

export const CONTRASENA_MINIMA = 12;

// Sin 0/O/1/l/I para poder dictarla por teléfono.
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

export const generarContrasena = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(16)), (n) => ALFABETO[n % ALFABETO.length]).join('');
