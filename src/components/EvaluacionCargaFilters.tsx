import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { ALL_DMS, ALL_RESPONSABLES, EVAL_CLIENTS } from '../data/evaluacionCargaData';
import { DateField } from './DateField';
import type { CubesMode, EvaluacionCargaState, EvaluacionFilters } from './evaluacionCargaState';

const SCORE_VALUES = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

const CLIENT_OPTIONS = EVAL_CLIENTS.map((client) => client.name).sort((a, b) => a.localeCompare(b, 'es'));

export const LABEL_CLASS = 'text-[10px] font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant leading-none';
export const CONTROL_CLASS =
  'w-full min-h-[30px] flex items-center justify-between gap-2 px-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-[11.5px] font-medium text-light-title dark:text-dark-title text-left focus:outline-none focus:ring-2 focus:ring-focus-ring';

/** Cuántos filtros se apartan de su valor inicial (el cubo «Calificados» y el responsable «Todos» son los iniciales). */
function activeFilterCount(filters: EvaluacionFilters): number {
  return [
    filters.responsable !== 'Todos',
    filters.clientes.length > 0,
    filters.dms.length > 0,
    filters.calificaciones.length > 0,
    filters.cubos !== 'calificados',
    filters.periodo !== '',
  ].filter(Boolean).length;
}

