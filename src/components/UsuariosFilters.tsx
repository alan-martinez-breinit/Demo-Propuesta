import { useState } from 'react';
import { ChevronDown, FunnelX, Search, SlidersHorizontal } from 'lucide-react';
import { USER_ROLES } from '../data/usuariosData';
import { CompactSelect } from './EvaluacionCargaFilters';
import { hasUsuarioFilters, type EstatusUsuario, type UsuarioFilters, type UsuariosState } from './usuariosState';

/** Filtros de «Usuarios» para el topbar (nombre o correo, rol y estatus). El estado vive en usuariosState.ts. */
export function UsuariosFilters({ state }: { state: UsuariosState }) {
  const { filters, patchFilters, clearFilters } = state;
  const [openMobile, setOpenMobile] = useState(false);
  const active = hasUsuarioFilters(filters);
  const selectCount = Number(filters.rol !== 'Todos') + Number(filters.estatus !== 'Todos');

  return (
    <div className="flex flex-col md:flex-row md:items-end gap-2 w-full xl:w-auto">
      <div className="flex items-center gap-2">
        <div className="relative flex-1 md:w-64">
          <Search className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            aria-label="Buscar por nombre o correo"
            placeholder="Buscar nombre o correo..."
            value={filters.busqueda}
            onChange={(event) => patchFilters({ busqueda: event.target.value })}
            className="w-full min-h-[30px] pl-7 pr-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-[11.5px] font-medium text-light-title dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring"
          />
        </div>
        {/* En móvil rol y estatus se pliegan; desde md siempre se ven. */}
        <button
          type="button"
          aria-expanded={openMobile}
          aria-controls="usuarios-filtros"
          onClick={() => setOpenMobile((value) => !value)}
          className="md:hidden inline-flex items-center gap-1.5 min-h-[30px] px-2.5 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-light-title dark:text-dark-title"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Filtros{selectCount > 0 ? ` (${selectCount})` : ''}</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMobile ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div id="usuarios-filtros" className={`${openMobile ? 'flex' : 'hidden'} md:flex flex-wrap items-end gap-2`}>
        <CompactSelect label="Rol" value={filters.rol} onChange={(rol) => patchFilters({ rol: rol as UsuarioFilters['rol'] })} width="sm:w-44">
          <option value="Todos">Todos los roles</option>
          {USER_ROLES.map((rol) => (
            <option key={rol} value={rol}>
              {rol}
            </option>
          ))}
        </CompactSelect>
        <CompactSelect label="Estatus" value={filters.estatus} onChange={(estatus) => patchFilters({ estatus: estatus as EstatusUsuario })} width="sm:w-32">
          <option value="Todos">Todos</option>
          <option value="Activo">Activos</option>
          <option value="Inactivo">Inactivos</option>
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
    </div>
  );
}
