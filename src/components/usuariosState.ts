import { useState } from 'react';
import type { AppUser, UserRole } from '../types';

export type EstatusUsuario = 'Todos' | 'Activo' | 'Inactivo';

export interface UsuarioFilters {
  busqueda: string;
  rol: 'Todos' | UserRole;
  estatus: EstatusUsuario;
}

const EMPTY_FILTERS: UsuarioFilters = { busqueda: '', rol: 'Todos', estatus: 'Todos' };

export function hasUsuarioFilters(filters: UsuarioFilters): boolean {
  return filters.busqueda.trim() !== '' || filters.rol !== 'Todos' || filters.estatus !== 'Todos';
}

export function filterUsers(users: AppUser[], filters: UsuarioFilters): AppUser[] {
  const query = filters.busqueda.trim().toLowerCase();
  return users.filter(
    (user) =>
      (!query || user.nombre.toLowerCase().includes(query) || user.correo.toLowerCase().includes(query)) &&
      (filters.rol === 'Todos' || user.rol === filters.rol) &&
      (filters.estatus === 'Todos' || user.activo === (filters.estatus === 'Activo')),
  );
}

export function useUsuariosState() {
  const [filters, setFilters] = useState<UsuarioFilters>(EMPTY_FILTERS);
  const patchFilters = (patch: Partial<UsuarioFilters>) => setFilters((prev) => ({ ...prev, ...patch }));
  const clearFilters = () => setFilters(EMPTY_FILTERS);
  return { filters, patchFilters, clearFilters };
}

export type UsuariosState = ReturnType<typeof useUsuariosState>;
