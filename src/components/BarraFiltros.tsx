import React, { useId, useState } from 'react';
import { ChevronDown, FunnelX, SlidersHorizontal } from 'lucide-react';

/** Filtros para el topbar: el primer control siempre se ve; los demás se pliegan en el teléfono. */
export function BarraFiltros({
  principal,
  usados,
  hayFiltros,
  onLimpiar,
  anchoPrincipal = 'md:w-64',
  children,
}: {
  principal: React.ReactNode;
  anchoPrincipal?: string;
  usados: number;
  hayFiltros: boolean;
  onLimpiar: () => void;
  children: React.ReactNode;
}) {
  const [abierto, setAbierto] = useState(false);
  const id = useId();
  return (
    <div className="flex flex-col md:flex-row md:flex-wrap md:items-end gap-2 w-full xl:w-auto">
      <div className="flex items-end gap-2">
        <div className={`flex-1 min-w-0 md:flex-none ${anchoPrincipal}`}>{principal}</div>
        <button
          type="button"
          aria-expanded={abierto}
          aria-controls={id}
          onClick={() => setAbierto((valor) => !valor)}
          className="md:hidden inline-flex items-center gap-1.5 min-h-[30px] px-2.5 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-light-title dark:text-dark-title"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Filtros{usados > 0 ? ` (${usados})` : ''}</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${abierto ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div id={id} className={`${abierto ? 'flex' : 'hidden'} md:contents flex-wrap items-end gap-2`}>
        {children}
        <button
          type="button"
          onClick={onLimpiar}
          disabled={!hayFiltros}
          className="min-h-[30px] inline-flex items-center gap-1.5 px-3 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-[11.5px] font-label font-semibold text-light-title dark:text-dark-title hover:border-light-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <FunnelX className="w-3.5 h-3.5" aria-hidden="true" />
          Limpiar filtros
        </button>
      </div>
    </div>
  );
}
