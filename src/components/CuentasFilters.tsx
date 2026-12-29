import React from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { tareasDe } from '../data/cuentasData';
import type { ClientAccount } from '../types';
import { BarraFiltros } from './BarraFiltros';
import { hasCuentaFilters, type CuentaFilters, type CuentasState, type Vigilancia } from './cuentasState';
import { CompactMultiFilter, CompactSelect } from './EvaluacionCargaFilters';
import { FOCUS_RING } from './usuarioEditStyles';

/** Filtros de la lista de cuentas, para el topbar. */
export function CuentasFilters({ state, clientes }: { state: CuentasState; clientes: ClientAccount[] }) {
  const { filters, patchFilters, clearFilters } = state;
  const nombres = clientes.map((c) => c.nombre).sort((a, b) => a.localeCompare(b, 'es'));
  const porNombre = (nombre: string) => clientes.find((c) => c.nombre === nombre);
  return (
    <BarraFiltros
      principal={
        <CompactMultiFilter
          label="Cliente"
          allLabel="Todos los clientes"
          options={nombres}
          // El filtro guarda ids para que no se pierda al renombrar un cliente.
          selected={clientes.filter((c) => filters.clientes.includes(c.id)).map((c) => c.nombre)}
          onChange={(elegidos) => patchFilters({ clientes: elegidos.flatMap((nombre) => porNombre(nombre)?.id ?? []) })}
          searchPlaceholder="Buscar cliente o cuenta BITAM"
          searchText={(nombre) => `${nombre} ${porNombre(nombre)?.correo ?? ''}`}
          width=""
        />
      }
      usados={Number(filters.estatus !== 'Todos') + Number(filters.top !== 'Todos')}
      hayFiltros={hasCuentaFilters(filters)}
      onLimpiar={clearFilters}
    >
      <CompactSelect label="Estatus" value={filters.estatus} onChange={(estatus) => patchFilters({ estatus: estatus as CuentaFilters['estatus'] })} width="sm:w-36">
        <option value="Todos">Todos</option>
        <option value="Activo">Activos</option>
        <option value="Suspendido">Suspendidos</option>
      </CompactSelect>
      <CompactSelect label="Top" value={filters.top} onChange={(top) => patchFilters({ top: top as CuentaFilters['top'] })} width="sm:w-28">
        <option value="Todos">Todos</option>
        <option value="1">Top 1</option>
        <option value="2">Top 2</option>
        <option value="3">Top 3</option>
      </CompactSelect>
    </BarraFiltros>
  );
}

/** Filtros del catálogo de tareas de un cliente, para el topbar. */
export function TareasFilters({ state, cliente }: { state: CuentasState; cliente: ClientAccount }) {
  const { tareaFilters: filters, patchTareaFilters, clearTareaFilters } = state;
  const tareas = tareasDe(cliente);
  const activa = (id: number) => !cliente.tareasInactivas.includes(id);
  const opciones: { id: Vigilancia; label: string; cuantas: number }[] = [
    { id: 'todas', label: 'Todas', cuantas: tareas.length },
    { id: 'revisar', label: 'Por revisar', cuantas: tareas.filter((t) => t.diasSinEjecutar !== null && activa(t.id)).length },
    { id: 'desactivadas', label: 'Desactivadas', cuantas: cliente.tareasInactivas.length },
  ];

  return (
    <BarraFiltros
      principal={
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            aria-label="Buscar tarea, ID o servidor"
            placeholder="Buscar tarea, ID o servidor..."
            value={filters.busqueda}
            onChange={(event) => patchTareaFilters({ busqueda: event.target.value })}
            className="w-full min-h-[30px] pl-7 pr-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-[11.5px] font-medium text-light-title dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring"
          />
        </div>
      }
      usados={Number(filters.cubo !== 'Todos') + Number(filters.vigilancia !== 'todas')}
      hayFiltros={filters.busqueda !== '' || filters.cubo !== 'Todos' || filters.vigilancia !== 'todas'}
      onLimpiar={clearTareaFilters}
    >
      <CompactSelect label="Cubo" value={filters.cubo} onChange={(cubo) => patchTareaFilters({ cubo })} width="sm:w-44">
        <option value="Todos">Todos los cubos</option>
        {[...new Set(tareas.map((t) => t.cubo))].map((cubo) => (
          <option key={cubo} value={cubo}>
            {cubo}
          </option>
        ))}
      </CompactSelect>
      <div role="group" aria-label="Vigilancia" className="flex rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface p-0.5">
        {opciones.map((opcion) => (
          <button
            key={opcion.id}
            type="button"
            aria-pressed={filters.vigilancia === opcion.id}
            onClick={() => patchTareaFilters({ vigilancia: opcion.id })}
            className={`min-h-[26px] px-2 rounded-btn text-[11.5px] font-semibold whitespace-nowrap ${FOCUS_RING} ${
              filters.vigilancia === opcion.id ? 'bg-navy text-white' : 'text-light-title dark:text-dark-title hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
            }`}
          >
            {opcion.label} ({opcion.cuantas})
          </button>
        ))}
      </div>
    </BarraFiltros>
  );
}

/** Miga «cliente > Tareas»; el paso «Cuentas» regresa a la lista. */
export function CatalogoBreadcrumb({ cliente, onVolver }: { cliente: ClientAccount; onVolver: () => void }) {
  const flecha = <ChevronRight className="w-3 h-3 text-light-on-surface-variant/60" aria-hidden="true" />;
  return (
    <>
      {flecha}
      <button
        type="button"
        onClick={onVolver}
        className="text-[11.5px] font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
      >
        {cliente.nombre}
      </button>
      {flecha}
      <span className="px-2 py-0.5 rounded-btn bg-light-primary/10 dark:bg-dark-primary/15 text-[11.5px] font-label font-semibold text-[#0e3d73] dark:text-dark-title">
        Tareas
      </span>
    </>
  );
}
