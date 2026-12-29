import { useState } from 'react';
import { ArrowDown, ArrowUp, Ban, CircleCheck, Eye, Plus } from 'lucide-react';
import { inicialesCliente } from '../data/cuentasData';
import type { AppUser, ClientAccount } from '../types';
import { CatalogoTareasView } from './CatalogoTareasView';
import { ClienteDetalleModal } from './ClienteDetalleModal';
import { NuevoClienteModal } from './NuevoClienteModal';
import { ConfirmarModal } from './ConfirmarModal';
import { filterClientes, hasCuentaFilters, type CuentasState } from './cuentasState';
import { DcaCard } from './DcaCard';
import { FOCUS_RING } from './usuarioEditStyles';

const ROW_BUTTON_CLASS = `inline-flex items-center justify-center gap-1.5 min-h-9 px-2.5 rounded-btn border font-label text-xs font-semibold whitespace-nowrap transition-colors ${FOCUS_RING}`;

// En la tabla las acciones van sin caja; en las tarjetas llevan borde para que se vean tocables.
const ACCION_CLASS = {
  detalle: {
    tabla: 'border-transparent text-light-primary dark:text-dark-primary hover:bg-light-primary/10 dark:hover:bg-dark-surface-container',
    tarjeta: 'border-light-outline-variant dark:border-dark-outline-variant text-light-title dark:text-dark-title hover:border-light-primary',
  },
  suspender: {
    tabla: 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-warning hover:bg-warning-container dark:hover:text-amber-300 dark:hover:bg-amber-950/60',
    tarjeta: 'border-warning/40 text-warning hover:bg-warning-container dark:text-amber-300 dark:hover:bg-amber-950/60',
  },
  reactivar: {
    tabla: 'border-transparent text-success hover:bg-success-container dark:text-emerald-300 dark:hover:bg-emerald-950/60',
    tarjeta: 'border-success/30 text-success hover:bg-success-container dark:text-emerald-300 dark:hover:bg-emerald-950/60',
  },
};

function Top({ top }: { top: ClientAccount['top'] }) {
  return (
    <span className={`text-xs whitespace-nowrap ${top === 1 ? 'font-bold text-light-title dark:text-dark-title' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
      Top {top}
    </span>
  );
}

/** Lo normal va discreto; solo un suspendido se resalta. */
function Estatus({ activo }: { activo: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-[13px] whitespace-nowrap ${
        activo ? '' : '-ml-2 px-2 py-0.5 rounded-pill bg-warning-container text-warning font-semibold dark:bg-amber-950/60 dark:text-amber-300'
      }`}
    >
      <span className={`w-2 h-2 rounded-full ${activo ? 'bg-success dark:bg-emerald-400' : 'bg-current'}`} aria-hidden="true" />
      {activo ? 'Activo' : 'Suspendido'}
    </span>
  );
}

function Avatar({ nombre }: { nombre: string }) {
  return (
    <span aria-hidden="true" className="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-pill bg-light-primary/10 text-light-primary dark:bg-dark-surface-container dark:text-dark-title text-[11px] font-bold">
      {inicialesCliente(nombre)}
    </span>
  );
}

/** El primer nombre y cuántos más hay; todos en el título y para lectores de pantalla. */
function Responsables({ personas }: { personas: AppUser[] }) {
  if (personas.length === 0) {
    return <span className="text-[13px] italic text-light-on-surface-variant dark:text-dark-on-surface-variant">Sin responsables</span>;
  }
  const [primera, ...otras] = personas;
  return (
    <span className="text-[13px] whitespace-nowrap" title={personas.map((p) => p.nombre).join(', ')}>
      {primera.nombre}
      {otras.length > 0 && (
        <>
          <span aria-hidden="true" className="ml-1.5 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            +{otras.length}
          </span>
          <span className="sr-only">, {otras.map((p) => p.nombre).join(', ')}</span>
        </>
      )}
    </span>
  );
}

