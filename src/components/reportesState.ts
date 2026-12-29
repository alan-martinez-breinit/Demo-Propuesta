import { useState } from 'react';
import type { AccessRequest, FeedbackReport, FeedbackType } from '../types';

export type SeccionReportes = 'feedback' | 'acceso';
export type EstatusAcceso = 'nueva' | 'atendida';

export interface ReportesFiltros {
  /** Correos; vacío = todos. */
  usuarios: string[];
  /** Vacío = todos. */
  tipos: FeedbackType[];
  modulos: string[];
  acceso: EstatusAcceso[];
}

const SIN_FILTROS: ReportesFiltros = { usuarios: [], tipos: [], modulos: [], acceso: [] };

export const hayFiltrosReportes = (f: ReportesFiltros, seccion: SeccionReportes) =>
  Boolean(f.usuarios.length || (seccion === 'feedback' ? f.tipos.length || f.modulos.length : f.acceso.length));

export function filtrarFeedback(reportes: FeedbackReport[], f: ReportesFiltros): FeedbackReport[] {
  return reportes.filter(
    (r) =>
      (f.usuarios.length === 0 || f.usuarios.includes(r.correo)) &&
      (f.tipos.length === 0 || f.tipos.includes(r.tipo)) &&
      (f.modulos.length === 0 || f.modulos.includes(r.modulo)),
  );
}

export function filtrarSolicitudes(solicitudes: AccessRequest[], f: ReportesFiltros): AccessRequest[] {
  return solicitudes.filter(
    (s) =>
      (f.usuarios.length === 0 || f.usuarios.includes(s.correo)) &&
      (f.acceso.length === 0 || f.acceso.includes(s.atendidaEn ? 'atendida' : 'nueva')),
  );
}

export function useReportesState() {
  const [filters, setFilters] = useState<ReportesFiltros>(SIN_FILTROS);
  const [seccion, setSeccion] = useState<SeccionReportes>('feedback');
  return {
    filters,
    patchFilters: (patch: Partial<ReportesFiltros>) => setFilters((prev) => ({ ...prev, ...patch })),
    clearFilters: () => setFilters(SIN_FILTROS),
    seccion,
    /** Los filtros son de cada sección: al cambiar se limpian. */
    setSeccion: (siguiente: SeccionReportes) => {
      setFilters(SIN_FILTROS);
      setSeccion(siguiente);
    },
  };
}

export type ReportesState = ReturnType<typeof useReportesState>;
