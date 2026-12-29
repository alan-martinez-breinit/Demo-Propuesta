import { useState } from 'react';

export type CubesMode = 'calificados' | 'todos';

export interface EvaluacionFilters {
  responsable: string;
  clientes: string[];
  dms: string[];
  calificaciones: string[];
  cubos: CubesMode;
  periodo: string;
}

/** El DMS de un cubo que se abrió para ver sus servidores. */
export interface OpenDms {
  cube: string;
  dms: string;
}

const INITIAL_FILTERS: EvaluacionFilters = {
  responsable: 'Todos',
  clientes: [],
  dms: [],
  calificaciones: [],
  cubos: 'calificados',
  periodo: '',
};

/** Estado de «Evaluación de Carga»: lo comparten los filtros del topbar y la pantalla. */
export function useEvaluacionCargaState() {
  const [filters, setFilters] = useState<EvaluacionFilters>(INITIAL_FILTERS);
  const [openClient, setOpenClient] = useState<string | null>(null);
  const [openDms, setOpenDms] = useState<OpenDms | null>(null);

  function patchFilters(patch: Partial<EvaluacionFilters>) {
    // Si el filtro Cliente deja fuera al cliente abierto, se vuelve a la lista: la miga no puede mostrar otro cliente.
    if (patch.clientes && openClient && patch.clientes.length > 0 && !patch.clientes.includes(openClient)) {
      setOpenClient(null);
      setOpenDms(null);
    }
    setFilters((current) => ({ ...current, ...patch }));
  }

  function clearFilters() {
    setFilters(INITIAL_FILTERS);
    setOpenClient(null);
    setOpenDms(null);
  }

  // «Ver cubos»: el cliente queda en el filtro y la calificación (que es del nivel de clientes) se quita.
  function openClientDetail(name: string) {
    setOpenClient(name);
    setOpenDms(null);
    setFilters((current) => ({ ...current, clientes: [name], calificaciones: [] }));
  }

  function goToClients() {
    setOpenClient(null);
    setOpenDms(null);
    setFilters((current) => (current.clientes.length === 1 ? { ...current, clientes: [] } : current));
  }

  // Clic en un DMS: se ven sus servidores. Volver al cliente cierra ese DMS.
  function openDmsDetail(cube: string, dms: string) {
    setOpenDms({ cube, dms });
  }

  function closeDms() {
    setOpenDms(null);
  }

  return {
    filters,
    patchFilters,
    clearFilters,
    openClient,
    openClientDetail,
    goToClients,
    openDms,
    openDmsDetail,
    closeDms,
  };
}

export type EvaluacionCargaState = ReturnType<typeof useEvaluacionCargaState>;