export function CuentasView({
  clientes,
  users,
  state,
  onSaveClient,
  onCreateClient,
  onToggleClient,
  onSetTareasInactivas,
  onNotify,
}: {
  clientes: ClientAccount[];
  users: AppUser[];
  state: CuentasState;
  onSaveClient: (cliente: ClientAccount, desvinculados: string[]) => void;
  onCreateClient: (cliente: Pick<ClientAccount, 'nombre' | 'correo' | 'top' | 'activo'>) => void;
  onToggleClient: (id: string) => void;
  onSetTareasInactivas: (id: string, tareas: number[]) => void;
  onNotify: (message: string) => void;
}) {
  const [ascendente, setAscendente] = useState(true);
  const [abierto, setAbierto] = useState<string | null>(null);
  const [suspendiendo, setSuspendiendo] = useState<ClientAccount | null>(null);
  const [creando, setCreando] = useState(false);

  const enCatalogo = clientes.find((c) => c.id === state.catalogoDe);
  if (enCatalogo) {
    return <CatalogoTareasView cliente={enCatalogo} state={state} onSetInactivas={(tareas) => onSetTareasInactivas(enCatalogo.id, tareas)} onNotify={onNotify} />;
  }

  const visibles = filterClientes(clientes, state.filters).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es') * (ascendente ? 1 : -1));
  const responsablesDe = (cliente: ClientAccount) => users.filter((u) => u.cuentas?.includes(cliente.nombre));
  const detalle = clientes.find((c) => c.id === abierto);
  const SortIcon = ascendente ? ArrowUp : ArrowDown;

  const acciones = (cliente: ClientAccount, lugar: 'tabla' | 'tarjeta') => (
    <>
      <button
        type="button"
        onClick={() => setAbierto(cliente.id)}
        aria-label={`Ver detalle de ${cliente.nombre}`}
        className={`${ROW_BUTTON_CLASS} ${ACCION_CLASS.detalle[lugar]}`}
      >
        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
        Ver detalle
      </button>
      <button
        type="button"
        aria-label={`${cliente.activo ? 'Suspender' : 'Reactivar'} ${cliente.nombre}`}
        onClick={() => {
          if (cliente.activo) return setSuspendiendo(cliente);
          onToggleClient(cliente.id);
          onNotify(`${cliente.nombre} está activo otra vez.`);
        }}
        className={`${ROW_BUTTON_CLASS} min-w-28 ${ACCION_CLASS[cliente.activo ? 'suspender' : 'reactivar'][lugar]}`}
      >
        {cliente.activo ? <Ban className="w-3.5 h-3.5" aria-hidden="true" /> : <CircleCheck className="w-3.5 h-3.5" aria-hidden="true" />}
        {cliente.activo ? 'Suspender' : 'Reactivar'}
      </button>
    </>
  );

  return (
    <div className="flex flex-col gap-3">
      <div data-guia="cuentas-barra" className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <strong className="text-light-title dark:text-dark-title">
            {visibles.length === clientes.length ? clientes.length : `${visibles.length} de ${clientes.length}`} clientes
          </strong>{' '}
          · su cuenta de BITAM y las personas responsables.
        </p>
        <button
          type="button"
          onClick={() => setCreando(true)}
          className={`inline-flex items-center justify-center gap-2 min-h-[38px] px-4 rounded-btn bg-navy text-white font-label text-xs font-semibold hover:bg-navy-bright transition-colors whitespace-nowrap ${FOCUS_RING}`}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Nuevo cliente
        </button>
      </div>

      {visibles.length === 0 ? (
        <DcaCard className="p-8 flex flex-col items-center gap-2 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span>Ningún cliente coincide con los filtros.</span>
          {hasCuentaFilters(state.filters) && (
            <button type="button" onClick={state.clearFilters} className="text-xs font-semibold text-light-primary dark:text-dark-title hover:underline">
              Limpiar filtros
            </button>
          )}
        </DcaCard>
      ) : (
        <>
          <DcaCard guia="cuentas-tabla" className="hidden lg:block">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-[11px] uppercase tracking-wide font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="w-[24%] py-2.5 pl-4 pr-3" aria-sort={ascendente ? 'ascending' : 'descending'}>
                    <button type="button" onClick={() => setAscendente((v) => !v)} className="inline-flex items-center gap-1 uppercase tracking-wide font-semibold">
                      Cliente
                      <SortIcon className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="hidden xl:table-cell w-[24%] py-2.5 px-3">Cuenta BITAM</th>
                  <th className="w-[8%] py-2.5 px-3">Top</th>
                  <th className="w-[12%] py-2.5 px-3">Estatus</th>
                  <th className="w-[18%] py-2.5 px-3">Responsables</th>
                  <th className="py-2.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-sm">
                {visibles.map((cliente) => (
                  <tr key={cliente.id} className="hover:bg-light-surface-container dark:hover:bg-dark-surface-container">
                    <td className="py-2.5 pl-4 pr-3">
                      <div className="flex items-center gap-3">
                        <Avatar nombre={cliente.nombre} />
                        <div className="min-w-0">
                          <div className="font-semibold text-light-title dark:text-dark-title whitespace-nowrap">{cliente.nombre}</div>
                          <div className="xl:hidden text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{cliente.correo || 'Sin cuenta de BITAM'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="hidden xl:table-cell py-2.5 px-3 text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{cliente.correo || '—'}</td>
                    <td className="py-2.5 px-3">
                      <Top top={cliente.top} />
                    </td>
                    <td className="py-2.5 px-3">
                      <Estatus activo={cliente.activo} />
                    </td>
                    <td className="py-2.5 px-3">
                      <Responsables personas={responsablesDe(cliente)} />
                    </td>
                    <td className="py-2.5 pl-3 pr-2">
                      <div className="flex justify-end gap-1">{acciones(cliente, 'tabla')}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DcaCard>

          {/* Bajo lg la tabla no cabe: una tarjeta por cliente. */}
          <ul data-guia="cuentas-tabla" className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {visibles.map((cliente) => (
              <li key={cliente.id}>
                <DcaCard stripe={false} className="h-full p-3 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar nombre={cliente.nombre} />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-light-title dark:text-dark-title truncate">{cliente.nombre}</div>
                      <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">{cliente.correo || 'Sin cuenta de BITAM'}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Top top={cliente.top} />
                    <span className="ml-2">
                      <Estatus activo={cliente.activo} />
                    </span>
                    <span className="ml-auto">
                      <Responsables personas={responsablesDe(cliente)} />
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">{acciones(cliente, 'tarjeta')}</div>
                </DcaCard>
              </li>
            ))}
          </ul>
        </>
      )}

      {detalle && (
        <ClienteDetalleModal
          key={detalle.id}
          cliente={detalle}
          responsables={responsablesDe(detalle)}
          otrosNombres={clientes.filter((c) => c.id !== detalle.id).map((c) => c.nombre)}
          onClose={() => setAbierto(null)}
          onSave={(cliente, desvinculados) => {
            onSaveClient(cliente, desvinculados);
            setAbierto(null);
          }}
          onOpenCatalogo={() => {
            setAbierto(null);
            state.abrirCatalogo(detalle.id);
          }}
        />
      )}

      {creando && (
        <NuevoClienteModal
          nombres={clientes.map((c) => c.nombre)}
          onClose={() => setCreando(false)}
          onCreate={(cliente) => {
            onCreateClient(cliente);
            setCreando(false);
          }}
        />
      )}

      {suspendiendo && (
        <ConfirmarModal
          titulo={`Suspender ${suspendiendo.nombre}`}
          texto="No se elimina: conserva su cuenta de BITAM y sus responsables, y se puede reactivar. Mientras esté suspendido, sus tareas y cubos no cuentan en el Dashboard, Análisis Filtrado, Comparativo ni alertas."
          accion="Suspender"
          onClose={() => setSuspendiendo(null)}
          onConfirm={() => {
            onToggleClient(suspendiendo.id);
            onNotify(`${suspendiendo.nombre} quedó suspendido.`);
            setSuspendiendo(null);
          }}
        />
      )}
    </div>
  );
}
