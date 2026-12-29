import { useMemo, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { DcaCard } from './DcaCard';
import {
  CRITERIA,
  dmsScore,
  formatScore,
  type ClientEntry,
  type CubeDmsEvaluation,
  type CubeEntry,
} from '../data/evaluacionCargaData';
import { NotApplicableNote, PointsCell, pointsTone } from './EvaluacionCargaCells';
import { CriterionDetailModal, type CriterionDetail } from './EvaluacionCriterionModal';

type SortOrder = 'asc' | 'desc';

/**
 * Los puntos de un DMS de un cubo, servidor por servidor (la pantalla a la que se llega con un clic en el DMS).
 * Cada servidor es una columna; un número abre por qué salió.
 */
export function EvaluacionDmsPage({
  client,
  cube,
  evaluation,
}: {
  client: ClientEntry;
  cube: CubeEntry;
  evaluation: CubeDmsEvaluation;
}) {
  const [order, setOrder] = useState<SortOrder>('asc');
  const [hideNotApplicable, setHideNotApplicable] = useState(false);
  const [detail, setDetail] = useState<CriterionDetail | null>(null);

  const servers = useMemo(() => {
    const direction = order === 'asc' ? 1 : -1;
    return evaluation.servers
      .map((server) => ({ server, score: dmsScore(server.points) }))
      .sort((a, b) => direction * ((a.score ?? -1) - (b.score ?? -1)))
      .map((item) => item.server);
  }, [evaluation, order]);

  const shownRows = CRITERIA.map((_, index) => index).filter(
    (index) => !hideNotApplicable || !servers.every((server) => server.points[index] === 'NA'),
  );

  const serverScores = servers.map((server) => dmsScore(server.points));
  const ratedScores = serverScores.filter((score): score is number => score !== null);
  const overall = ratedScores.length > 0 ? ratedScores.reduce((sum, value) => sum + value, 0) / ratedScores.length : null;

  // Lo que suma el criterio en los servidores calificados (los «No aplica» no cuentan).
  function totalOf(index: number): number | null {
    const numbers = servers
      .map((server) => server.points[index])
      .filter((points): points is number => typeof points === 'number');
    if (numbers.length === 0) return null;
    return numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="flex min-w-0 items-center gap-2 font-title text-lg font-bold text-light-title dark:text-dark-title">
            <ClipboardList className="w-5 h-5 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
            <span className="truncate">
              Puntos de criterio — {client.name} · {evaluation.dms}
            </span>
          </h2>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">Evaluación del 28 dic 2026</p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Ordenar:
          <select
            value={order}
            onChange={(event) => setOrder(event.target.value as SortOrder)}
            className="rounded-btn border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface px-2.5 py-1.5 text-xs font-semibold text-light-title dark:text-dark-title"
          >
            <option value="asc">De menor a mayor calificación</option>
            <option value="desc">De mayor a menor calificación</option>
          </select>
        </label>
      </div>

      <DcaCard className="overflow-hidden p-0">
        <div className="px-5 py-3 border-b border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-light-title dark:text-dark-title cursor-pointer">
            <input
              type="checkbox"
              checked={hideNotApplicable}
              onChange={(event) => setHideNotApplicable(event.target.checked)}
              className="accent-[#0e3d73]"
            />
            Ocultar filas donde todo es «No aplica»
          </label>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#e11d48]" aria-hidden="true" />
              0 = Con fallas
            </span>
            <span>— Pendiente / Sin dato</span>
            <span className="inline-flex whitespace-nowrap px-2 py-0.5 rounded-pill bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300 font-semibold">
              No aplica
            </span>
          </div>
        </div>

        <div className="overflow-x-auto dca-scroll">
          <table className="w-full min-w-[560px] text-sm border-collapse">
            <thead>
              <tr className="border-b border-light-outline dark:border-dark-outline text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th scope="col" rowSpan={2} className="px-5 py-2.5 text-left font-semibold align-bottom">
                  Puntos de criterio
                </th>
                <th scope="col" rowSpan={2} className="px-3 py-2.5 text-center font-semibold align-bottom">
                  Totales
                </th>
                <th
                  scope="colgroup"
                  colSpan={servers.length}
                  className="px-2 py-2 border-l border-light-outline dark:border-dark-outline text-center font-semibold text-light-title dark:text-dark-title"
                >
                  <span className="font-mono">{evaluation.dms}</span>
                </th>
              </tr>
              <tr className="border-b border-light-outline dark:border-dark-outline text-[11px] font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {servers.map((server, index) => (
                  <th
                    key={server.name}
                    scope="col"
                    className={`px-2 py-2 text-center font-medium ${index === 0 ? 'border-l border-light-outline dark:border-dark-outline' : ''}`}
                  >
                    {server.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shownRows.map((index) => {
                const total = totalOf(index);
                const allNotApplicable = servers.every((server) => server.points[index] === 'NA');
                return (
                  <tr key={CRITERIA[index]} className="border-b border-light-outline dark:border-dark-outline last:border-b-0">
                    <td className="px-5 py-2.5 text-light-title dark:text-dark-title">
                      <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant mr-2">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {CRITERIA[index]}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      {allNotApplicable ? (
                        <PointsCell points="NA" />
                      ) : total === null ? (
                        <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">—</span>
                      ) : (
                        <span className={`font-mono font-semibold tabular-nums ${pointsTone(total)}`}>{formatScore(total)}</span>
                      )}
                    </td>
                    {servers.map((server, columnIndex) => (
                      <td
                        key={server.name}
                        className={`px-2 py-2.5 text-center ${columnIndex === 0 ? 'border-l border-light-outline dark:border-dark-outline' : ''}`}
                      >
                        <PointsCell
                          points={server.points[index]}
                          onOpen={() => setDetail({ cube: cube.name, evaluation, index })}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-light-outline dark:border-dark-outline bg-light-surface-container/60 dark:bg-dark-surface-container/60">
                <th scope="row" className="px-5 py-3 text-left text-sm font-semibold text-light-title dark:text-dark-title">
                  Calificación (de 10)
                </th>
                <td
                  className={`px-3 py-3 text-center font-mono text-sm font-semibold tabular-nums ${
                    overall === null ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant' : pointsTone(overall)
                  }`}
                >
                  {overall === null ? '—' : formatScore(overall)}
                </td>
                {servers.map((server, columnIndex) => {
                  const score = serverScores[columnIndex];
                  return (
                    <td
                      key={server.name}
                      className={`px-2 py-3 text-center font-mono text-sm font-semibold tabular-nums ${
                        score === null ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant' : pointsTone(score)
                      } ${columnIndex === 0 ? 'border-l border-light-outline dark:border-dark-outline' : ''}`}
                    >
                      {score === null ? '—' : formatScore(score)}
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>

        <NotApplicableNote />
      </DcaCard>

      <CriterionDetailModal detail={detail} onClose={() => setDetail(null)} />
    </div>
  );
}
