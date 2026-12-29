import { useState } from 'react';
import { BellOff, TriangleAlert } from 'lucide-react';
import { tareasDe, type Tarea } from '../data/cuentasData';
import type { ClientAccount } from '../types';
import { ConfirmarModal } from './ConfirmarModal';
import type { CuentasState } from './cuentasState';
import { DcaCard } from './DcaCard';
import { FOCUS_RING, HELP_CLASS } from './usuarioEditStyles';

const POR_PAGINA = 15;
const BOTON = `inline-flex items-center justify-center gap-1.5 min-h-9 px-3 rounded-btn border font-label text-xs font-semibold whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS_RING}`;
const NEUTRO = 'border-light-outline-variant dark:border-dark-outline-variant text-light-title dark:text-dark-title hover:border-light-primary';

function Vigilancia({ activa, dias }: { activa: boolean; dias: number | null }) {
  return (
    <span className="inline-flex flex-col items-start gap-0.5">
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill text-xs font-semibold whitespace-nowrap ${
          activa
            ? 'bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300'
            : 'bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
        {activa ? 'Activa' : 'Desactivada'}
      </span>
      {activa && dias !== null && (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-warning dark:text-amber-300 whitespace-nowrap">
          <TriangleAlert className="w-3 h-3" aria-hidden="true" />
          Sin ejecutar hace {dias} días
        </span>
      )}
    </span>
  );
}

/** El catálogo de un cliente: una página con sus tareas y si se vigilan. Los cambios se aplican al momento. */
export function CatalogoTareasView({
  cliente,
  state,
  onSetInactivas,
  onNotify,
}: {
  cliente: ClientAccount;
  state: CuentasState;
  onSetInactivas: (tareas: number[]) => void;
  onNotify: (message: string) => void;
}) {
  const [confirmando, setConfirmando] = useState(false);
  const tareas = tareasDe(cliente);
  const inactivas = cliente.tareasInactivas;
  const esActiva = (tarea: Tarea) => !inactivas.includes(tarea.id);
  const porRevisar = tareas.filter((t) => esActiva(t) && t.diasSinEjecutar !== null).length;
  const activas = tareas.filter(esActiva).length;

  const { busqueda, cubo, vigilancia } = state.tareaFilters;
  const query = busqueda.trim().toLowerCase();
  const visibles = tareas.filter(
    (t) =>
      (!query || [t.nombre, String(t.id), t.equipo, t.servidor].some((texto) => texto.toLowerCase().includes(query))) &&
      (cubo === 'Todos' || t.cubo === cubo) &&
      (vigilancia === 'todas' || (vigilancia === 'desactivadas' ? !esActiva(t) : esActiva(t) && t.diasSinEjecutar !== null)),
  );
  const paginas = Math.max(1, Math.ceil(visibles.length / POR_PAGINA));
  const pagina = Math.min(state.pagina, paginas - 1);
  const deEstaPagina = visibles.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);

  const boton = (tarea: Tarea) => {
    const activa = esActiva(tarea);
    return (
      <button
        type="button"
        aria-label={`${activa ? 'Desactivar' : 'Activar'} ${tarea.nombre}`}
        onClick={() => {
          onSetInactivas(activa ? [...inactivas, tarea.id] : inactivas.filter((id) => id !== tarea.id));
          onNotify(activa ? `Tarea ${tarea.id} desactivada.` : `Tarea ${tarea.id} activada.`);
        }}
        className={`${BOTON} ${NEUTRO} min-w-24`}
      >
        {activa ? 'Desactivar' : 'Activar'}
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <strong className="text-light-title dark:text-dark-title">
            {visibles.length === tareas.length ? tareas.length : `${visibles.length} de ${tareas.length}`} tareas de {cliente.nombre}
          </strong>{' '}
          · una tarea desactivada ya no cuenta como detenida.
        </p>
        {activas > 0 && (
          <button type="button" onClick={() => setConfirmando(true)} className={`${BOTON} border-error/30 text-error hover:bg-error-container dark:text-rose-300 dark:hover:bg-rose-950/60`}>
            <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
            Desactivar todas
          </button>
        )}
      </div>

      {porRevisar > 0 && (
        <p className={HELP_CLASS}>
          <strong className="text-warning dark:text-amber-300">
            {porRevisar === 1 ? 'Hay 1 tarea por revisar.' : `Hay ${porRevisar} tareas por revisar.`}
          </strong>{' '}
          Si ya no deben vigilarse, desactívalas: no se borra nada.
        </p>
      )}

      {visibles.length === 0 ? (
        <DcaCard className="p-8 flex flex-col items-center gap-2 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span>{tareas.length === 0 ? 'Este cliente aún no tiene tareas guardadas.' : 'Ninguna tarea coincide con los filtros.'}</span>
          {tareas.length > 0 && (
            <button type="button" onClick={state.clearTareaFilters} className="text-xs font-semibold text-light-primary dark:text-dark-title hover:underline">
              Limpiar filtros
            </button>
          )}
        </DcaCard>
      ) : (
        <>
          <DcaCard className="hidden lg:block">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-[11px] uppercase tracking-wide font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2.5 pl-4 pr-3">Tarea</th>
                  <th className="py-2.5 px-3">Cubo</th>
                  <th className="hidden xl:table-cell py-2.5 px-3">Empresa</th>
                  <th className="hidden xl:table-cell py-2.5 px-3">Servidor</th>
                  <th className="py-2.5 px-3">Última ejecución</th>
                  <th className="py-2.5 px-3">Vigilancia</th>
                  <th className="py-2.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-xs">
                {deEstaPagina.map((tarea) => (
                  <tr key={tarea.id} className="hover:bg-light-surface-container dark:hover:bg-dark-surface-container">
                    <td className="py-2 pl-4 pr-3">
                      <div className="text-[13px] font-semibold text-light-title dark:text-dark-title">{tarea.nombre}</div>
                      <div className={`${HELP_CLASS} font-mono text-[11px]`}>
                        ID {tarea.id} · {tarea.equipo}
                      </div>
                    </td>
                    <td className="py-2 px-3">{tarea.cubo}</td>
                    <td className="hidden xl:table-cell py-2 px-3">{tarea.empresa}</td>
                    <td className="hidden xl:table-cell py-2 px-3">
                      <div className="font-mono whitespace-nowrap">{tarea.servidor}</div>
                      <div className={`${HELP_CLASS} text-[11px]`}>DMS {tarea.dms}</div>
                    </td>
                    <td className="py-2 px-3">
                      <div className="font-mono whitespace-nowrap">{tarea.ultima}</div>
                      <div className={`${HELP_CLASS} font-mono text-[11px] whitespace-nowrap`}>Primera: {tarea.primera}</div>
                    </td>
                    <td className="py-2 px-3">
                      <Vigilancia activa={esActiva(tarea)} dias={tarea.diasSinEjecutar} />
                    </td>
                    <td className="py-2 px-4 text-right">{boton(tarea)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DcaCard>

          <ul className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {deEstaPagina.map((tarea) => (
              <li key={tarea.id}>
                <DcaCard stripe={false} className="h-full p-3 flex flex-col gap-2">
                  <div>
                    <div className="text-sm font-semibold text-light-title dark:text-dark-title">{tarea.nombre}</div>
                    <div className={`${HELP_CLASS} font-mono text-[11px] break-all`}>
                      ID {tarea.id} · {tarea.equipo}
                    </div>
                  </div>
                  <div className={HELP_CLASS}>
                    Última: <span className="font-mono">{tarea.ultima}</span>
                  </div>
                  <div className="mt-auto flex items-end justify-between gap-2">
                    <Vigilancia activa={esActiva(tarea)} dias={tarea.diasSinEjecutar} />
                    {boton(tarea)}
                  </div>
                </DcaCard>
              </li>
            ))}
          </ul>

          {paginas > 1 && (
            <nav aria-label="Paginación de tareas" className="flex items-center justify-between gap-2">
              <p className={HELP_CLASS} aria-live="polite">
                {pagina * POR_PAGINA + 1}–{pagina * POR_PAGINA + deEstaPagina.length} de {visibles.length}
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => state.setPagina(pagina - 1)} disabled={pagina === 0} className={`${BOTON} ${NEUTRO}`}>
                  Anterior
                </button>
                <button type="button" onClick={() => state.setPagina(pagina + 1)} disabled={pagina === paginas - 1} className={`${BOTON} ${NEUTRO}`}>
                  Siguiente
                </button>
              </div>
            </nav>
          )}
        </>
      )}

      {confirmando && (
        <ConfirmarModal
          titulo="Desactivar todas las tareas"
          texto={`Las ${activas} tareas activas de ${cliente.nombre} dejarán de vigilarse y no contarán como detenidas. No se borra nada y puedes reactivarlas una por una.`}
          accion="Desactivar todas"
          onClose={() => setConfirmando(false)}
          onConfirm={() => {
            onSetInactivas(tareas.map((t) => t.id));
            onNotify(`Tareas de ${cliente.nombre} desactivadas.`);
            setConfirmando(false);
          }}
        />
      )}
    </div>
  );
}
