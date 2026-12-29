import { Search } from 'lucide-react';
import { ESTADOS, TIPOS, type EstadoNoticia } from '../data/noticiasData';
import type { NewsKind } from '../types';
import { BarraFiltros } from './BarraFiltros';
import { CompactMultiFilter, CONTROL_CLASS, LABEL_CLASS } from './EvaluacionCargaFilters';
import { hayFiltrosNoticias, type NoticiasState } from './noticiasState';

/** Filtros de Noticias, para el topbar. */
export function NoticiasFilters({ state }: { state: NoticiasState }) {
  const { filters, patchFilters, clearFilters } = state;
  const estados = Object.keys(ESTADOS) as EstadoNoticia[];
  const tipos = Object.keys(TIPOS) as NewsKind[];
  return (
    <BarraFiltros
      principal={
        <label className="flex flex-col gap-1">
          <span className={LABEL_CLASS}>Buscar</span>
          <span className="relative block">
            <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-light-on-surface-variant pointer-events-none" aria-hidden="true" />
            <input type="search" placeholder="Título o texto" value={filters.busqueda} onChange={(e) => patchFilters({ busqueda: e.target.value })} className={`${CONTROL_CLASS} pl-7`} />
          </span>
        </label>
      }
      usados={[filters.estados.length, filters.tipos.length].filter(Boolean).length}
      hayFiltros={hayFiltrosNoticias(filters)}
      onLimpiar={clearFilters}
    >
      <CompactMultiFilter
        label="Estado"
        allLabel="Todos"
        options={estados.map((e) => ESTADOS[e])}
        selected={filters.estados.map((e) => ESTADOS[e])}
        onChange={(nombres) => patchFilters({ estados: estados.filter((e) => nombres.includes(ESTADOS[e])) })}
        width="sm:w-40"
      />
      <CompactMultiFilter
        label="Tipo"
        allLabel="Todos"
        options={tipos.map((t) => TIPOS[t])}
        selected={filters.tipos.map((t) => TIPOS[t])}
        onChange={(nombres) => patchFilters({ tipos: tipos.filter((t) => nombres.includes(TIPOS[t])) })}
        width="sm:w-40"
      />
    </BarraFiltros>
  );
}
