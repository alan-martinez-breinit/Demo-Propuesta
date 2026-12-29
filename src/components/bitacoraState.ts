import { useState } from 'react';
import { DIAS_TENDENCIA, HOY, PRIMER_DIA, sumarDias, type Evento, type Registro } from '../data/bitacoraData';

export interface BitacoraFiltros {
  desde: string;
  hasta: string;
  /** Vacío = todos. */
  eventos: Evento[];
  empleados: string[];
}

const SIN_FILTROS: BitacoraFiltros = { desde: '', hasta: '', eventos: [], empleados: [] };

export const hayFiltrosBitacora = (f: BitacoraFiltros) => Boolean(f.desde || f.hasta || f.eventos.length || f.empleados.length);

/** Sin fechas la Bitácora muestra hoy. */
export function rangoDe(f: BitacoraFiltros) {
  if (!f.desde && !f.hasta) return { desde: HOY, hasta: HOY };
  return { desde: f.desde || PRIMER_DIA, hasta: f.hasta || HOY };
}

/** La tendencia, sin fechas, suma los 14 días anteriores. */
export const rangoTendencia = (f: BitacoraFiltros) => (!f.desde && !f.hasta ? { desde: sumarDias(HOY, -DIAS_TENDENCIA), hasta: HOY } : rangoDe(f));

export function filtrarRegistros(registros: Registro[], f: BitacoraFiltros, rango = rangoDe(f)): Registro[] {
  return registros.filter((r) => {
    const dia = r.momento.slice(0, 10);
    return (
      dia >= rango.desde &&
      dia <= rango.hasta &&
      (f.eventos.length === 0 || f.eventos.includes(r.evento)) &&
      (f.empleados.length === 0 || f.empleados.includes(r.usuarioId))
    );
  });
}

export function useBitacoraState() {
  const [filters, setFilters] = useState<BitacoraFiltros>(SIN_FILTROS);
  const [pagina, setPagina] = useState(0);
  const [porPagina, setPorPagina] = useState(25);

  return {
    filters,
    patchFilters: (patch: Partial<BitacoraFiltros>) => {
      setPagina(0);
      setFilters((prev) => ({ ...prev, ...patch }));
    },
    clearFilters: () => {
      setPagina(0);
      setFilters(SIN_FILTROS);
    },
    pagina,
    setPagina,
    porPagina,
    setPorPagina: (filas: number) => {
      setPagina(0);
      setPorPagina(filas);
    },
  };
}

export type BitacoraState = ReturnType<typeof useBitacoraState>;
