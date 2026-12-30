import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  FileText,
  Hourglass,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import {
  formatSec,
  LoadExecutionDetail,
} from '../data/tiemposCargasData';
import { formatDates } from '../utils/formatDates';
import { FechaEnTrozos } from '../utils/FechaEnTrozos';

interface LoadDetailModalProps {
  accountName: string;
  taskName: string;
  servidor: string;
  execution: LoadExecutionDetail | null;
  onClose: () => void;
}

type DetailTab = 'tiempos' | 'log-carga' | 'log-stage';

function DetailTile({
  label,
  value,
  sub,
  swatch,
  bar,
  className = '',
  renglon = false,
}: {
  label: string;
  value: React.ReactNode;
  sub?: string;
  swatch?: string;
  bar?: number;
  className?: string;
  /** En el teléfono: etiqueta a la izquierda, cifra a la derecha y la barra debajo. */
  renglon?: boolean;
}) {
  return (
    <div className={`p-2.5 rounded-btn border border-light-outline dark:border-dark-outline bg-light-surface-container/50 dark:bg-dark-surface-container/40 min-w-0 ${renglon ? 'max-sm:flex max-sm:flex-wrap max-sm:items-center max-sm:justify-between max-sm:gap-x-3' : ''} ${className}`}>
      <div className="flex items-center gap-1.5">
        {swatch && <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${swatch}`} aria-hidden="true" />}
        <span className="font-label text-[10px] font-bold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {label}
        </span>
      </div>
      <p className={`font-mono text-sm font-bold text-light-title dark:text-dark-title tabular-nums mt-1 ${renglon ? 'max-sm:mt-0' : ''}`}>
        {value}
      </p>
      {sub && (
        <p className="font-mono text-[10px] leading-snug text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5 break-words">
          {sub}
        </p>
      )}
      {bar !== undefined && (
        <div className={`mt-2 h-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden ${renglon ? 'max-sm:basis-full' : ''}`}>
          <div style={{ width: `${bar}%` }} className="h-full rounded-full bg-navy/85 dark:bg-dark-primary" />
        </div>
      )}
    </div>
  );
}

export function LoadDetailModal({
  accountName,
  taskName,
  servidor,
  execution,
  onClose,
}: LoadDetailModalProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('tiempos');
  const [highlightLine, setHighlightLine] = useState<number | null>(null);
  const [logSearch, setLogSearch] = useState('');
  const [querySearch, setQuerySearch] = useState('');

  useEffect(() => {
    setActiveTab('tiempos');
    setHighlightLine(null);
    setLogSearch('');
    setQuerySearch('');
  }, [execution]);

  const cerrarRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!execution) return;
    const antes = document.activeElement as HTMLElement | null;
    cerrarRef.current?.focus();
    return () => antes?.focus();
  }, [execution]);

  useEffect(() => {
    if (!execution) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [execution, onClose]);

  const filteredQueries = useMemo(() => {
    if (!execution) return [];
    const q = querySearch.trim().toLowerCase();
    if (!q) return execution.topQueries;
    return execution.topQueries.filter(
      (item) =>
        item.queFue.toLowerCase().includes(q) ||
        item.apartado.toLowerCase().includes(q)
    );
  }, [execution, querySearch]);

  if (!execution) return null;

  const totalPhase = Math.max(1, execution.duracionSec);
  const extPct = Math.round((execution.extraccionSec / totalPhase) * 100);
  const cubePct = Math.round((execution.cargaCuboSec / totalPhase) * 100);
  const otherPct = Math.max(0, 100 - extPct - cubePct);

  const maxStageSec = Math.max(1, ...execution.stageBreakdown.map((s) => s.seconds));
  const maxStepSec = Math.max(1, ...execution.logSteps.map((s) => s.transcurridoSec));
  const maxSlowSec = Math.max(1, ...execution.slowestItems.map((s) => s.duracionSec));

  const jumpToLogLine = (line: number) => {
    setHighlightLine(line);
    setLogSearch('');
    setActiveTab('log-carga');
  };

  const activeLogLines =
    activeTab === 'log-carga' ? execution.logCarga : execution.logStage;
  const visibleLogLines = logSearch.trim()
    ? activeLogLines.filter((l) =>
        l.toLowerCase().includes(logSearch.trim().toLowerCase())
      )
    : activeLogLines;

  const shortTitle = taskName.split(' - ')[0] || taskName;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-2 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de la carga ${taskName}`}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden rounded-modal bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Unified Navy Header */}
        <header className="bg-panel text-white px-4 py-3 sm:px-5 sm:py-3.5 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="font-title text-[15px] sm:text-base font-bold leading-snug max-sm:line-clamp-2 sm:truncate">
              Detalle de la carga: {shortTitle}
            </h2>
            <p className="font-body text-[11.5px] text-white/80 mt-0.5 max-sm:line-clamp-2 sm:truncate">
              {accountName} · {servidor} · {taskName} · Execution ID{' '}
              <span className="font-mono text-white">{execution.executionId}</span>
            </p>
          </div>
          <button
            ref={cerrarRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="w-8 h-8 max-sm:w-11 max-sm:h-11 rounded-btn bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Tab Bar */}
        <div className="px-3 sm:px-5 py-2.5 bg-light-surface-container/50 dark:bg-dark-surface-container/40 border-b border-light-outline dark:border-dark-outline flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div
            className="inline-flex max-sm:grid max-sm:grid-cols-3 max-sm:w-full p-1 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline"
            role="tablist"
          >
            {(
              [
                { id: 'tiempos', label: 'Tiempos de la carga', corto: 'Tiempos', icon: Clock },
                { id: 'log-carga', label: 'Log de Carga', corto: 'Log carga', icon: FileText },
                { id: 'log-stage', label: 'Log Stage', corto: 'Log Stage', icon: Terminal },
              ] as const
            ).map(({ id, label, corto, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center justify-center gap-1.5 max-sm:min-h-11 max-sm:px-1 px-3 py-1.5 rounded-[6px] font-label text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeTab === id
                    ? 'bg-navy text-white shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-title dark:hover:text-dark-title'
                }`}
              >
                <Icon className="max-sm:hidden w-3.5 h-3.5" aria-hidden="true" />
                <span className="max-sm:hidden">{label}</span>
                <span className="sm:hidden">{corto}</span>
              </button>
            ))}
          </div>

          <div className="max-sm:hidden flex items-center gap-2 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            <span>{formatDates(execution.empezo)}</span>
            <span>→</span>
            <span className="font-bold text-light-title dark:text-dark-title">
              {formatSec(execution.duracionSec)}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto dca-scroll p-3 sm:p-5 flex flex-col gap-3 sm:gap-4 *:shrink-0">
          {activeTab === 'tiempos' ? (
            <>
              {/* Tiempo de cargas: barra proporcional + tarjetas */}
              <section className="shrink-0 rounded-btn border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface overflow-hidden">
                <div className="px-4 py-2.5 bg-light-surface-container/60 dark:bg-dark-surface-container/50 border-b border-light-outline dark:border-dark-outline flex items-baseline justify-between gap-2">
                  <h3 className="font-label text-[11px] font-bold uppercase tracking-wider text-navy dark:text-dark-primary">
                    Tiempo de cargas
                  </h3>
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Total <span className="font-bold text-light-title dark:text-dark-title">{formatSec(execution.duracionSec)}</span>
                  </span>
                </div>

                <div className="p-3 sm:p-4 flex flex-col gap-3">
                  {/* Proportional Stacked Bar */}
                  <div className="w-full h-7 rounded-btn overflow-hidden flex bg-light-surface-container dark:bg-dark-surface-container border border-light-outline/60 dark:border-dark-outline">
                    <div
                      style={{ width: `${Math.max(4, extPct)}%` }}
                      className="bg-[#3b6ca8] text-white text-[10.5px] font-mono font-semibold flex items-center justify-center whitespace-nowrap overflow-hidden px-1"
                      title={`Extracción: ${formatSec(execution.extraccionSec)} (${extPct}%)`}
                    >
                      {extPct >= 14 ? `${extPct}%` : ''}
                    </div>
                    <div
                      style={{ width: `${Math.max(4, cubePct)}%` }}
                      className="bg-navy text-white text-[10.5px] font-mono font-semibold flex items-center justify-center whitespace-nowrap overflow-hidden px-1"
                      title={`Carga al cubo: ${formatSec(execution.cargaCuboSec)} (${cubePct}%)`}
                    >
                      {cubePct >= 14 ? `${cubePct}%` : ''}
                    </div>
                    {otherPct > 0 && (
                      <div
                        style={{ width: `${Math.max(2, otherPct)}%` }}
                        className="bg-amber-500/80"
                        title={`Stage / otros: ${otherPct}%`}
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                    <DetailTile label="Empezó" value={<FechaEnTrozos texto={execution.empezo} />} />
                    <DetailTile label="Terminó" value={<FechaEnTrozos texto={execution.termino} />} />
                    <DetailTile className="max-sm:hidden" label="Total de la carga" value={formatSec(execution.duracionSec)} />
                    <DetailTile
                      label="Extracción"
                      swatch="bg-[#3b6ca8]"
                      value={formatSec(execution.extraccionSec)}
                      sub={`${extPct}% · ${execution.extraccionRango}`}
                    />
                    <DetailTile
                      label="Carga al cubo"
                      swatch="bg-navy"
                      value={formatSec(execution.cargaCuboSec)}
                      sub={`${cubePct}% · ${execution.cargaCuboRango}`}
                    />
                  </div>
                </div>
              </section>

              {/* Distribución del stage (queries) */}
              <section className="shrink-0 rounded-btn border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface overflow-hidden">
                <div className="px-4 py-2.5 bg-light-surface-container/60 dark:bg-dark-surface-container/50 border-b border-light-outline dark:border-dark-outline">
                  <h3 className="font-label text-[11px] font-bold uppercase tracking-wider text-navy dark:text-dark-primary">
                    Distribución del stage (queries)
                  </h3>
                </div>
                <div className="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2 sm:gap-2.5">
                  {execution.stageBreakdown.map((item) => (
                    <DetailTile
                      renglon
                      key={item.label}
                      label={item.label}
                      value={`${item.seconds} s`}
                      bar={item.seconds > 0 ? Math.max(4, (item.seconds / maxStageSec) * 100) : 0}
                    />
                  ))}
                </div>
              </section>

              {/* Tiempos del log */}
              <section className="rounded-btn border border-light-outline dark:border-dark-outline overflow-hidden">
                <div className="px-4 py-2.5 bg-light-surface-container/60 dark:bg-dark-surface-container/50 border-b border-light-outline dark:border-dark-outline flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-title text-[13px] font-bold text-light-title dark:text-dark-title">
                    Tiempos del log ({execution.logSteps.length})
                  </h3>
                  <span className="text-[11px] text-light-on-surface-variant">
                    Clic en «Línea» para saltar directo al log
                  </span>
                </div>

                {/* Desktop table */}
                <div className="hidden md:block overflow-x-auto dca-scroll">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-light-surface-container/35 dark:bg-dark-surface-container/30 border-b border-light-outline dark:border-dark-outline text-[10.5px] font-label font-bold uppercase tracking-wider text-light-on-surface-variant">
                        <th className="py-2 pl-4 pr-3">Paso (Time)</th>
                        <th className="py-2 px-3 w-[160px]">Transcurrido</th>
                        <th className="py-2 pl-3 pr-4">Parte que más tardó</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline dark:divide-dark-outline">
                      {execution.logSteps.map((step) => {
                        const pct = Math.max(0, (step.transcurridoSec / maxStepSec) * 100);
                        return (
                          <tr key={step.id} className="hover:bg-light-surface-container/40 transition-colors">
                            <td className="py-2.5 pl-4 pr-3">
                              <p className="font-semibold text-light-title dark:text-dark-title">
                                {step.nombre}
                              </p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="font-mono text-[10.5px] text-light-on-surface-variant">
                                  {step.clave}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => jumpToLogLine(step.linea)}
                                  className="px-1.5 py-0.5 rounded bg-info-container/80 dark:bg-dark-surface-container border border-light-primary/25 font-mono text-[10px] font-semibold text-navy dark:text-dark-primary hover:border-navy transition-colors"
                                >
                                  Línea {step.linea.toLocaleString('en-US')}
                                </button>
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                                  <div
                                    style={{ width: `${step.transcurridoSec > 0 ? Math.max(6, pct) : 0}%` }}
                                    className="h-full rounded-full bg-[#3b6ca8]"
                                  />
                                </div>
                                <span className="font-mono font-bold text-light-title dark:text-dark-title tabular-nums w-8 text-right">
                                  {step.transcurridoSec} s
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 pl-3 pr-4">
                              {step.parteLentaSec > 0 ? (
                                <div>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="font-mono font-bold text-light-title dark:text-dark-title">
                                      {step.parteLentaSec} s
                                    </span>
                                    <span className="text-light-on-surface-variant">·</span>
                                    <span className="font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface break-all">
                                      {step.parteLenta}
                                    </span>
                                    {step.parteLentaLinea && (
                                      <button
                                        type="button"
                                        onClick={() => jumpToLogLine(step.parteLentaLinea!)}
                                        className="px-1.5 py-0.5 rounded bg-info-container/80 dark:bg-dark-surface-container border border-light-primary/25 font-mono text-[10px] font-semibold text-navy dark:text-dark-primary hover:border-navy transition-colors"
                                      >
                                        Línea {step.parteLentaLinea.toLocaleString('en-US')}
                                      </button>
                                    )}
                                  </div>
                                  {step.rangoHora && (
                                    <p className="font-mono text-[10px] text-light-on-surface-variant mt-0.5">
                                      {step.rangoHora}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <span className="text-light-on-surface-variant italic">
                                  {step.parteLenta}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile cards */}
                <div className="md:hidden divide-y divide-light-outline dark:divide-dark-outline">
                  {execution.logSteps.map((step) => (
                    <div key={`m-${step.id}`} className="p-3 flex flex-col gap-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-semibold text-light-title dark:text-dark-title leading-snug">
                          {step.nombre}
                        </span>
                        <span className="font-mono text-xs font-bold text-navy dark:text-dark-primary tabular-nums shrink-0">
                          {step.transcurridoSec} s
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[10.5px]">
                        <span className="font-mono text-light-on-surface-variant">{step.clave}</span>
                        <button
                          type="button"
                          onClick={() => jumpToLogLine(step.linea)}
                          className="max-md:min-h-8 max-md:px-3 px-1.5 py-0.5 rounded bg-info-container/80 dark:bg-dark-surface-container font-mono text-[10px] font-semibold text-navy dark:text-dark-primary"
                        >
                          Línea {step.linea.toLocaleString('en-US')}
                        </button>
                      </div>
                      {step.parteLentaSec > 0 && (
                        <p className="font-mono text-[10.5px] text-light-on-surface-variant break-all">
                          {step.parteLentaSec} s · {step.parteLenta}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Lo que más tardó */}
              <section className="rounded-btn border border-light-outline dark:border-dark-outline overflow-hidden">
                <div className="px-4 py-2.5 bg-light-surface-container/60 dark:bg-dark-surface-container/50 border-b border-light-outline dark:border-dark-outline">
                  <h3 className="font-title text-[13px] font-bold text-light-title dark:text-dark-title">
                    Lo que más tardó
                  </h3>
                  <p className="text-[11px] text-light-on-surface-variant mt-0.5">
                    Consultas, pasos y esperas sin registro de toda la carga, de la más lenta a la más rápida.
                  </p>
                </div>

                <div className="divide-y divide-light-outline dark:divide-dark-outline">
                  {execution.slowestItems.map((item) => {
                    const isWait = item.tipo === 'Espera sin registro';
                    const pct = Math.max(4, (item.duracionSec / maxSlowSec) * 100);
                    return (
                      <div
                        key={item.id}
                        className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-light-surface-container/35 transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 text-[10px] font-label font-bold uppercase tracking-wide ${
                                isWait
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-navy dark:text-dark-primary'
                              }`}
                            >
                              {isWait ? (
                                <Hourglass className="w-3 h-3" aria-hidden="true" />
                              ) : (
                                <Clock className="w-3 h-3" aria-hidden="true" />
                              )}
                              {item.tipo}
                            </span>
                            <span className="text-light-on-surface-variant">·</span>
                            <span className="text-[11px] text-light-on-surface-variant sm:truncate">
                              {item.apartado}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-light-title dark:text-dark-title mt-0.5">
                            {item.queFue}
                          </p>
                          <p className="font-mono text-[10.5px] text-light-on-surface-variant">
                            {item.detalle}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 sm:w-[230px] justify-between sm:justify-end">
                          <button
                            type="button"
                            onClick={() => jumpToLogLine(item.linea)}
                            className="max-md:min-h-8 max-md:px-3 px-2 py-0.5 rounded bg-info-container/80 dark:bg-dark-surface-container border border-light-primary/25 font-mono text-[10.5px] font-semibold text-navy dark:text-dark-primary hover:border-navy transition-colors whitespace-nowrap"
                          >
                            Línea {item.linea.toLocaleString('en-US')}
                          </button>

                          <div className="flex items-center gap-2 w-[120px]">
                            <div className="flex-1 h-2 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                              <div
                                style={{ width: `${pct}%` }}
                                className={`h-full rounded-full ${
                                  isWait ? 'bg-amber-500/85' : 'bg-navy/85'
                                }`}
                              />
                            </div>
                            <span className="font-mono text-xs font-bold text-light-title dark:text-dark-title tabular-nums w-9 text-right">
                              {item.duracionSec} s
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Query Errors */}
              {execution.queryErrors.length > 0 && (
                <section className="rounded-btn border border-[#c94a58]/35 bg-rose-50/40 dark:bg-rose-950/15 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-[#c94a58]/20 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#b43c4b] dark:text-rose-400 shrink-0" aria-hidden="true" />
                    <h3 className="font-title text-[13px] font-bold text-[#b43c4b] dark:text-rose-300">
                      Query Error ({execution.queryErrors.length})
                    </h3>
                  </div>

                  <div className="divide-y divide-[#c94a58]/15">
                    {execution.queryErrors.map((err) => (
                      <div key={err.codigo + err.linea} className="p-3.5 sm:px-4 flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#b43c4b] dark:text-rose-400">
                              Código {err.codigo}
                            </span>
                            <span className="text-xs font-semibold text-light-title dark:text-dark-title">
                              {err.mensaje}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => jumpToLogLine(err.linea)}
                            className="max-md:min-h-8 max-md:px-3 px-2 py-0.5 rounded bg-white dark:bg-dark-surface border border-[#c94a58]/35 font-mono text-[10.5px] font-semibold text-[#b43c4b] dark:text-rose-300 hover:border-[#b43c4b] transition-colors"
                          >
                            Línea {err.linea}
                          </button>
                        </div>
                        <pre className="p-2 rounded bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface overflow-x-auto dca-scroll">
                          {err.consulta}
                        </pre>
                        <span className="text-[10.5px] text-light-on-surface-variant">
                          Apartado: {err.apartado}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Queries */}
              <section className="rounded-btn border border-light-outline dark:border-dark-outline overflow-hidden">
                <div className="px-4 py-2.5 bg-light-surface-container/60 dark:bg-dark-surface-container/50 border-b border-light-outline dark:border-dark-outline flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h3 className="font-title text-[13px] font-bold text-light-title dark:text-dark-title">
                      Consultas más lentas ({execution.topQueries.length})
                    </h3>
                  </div>
                  <div className="relative sm:w-64">
                    <Search className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={querySearch}
                      onChange={(e) => setQuerySearch(e.target.value)}
                      placeholder="Buscar consulta SQL..."
                      className="w-full min-h-[30px] max-sm:min-h-11 pl-8 pr-2.5 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-xs focus:outline-none focus:ring-2 focus:ring-focus-ring"
                    />
                  </div>
                </div>

                <div className="divide-y divide-light-outline dark:divide-dark-outline">
                  {filteredQueries.map((q) => (
                    <div
                      key={q.id}
                      className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-light-surface-container/35 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[11.5px] font-medium text-light-title dark:text-dark-title break-all">
                          {q.queFue}
                        </p>
                        <p className="font-mono text-[10px] text-light-on-surface-variant mt-0.5">
                          {q.detalle} · {q.apartado}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => jumpToLogLine(q.linea)}
                          className="max-md:min-h-8 max-md:px-3 px-2 py-0.5 rounded bg-info-container/80 dark:bg-dark-surface-container border border-light-primary/25 font-mono text-[10.5px] font-semibold text-navy dark:text-dark-primary hover:border-navy transition-colors"
                        >
                          Línea {q.linea}
                        </button>
                        <span className="font-mono text-xs font-bold text-light-title dark:text-dark-title tabular-nums w-8 text-right">
                          {q.duracionSec} s
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          ) : (
            /* Log de Carga / Log Stage Viewer */
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    placeholder="Filtrar líneas del log..."
                    className="w-full min-h-[34px] max-sm:min-h-11 pl-8 pr-3 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs focus:outline-none focus:ring-2 focus:ring-focus-ring"
                  />
                </div>
                {highlightLine && activeTab === 'log-carga' && (
                  <button
                    type="button"
                    onClick={() => setHighlightLine(null)}
                    className="px-2.5 py-1 rounded-btn bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 font-mono text-[11px] font-semibold text-amber-900 dark:text-amber-300"
                  >
                    Resaltando Línea {highlightLine.toLocaleString('en-US')} · Limpiar
                  </button>
                )}
              </div>

              <div className="rounded-btn bg-slate-950 text-slate-100 border border-slate-800 overflow-x-auto dca-scroll p-2 font-mono text-[11.5px] leading-relaxed">
                {visibleLogLines.map((line, idx) => {
                  const isError = line.includes('ERROR');
                  const isWarn = line.includes('WARN');
                  const targetMatch =
                    highlightLine !== null &&
                    activeTab === 'log-carga' &&
                    (line.includes(`Línea ${highlightLine}`) ||
                      line.includes(`Línea ${highlightLine.toLocaleString('en-US')}`));
                  return (
                    <div
                      key={`${idx}-${line.slice(0, 12)}`}
                      className={`px-2 py-0.5 rounded flex gap-3 whitespace-pre-wrap break-all sm:whitespace-pre sm:break-normal ${
                        targetMatch
                          ? 'bg-amber-500/25 ring-1 ring-amber-400/70 text-amber-100'
                          : isError
                            ? 'text-rose-300 bg-rose-500/10'
                            : isWarn
                              ? 'text-amber-200'
                              : 'text-slate-200'
                      }`}
                    >
                      <span className="select-none text-slate-500 w-6 text-right shrink-0">
                        {idx + 1}
                      </span>
                      <span className="min-w-0">{line}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
