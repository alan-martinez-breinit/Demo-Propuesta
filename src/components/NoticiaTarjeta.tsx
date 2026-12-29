import { CalendarDays, CircleCheck, Clock, History, Pencil, PowerOff, Trash2, Users } from 'lucide-react';
import { inicialesCliente } from '../data/cuentasData';
import { audienciaTexto, destinatariosDe, ESTADOS, estadoDe, paraTodos, rangoTexto, TIPOS, vigenciaDe, type EstadoNoticia } from '../data/noticiasData';
import type { AppUser, NewsItem } from '../types';
import { DcaCard } from './DcaCard';
import { ESTILO_TIPO } from './noticiaEstilos';
import { FOCUS_RING, HELP_CLASS } from './usuarioEditStyles';

const ESTADO_MARCA: Record<EstadoNoticia, { Icono: typeof Clock; clase: string }> = {
  vigente: { Icono: CircleCheck, clase: 'bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300' },
  programada: { Icono: Clock, clase: 'border border-light-outline-variant dark:border-dark-outline-variant text-light-title dark:text-dark-title' },
  vencida: { Icono: History, clase: 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant' },
  apagada: { Icono: PowerOff, clase: 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant' },
};

const BOTON = `inline-flex items-center justify-center gap-1.5 min-h-9 max-md:min-h-11 px-3 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold ${FOCUS_RING}`;

function Destinatarios({ noticia, usuarios }: { noticia: NewsItem; usuarios: AppUser[] }) {
  const personas = destinatariosDe(noticia, usuarios);
  const texto = audienciaTexto(noticia, usuarios);
  return (
    <div className="flex items-center gap-2 min-w-0">
      <span aria-hidden="true" className="flex shrink-0 -space-x-2">
        {paraTodos(noticia) ? (
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-pill bg-light-surface-container dark:bg-dark-surface-container ring-2 ring-light-surface dark:ring-dark-surface">
            <Users className="w-4 h-4" />
          </span>
        ) : (
          personas.slice(0, 3).map((u) => (
            <span key={u.id} className="inline-flex items-center justify-center w-8 h-8 rounded-pill bg-light-surface-container dark:bg-dark-surface-container ring-2 ring-light-surface dark:ring-dark-surface text-[10px] font-bold text-light-title dark:text-dark-title">
              {inicialesCliente(u.nombre)}
            </span>
          ))
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-semibold text-light-title dark:text-dark-title" title={texto}>
          {texto}
        </span>
        <span className={`block ${HELP_CLASS}`}>
          Le sale a {personas.length} {personas.length === 1 ? 'persona' : 'personas'}
        </span>
      </span>
    </div>
  );
}

interface Acciones {
  noticia: NewsItem;
  usuarios: AppUser[];
  onEditar: () => void;
  onBorrar: () => void;
  onAlternar: () => void;
}

function Interruptor({ noticia, onAlternar }: Pick<Acciones, 'noticia' | 'onAlternar'>) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={noticia.activa}
      aria-label={`Noticia «${noticia.titulo}» encendida`}
      onClick={onAlternar}
      className={`inline-flex items-center gap-2 min-h-9 max-md:min-h-11 rounded-btn text-xs font-semibold text-light-title dark:text-dark-title ${FOCUS_RING}`}
    >
      <span aria-hidden="true" className={`relative w-9 h-5 rounded-pill transition-colors ${noticia.activa ? 'bg-success dark:bg-emerald-600' : 'bg-slate-400 dark:bg-slate-600'}`}>
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${noticia.activa ? 'translate-x-4' : ''}`} />
      </span>
      {noticia.activa ? 'Encendida' : 'Apagada'}
    </button>
  );
}

function Botones({ noticia, onEditar, onBorrar }: Pick<Acciones, 'noticia' | 'onEditar' | 'onBorrar'>) {
  return (
    <div className="flex gap-2">
      <button type="button" onClick={onEditar} aria-label={`Editar ${noticia.titulo}`} className={`${BOTON} text-light-title dark:text-dark-title hover:bg-light-surface-container dark:hover:bg-dark-surface-container`}>
        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
        Editar
      </button>
      <button type="button" onClick={onBorrar} aria-label={`Borrar ${noticia.titulo}`} title="Borrar" className={`${BOTON} text-error dark:text-rose-300 hover:bg-error-container dark:hover:bg-rose-950/40`}>
        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function Marca({ estado }: { estado: EstadoNoticia }) {
  const { Icono, clase } = ESTADO_MARCA[estado];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-pill text-[11px] font-semibold whitespace-nowrap ${clase}`}>
      <Icono className="w-3 h-3" aria-hidden="true" />
      {ESTADOS[estado]}
    </span>
  );
}

export function NoticiaTarjeta({ noticia, usuarios, onEditar, onBorrar, onAlternar }: Acciones) {
  const estado = estadoDe(noticia);
  const { Icono, ficha, solido } = ESTILO_TIPO[noticia.tipo];
  const vigencia = vigenciaDe(noticia);
  // Lo que ya no se muestra pierde el color; el tipo se sigue leyendo en texto.
  const pasada = estado === 'vencida' || estado === 'apagada';

  return (
    <DcaCard stripe={false} className="h-full flex flex-col">
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-1 ${pasada ? 'bg-slate-300 dark:bg-slate-600' : solido}`} />
      <div className="flex-1 flex flex-col gap-3 p-4 pl-5">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className={`inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-input ${pasada ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant' : ficha}`}>
            <Icono className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <span className={HELP_CLASS}>{TIPOS[noticia.tipo]}</span>
              <Marca estado={estado} />
            </div>
            <h3 className="mt-0.5 font-title text-[15px] leading-snug font-bold text-light-title dark:text-dark-title">{noticia.titulo}</h3>
          </div>
        </div>

        <p className="text-[13px] leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-3">{noticia.texto}</p>

        <div className="mt-auto flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-light-title dark:text-dark-title">
              <CalendarDays className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              {rangoTexto(noticia)}
            </span>
            <span className={HELP_CLASS}>{vigencia.texto}</span>
          </div>
          <span aria-hidden="true" className="block h-1.5 rounded-pill bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
            <span className={`block h-full rounded-pill ${pasada ? 'bg-slate-400 dark:bg-slate-500' : solido}`} style={{ width: `${vigencia.avance * 100}%` }} />
          </span>
        </div>

        <Destinatarios noticia={noticia} usuarios={usuarios} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pl-5 pr-4 py-2.5 border-t border-light-outline dark:border-dark-outline">
        <Interruptor noticia={noticia} onAlternar={onAlternar} />
        <Botones noticia={noticia} onEditar={onEditar} onBorrar={onBorrar} />
      </div>
    </DcaCard>
  );
}

/** Lo que ya no sale: una línea por aviso, sin perder lo que se puede hacer con él. */
export function NoticiaFila({ noticia, usuarios, onEditar, onBorrar, onAlternar }: Acciones) {
  const estado = estadoDe(noticia);
  const { Icono } = ESTILO_TIPO[noticia.tipo];
  const audiencia = audienciaTexto(noticia, usuarios);
  return (
    <li className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_13rem_14rem_auto] items-center gap-x-4 gap-y-2 px-4 py-3">
      <div className="flex items-start gap-3 min-w-0">
        <span aria-hidden="true" className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-input bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <Icono className="w-4 h-4" />
        </span>
        <div className="min-w-0">
          <h3 className="text-[13px] font-semibold text-light-title dark:text-dark-title">{noticia.titulo}</h3>
          <p className="flex flex-wrap items-center gap-1.5">
            <span className={HELP_CLASS}>{TIPOS[noticia.tipo]}</span>
            <Marca estado={estado} />
          </p>
        </div>
      </div>
      <p className="text-xs">
        <span className="block font-semibold text-light-title dark:text-dark-title">{rangoTexto(noticia)}</span>
        <span className={HELP_CLASS}>{vigenciaDe(noticia).texto}</span>
      </p>
      <p className={`truncate ${HELP_CLASS}`} title={audiencia}>
        {audiencia}
      </p>
      <div className="flex items-center justify-between gap-4">
        <Interruptor noticia={noticia} onAlternar={onAlternar} />
        <Botones noticia={noticia} onEditar={onEditar} onBorrar={onBorrar} />
      </div>
    </li>
  );
}
