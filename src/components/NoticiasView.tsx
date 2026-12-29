import { useState } from 'react';
import { CalendarRange, LayoutGrid, Megaphone, Plus } from 'lucide-react';
import { estadoDe } from '../data/noticiasData';
import type { AppUser, NewsItem } from '../types';
import { ConfirmarModal } from './ConfirmarModal';
import { DcaCard } from './DcaCard';
import { NoticiaEditorModal } from './NoticiaEditorModal';
import { NoticiasCalendario } from './NoticiasCalendario';
import { filtrarNoticias, hayFiltrosNoticias, type NoticiasState } from './noticiasState';
import { NoticiaFila, NoticiaTarjeta } from './NoticiaTarjeta';
import { FOCUS_RING, PRIMARY_BUTTON_CLASS } from './usuarioEditStyles';

const VISTAS = [
  { id: 'tarjetas', nombre: 'Tarjetas', Icono: LayoutGrid },
  { id: 'calendario', nombre: 'Calendario', Icono: CalendarRange },
] as const;

export function NoticiasView({
  noticias,
  usuarios,
  state,
  onSave,
  onToggle,
  onDelete,
}: {
  noticias: NewsItem[];
  usuarios: AppUser[];
  state: NoticiasState;
  /** Sin id = nueva. */
  onSave: (campos: Omit<NewsItem, 'id'>, id?: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  // undefined = cerrado; null = una nueva.
  const [editando, setEditando] = useState<NewsItem | null | undefined>(undefined);
  const [borrando, setBorrando] = useState<NewsItem | null>(null);
  const visibles = filtrarNoticias(noticias, state.filters);
  const enPantalla = noticias.filter((n) => estadoDe(n) === 'vigente').length;
  // Primero lo que se ve hoy y luego lo que viene; lo anterior va aparte, en lista.
  const actuales = [...visibles.filter((n) => estadoDe(n) === 'vigente'), ...visibles.filter((n) => estadoDe(n) === 'programada')];
  const anteriores = visibles.filter((n) => estadoDe(n) === 'vencida' || estadoDe(n) === 'apagada');
  const acciones = (noticia: NewsItem) => ({
    noticia,
    usuarios,
    onEditar: () => setEditando(noticia),
    onBorrar: () => setBorrando(noticia),
    onAlternar: () => onToggle(noticia.id),
  });
  const titulo = (texto: string, cuantas: number) => (
    <h2 className="flex items-center gap-2 font-title text-sm font-bold text-light-title dark:text-dark-title">
      {texto}
      <span className="px-2 rounded-pill bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline text-[11px] tabular-nums">{cuantas}</span>
    </h2>
  );

  return (
    <div className="flex flex-col gap-3">
      <div data-guia="noticias-barra" className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <strong className="text-light-title dark:text-dark-title">
            {visibles.length === noticias.length ? noticias.length : `${visibles.length} de ${noticias.length}`} noticias
          </strong>{' '}
          · {enPantalla} en pantalla hoy. Solo las administra el superadministrador.
        </p>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div role="group" aria-label="Cómo ver las noticias" className="flex flex-1 sm:flex-none p-0.5 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface">
            {VISTAS.map(({ id, nombre, Icono }) => (
              <button
                key={id}
                type="button"
                aria-pressed={state.vista === id}
                onClick={() => state.setVista(id)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 min-h-8 max-md:min-h-10 px-3 rounded-[0.3rem] text-xs font-semibold ${FOCUS_RING} ${state.vista === id ? 'bg-navy text-white' : 'text-light-title dark:text-dark-title'}`}
              >
                <Icono className="w-3.5 h-3.5" aria-hidden="true" />
                {nombre}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setEditando(null)} className={`inline-flex flex-1 sm:flex-none items-center justify-center gap-2 min-h-[38px] max-md:min-h-11 px-4 rounded-btn bg-navy text-white font-label text-xs font-semibold hover:bg-navy-bright transition-colors whitespace-nowrap ${FOCUS_RING}`}>
            <Plus className="w-4 h-4" aria-hidden="true" />
            Nueva noticia
          </button>
        </div>
      </div>

      {visibles.length === 0 ? (
        <DcaCard className="p-10 flex flex-col items-center gap-3 text-center">
          <Megaphone className="w-8 h-8 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {noticias.length === 0 ? 'Todavía no hay noticias. Por ejemplo: «El 23 de diciembre el sistema estará en modo suspendido».' : 'Ninguna noticia coincide con los filtros.'}
          </p>
          {hayFiltrosNoticias(state.filters) && noticias.length > 0 ? (
            <button type="button" onClick={state.clearFilters} className="text-xs font-semibold text-light-primary dark:text-dark-title hover:underline">
              Limpiar filtros
            </button>
          ) : (
            <button type="button" onClick={() => setEditando(null)} className={PRIMARY_BUTTON_CLASS}>
              Nueva noticia
            </button>
          )}
        </DcaCard>
      ) : state.vista === 'calendario' ? (
        <NoticiasCalendario noticias={[...visibles].sort((a, b) => a.desde.localeCompare(b.desde) || a.hasta.localeCompare(b.hasta))} onEditar={setEditando} />
      ) : (
        <>
          {actuales.length > 0 && (
            <section data-guia="noticias-activas" aria-label="En pantalla y programadas" className="flex flex-col gap-2">
              {titulo('En pantalla y programadas', actuales.length)}
              <ul className="flex flex-wrap gap-3">
                {actuales.map((noticia) => (
                  <li key={noticia.id} className="flex-[1_1_21rem] min-w-0">
                    <NoticiaTarjeta {...acciones(noticia)} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {anteriores.length > 0 && (
            <section aria-label="Anteriores" className="flex flex-col gap-2">
              {titulo('Anteriores', anteriores.length)}
              <DcaCard stripe={false}>
                <ul className="divide-y divide-light-outline dark:divide-dark-outline">
                  {anteriores.map((noticia) => (
                    <NoticiaFila key={noticia.id} {...acciones(noticia)} />
                  ))}
                </ul>
              </DcaCard>
            </section>
          )}
        </>
      )}

      {editando !== undefined && (
        <NoticiaEditorModal
          noticia={editando}
          usuarios={usuarios}
          onClose={() => setEditando(undefined)}
          onSave={(campos) => {
            onSave(campos, editando?.id);
            setEditando(undefined);
          }}
        />
      )}
      {borrando && (
        <ConfirmarModal
          titulo="¿Borrar la noticia?"
          texto={`«${borrando.titulo}» se quitará para todos y no se puede deshacer. Si solo quieres que deje de salir, apágala.`}
          accion="Borrar"
          peligro
          onClose={() => setBorrando(null)}
          onConfirm={() => {
            onDelete(borrando.id);
            setBorrando(null);
          }}
        />
      )}
    </div>
  );
}
