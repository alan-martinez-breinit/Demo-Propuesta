import { Check, CircleCheck, Info, KeyRound } from 'lucide-react';
import { haceTexto, momentoTexto } from '../data/bitacoraData';
import type { AccessRequest } from '../types';
import { DcaCard } from './DcaCard';
import { inicialesDe } from './reporteEstilos';
import { FOCUS_RING } from './usuarioEditStyles';

const BOTON = `inline-flex items-center justify-center gap-1.5 min-h-11 md:min-h-8 px-3 rounded-btn font-label text-xs font-semibold whitespace-nowrap ${FOCUS_RING}`;
const GRIS = 'text-light-on-surface-variant dark:text-dark-on-surface-variant';

export function SolicitudesAcceso({
  solicitudes,
  onAtender,
  onIrAUsuarios,
}: {
  solicitudes: AccessRequest[];
  onAtender: (id: number) => void;
  onIrAUsuarios: (correo: string) => void;
}) {
  // Las pendientes arriba; dentro de cada grupo, la más reciente primero.
  const ordenadas = [...solicitudes].sort((a, b) => Number(Boolean(a.atendidaEn)) - Number(Boolean(b.atendidaEn)) || b.momento.localeCompare(a.momento));

  return (
    <DcaCard>
      <ul className="divide-y divide-light-outline dark:divide-dark-outline">
        {ordenadas.map((s) => (
          <li
            key={s.id}
            className={`grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_auto] xl:grid-cols-[minmax(0,18rem)_minmax(0,1fr)_13rem_19rem] items-center gap-3 px-4 py-3 border-l-4 ${s.atendidaEn ? 'border-l-transparent' : 'border-l-error bg-rose-50/60 dark:bg-rose-950/20'}`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span aria-hidden="true" className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-pill bg-light-primary/10 dark:bg-dark-surface-container text-xs font-bold text-light-primary dark:text-dark-title">
                {inicialesDe(s.usuario)}
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-light-title dark:text-dark-title truncate">{s.usuario}</h2>
                <p className={`text-xs truncate ${GRIS}`}>{s.correo}</p>
              </div>
            </div>

            <div className="min-w-0 flex flex-col gap-1 md:col-start-1 md:row-start-2 xl:col-auto xl:row-auto">
              <p className={`text-sm [overflow-wrap:anywhere] ${s.mensaje ? '' : `italic ${GRIS}`}`}>{s.mensaje ? `«${s.mensaje}»` : 'Sin mensaje'}</p>
              <p className={`text-xs ${GRIS}`}>
                <time dateTime={s.momento}>{momentoTexto(s.momento)}</time> · {haceTexto(s.momento)}
              </p>
            </div>

            <div className="min-w-0 md:col-start-2 md:row-start-1 md:text-right xl:col-auto xl:row-auto xl:text-left">
              {s.atendidaEn ? (
                <>
                  <p className="inline-flex items-center gap-1 text-xs font-semibold text-success dark:text-emerald-300">
                    <CircleCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    Atendida
                  </p>
                  <p className={`text-xs ${GRIS}`}>
                    {s.atendidaPor} · {haceTexto(s.atendidaEn)}
                  </p>
                </>
              ) : (
                <span className="inline-flex px-2 py-0.5 rounded-pill bg-rose-100 text-error dark:bg-rose-950/60 dark:text-rose-300 text-xs font-bold">Nueva</span>
              )}
            </div>

            <div className="flex flex-wrap md:justify-end gap-2 md:col-start-2 md:row-start-2 xl:col-auto xl:row-auto">
              <button
                type="button"
                onClick={() => onIrAUsuarios(s.correo)}
                aria-label={`Ir a Usuarios para restablecer la contraseña de ${s.usuario}`}
                className={`${BOTON} flex-1 md:flex-none border border-light-outline-variant dark:border-dark-outline-variant text-light-title dark:text-dark-title hover:bg-light-surface-container dark:hover:bg-dark-surface-container`}
              >
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                Ir a Usuarios
              </button>
              {!s.atendidaEn && (
                <button type="button" onClick={() => onAtender(s.id)} aria-label={`Marcar como atendida la solicitud de ${s.usuario}`} className={`${BOTON} flex-1 md:flex-none bg-navy text-white hover:bg-navy-bright`}>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  Marcar atendida
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className={`flex items-start gap-2 px-4 py-3 border-t border-light-outline dark:border-dark-outline bg-light-surface-container/60 dark:bg-dark-surface-container/40 text-xs ${GRIS}`}>
        <Info className="w-4 h-4 shrink-0 text-info dark:text-blue-300" aria-hidden="true" />
        Restablece la contraseña en Usuarios y después marca la solicitud como atendida.
      </p>
    </DcaCard>
  );
}
