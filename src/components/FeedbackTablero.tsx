import { useState } from 'react';
import { Check, Eye, RotateCcw, Sparkles } from 'lucide-react';
import { haceTexto, momentoTexto } from '../data/bitacoraData';
import { COLUMNAS, SIGUIENTES, TIPOS_REPORTE } from '../data/reportesData';
import type { FeedbackReport, FeedbackStatus } from '../types';
import { ICONO_TIPO, inicialesDe, TONO_ESTATUS } from './reporteEstilos';
import { FOCUS_RING } from './usuarioEditStyles';

const ICONO_PASO = { revision: Eye, resuelto: Check, nuevo: RotateCcw };

/** Lleva el foco a la tarjeta que cambió de columna; si quedó oculta, al selector de estatus. */
export function enfocarReporte(id: number) {
  window.setTimeout(() => {
    const tarjeta = document.getElementById(`reporte-abrir-${id}`);
    if (tarjeta?.offsetParent) tarjeta.focus();
    else document.querySelector<HTMLElement>('[data-ver-estatus][aria-pressed="true"]')?.focus();
  });
}

function Tarjeta({
  reporte,
  onAbrir,
  onCambiar,
}: {
  reporte: FeedbackReport;
  onAbrir: () => void;
  onCambiar: (estatus: FeedbackStatus) => void;
}) {
  const { Icono, ficha } = ICONO_TIPO[reporte.tipo];
  const paso = SIGUIENTES[reporte.estatus][0];
  const IconoPaso = reporte.estatus === 'resuelto' ? RotateCcw : ICONO_PASO[paso.estatus];
  return (
    <article className="relative flex flex-col gap-2.5 p-3 rounded-card bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shadow-[0_1px_2px_rgba(9,47,135,0.06)] dark:shadow-none hover:border-light-primary dark:hover:border-dark-primary transition-colors">
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className={`inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-btn ${ficha}`}>
          <Icono className="w-4 h-4" />
        </span>
        <div className="min-w-0 leading-tight">
          <p className="text-xs font-semibold text-light-title dark:text-dark-title truncate">{TIPOS_REPORTE[reporte.tipo]}</p>
          <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            #{reporte.id} · {reporte.modulo}
          </p>
        </div>
        <time dateTime={reporte.momento} title={momentoTexto(reporte.momento)} className="ml-auto shrink-0 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {haceTexto(reporte.momento)}
        </time>
      </div>

      {/* El botón cubre la tarjeta entera; las acciones quedan encima. */}
      <h3 className="text-[13px] leading-snug">
        <button
          type="button"
          id={`reporte-abrir-${reporte.id}`}
          onClick={onAbrir}
          className={`w-full text-left rounded-sm after:absolute after:inset-0 after:rounded-card ${FOCUS_RING}`}
        >
          <span className="line-clamp-3">{reporte.detalle}</span>
        </button>
      </h3>

      <div className="flex items-center gap-2 min-w-0">
        <span aria-hidden="true" className="inline-flex items-center justify-center w-6 h-6 shrink-0 rounded-pill bg-light-surface-container dark:bg-dark-surface-container text-[10px] font-bold text-light-title dark:text-dark-title">
          {inicialesDe(reporte.usuario)}
        </span>
        <span className="text-xs truncate">{reporte.usuario}</span>
        {reporte.automatico && (
          <span className="ml-auto shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-pill bg-light-surface-container dark:bg-dark-surface-container text-[10px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            Con captura
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => onCambiar(paso.estatus)}
        aria-label={`${paso.accion}: reporte ${reporte.id}`}
        className={`relative z-10 inline-flex items-center justify-center gap-1.5 min-h-11 md:min-h-8 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-light-title dark:text-dark-title hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${FOCUS_RING}`}
      >
        <IconoPaso className="w-3.5 h-3.5" aria-hidden="true" />
        {paso.accion}
      </button>
    </article>
  );
}

/** Una columna por estatus; en pantallas angostas se ve una a la vez. */
export function FeedbackTablero({
  reportes,
  onAbrir,
  onCambiar,
}: {
  reportes: FeedbackReport[];
  onAbrir: (id: number) => void;
  onCambiar: (id: number, estatus: FeedbackStatus) => void;
}) {
  const [visible, setVisible] = useState<FeedbackStatus>('nuevo');

  const cambiar = (id: number, estatus: FeedbackStatus) => {
    onCambiar(id, estatus);
    enfocarReporte(id);
  };

  const columnas = COLUMNAS.map((columna) => ({
    ...columna,
    lista: reportes.filter((r) => r.estatus === columna.estatus).sort((a, b) => b.momento.localeCompare(a.momento)),
  }));

  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Estatus que se muestra" className="lg:hidden grid grid-cols-3 gap-1 p-1 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
        {columnas.map((columna) => (
          <button
            key={columna.estatus}
            data-ver-estatus
            type="button"
            aria-pressed={visible === columna.estatus}
            onClick={() => setVisible(columna.estatus)}
            className={`min-h-11 px-1 rounded-btn text-xs font-semibold ${FOCUS_RING} ${visible === columna.estatus ? 'bg-navy text-white' : 'text-light-title dark:text-dark-title'}`}
          >
            {columna.titulo} ({columna.lista.length})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-3 gap-3 items-stretch">
        {columnas.map((columna) => (
          <section
            key={columna.estatus}
            aria-labelledby={`columna-${columna.estatus}`}
            className={`${visible === columna.estatus ? 'flex' : 'hidden'} lg:flex flex-col gap-2 p-2 rounded-card border-t-4 ${TONO_ESTATUS[columna.estatus].borde} bg-slate-200/60 dark:bg-dark-surface-container/40`}
          >
            <h2 id={`columna-${columna.estatus}`} className="max-lg:sr-only flex items-center gap-2 px-1 font-title text-sm font-bold text-light-title dark:text-dark-title">
              <span aria-hidden="true" className={`w-2 h-2 rounded-pill ${TONO_ESTATUS[columna.estatus].punto}`} />
              {columna.titulo}
              <span className="ml-auto px-2 rounded-pill bg-light-surface dark:bg-dark-surface text-xs font-semibold">{columna.lista.length}</span>
            </h2>
            {columna.lista.length === 0 ? (
              <p className="px-3 py-8 text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{columna.vacia}</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {columna.lista.map((reporte) => (
                  <li key={reporte.id}>
                    <Tarjeta reporte={reporte} onAbrir={() => onAbrir(reporte.id)} onCambiar={(estatus) => cambiar(reporte.id, estatus)} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
