import { useEffect } from 'react';
import { X } from 'lucide-react';
import { CRITERIA, type CubeDmsEvaluation, type Points } from '../data/evaluacionCargaData';
import { PointsCell, pointsTone } from './EvaluacionCargaCells';

/** La calificación que se abrió: su cubo, su DMS (con sus servidores) y el número del criterio (0 = primero). */
export interface CriterionDetail {
  cube: string;
  evaluation: CubeDmsEvaluation;
  index: number;
}

// Debajo de este puntaje, un servidor «sacó baja calificación».
const LOW_FROM = 6;

/** Por qué salió cada puntaje: un texto corto por criterio (ficticio, como el resto de la demo). */
function reasonOf(criterion: string, points: number): string {
  if (points >= 10) return 'Sin observaciones.';
  const missing = 10 - points;
  switch (criterion) {
    case 'Información actualizada':
      return `Carga con ${missing} día(s) de retraso frente a la fecha esperada.`;
    case 'Homologación': {
      const valid = Math.round(points / 2);
      return `${valid} de 5 valores homologados; ${5 - valid} sin homologar.`;
    }
    case 'Información duplicada':
      return `${missing} de 10 registros están duplicados.`;
    case 'Información negativa o positiva':
      return `${missing} importes con signo fuera de regla.`;
    case 'Nulls o *NA':
      return `${missing} de 10 campos vienen nulos o con *NA.`;
    case 'Formato de datos':
      return `${missing} de 10 campos con formato distinto al esperado.`;
    default:
      return `Calificación de ${points} de 10.`;
  }
}

function reasonCell(criterion: string, points: Points): string {
  if (points === 'NA') return 'No aplica a este cubo.';
  if (points === null) return 'Sin nota: el servidor no tuvo datos.';
  return reasonOf(criterion, points);
}

/** El detalle de una calificación: cuántos servidores sacaron baja calificación y el puntaje de cada uno. */
export function CriterionDetailModal({ detail, onClose }: { detail: CriterionDetail | null; onClose: () => void }) {
  useEffect(() => {
    if (!detail) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [detail, onClose]);

  if (!detail) return null;
  const criterion = CRITERIA[detail.index];
  const dmsPoints = detail.evaluation.points[detail.index];
  if (typeof dmsPoints !== 'number') return null;
  const servers = detail.evaluation.servers;
  const lowCount = servers.filter((server) => {
    const points = server.points[detail.index];
    return typeof points === 'number' && points < LOW_FROM;
  }).length;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-2.5 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${criterion}, DMS ${detail.evaluation.dms}`}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="bg-panel text-white px-4 py-3 sm:px-5 sm:py-3.5 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="font-title text-base font-bold leading-snug">
              {criterion} — {detail.evaluation.dms}
            </h2>
            <p className="font-body text-[11.5px] text-white/85 mt-0.5 leading-snug">
              {detail.cube} · Calificación: {dmsPoints} de 10
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle de la calificación"
            className="w-8 h-8 rounded-btn bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto dca-scroll p-4 sm:p-5 flex flex-col gap-4">
          <p className="text-sm text-light-title dark:text-dark-title">
            DMS <strong className="font-mono font-semibold">{detail.evaluation.dms}</strong> · {criterion}:{' '}
            <span className={`font-mono font-semibold ${pointsTone(dmsPoints)}`}>{dmsPoints} de 10</span>
          </p>

          <div className="flex flex-col gap-1.5">
            <h3 className="font-label text-[11px] font-semibold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Por qué salió
            </h3>
            <p className="text-sm text-light-title dark:text-dark-title">
              {lowCount === 0
                ? 'Ningún servidor sacó baja calificación.'
                : `${lowCount} de ${servers.length} ${servers.length === 1 ? 'servidor' : 'servidores'} ${lowCount === 1 ? 'sacó' : 'sacaron'} baja calificación.`}
            </p>
          </div>

          <div className="rounded-card border border-light-outline dark:border-dark-outline overflow-x-auto">
            <table className="w-full sm:min-w-[420px] text-sm border-collapse">
              <thead>
                <tr className="border-b border-light-outline dark:border-dark-outline text-left text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th scope="col" className="px-2.5 sm:px-4 py-2.5 font-semibold">Servidor</th>
                  <th scope="col" className="px-1.5 sm:px-3 py-2.5 font-semibold text-center">Calificación</th>
                  <th scope="col" className="px-2.5 sm:px-4 py-2.5 font-semibold">Detalle</th>
                </tr>
              </thead>
              <tbody>
                {servers.map((server) => {
                  const points = server.points[detail.index];
                  return (
                    <tr key={server.name} className="border-b border-light-outline dark:border-dark-outline last:border-b-0 align-top">
                      <td className="px-2.5 sm:px-4 py-2.5 font-medium text-light-title dark:text-dark-title">{server.name}</td>
                      <td className="px-1.5 sm:px-3 py-2.5 text-center">
                        <PointsCell points={points} />
                      </td>
                      <td className="px-2.5 sm:px-4 py-2.5 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {reasonCell(criterion, points)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
