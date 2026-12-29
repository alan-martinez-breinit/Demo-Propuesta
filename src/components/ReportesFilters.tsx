import { Search } from 'lucide-react';
import { TIPOS_REPORTE } from '../data/reportesData';
import type { FeedbackReport, FeedbackType } from '../types';
import { BarraFiltros } from './BarraFiltros';
import { CompactMultiFilter, CONTROL_CLASS, LABEL_CLASS } from './EvaluacionCargaFilters';
import { hayFiltrosReportes, type EstatusAcceso, type ReportesState, type SeccionReportes } from './reportesState';

const ESTATUS_ACCESO: Record<EstatusAcceso, string> = { nueva: 'Nuevas', atendida: 'Atendidas' };

/** Filtros de Reportes, para el topbar; cambian según la sección. */
export function ReportesFilters({ state, seccion, reportes }: { state: ReportesState; seccion: SeccionReportes; reportes: FeedbackReport[] }) {
  const { filters, patchFilters, clearFilters } = state;
  const tipos = Object.keys(TIPOS_REPORTE) as FeedbackType[];
  const acceso = Object.keys(ESTATUS_ACCESO) as EstatusAcceso[];
  const modulos = [...new Set(reportes.map((r) => r.modulo))].sort((a, b) => a.localeCompare(b, 'es'));
  return (
    <BarraFiltros
      principal={
        <label className="flex flex-col gap-1">
          <span className={LABEL_CLASS}>Buscar</span>
          <span className="relative block">
            <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-light-on-surface-variant pointer-events-none" aria-hidden="true" />
            <input
              type="search"
              placeholder={seccion === 'feedback' ? 'Texto, usuario o número' : 'Usuario, correo o mensaje'}
              value={filters.busqueda}
              onChange={(e) => patchFilters({ busqueda: e.target.value })}
              className={`${CONTROL_CLASS} pl-7`}
            />
          </span>
        </label>
      }
      usados={(seccion === 'feedback' ? [filters.tipos.length, filters.modulos.length] : [filters.acceso.length]).filter(Boolean).length}
      hayFiltros={hayFiltrosReportes(filters, seccion)}
      onLimpiar={clearFilters}
    >
      {seccion === 'feedback' ? (
        <>
          <CompactMultiFilter
            label="Tipo"
            allLabel="Todos"
            options={tipos.map((t) => TIPOS_REPORTE[t])}
            selected={filters.tipos.map((t) => TIPOS_REPORTE[t])}
            onChange={(nombres) => patchFilters({ tipos: tipos.filter((t) => nombres.includes(TIPOS_REPORTE[t])) })}
            width="sm:w-44"
          />
          <CompactMultiFilter
            label="Módulo"
            allLabel="Todos"
            options={modulos}
            selected={filters.modulos}
            onChange={(elegidos) => patchFilters({ modulos: elegidos })}
            width="sm:w-44"
          />
        </>
      ) : (
        <CompactMultiFilter
          label="Estatus"
          allLabel="Todas"
          options={acceso.map((e) => ESTATUS_ACCESO[e])}
          selected={filters.acceso.map((e) => ESTATUS_ACCESO[e])}
          onChange={(nombres) => patchFilters({ acceso: acceso.filter((e) => nombres.includes(ESTATUS_ACCESO[e])) })}
          width="sm:w-40"
        />
      )}
    </BarraFiltros>
  );
}
