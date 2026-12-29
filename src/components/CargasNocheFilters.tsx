import { FunnelX } from 'lucide-react';
import { NIGHT_ROWS, type NightTramo } from '../data/cargasNocheData';
import { CompactMultiFilter, CompactSelect } from './EvaluacionCargaFilters';
import { hasNightFilters, type CargasNocheState } from './cargasNocheState';

const uniqueSorted = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b, 'es'));
// Las opciones salen de todas las filas, no de las filtradas: así una opción no desaparece al elegir otra.
const CLIENT_OPTIONS = uniqueSorted(NIGHT_ROWS.map((row) => row.client));
const DMS_OPTIONS = uniqueSorted(NIGHT_ROWS.map((row) => row.dms));
const SERVER_OPTIONS = uniqueSorted(NIGHT_ROWS.map((row) => row.server));

/** Filtros de «Cargas de noche» para el topbar (cliente, DMS, servidor y tramo). El estado vive en cargasNocheState.ts. */
export function CargasNocheFilters({ state }: { state: CargasNocheState }) {
  const { filters, patchFilters, clearFilters } = state;
  const active = hasNightFilters(filters);

  return (
    <div className="flex flex-wrap items-end gap-2">
      <CompactMultiFilter
        label="Cliente"
        allLabel="Todos los clientes"
        options={CLIENT_OPTIONS}
        selected={filters.clientes}
        onChange={(clientes) => patchFilters({ clientes })}
        width="sm:w-[170px]"
      />
      <CompactMultiFilter
        label="DMS"
        allLabel="Todos los DMS"
        options={DMS_OPTIONS}
        selected={filters.dms}
        onChange={(dms) => patchFilters({ dms })}
        width="sm:w-[130px]"
      />
      <CompactMultiFilter
        label="Servidor"
        allLabel="Todos los servidores"
        options={SERVER_OPTIONS}
        selected={filters.servidores}
        onChange={(servidores) => patchFilters({ servidores })}
        width="sm:w-[170px]"
      />
      <CompactSelect
        label="Tramo"
        value={filters.tramo}
        onChange={(value) => patchFilters({ tramo: value as NightTramo })}
        width="sm:w-[170px]"
      >
        <option value="all">Todos los tramos</option>
        <option value="before">Antes de medianoche</option>
        <option value="after">Después de medianoche</option>
      </CompactSelect>
      <button
        type="button"
        onClick={clearFilters}
        disabled={!active}
        className="min-h-[30px] inline-flex items-center gap-1.5 px-3 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-[11.5px] font-label font-semibold text-light-title dark:text-dark-title hover:border-light-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
      >
        <FunnelX className="w-3.5 h-3.5" aria-hidden="true" />
        Limpiar filtros
      </button>
    </div>
  );
}
