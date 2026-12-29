import { haceTexto } from '../data/bitacoraData';
import { COLUMNAS, ESTATUS_REPORTE, TIPOS_REPORTE } from '../data/reportesData';
import type { FeedbackReport, FeedbackStatus } from '../types';
import { ICONO_TIPO, TONO_ESTATUS } from './reporteEstilos';
import { PRIMARY_BUTTON_CLASS } from './usuarioEditStyles';

const GRIS = 'text-light-on-surface-variant dark:text-dark-on-surface-variant';

/** Barra de tres pasos; con `conNombres` dice además cómo se llama cada uno. */
export function Avance({ estatus, conNombres = false }: { estatus: FeedbackStatus; conNombres?: boolean }) {
  const paso = COLUMNAS.findIndex((c) => c.estatus === estatus);
  return (
    <ol aria-label="Avance del reporte" aria-hidden={conNombres ? undefined : true} className="grid grid-cols-3 gap-1">
      {COLUMNAS.map((columna, i) => (
        <li
          key={columna.estatus}
          aria-current={i === paso ? 'step' : undefined}
          className={`flex flex-col gap-1 text-[11px] ${i === paso ? 'font-bold text-light-title dark:text-dark-title' : GRIS}`}
        >
          <span aria-hidden="true" className={`h-1.5 rounded-pill ${i <= paso ? 'bg-light-primary dark:bg-dark-primary' : 'bg-light-surface-container dark:bg-dark-surface-container'}`} />
          {conNombres && ESTATUS_REPORTE[columna.estatus]}
        </li>
      ))}
    </ol>
  );
}

/** Lo que el usuario ha mandado, con su estatus; lo más reciente primero. */
export function MisReportes({ reportes, onNuevo }: { reportes: FeedbackReport[]; onNuevo: () => void }) {
  if (reportes.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-3 py-8 text-center">
        <p className="text-sm font-semibold">Todavía no has mandado reportes.</p>
        <button type="button" onClick={onNuevo} className={PRIMARY_BUTTON_CLASS}>
          Reportar un problema
        </button>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {[...reportes]
        .sort((a, b) => b.momento.localeCompare(a.momento))
        .map((reporte) => {
          const { Icono, ficha } = ICONO_TIPO[reporte.tipo];
          const ultimo = reporte.historial[reporte.historial.length - 1];
          return (
            <li key={reporte.id} className="flex flex-col gap-2 p-3 rounded-2xl bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className={`inline-flex items-center justify-center w-7 h-7 shrink-0 rounded-pill ${ficha}`}>
                  <Icono className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0 mr-auto leading-tight">
                  <h3 className="text-xs font-bold text-light-title dark:text-dark-title truncate">
                    #{reporte.id} · {TIPOS_REPORTE[reporte.tipo]}
                  </h3>
                  <p className={`text-[11px] truncate ${GRIS}`}>{reporte.modulo}</p>
                </div>
                <span className={`shrink-0 px-2 py-0.5 rounded-pill text-[11px] font-bold ${TONO_ESTATUS[reporte.estatus].marca}`}>{ESTATUS_REPORTE[reporte.estatus]}</span>
              </div>
              <p className="text-[13px] leading-snug line-clamp-3 [overflow-wrap:anywhere]">{reporte.detalle}</p>
              <Avance estatus={reporte.estatus} />
              <p className={`text-[11px] ${GRIS}`}>
                {ultimo.anterior ? `Lo cambió ${ultimo.usuario} ${haceTexto(ultimo.momento)}` : `Lo mandaste ${haceTexto(ultimo.momento)}`}
              </p>
            </li>
          );
        })}
    </ul>
  );
}
