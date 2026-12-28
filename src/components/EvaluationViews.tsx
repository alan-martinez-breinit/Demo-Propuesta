import React from 'react';
import { RotateCw } from 'lucide-react';
import { LoadEvaluation, NightBatch } from '../types';
import { DcaCard, StatusPill } from './DcaCard';

export function EvaluacionCargaView({
  evaluations,
  onUpdateStatus,
}: {
  evaluations: LoadEvaluation[];
  onUpdateStatus: (id: string, estado: LoadEvaluation['estado']) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
          Evaluación de Carga
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Rúbrica semanal de puntualidad, integridad y completitud por concesionario.
        </p>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        {evaluations.map((ev) => {
          const avg = Math.round((ev.puntualidad + ev.integridad + ev.completitud) / 3);
          return (
            <DcaCard key={ev.id} className="p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2 pt-0.5">
                <div>
                  <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {ev.id} · {ev.periodo}
                  </p>
                  <h2 className="font-title text-base font-bold text-light-title dark:text-dark-title mt-0.5">
                    {ev.concesionario}
                  </h2>
                </div>
                <StatusPill status={ev.estado} />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline">
                  <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Puntualidad</p>
                  <p className="font-mono text-base font-bold text-light-title dark:text-dark-title tabular-nums">
                    {ev.puntualidad}%
                  </p>
                </div>
                <div className="p-2.5 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline">
                  <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Integridad</p>
                  <p className="font-mono text-base font-bold text-light-title dark:text-dark-title tabular-nums">
                    {ev.integridad}%
                  </p>
                </div>
                <div className="p-2.5 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline dark:border-dark-outline">
                  <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Completitud</p>
                  <p className="font-mono text-base font-bold text-light-title dark:text-dark-title tabular-nums">
                    {ev.completitud}%
                  </p>
                </div>
              </div>

              <p className="font-body text-sm text-light-on-surface dark:text-dark-on-surface">
                {ev.notas}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline dark:border-dark-outline">
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  Promedio: <strong className="text-light-title dark:text-dark-title">{avg}%</strong>
                </span>
                <div className="flex gap-1.5">
                  {(['Aprobada', 'Observaciones', 'Pendiente'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateStatus(ev.id, st)}
                      className={`px-2.5 py-1.5 rounded-btn font-label text-xs font-semibold transition-colors ${
                        ev.estado === st
                          ? 'bg-light-primary text-white dark:bg-dark-primary dark:text-dark-on-primary'
                          : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-title dark:hover:text-dark-title'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </DcaCard>
          );
        })}
      </div>
    </div>
  );
}

export function CargasNocheView({
  batches,
  onRerunBatch,
}: {
  batches: NightBatch[];
  onRerunBatch: (id: string) => void;
}) {
  const totalRegs = batches.reduce((acc, b) => acc + b.registros, 0);
  const totalMin = batches.reduce((acc, b) => acc + b.duracionMin, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
            Cargas de Noche
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Secuencia batch ejecutada entre las 22:00 y 05:00 h en el data warehouse BITAM.
          </p>
        </div>
        <div className="text-sm font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {totalRegs.toLocaleString('es-MX')} registros · {totalMin} min totales
        </div>
      </div>

      <DcaCard className="p-4 sm:p-5">
        <div className="overflow-x-auto dca-scroll">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-light-outline dark:border-dark-outline text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2.5 pr-3">ID</th>
                <th className="py-2.5 px-3">Proceso batch</th>
                <th className="py-2.5 px-3 text-right">Ventana</th>
                <th className="py-2.5 px-3 text-right">Duración</th>
                <th className="py-2.5 px-3 text-right">Registros</th>
                <th className="py-2.5 px-3 text-right">Estado</th>
                <th className="py-2.5 pl-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-sm">
              {batches.map((b) => (
                <tr key={b.id} className="hover:bg-light-surface-container dark:hover:bg-dark-surface-container">
                  <td className="py-3 pr-3 font-mono text-xs font-semibold text-light-title dark:text-dark-title">
                    {b.id}
                  </td>
                  <td className="py-3 px-3 font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {b.tarea}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {b.inicio} — {b.fin}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums">
                    {b.duracionMin} min
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums">
                    {b.registros.toLocaleString('es-MX')}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <StatusPill status={b.estado} />
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => onRerunBatch(b.id)}
                      className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-light-title dark:text-dark-title hover:border-light-primary transition-colors"
                    >
                      <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reprocesar</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DcaCard>
    </div>
  );
}
