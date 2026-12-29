import { useState } from 'react';
import { CircleCheck, Clock, Search, WifiOff } from 'lucide-react';
import { haceTexto, momentoTexto, type GrupoPresencia, type Persona } from '../data/bitacoraData';
import { inicialesCliente } from '../data/cuentasData';
import { DcaCard } from './DcaCard';
import { EncabezadoModal, ModalBase } from './modalShared';
import { FOCUS_RING, HELP_CLASS, INPUT_CLASS } from './usuarioEditStyles';

const GRUPOS = [
  { id: 'conectados', nombre: 'Conectados ahora', criterio: 'Actividad en los últimos 15 min', Icono: CircleCheck, color: 'text-success dark:text-emerald-300', barra: 'bg-success dark:bg-emerald-400' },
  { id: 'recientes', nombre: 'Hace un momento', criterio: 'Se movieron hace 1 h o menos', Icono: Clock, color: 'text-warning dark:text-amber-300', barra: 'bg-warning dark:bg-amber-400' },
  { id: 'sin', nombre: 'Sin conexión reciente', criterio: 'Sin movimientos en la última hora', Icono: WifiOff, color: 'text-light-on-surface-variant dark:text-dark-on-surface-variant', barra: 'bg-slate-400' },
] as const;

function estatusDe(grupo: GrupoPresencia, persona: Persona) {
  if (grupo === 'conectados') return 'En línea';
  if (!persona.ultimo) return 'Sin registros';
  if (persona.ultimo.evento === 'logout') return 'Cerró sesión';
  return 'Inactivo';
}

function GrupoModal({ grupo, personas, onClose }: { grupo: (typeof GRUPOS)[number]; personas: Persona[]; onClose: () => void }) {
  const [busqueda, setBusqueda] = useState('');
  const query = busqueda.trim().toLowerCase();
  const visibles = personas.filter((p) => p.usuario.nombre.toLowerCase().includes(query));
  return (
    <ModalBase tituloId="presencia-titulo" onEscape={onClose} className="w-[min(34rem,calc(100vw-1rem))] max-h-[calc(100dvh-1rem)]">
      <div className="flex flex-col max-h-[calc(100dvh-1rem)]">
        <EncabezadoModal tituloId="presencia-titulo" titulo={`${grupo.nombre} (${personas.length})`} resumen={grupo.criterio} iniciales={String(personas.length)} onClose={onClose} />
        <div className="px-4 sm:px-6 py-3 flex flex-col gap-3 overflow-y-auto">
          {personas.length > 4 && (
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant pointer-events-none" aria-hidden="true" />
              <input type="search" aria-label="Buscar usuario por nombre" placeholder="Buscar usuario..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className={`${INPUT_CLASS} pl-9`} />
            </div>
          )}
          {visibles.length === 0 ? (
            <p className={`${HELP_CLASS} py-8 text-center`}>{query ? 'Ningún usuario con ese nombre.' : 'Nadie en este grupo por ahora.'}</p>
          ) : (
            <ul className="flex flex-col divide-y divide-light-outline dark:divide-dark-outline rounded-input border border-light-outline dark:border-dark-outline">
              {visibles.map((persona) => (
                <li key={persona.usuario.id} className="flex items-center gap-3 px-3 py-2.5">
                  <span aria-hidden="true" className="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-pill bg-light-surface-container dark:bg-dark-surface-container text-[11px] font-bold">
                    {inicialesCliente(persona.usuario.nombre)}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-light-title dark:text-dark-title truncate">{persona.usuario.nombre}</span>
                    <span className={HELP_CLASS}>{estatusDe(grupo.id, persona)}</span>
                  </span>
                  <span className="text-right">
                    <span className="block text-xs font-semibold text-light-title dark:text-dark-title whitespace-nowrap">{persona.ultimo ? haceTexto(persona.ultimo.momento) : '—'}</span>
                    {persona.ultimo && <span className={`${HELP_CLASS} whitespace-nowrap`}>{momentoTexto(persona.ultimo.momento)}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ModalBase>
  );
}

/** Quién está conectado. No depende de los filtros. */
export function BitacoraPresencia({ presencia }: { presencia: Record<GrupoPresencia, Persona[]> }) {
  const [abierto, setAbierto] = useState<GrupoPresencia | null>(null);
  const total = GRUPOS.reduce((suma, g) => suma + presencia[g.id].length, 0);
  const grupo = GRUPOS.find((g) => g.id === abierto);

  return (
    <DcaCard className="p-3.5 sm:p-4 flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="font-title text-sm font-bold text-light-title dark:text-dark-title">
          Conexiones en este momento
          <span className="ml-2 inline-block px-2 py-px rounded-pill bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300 text-[11px] font-semibold">
            {presencia.conectados.length} de {total} activos
          </span>
        </h2>
        <p className={HELP_CLASS}>Última lectura: 15:48 · no cambia con los filtros</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {GRUPOS.map(({ id, nombre, criterio, Icono, color, barra }) => {
          const cuantos = presencia[id].length;
          const porcentaje = total ? Math.round((cuantos / total) * 100) : 0;
          return (
            <button
              key={id}
              type="button"
              aria-haspopup="dialog"
              onClick={() => setAbierto(id)}
              className={`flex flex-col gap-1.5 p-3 rounded-input border border-light-outline dark:border-dark-outline text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${FOCUS_RING}`}
            >
              <span className="flex items-center gap-2">
                <Icono className={`w-4 h-4 shrink-0 ${color}`} aria-hidden="true" />
                <span className="text-[13px] font-semibold text-light-title dark:text-dark-title">{nombre}</span>
                <span className="ml-auto text-lg font-bold leading-none text-light-title dark:text-dark-title">{cuantos}</span>
              </span>
              <span className={HELP_CLASS}>{criterio}</span>
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="flex-1 h-1.5 rounded-pill bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                  <span className={`block h-full rounded-pill ${barra}`} style={{ width: `${porcentaje}%` }} />
                </span>
                <span className="text-[11px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">{porcentaje}%</span>
              </span>
              <span className="sr-only">Ver quiénes son</span>
            </button>
          );
        })}
      </div>
      {grupo && <GrupoModal grupo={grupo} personas={presencia[grupo.id]} onClose={() => setAbierto(null)} />}
    </DcaCard>
  );
}
