import React from 'react';
import { Play, RotateCcw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { COMPARATIVE_DATA, LOAD_DURATION_TREND } from '../data/mockData';
import { EtlLoad, StoppedCube } from '../types';
import { DcaCard, StatusPill } from './DcaCard';

export function ComparativoView({ isDark }: { isDark: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
          Comparativo de Cargas
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Desempeño semanal de cumplimiento ETL por región frente a la semana anterior.
        </p>
      </div>

      <DcaCard className="p-4 sm:p-5 flex flex-col gap-4">
        <header className="pt-0.5">
          <h2 className="font-title text-base font-bold text-light-title dark:text-dark-title">
            Porcentaje de éxito por región (%)
          </h2>
        </header>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={COMPARATIVE_DATA} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e2f4f' : '#e4e6f7'} />
              <XAxis dataKey="region" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
              <YAxis domain={[85, 100]} tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#111b30' : '#ffffff',
                  borderColor: isDark ? '#2b3f66' : '#e4e6f7',
                  borderRadius: 10,
                  color: isDark ? '#f1f5f9' : '#334155',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="semanaAnterior" name="Semana anterior" fill="#73c3f1" radius={[6, 6, 0, 0]} />
              <Bar dataKey="semanaActual" name="Semana actual" fill="#092f87" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </DcaCard>

      <DcaCard className="p-4 sm:p-5">
        <div className="overflow-x-auto dca-scroll">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-light-outline dark:border-dark-outline text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2.5 pr-3">Región</th>
                <th className="py-2.5 px-3 text-right">Éxito actual</th>
                <th className="py-2.5 px-3 text-right">Éxito previo</th>
                <th className="py-2.5 px-3 text-right">Variación</th>
                <th className="py-2.5 px-3 text-right">Tiempo actual</th>
                <th className="py-2.5 pl-3 text-right">Tiempo previo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-sm font-mono tabular-nums">
              {COMPARATIVE_DATA.map((row) => {
                const diff = +(row.semanaActual - row.semanaAnterior).toFixed(1);
                return (
                  <tr key={row.region} className="hover:bg-light-surface-container dark:hover:bg-dark-surface-container">
                    <td className="py-3 pr-3 font-body font-semibold text-light-title dark:text-dark-title">
                      {row.region}
                    </td>
                    <td className="py-3 px-3 text-right">{row.semanaActual.toFixed(1)}%</td>
                    <td className="py-3 px-3 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {row.semanaAnterior.toFixed(1)}%
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-semibold ${
                        diff >= 0 ? 'text-success dark:text-emerald-400' : 'text-error dark:text-rose-400'
                      }`}
                    >
                      {diff >= 0 ? `+${diff.toFixed(1)}%` : `${diff.toFixed(1)}%`}
                    </td>
                    <td className="py-3 px-3 text-right">{row.tiempoActual} min</td>
                    <td className="py-3 pl-3 text-right text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {row.tiempoAnterior} min
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </DcaCard>
    </div>
  );
}

export function TiemposCargasView({ loads, isDark }: { loads: EtlLoad[]; isDark: boolean }) {
  const sorted = [...loads].sort((a, b) => b.duracionMin - a.duracionMin);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
          Tiempos de Cargas
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Evolución diaria de duración promedio, percentil 95 y umbral SLA de 45 minutos.
        </p>
      </div>

      <DcaCard className="p-4 sm:p-5 flex flex-col gap-4">
        <h2 className="font-title text-base font-bold text-light-title dark:text-dark-title pt-0.5">
          Tendencia semanal de duración (minutos)
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={LOAD_DURATION_TREND} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e2f4f' : '#e4e6f7'} />
              <XAxis dataKey="dia" tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#111b30' : '#ffffff',
                  borderColor: isDark ? '#2b3f66' : '#e4e6f7',
                  borderRadius: 10,
                  color: isDark ? '#f1f5f9' : '#334155',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="promedio" name="Promedio" stroke="#092f87" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="p95" name="Percentil 95" stroke="#73c3f1" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="sla" name="Límite SLA" stroke="#be123c" strokeDasharray="6 4" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </DcaCard>

      <DcaCard className="p-4 sm:p-5">
        <h2 className="font-title text-base font-bold text-light-title dark:text-dark-title mb-3 pt-0.5">
          Cargas ordenadas por duración
        </h2>
        <div className="flex flex-col gap-3">
          {sorted.map((load) => {
            const ratio = Math.min(100, Math.round((load.duracionMin / 60) * 100));
            const exceeded = load.duracionMin > load.slaMin;
            return (
              <div
                key={load.id}
                className="flex flex-col gap-1.5 pb-3 border-b border-light-outline dark:border-dark-outline last:border-b-0 last:pb-0"
              >
                <div className="flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-semibold text-light-secondary dark:text-dark-primary mr-2">
                      {load.id}
                    </span>
                    <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {load.concesionario}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                      exceeded ? 'text-error dark:text-rose-400' : 'text-light-title dark:text-dark-title'
                    }`}
                  >
                    {load.duracionMin} min / SLA {load.slaMin} min
                  </span>
                </div>
                <div className="w-full h-2 rounded-pill bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                  <div
                    className={`h-full rounded-pill ${exceeded ? 'bg-error' : 'bg-light-primary dark:bg-dark-primary'}`}
                    style={{ width: `${ratio}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </DcaCard>
    </div>
  );
}

export function CubosDetenidosView({
  cubes,
  onRestartCube,
}: {
  cubes: StoppedCube[];
  onRestartCube: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
          Cubos y Tareas Detenidos
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Supervisa procesos detenidos en BITAM OLAP y reanuda su ejecución directamente.
        </p>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        {cubes.map((cube) => (
          <DcaCard key={cube.id} className="p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2 pt-0.5">
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {cube.id} · {cube.motor}
                </p>
                <h2 className="font-mono text-sm font-bold text-light-title dark:text-dark-title mt-0.5 truncate">
                  {cube.nombre}
                </h2>
              </div>
              <StatusPill status={cube.estado} />
            </div>

            <div className="text-sm text-light-on-surface dark:text-dark-on-surface">
              <p className="font-semibold">{cube.concesionario}</p>
              <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                {cube.motivo}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-light-outline dark:border-dark-outline text-xs">
              <span className="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Desde {cube.detenidoDesde} · {cube.tiempoDetenidoMin}m
              </span>
              {cube.estado === 'Detenido' ? (
                <button
                  type="button"
                  onClick={() => onRestartCube(cube.id)}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-btn bg-light-primary text-white font-label text-xs font-semibold hover:bg-light-secondary transition-colors"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reanudar</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 text-success dark:text-emerald-400 font-semibold">
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{cube.estado === 'Reanudando' ? 'Iniciando...' : 'En operación'}</span>
                </span>
              )}
            </div>
          </DcaCard>
        ))}
      </div>
    </div>
  );
}