/** Filtro con casillas: el botón muestra el nombre si hay uno solo elegido. */
export function CompactMultiFilter({
  label,
  allLabel,
  options,
  selected,
  onChange,
  width,
  searchPlaceholder,
  searchText = (option) => option,
}: {
  label: string;
  allLabel: string;
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  width: string;
  /** Con él aparecen el buscador y el botón para volver a todas las opciones. */
  searchPlaceholder?: string;
  /** Texto en el que se busca cada opción. */
  searchText?: (option: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const needle = query.trim().toLowerCase();
  const visible = needle ? options.filter((option) => searchText(option).toLowerCase().includes(needle)) : options;

  // Al cerrar se olvida lo buscado.
  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  const summary =
    selected.length === 0 ? allLabel : selected.length === 1 ? selected[0] : `${selected.length} seleccionados`;

  function toggle(option: string) {
    onChange(selected.includes(option) ? selected.filter((value) => value !== option) : [...selected, option]);
  }

  return (
    <div
      ref={wrapRef}
      className={`relative flex flex-col gap-1 min-w-0 w-full ${width}`}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !open) return;
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
      }}
    >
      <span className={LABEL_CLASS}>{label}</span>
      <button ref={buttonRef} type="button" aria-label={`${label}: ${summary}`} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((value) => !value)} className={CONTROL_CLASS}>
        <span className="truncate">{summary}</span>
        <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div
          role="group"
          aria-label={label}
          className={`absolute left-0 top-full mt-1 z-40 ${searchPlaceholder ? 'w-64' : 'w-60'} max-h-72 overflow-y-auto rounded-btn border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface shadow-lg py-1`}
        >
          {searchPlaceholder && (
            <div className="sticky -top-1 -mt-1 z-10 bg-light-surface dark:bg-dark-surface border-b border-light-outline dark:border-dark-outline">
              <div className="relative p-2 pb-1">
                <Search className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  aria-label={searchPlaceholder}
                  placeholder={searchPlaceholder}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="w-full min-h-[30px] pl-7 pr-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-[11.5px] font-medium text-light-title dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring"
                />
              </div>
              <button
                type="button"
                onClick={() => onChange([])}
                className="w-full min-h-[30px] px-3 text-left text-xs font-semibold text-light-primary dark:text-dark-title hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                {allLabel}
              </button>
            </div>
          )}
          {visible.length === 0 && <p className="px-3 py-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Sin coincidencias.</p>}
          {visible.map((option) => (
            <label
              key={option}
              className="flex items-center gap-2.5 px-3 py-1.5 text-xs text-light-title dark:text-dark-title cursor-pointer hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
            >
              <input type="checkbox" checked={selected.includes(option)} onChange={() => toggle(option)} className="accent-[#0e3d73]" />
              <span className="truncate">{option}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export function CompactSelect({
  label,
  value,
  onChange,
  width,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  width: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1 min-w-0 w-full ${width}`}>
      <span className={LABEL_CLASS}>{label}</span>
      <div className="relative">
        <select
          aria-label={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full min-h-[30px] appearance-none pl-2 pr-7 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-[11.5px] font-medium text-light-title dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring cursor-pointer"
        >
          {children}
        </select>
        <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
      </div>
    </div>
  );
}

/** Filtros de «Evaluación de Carga» para el topbar. El estado vive en la pantalla (evaluacionCargaState.ts). */
export function EvaluacionCargaFilters({ state }: { state: EvaluacionCargaState }) {
  const { filters, patchFilters, clearFilters } = state;
  const [openMobile, setOpenMobile] = useState(false);
  const activeCount = activeFilterCount(filters);

  return (
    <div className="flex flex-col gap-2 w-full xl:w-auto">
      {/* En móvil los filtros se pliegan detrás de este botón; desde md siempre se ven. */}
      <div className="flex items-center justify-between gap-2 md:hidden">
        <button
          type="button"
          aria-expanded={openMobile}
          aria-controls="evaluacion-carga-filtros"
          onClick={() => setOpenMobile((value) => !value)}
          className="inline-flex items-center gap-1.5 min-h-[30px] px-2.5 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-[#0e3d73] dark:text-dark-title"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Filtros{activeCount > 0 ? ` (${activeCount})` : ''}</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${openMobile ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 text-[11px] font-label font-semibold text-light-on-surface-variant hover:text-navy"
          >
            <X className="w-3 h-3" aria-hidden="true" />
            Limpiar
          </button>
        )}
      </div>

      <div id="evaluacion-carga-filtros" className={`${openMobile ? 'flex' : 'hidden'} md:flex flex-wrap items-end gap-2`}>
      <CompactSelect label="Responsables" value={filters.responsable} onChange={(responsable) => patchFilters({ responsable })} width="sm:w-[140px]">
        <option value="Todos">Todos</option>
        {ALL_RESPONSABLES.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </CompactSelect>
      <CompactMultiFilter
        label="Cliente"
        allLabel="Todos los Clientes"
        options={CLIENT_OPTIONS}
        selected={filters.clientes}
        onChange={(clientes) => patchFilters({ clientes })}
        width="sm:w-[170px]"
      />
      <CompactMultiFilter
        label="DMS"
        allLabel="Todos los DMS"
        options={ALL_DMS}
        selected={filters.dms}
        onChange={(dms) => patchFilters({ dms })}
        width="sm:w-[130px]"
      />
      <CompactMultiFilter
        label="Calificación"
        allLabel="Todas las calificaciones"
        options={SCORE_VALUES}
        selected={filters.calificaciones}
        onChange={(calificaciones) => patchFilters({ calificaciones })}
        width="sm:w-[160px]"
      />
      <CompactSelect
        label="Cubos"
        value={filters.cubos}
        onChange={(value) => patchFilters({ cubos: value as CubesMode })}
        width="sm:w-[125px]"
      >
        <option value="calificados">Calificados</option>
        <option value="todos">Todos los cubos</option>
      </CompactSelect>
      <div className="flex flex-col gap-1 min-w-0 w-full sm:w-[140px]">
        <span className={LABEL_CLASS}>Período</span>
        <DateField label="Período" placeholder="dd/mm/aaaa" value={filters.periodo} onChange={(periodo) => patchFilters({ periodo })} />
      </div>
      <button
        type="button"
        onClick={clearFilters}
        className="min-h-[30px] inline-flex items-center px-3 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-[11.5px] font-label font-semibold text-light-title dark:text-dark-title hover:border-light-primary transition-colors whitespace-nowrap"
      >
        Limpiar filtros
      </button>
      </div>
    </div>
  );
}
