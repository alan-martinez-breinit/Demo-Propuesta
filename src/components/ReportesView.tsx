import { useState } from 'react';
import { Bug, Inbox, KeyRound } from 'lucide-react';
import type { AccessRequest, FeedbackReport, FeedbackStatus } from '../types';
import { DcaCard } from './DcaCard';
import { FeedbackModal } from './FeedbackModal';
import { enfocarReporte, FeedbackTablero } from './FeedbackTablero';
import { filtrarFeedback, filtrarSolicitudes, hayFiltrosReportes, type ReportesState, type SeccionReportes } from './reportesState';
import { SolicitudesAcceso } from './SolicitudesAcceso';
import { FOCUS_RING } from './usuarioEditStyles';

export function ReportesView({
  reportes,
  solicitudes,
  state,
  seccion,
  verSolicitudes,
  onCambiar,
  onAtender,
  onIrAUsuarios,
}: {
  reportes: FeedbackReport[];
  solicitudes: AccessRequest[];
  state: ReportesState;
  seccion: SeccionReportes;
  /** Las solicitudes de acceso solo las ve el superadministrador. */
  verSolicitudes: boolean;
  onCambiar: (id: number, estatus: FeedbackStatus) => void;
  onAtender: (id: number) => void;
  onIrAUsuarios: (correo: string) => void;
}) {
  const [abierto, setAbierto] = useState<number | null>(null);
  const esFeedback = seccion === 'feedback';
  const total = esFeedback ? reportes.length : solicitudes.length;
  const visibles = esFeedback ? filtrarFeedback(reportes, state.filters) : filtrarSolicitudes(solicitudes, state.filters);
  const nuevos = reportes.filter((r) => r.estatus === 'nuevo').length;
  const pendientes = solicitudes.filter((s) => !s.atendidaEn).length;
  const reporteAbierto = reportes.find((r) => r.id === abierto);
  const sustantivo = esFeedback ? (total === 1 ? 'reporte' : 'reportes') : total === 1 ? 'solicitud' : 'solicitudes';

  const secciones = [
    { id: 'feedback' as const, label: 'Feedback', Icono: Bug, cuenta: nuevos, rotulo: 'nuevos' },
    { id: 'acceso' as const, label: 'Solicitudes de acceso', Icono: KeyRound, cuenta: pendientes, rotulo: 'sin atender' },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <p aria-live="polite" className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <strong className="text-light-title dark:text-dark-title">
            {hayFiltrosReportes(state.filters, seccion) ? `${visibles.length} de ${total}` : total} {sustantivo}
          </strong>{' '}
          · {esFeedback ? 'Fallas y molestias que mandan los usuarios desde el bot.' : 'Quien olvidó su contraseña pide ayuda desde el login.'}
        </p>
        {verSolicitudes && (
          <div data-guia="bandejas" role="group" aria-label="Sección" className="grid grid-cols-2 md:flex gap-1 p-1 shrink-0 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant">
            {secciones.map(({ id, label, Icono, cuenta, rotulo }) => (
              <button
                key={id}
                type="button"
                aria-pressed={seccion === id}
                onClick={() => state.setSeccion(id)}
                className={`inline-flex items-center justify-center gap-1.5 min-h-11 md:min-h-8 px-3 rounded-btn font-label text-xs font-semibold ${FOCUS_RING} ${seccion === id ? 'bg-navy text-white' : 'text-light-title dark:text-dark-title'}`}
              >
                <Icono className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                {label}
                {cuenta > 0 && (
                  <span className="min-w-5 px-1.5 rounded-pill bg-rose-600 text-white text-[10px] font-bold">
                    {cuenta}
                    <span className="sr-only"> {rotulo}</span>
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {visibles.length === 0 ? (
        <DcaCard className="flex flex-col items-center gap-2 px-4 py-12 text-center">
          <Inbox className="w-7 h-7 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
          <p className="text-sm font-semibold">
            {total === 0
              ? esFeedback
                ? 'Todavía no hay reportes.'
                : 'Todavía no hay solicitudes.'
              : `${esFeedback ? 'Ningún reporte' : 'Ninguna solicitud'} coincide con los filtros.`}
          </p>
        </DcaCard>
      ) : esFeedback ? (
        <div data-guia="seguimiento">
          <FeedbackTablero reportes={visibles as FeedbackReport[]} onAbrir={setAbierto} onCambiar={onCambiar} />
        </div>
      ) : (
        <SolicitudesAcceso solicitudes={visibles as AccessRequest[]} onAtender={onAtender} onIrAUsuarios={onIrAUsuarios} />
      )}

      {reporteAbierto && (
        <FeedbackModal reporte={reporteAbierto} onClose={() => {
            setAbierto(null);
            enfocarReporte(reporteAbierto.id);
          }} onCambiar={(estatus) => onCambiar(reporteAbierto.id, estatus)} />
      )}
    </div>
  );
}
