import { useState } from 'react';
import type { ClientAccount } from '../types';

export interface CuentaFilters {
  /** Ids elegidos; vacío = todos. */
  clientes: string[];
  estatus: 'Todos' | 'Activo' | 'Suspendido';
  top: 'Todos' | '1' | '2' | '3';
}

export type Vigilancia = 'todas' | 'revisar' | 'desactivadas';

export interface TareaFilters {
  busqueda: string;
  cubo: string;
  vigilancia: Vigilancia;
}

const SIN_FILTROS: CuentaFilters = { clientes: [], estatus: 'Todos', top: 'Todos' };
const SIN_FILTROS_TAREA: TareaFilters = { busqueda: '', cubo: 'Todos', vigilancia: 'todas' };

export const hasCuentaFilters = (f: CuentaFilters) => f.clientes.length > 0 || f.estatus !== 'Todos' || f.top !== 'Todos';

export function filterClientes(clientes: ClientAccount[], f: CuentaFilters): ClientAccount[] {
  return clientes.filter(
    (c) =>
      (f.clientes.length === 0 || f.clientes.includes(c.id)) &&
      (f.estatus === 'Todos' || c.activo === (f.estatus === 'Activo')) &&
      (f.top === 'Todos' || String(c.top) === f.top),
  );
}

export function useCuentasState() {
  const [filters, setFilters] = useState<CuentaFilters>(SIN_FILTROS);
  // Cliente cuyo catálogo de tareas está abierto; null = la lista.
  const [catalogoDe, setCatalogoDe] = useState<string | null>(null);
  const [tareaFilters, setTareaFilters] = useState<TareaFilters>(SIN_FILTROS_TAREA);
  const [pagina, setPagina] = useState(0);

  return {
    filters,
    patchFilters: (patch: Partial<CuentaFilters>) => setFilters((prev) => ({ ...prev, ...patch })),
    clearFilters: () => setFilters(SIN_FILTROS),
    catalogoDe,
    abrirCatalogo: (id: string) => {
      setTareaFilters(SIN_FILTROS_TAREA);
      setPagina(0);
      setCatalogoDe(id);
    },
    cerrarCatalogo: () => setCatalogoDe(null),
    tareaFilters,
    patchTareaFilters: (patch: Partial<TareaFilters>) => {
      setPagina(0);
      setTareaFilters((prev) => ({ ...prev, ...patch }));
    },
    clearTareaFilters: () => {
      setPagina(0);
      setTareaFilters(SIN_FILTROS_TAREA);
    },
    pagina,
    setPagina,
  };
}

export type CuentasState = ReturnType<typeof useCuentasState>;
