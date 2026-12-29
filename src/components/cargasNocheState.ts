import { useState } from 'react';
import type { NightRow, NightTramo } from '../data/cargasNocheData';

export interface NightFilters {
  clientes: string[];
  dms: string[];
  servidores: string[];
  tramo: NightTramo;
}

export const NO_NIGHT_FILTERS: NightFilters = { clientes: [], dms: [], servidores: [], tramo: 'all' };

export const NIGHT_PAGE_SIZES = [10, 20, 50];

export function hasNightFilters(filters: NightFilters): boolean {
  return filters.clientes.length > 0 || filters.dms.length > 0 || filters.servidores.length > 0 || filters.tramo !== 'all';
}

export function filterNightRows(rows: NightRow[], filters: NightFilters): NightRow[] {
  return rows.filter(
    (row) =>
      (filters.clientes.length === 0 || filters.clientes.includes(row.client)) &&
      (filters.dms.length === 0 || filters.dms.includes(row.dms)) &&
      (filters.servidores.length === 0 || filters.servidores.includes(row.server)) &&
      (filters.tramo === 'all' || (filters.tramo === 'before') === row.beforeMidnight),
  );
}

/** Estado de «Cargas de noche»: lo comparten los filtros del topbar y la pantalla. */
export function useCargasNocheState() {
  const [filters, setFilters] = useState<NightFilters>(NO_NIGHT_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Con otros filtros la lista cambia: se vuelve a la primera página.
  function patchFilters(patch: Partial<NightFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  }

  function clearFilters() {
    setFilters(NO_NIGHT_FILTERS);
    setPage(1);
  }

  function changePageSize(size: number) {
    setPageSize(size);
    setPage(1);
  }

  return { filters, patchFilters, clearFilters, page, setPage, pageSize, changePageSize };
}

export type CargasNocheState = ReturnType<typeof useCargasNocheState>;
