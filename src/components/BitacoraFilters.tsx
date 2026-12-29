import type { AppUser } from '../types';
import { EVENTOS, type Evento } from '../data/bitacoraData';
import { BarraFiltros } from './BarraFiltros';
import { hayFiltrosBitacora, type BitacoraState } from './bitacoraState';
import { DateField } from './DateField';
import { CompactMultiFilter } from './EvaluacionCargaFilters';

function Fecha({ label, placeholder, value, onChange }: { label: string; placeholder: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex flex-col gap-1 w-[calc(50%-0.25rem)] sm:w-36">
      <span className="text-[10px] font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant leading-none">{label}</span>
      <DateField label={label} placeholder={placeholder} value={value} onChange={onChange} />
    </div>
  );
}

/** Filtros de la Bitácora, para el topbar. Se aplican al momento. */
export function BitacoraFilters({ state, usuarios }: { state: BitacoraState; usuarios: AppUser[] }) {
  const { filters, patchFilters, clearFilters } = state;
  const eventos = Object.keys(EVENTOS) as Evento[];
  return (
    <BarraFiltros
      principal={
        <CompactMultiFilter
          label="Empleado"
          allLabel="Todos los empleados"
          options={usuarios.map((u) => u.nombre).sort((a, b) => a.localeCompare(b, 'es'))}
          selected={usuarios.filter((u) => filters.empleados.includes(u.id)).map((u) => u.nombre)}
          onChange={(nombres) => patchFilters({ empleados: usuarios.filter((u) => nombres.includes(u.nombre)).map((u) => u.id) })}
          searchPlaceholder="Buscar empleado"
          width=""
        />
      }
      usados={[filters.desde, filters.hasta, filters.eventos.length].filter(Boolean).length}
      hayFiltros={hayFiltrosBitacora(filters)}
      onLimpiar={clearFilters}
    >
      <Fecha label="Desde" placeholder="Hoy" value={filters.desde} onChange={(desde) => patchFilters({ desde })} />
      <Fecha label="Hasta" placeholder="Hoy" value={filters.hasta} onChange={(hasta) => patchFilters({ hasta })} />
      <CompactMultiFilter
        label="Evento"
        allLabel="Todos"
        options={eventos.map((e) => EVENTOS[e])}
        selected={filters.eventos.map((e) => EVENTOS[e])}
        onChange={(nombres) => patchFilters({ eventos: eventos.filter((e) => nombres.includes(EVENTOS[e])) })}
        width="sm:w-44"
      />
    </BarraFiltros>
  );
}
