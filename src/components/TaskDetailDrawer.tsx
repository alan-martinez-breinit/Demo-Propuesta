import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, FileText, Terminal, X } from 'lucide-react';
import { IntegrationTask, TaskRun } from '../data/filteredAnalysisData';
import { formatDates } from '../utils/formatDates';

interface TaskDetailDrawerProps {
  task: IntegrationTask | null;
  initialRunId?: string | null;
  onClose: () => void;
}

function parseRangeDates(rangoCarga: string): { desde: string; hasta: string } {
  const mapMonths: Record<string, string> = {
    Ene: '01',
    Feb: '02',
    Mar: '03',
    Abr: '04',
    May: '05',
    Jun: '06',
    Jul: '07',
    Ago: '08',
    Sep: '09',
    Oct: '10',
    Nov: '11',
    Dic: '12',
  };
  const toIso = (part: string): string => {
    const tokens = part.trim().split(/\s+/);
    if (tokens.length === 3 && mapMonths[tokens[1]]) {
      return `${tokens[2]}-${mapMonths[tokens[1]]}-${tokens[0].padStart(2, '0')}`;
    }
    return part.trim() || '—';
  };
  const parts = rangoCarga.split(' a ');
  if (parts.length === 2) {
    return { desde: toIso(parts[0]), hasta: toIso(parts[1]) };
  }
  return { desde: '—', hasta: '—' };
}

