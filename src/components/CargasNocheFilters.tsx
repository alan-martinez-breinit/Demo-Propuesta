import { NIGHT_ROWS, type NightTramo } from '../data/cargasNocheData';
import { BarraFiltros } from './BarraFiltros';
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
  // Lo que queda plegado en el teléfono; el cliente siempre está a la vista.
  const usados = Number(filters.dms.length > 0) + Number(filters.servidores.length > 0) + Number(filters.tramo !== 'all');

  return (
    <BarraFiltros
      anchoPrincipal="md:w-42.5"
      usados={usados}
      hayFiltros={hasNightFilters(filters)}
      onLimpiar={clearFilters}
      principal={
        <CompactMultiFilter
          label="Cliente"
          allLabel="Todos los clientes"
          options={CLIENT_OPTIONS}
          selected={filters.clientes}
          onChange={(clientes) => patchFilters({ clientes })}
          width="sm:w-full"
        />
      }
    >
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
    </BarraFiltros>
  );
}
