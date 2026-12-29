import { TIPOS_REPORTE } from '../data/reportesData';
import type { AccessRequest, FeedbackReport, FeedbackType } from '../types';
import { BarraFiltros } from './BarraFiltros';
import { CompactMultiFilter } from './EvaluacionCargaFilters';
import { hayFiltrosReportes, type EstatusAcceso, type ReportesState, type SeccionReportes } from './reportesState';

const ESTATUS_ACCESO: Record<EstatusAcceso, string> = { nueva: 'Nuevas', atendida: 'Atendidas' };

/** Filtros de Reportes, para el topbar; cambian según la sección. */
export function ReportesFilters({
  state,
  seccion,
  reportes,
  solicitudes,
}: {
  state: ReportesState;
  seccion: SeccionReportes;
  reportes: FeedbackReport[];
  solicitudes: AccessRequest[];
}) {
  const { filters, patchFilters, clearFilters } = state;
  const tipos = Object.keys(TIPOS_REPORTE) as FeedbackType[];
  const acceso = Object.keys(ESTATUS_ACCESO) as EstatusAcceso[];
  const modulos = [...new Set(reportes.map((r) => r.modulo))].sort((a, b) => a.localeCompare(b, 'es'));
  // Quienes aparecen en la sección que se está viendo; el filtro guarda correos.
  const correos = new Map((seccion === 'feedback' ? reportes : solicitudes).map((r) => [r.usuario, r.correo]));
  const nombres = [...correos.keys()].sort((a, b) => a.localeCompare(b, 'es'));
  return (
    <BarraFiltros
      principal={
        <CompactMultiFilter
          label="Usuario"
          allLabel="Todos los usuarios"
          options={nombres}
          selected={nombres.filter((nombre) => filters.usuarios.includes(correos.get(nombre) ?? ''))}
          onChange={(elegidos) => patchFilters({ usuarios: elegidos.flatMap((nombre) => correos.get(nombre) ?? []) })}
          searchPlaceholder="Buscar usuario o correo"
          searchText={(nombre) => `${nombre} ${correos.get(nombre) ?? ''}`}
          width=""
        />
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