function Field({
  label,
  value,
  mono = true,
  full = false,
  tone,
}: {
  label: string;
  value: string;
  mono?: boolean;
  full?: boolean;
  tone?: 'ok' | 'err';
}) {
  return (
    <div className={full ? 'col-span-2 min-w-0' : 'min-w-0'}>
      <dt className="font-body text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight">
        {label}
      </dt>
      <dd
        className={`mt-0.5 text-[13px] font-medium leading-snug break-words ${
          mono ? 'font-mono tabular-nums' : 'font-body'
        } ${
          tone === 'ok'
            ? 'text-[#187556] dark:text-emerald-400 font-semibold'
            : tone === 'err'
              ? 'text-[#b43c4b] dark:text-rose-400 font-semibold'
              : 'text-light-title dark:text-dark-title'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function SectionCard({
  title,
  isCollapsed,
  onToggle,
  children,
}: {
  title: string;
  isCollapsed: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={!isCollapsed}
        className="w-full flex items-center justify-between gap-2 px-2 py-1.5 -mx-2 rounded-btn text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
      >
        <h4 className="font-title text-[13px] font-bold text-[#0e3d73] dark:text-dark-title tracking-tight">
          {title}
        </h4>
        {isCollapsed ? (
          <ChevronDown className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true" />
        ) : (
          <ChevronUp className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true" />
        )}
      </button>
      {!isCollapsed && (
        <dl className="rounded-modal bg-light-surface-container/60 dark:bg-dark-surface-container/60 border border-light-outline dark:border-dark-outline p-3.5 grid grid-cols-2 gap-x-4 gap-y-3">
          {children}
        </dl>
      )}
    </section>
  );
}

type DrawerSectionId =
  | 'tiempos'
  | 'volumen'
  | 'infraestructura'
  | 'identificacion'
  | 'estado'
  | 'archivos';

export function TaskDetailDrawer({ task, initialRunId, onClose }: TaskDetailDrawerProps) {
  const [selectedRunId, setSelectedRunId] = useState<string>(
    initialRunId ?? task?.runs[0]?.id ?? ''
  );
  const [openLog, setOpenLog] = useState<'carga' | 'stage' | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<Set<DrawerSectionId>>(
    () => new Set()
  );

  const toggleSection = (id: DrawerSectionId) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  useEffect(() => {
    if (!task) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  const activeRun: TaskRun =
    task.runs.find((r) => r.id === selectedRunId) ?? task.runs[0];

  const { desde, hasta } = parseRangeDates(activeRun.rangoCarga);
  const isSingleSelected = Boolean(initialRunId) || task.runs.length === 1;
  const runCountLabel = isSingleSelected
    ? '1 ejecución'
    : `${task.runs.length} ejecuciones`;

  const derivedExecId =
    activeRun.bitamExecId ??
    String(15747500 + task.id.replace(/\D/g, '').length * 17 + Number(task.id.replace(/\D/g, '') || 1) * 11);
  const derivedTareaId =
    task.tareaId ?? String(43100 + Number(task.id.replace(/\D/g, '') || 1) * 7);
  const derivedRifact =
    activeRun.totalRifact ?? (activeRun.insertados > 0 ? activeRun.insertados * 2169 : 0);
  const derivedIsoDate = activeRun.cuandoCorrioIso ?? activeRun.cuandoCorrio;
  const derivedDms =
    task.dms ?? (task.erp.includes('TXT') ? 'TXT' : task.erp.includes('BPro') ? 'BPro' : 'SQL');
  const derivedEquipo = task.equipo ?? 'SVRANTIVIRUS';
  const derivedPhp = task.php ?? 'PHP 7';
  const derivedStageFile =
    activeRun.archivoStage ?? activeRun.archivoLog.replace('log_', 'stage_');
  const derivedBitamStatus =
    activeRun.estatusBitam ?? (activeRun.estatus !== 'No exitoso' ? 'finished' : 'failed');
  const derivedCodigoCausa =
    activeRun.codigoCausa ?? (activeRun.estatus !== 'No exitoso' ? '—' : 'ERR-ETL-01');
  const derivedErrorMessage =
    activeRun.estatus !== 'No exitoso' ? '—' : activeRun.mensaje;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-dark-background/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-drawer-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-[440px] h-full bg-light-surface dark:bg-dark-surface border-l border-light-outline dark:border-dark-outline shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <header className="px-5 py-4 border-b border-light-outline dark:border-dark-outline flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <p className="font-label text-[11px] font-bold tracking-wider text-navy dark:text-dark-primary uppercase">
              DETALLE DE TAREA
            </p>
            <h3
              id="task-drawer-title"
              className="font-title text-base font-bold text-light-title dark:text-dark-title mt-0.5 leading-snug"
            >
              {task.proceso}
            </h3>
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              {task.cuenta} · {runCountLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-btn border border-light-primary/35 dark:border-dark-primary/35 bg-light-surface dark:bg-dark-surface text-light-title dark:text-dark-title hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </header>

        {/* Execution Switcher when multiple runs exist and opened from parent */}
        {!initialRunId && task.runs.length > 1 && (
          <div className="px-5 py-2.5 border-b border-light-outline dark:border-dark-outline bg-light-surface-container/50 dark:bg-dark-surface-container/40 flex flex-wrap items-center gap-1.5 shrink-0">
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mr-1">
              Ejecución:
            </span>
            {task.runs.map((run, idx) => (
              <button
                key={run.id}
                type="button"
                onClick={() => {
                  setSelectedRunId(run.id);
                  setOpenLog(null);
                }}
                className={`px-2.5 py-1 rounded-btn text-[11px] font-mono font-semibold border transition-colors ${
                  run.id === activeRun.id
                    ? 'bg-navy text-white border-navy'
                    : 'bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:border-navy'
                }`}
              >
                {idx + 1} de {task.runs.length}
              </button>
            ))}
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto dca-scroll px-5 py-4 flex flex-col gap-3">
          {/* 1. Tiempos */}
          <SectionCard
            title="Tiempos"
            isCollapsed={collapsedSections.has('tiempos')}
            onToggle={() => toggleSection('tiempos')}
          >
            <Field label="Cuándo corrió" value={formatDates(derivedIsoDate)} />
            <Field label="Cuánto duró" value={activeRun.duracion} />
            <Field label="Tiempo de extracción" value={activeRun.tiempoExtraccion ?? '28 s'} />
            <Field label="Tiempo de carga al cubo" value={activeRun.tiempoCarga ?? '1 min 05 s'} />
            <Field label="Tiempo stage" value={activeRun.tiempoStage ?? '0 s'} full />
            <Field label="Rango de carga: desde" value={formatDates(desde)} />
            <Field label="Rango de carga: hasta" value={formatDates(hasta)} />
          </SectionCard>

          {/* 2. Volumen de carga */}
          <SectionCard
            title="Volumen de carga"
            isCollapsed={collapsedSections.has('volumen')}
            onToggle={() => toggleSection('volumen')}
          >
            <Field label="Registros extraídos" value={activeRun.extraidos.toLocaleString('es-MX')} />
            <Field label="Registros borrados" value={activeRun.borrados.toLocaleString('es-MX')} />
            <Field label="Registros insertados" value={activeRun.insertados.toLocaleString('es-MX')} />
            <Field label="Total de la RIFACT" value={derivedRifact.toLocaleString('es-MX')} />
          </SectionCard>

          {/* 3. Cuenta e infraestructura */}
          <SectionCard
            title="Cuenta e infraestructura"
            isCollapsed={collapsedSections.has('infraestructura')}
            onToggle={() => toggleSection('infraestructura')}
          >
            <Field label="Cuenta" value={task.cuenta} mono={false} />
            <Field label="Servidor" value={task.servidor} mono={false} />
            <Field label="ERP" value={task.erp} mono={false} />
            <Field label="DMS" value={derivedDms} mono={false} />
            <Field label="Equipo" value={derivedEquipo} />
            <Field label="PHP" value={derivedPhp} />
          </SectionCard>

          {/* 4. Identificación */}
          <SectionCard
            title="Identificación"
            isCollapsed={collapsedSections.has('identificacion')}
            onToggle={() => toggleSection('identificacion')}
          >
            <Field label="ID de ejecución (BITAM)" value={derivedExecId} />
            <Field label="ID de tarea" value={derivedTareaId} />
            <Field label="Tarea" value={task.proceso} full />
            <Field label="Cubo" value={task.cubo} full mono={false} />
          </SectionCard>

          {/* 5. Estado */}
          <SectionCard
            title="Estado"
            isCollapsed={collapsedSections.has('estado')}
            onToggle={() => toggleSection('estado')}
          >
            <Field
              label="Estatus"
              value={activeRun.estatus}
              mono={false}
              tone={activeRun.estatus !== 'No exitoso' ? 'ok' : 'err'}
            />
            <Field label="Estatus en BITAM" value={derivedBitamStatus} />
            <Field label="Causas de falla" value={activeRun.causaFalla} mono={false} full />
            <Field label="Código de la causa" value={derivedCodigoCausa} full />
            <Field label="Mensaje de error" value={derivedErrorMessage} mono={false} full />
          </SectionCard>

          {/* 6. Archivos de ejecución */}
          <section className="flex flex-col gap-2 pb-2">
            <button
              type="button"
              onClick={() => toggleSection('archivos')}
              aria-expanded={!collapsedSections.has('archivos')}
              className="w-full flex items-center justify-between gap-2 px-2 py-1.5 -mx-2 rounded-btn text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            >
              <h4 className="font-title text-[13px] font-bold text-[#0e3d73] dark:text-dark-title tracking-tight">
                Archivos de ejecución
              </h4>
              {collapsedSections.has('archivos') ? (
                <ChevronDown className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true" />
              ) : (
                <ChevronUp className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" aria-hidden="true" />
              )}
            </button>
            {!collapsedSections.has('archivos') && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOpenLog((prev) => (prev === 'carga' ? null : 'carga'))}
                    className={`inline-flex items-center justify-center gap-2 min-h-[40px] px-3 rounded-btn border font-label text-xs font-semibold transition-colors ${
                      openLog === 'carga'
                        ? 'bg-navy text-white border-navy'
                        : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline dark:border-dark-outline text-light-title dark:text-dark-title hover:border-light-primary'
                    }`}
                  >
                    <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Log de Carga</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenLog((prev) => (prev === 'stage' ? null : 'stage'))}
                    className={`inline-flex items-center justify-center gap-2 min-h-[40px] px-3 rounded-btn border font-label text-xs font-semibold transition-colors ${
                      openLog === 'stage'
                        ? 'bg-navy text-white border-navy'
                        : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline dark:border-dark-outline text-light-title dark:text-dark-title hover:border-light-primary'
                    }`}
                  >
                    <Terminal className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Log Stage</span>
                  </button>
                </div>

                {openLog && (
                  <div className="mt-1 rounded-modal bg-[#0f172a] text-slate-200 border border-slate-700 p-3 font-mono text-[11px] leading-relaxed overflow-x-auto dca-scroll">
                    <p className="text-sky-300 font-semibold mb-1.5">
                      {openLog === 'carga' ? activeRun.archivoLog : derivedStageFile}
                    </p>
                    {openLog === 'carga' ? (
                      <>
                        <p>[{derivedIsoDate}] INFO  Inicio ejecución BITAM #{derivedExecId}</p>
                        <p>[{derivedIsoDate}] INFO  Tarea: {task.proceso} (ID {derivedTareaId})</p>
                        <p>[{derivedIsoDate}] INFO  Rango: {desde} a {hasta}</p>
                        <p>[{derivedIsoDate}] INFO  Extraídos={activeRun.extraidos} Borrados={activeRun.borrados} Insertados={activeRun.insertados}</p>
                        <p className={activeRun.estatus !== 'No exitoso' ? 'text-emerald-400' : 'text-rose-400'}>
                          [{derivedIsoDate}] {activeRun.estatus !== 'No exitoso' ? 'OK' : 'ERR'}    Estado final: {derivedBitamStatus} ({activeRun.duracion})
                        </p>
                      </>
                    ) : (
                      <>
                        <p>[{derivedIsoDate}] STAGE Equipo={derivedEquipo} PHP={derivedPhp}</p>
                        <p>[{derivedIsoDate}] STAGE DMS={derivedDms} ERP={task.erp}</p>
                        <p>[{derivedIsoDate}] STAGE Tiempo stage: {activeRun.tiempoStage ?? '0 s'}</p>
                        <p>[{derivedIsoDate}] STAGE Total RIFACT: {derivedRifact.toLocaleString('es-MX')}</p>
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
