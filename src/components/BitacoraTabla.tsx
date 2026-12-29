import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { esFallido, EVENTOS, momentoTexto, type Registro } from '../data/bitacoraData';
import type { BitacoraState } from './bitacoraState';
import { DcaCard } from './DcaCard';
import { FOCUS_RING, HELP_CLASS } from './usuarioEditStyles';

const BOTON = `inline-flex items-center justify-center w-9 h-9 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant text-light-title dark:text-dark-title hover:border-light-primary disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS_RING}`;
const CAMPO = `min-h-9 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-xs font-semibold text-light-title dark:text-dark-title ${FOCUS_RING}`;

/** Lo exitoso va discreto (punto verde); lo fallido se resalta con texto. */
function Evento({ registro }: { registro: Registro }) {
  const fallo = esFallido(registro.evento);
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden="true" className={`w-2 h-2 rounded-full shrink-0 ${fallo ? 'bg-error dark:bg-rose-400' : 'bg-success dark:bg-emerald-400'}`} />
      <span className={`text-[13px] font-semibold ${fallo ? 'px-2 py-0.5 -ml-1 rounded-pill bg-error-container text-error dark:bg-rose-950/60 dark:text-rose-300' : 'text-light-title dark:text-dark-title'}`}>
        {EVENTOS[registro.evento]}
      </span>
      {!fallo && <span className="sr-only">exitoso</span>}
    </span>
  );
}

function Quien({ registro, onVerHistorial }: { registro: Registro; onVerHistorial: (id: string) => void }) {
  return (
    <>
      <button type="button" onClick={() => onVerHistorial(registro.usuarioId)} title="Ver su historial" className={`block max-w-full text-left text-[13px] font-semibold text-light-title dark:text-dark-title hover:underline rounded-sm ${FOCUS_RING}`}>
        {registro.usuario}
      </button>
      <span className={HELP_CLASS}>{registro.rol}</span>
    </>
  );
}

function Paginacion({ total, state }: { total: number; state: BitacoraState }) {
  const paginas = Math.max(1, Math.ceil(total / state.porPagina));
  const pagina = Math.min(state.pagina, paginas - 1);
  const [ir, setIr] = useState(String(pagina + 1));
  useEffect(() => setIr(String(pagina + 1)), [pagina]);
  const saltar = (destino: number) => state.setPagina(Math.min(Math.max(destino, 0), paginas - 1));

  return (
    <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
      <label className={`flex items-center gap-2 ${HELP_CLASS}`}>
        Filas por página
        <select value={state.porPagina} onChange={(e) => state.setPorPagina(Number(e.target.value))} className={`${CAMPO} px-2`}>
          {[10, 25, 50].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <p className={`${HELP_CLASS} tabular-nums`} aria-live="polite">
        Mostrando{' '}
        <strong>
          {pagina * state.porPagina + 1}–{Math.min((pagina + 1) * state.porPagina, total)}
        </strong>{' '}
        de <strong>{total}</strong>
      </p>
      <nav aria-label="Paginación de la bitácora" className="flex items-center gap-1.5">
        <button type="button" aria-label="Primera página" onClick={() => saltar(0)} disabled={pagina === 0} className={BOTON}>
          <ChevronsLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <button type="button" aria-label="Página anterior" onClick={() => saltar(pagina - 1)} disabled={pagina === 0} className={BOTON}>
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <form
          className={`flex items-center gap-1.5 ${HELP_CLASS}`}
          onSubmit={(e) => {
            e.preventDefault();
            const numero = Number(ir) || 1;
            saltar(numero - 1);
            setIr(String(Math.min(Math.max(numero, 1), paginas)));
          }}
        >
          <label className="flex items-center gap-1.5">
            Página
            <input inputMode="numeric" value={ir} onChange={(e) => setIr(e.target.value.replace(/\D/g, ''))} className={`${CAMPO} w-12 text-center`} />
          </label>
          de {paginas}
          <button type="submit" className={`min-h-9 px-2.5 rounded-btn bg-navy text-white text-xs font-semibold hover:bg-navy-bright ${FOCUS_RING}`}>
            Ir
          </button>
        </form>
        <button type="button" aria-label="Página siguiente" onClick={() => saltar(pagina + 1)} disabled={pagina === paginas - 1} className={BOTON}>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
        <button type="button" aria-label="Última página" onClick={() => saltar(paginas - 1)} disabled={pagina === paginas - 1} className={BOTON}>
          <ChevronsRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}

export function BitacoraTabla({ registros, state, onVerHistorial }: { registros: Registro[]; state: BitacoraState; onVerHistorial: (id: string) => void }) {
  if (registros.length === 0) {
    return (
      <DcaCard className="p-8 flex flex-col items-center gap-2 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <span>No hay registros con estos filtros.</span>
        <button type="button" onClick={state.clearFilters} className="text-xs font-semibold text-light-primary dark:text-dark-title hover:underline">
          Limpiar filtros
        </button>
      </DcaCard>
    );
  }
  const paginas = Math.ceil(registros.length / state.porPagina);
  const pagina = Math.min(state.pagina, paginas - 1);
  const visibles = registros.slice(pagina * state.porPagina, (pagina + 1) * state.porPagina);

  return (
    <div className="flex flex-col gap-3">
      <DcaCard className="hidden lg:block">
        <table className="w-full text-left border-collapse">
          <caption className="sr-only">Registros de la bitácora</caption>
          <thead>
            <tr className="border-b border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-[11px] uppercase tracking-wide font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <th className="w-[19%] py-2.5 pl-4 pr-3">Fecha y hora</th>
              <th className="w-[18%] py-2.5 px-3">Evento</th>
              <th className="w-[19%] py-2.5 px-3">Usuario</th>
              <th className="py-2.5 px-3">Detalle</th>
              <th className="w-[18%] py-2.5 px-4">IP y navegador</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
            {visibles.map((r) => (
              <tr key={r.id} className="hover:bg-light-surface-container dark:hover:bg-dark-surface-container">
                <td className="py-2.5 pl-4 pr-3 text-xs tabular-nums whitespace-nowrap">{momentoTexto(r.momento)}</td>
                <td className="py-2.5 px-3">
                  <Evento registro={r} />
                </td>
                <td className="py-2.5 px-3">
                  <Quien registro={r} onVerHistorial={onVerHistorial} />
                </td>
                <td className="py-2.5 px-3 text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{r.detalle || '—'}</td>
                <td className="py-2.5 px-4">
                  <span className="block font-mono text-xs text-light-title dark:text-dark-title">{r.ip}</span>
                  <span className={`${HELP_CLASS} whitespace-nowrap`}>{r.navegador}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DcaCard>

      <ul className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {visibles.map((r) => (
          <li key={r.id}>
            <DcaCard stripe={false} className="h-full p-3 flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Evento registro={r} />
                <span className={`${HELP_CLASS} tabular-nums`}>{momentoTexto(r.momento)}</span>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-2">
                <Quien registro={r} onVerHistorial={onVerHistorial} />
              </div>
              {r.detalle && <p className="text-xs">{r.detalle}</p>}
              <p className={`${HELP_CLASS} mt-auto`}>
                <span className="font-mono">{r.ip}</span> · {r.navegador}
              </p>
            </DcaCard>
          </li>
        ))}
      </ul>

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2">
        <p className={HELP_CLASS}>Incluye la IP y el navegador de cada acción.</p>
        <Paginacion total={registros.length} state={state} />
      </div>
    </div>
  );
}
