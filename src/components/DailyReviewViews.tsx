import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, Search } from 'lucide-react';
import { AlertSeverity, AlertState, EtlAlert, EtlLoad, LoadStatus } from '../types';
import { DcaCard, StatusPill } from './DcaCard';

export function AnalisisFiltradoView({
  loads,
  onNotify,
}: {
  loads: EtlLoad[];
  onNotify: (msg: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<string>('Todas');
  const [estado, setEstado] = useState<'Todos' | LoadStatus>('Todos');
  const [soloExcedenSla, setSoloExcedenSla] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return loads.filter((l) => {
      const okQ =
        !q ||
        l.id.toLowerCase().includes(q) ||
        l.concesionario.toLowerCase().includes(q) ||
        l.cubo.toLowerCase().includes(q);
      const okR = region === 'Todas' || l.region === region;
      const okE = estado === 'Todos' || l.estado === estado;
      const okSla = !soloExcedenSla || l.duracionMin > l.slaMin;
      return okQ && okR && okE && okSla;
    });
  }, [loads, query, region, estado, soloExcedenSla]);

  const exportCsv = () => {
    const header = 'ID,Concesionario,Grupo,Region,Cubo,Inicio,Fin,DuracionMin,SLAMin,Registros,Estado';
    const rows = filtered.map(
      (l) =>
        `${l.id},"${l.concesionario}","${l.grupo}",${l.region},${l.cubo},${l.inicio},${l.fin},${l.duracionMin},${l.slaMin},${l.registros},${l.estado}`,
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dca-analisis-filtrado.csv';
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Exportadas ${filtered.length} filas en CSV.`);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
            Análisis Filtrado
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Filtra ejecuciones ETL por región, estado o cumplimiento de SLA y exporta resultados.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-btn bg-light-primary dark:bg-navy text-white font-label text-sm font-semibold hover:bg-light-secondary dark:hover:bg-navy-bright transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Exportar CSV</span>
        </button>
      </div>

      <DcaCard className="p-4 sm:p-5 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-0.5">
          <div className="relative">
            <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar ID, cubo o cuenta..."
              className="w-full min-h-[44px] pl-9 pr-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
            />
          </div>

          <select
            aria-label="Filtrar por región"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="min-h-[44px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
          >
            <option value="Todas">Todas las regiones</option>
            <option value="Norte">Norte</option>
            <option value="Centro">Centro</option>
            <option value="Bajío">Bajío</option>
            <option value="Occidente">Occidente</option>
            <option value="Sur">Sur</option>
          </select>

          <select
            aria-label="Filtrar por estado"
            value={estado}
            onChange={(e) => setEstado(e.target.value as 'Todos' | LoadStatus)}
            className="min-h-[44px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
          >
            <option value="Todos">Todos los estados</option>
            <option value="Éxito">Éxito</option>
            <option value="Advertencia">Advertencia</option>
            <option value="Error">Error</option>
            <option value="En curso">En curso</option>
          </select>

          <label className="flex items-center gap-2.5 min-h-[44px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface cursor-pointer select-none">
            <input
              type="checkbox"
              checked={soloExcedenSla}
              onChange={(e) => setSoloExcedenSla(e.target.checked)}
              className="rounded border-light-outline-variant text-light-primary focus:ring-focus-ring"
            />
            <span>Solo fuera de SLA</span>
          </label>
        </div>

        <div className="flex items-center justify-between text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span>
            Mostrando <strong className="font-mono text-light-title dark:text-dark-title tabular-nums">{filtered.length}</strong> de{' '}
            <strong className="font-mono tabular-nums">{loads.length}</strong> cargas
          </span>
          {(query || region !== 'Todas' || estado !== 'Todos' || soloExcedenSla) && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRegion('Todas');
                setEstado('Todos');
                setSoloExcedenSla(false);
              }}
              className="font-semibold text-light-secondary dark:text-dark-primary hover:underline"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        <div className="overflow-x-auto dca-scroll">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-light-outline dark:border-dark-outline text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2.5 pr-3">ID</th>
                <th className="py-2.5 px-3">Concesionario</th>
                <th className="py-2.5 px-3">Región</th>
                <th className="py-2.5 px-3">Cubo</th>
                <th className="py-2.5 px-3 text-right">Registros</th>
                <th className="py-2.5 px-3 text-right">Duración / SLA</th>
                <th className="py-2.5 pl-3 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No se encontraron registros con los criterios seleccionados.
                  </td>
                </tr>
              ) : (
                filtered.map((l) => {
                  const late = l.duracionMin > l.slaMin;
                  return (
                    <tr
                      key={l.id}
                      className="hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                    >
                      <td className="py-3 pr-3 font-mono text-xs font-semibold text-light-title dark:text-dark-title tabular-nums">
                        {l.id}
                      </td>
                      <td className="py-3 px-3 font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {l.concesionario}
                      </td>
                      <td className="py-3 px-3 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {l.region}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {l.cubo}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-light-on-surface dark:text-dark-on-surface">
                        {l.registros.toLocaleString('es-MX')}
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono text-xs tabular-nums ${
                          late ? 'text-warning dark:text-amber-400 font-semibold' : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {l.duracionMin}m / {l.slaMin}m
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <StatusPill status={l.estado} />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </DcaCard>
    </div>
  );
}

export function AlertasView({
  alerts,
  onUpdateAlertState,
}: {
  alerts: EtlAlert[];
  onUpdateAlertState: (id: string, nextState: AlertState) => void;
}) {
  const [severityFilter, setSeverityFilter] = useState<'Todas' | AlertSeverity>('Todas');
  const [stateFilter, setStateFilter] = useState<'Activas' | 'Todas' | AlertState>('Activas');

  const visible = useMemo(() => {
    return alerts.filter((a) => {
      const okSev = severityFilter === 'Todas' || a.severidad === severityFilter;
      const okState =
        stateFilter === 'Todas'
          ? true
          : stateFilter === 'Activas'
            ? a.estado !== 'Resuelta'
            : a.estado === stateFilter;
      return okSev && okState;
    });
  }, [alerts, severityFilter, stateFilter]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
          Alertas Operativas
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Atiende incidencias críticas y actualiza su estado. El contador del menú lateral se actualiza al instante.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por estado">
          {(['Activas', 'Abierta', 'En revisión', 'Resuelta', 'Todas'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStateFilter(st)}
              className={`min-h-[40px] px-3.5 rounded-btn font-label text-xs font-semibold transition-colors whitespace-nowrap ${
                stateFilter === st
                  ? 'bg-light-primary text-white dark:bg-dark-primary dark:text-dark-on-primary'
                  : 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <select
          aria-label="Filtrar por severidad"
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value as 'Todas' | AlertSeverity)}
          className="min-h-[40px] px-3 rounded-input bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-focus-ring"
        >
          <option value="Todas">Todas las severidades</option>
          <option value="Crítica">Crítica</option>
          <option value="Alta">Alta</option>
          <option value="Media">Media</option>
        </select>
      </div>

      <div className="flex flex-col gap-3">
        {visible.length === 0 ? (
          <DcaCard className="p-8 text-center">
            <CheckCircle2 className="w-8 h-8 text-success dark:text-emerald-400 mx-auto mb-2" aria-hidden="true" />
            <p className="font-title text-base font-bold text-light-title dark:text-dark-title">
              Sin alertas en este filtro
            </p>
            <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Todas las incidencias filtradas fueron atendidas.
            </p>
          </DcaCard>
        ) : (
          visible.map((alert) => (
            <DcaCard key={alert.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex flex-col gap-1.5 min-w-0 pt-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {alert.id} · {alert.etlId}
                  </span>
                  <StatusPill status={alert.severidad} />
                  <StatusPill status={alert.estado} />
                </div>
                <h2 className="font-title text-base font-bold text-light-title dark:text-dark-title">
                  {alert.titulo}
                </h2>
                <p className="font-body text-sm text-light-on-surface dark:text-dark-on-surface">
                  {alert.detalle}
                </p>
                <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {alert.concesionario} · {alert.fecha}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {alert.estado === 'Abierta' && (
                  <button
                    type="button"
                    onClick={() => onUpdateAlertState(alert.id, 'En revisión')}
                    className="min-h-[40px] px-3.5 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-light-title dark:text-dark-title hover:border-light-primary transition-colors whitespace-nowrap"
                  >
                    Tomar en revisión
                  </button>
                )}
                {alert.estado !== 'Resuelta' ? (
                  <button
                    type="button"
                    onClick={() => onUpdateAlertState(alert.id, 'Resuelta')}
                    className="min-h-[40px] px-3.5 rounded-btn bg-light-primary dark:bg-navy text-white font-label text-xs font-semibold hover:bg-light-secondary dark:hover:bg-navy-bright transition-colors whitespace-nowrap"
                  >
                    Marcar resuelta
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onUpdateAlertState(alert.id, 'Abierta')}
                    className="min-h-[40px] px-3.5 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap"
                  >
                    Reabrir
                  </button>
                )}
              </div>
            </DcaCard>
          ))
        )}
      </div>
    </div>
  );
}
