import { useState } from 'react';
import type { AccessRequest, FeedbackReport, FeedbackType } from '../types';

export type SeccionReportes = 'feedback' | 'acceso';
export type EstatusAcceso = 'nueva' | 'atendida';

export interface ReportesFiltros {
  busqueda: string;
  /** Vacío = todos. */
  tipos: FeedbackType[];
  modulos: string[];
  acceso: EstatusAcceso[];
}

const SIN_FILTROS: ReportesFiltros = { busqueda: '', tipos: [], modulos: [], acceso: [] };

export const hayFiltrosReportes = (f: ReportesFiltros, seccion: SeccionReportes) =>
  Boolean(f.busqueda || (seccion === 'feedback' ? f.tipos.length || f.modulos.length : f.acceso.length));

export function filtrarFeedback(reportes: FeedbackReport[], f: ReportesFiltros): FeedbackReport[] {
  const texto = f.busqueda.trim().toLowerCase();
  return reportes.filter(
    (r) =>
      (!texto || `#${r.id} ${r.detalle} ${r.usuario} ${r.modulo}`.toLowerCase().includes(texto)) &&
      (f.tipos.length === 0 || f.tipos.includes(r.tipo)) &&
      (f.modulos.length === 0 || f.modulos.includes(r.modulo)),
  );
}

export function filtrarSolicitudes(solicitudes: AccessRequest[], f: ReportesFiltros): AccessRequest[] {
  const texto = f.busqueda.trim().toLowerCase();
  return solicitudes.filter(
    (s) =>
      (!texto || `${s.usuario} ${s.correo} ${s.mensaje}`.toLowerCase().includes(texto)) &&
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
    /** La búsqueda es de cada sección: al cambiar se limpia. */
    setSeccion: (siguiente: SeccionReportes) => {
      setFilters(SIN_FILTROS);
      setSeccion(siguiente);
    },
  };
}

export type ReportesState = ReturnType<typeof useReportesState>;
