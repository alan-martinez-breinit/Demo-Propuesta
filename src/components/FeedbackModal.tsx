import { Check, ChevronDown } from 'lucide-react';
import { momentoTexto } from '../data/bitacoraData';
import { COLUMNAS, ESTATUS_REPORTE, SIGUIENTES, TIPOS_REPORTE } from '../data/reportesData';
import type { FeedbackReport, FeedbackStatus } from '../types';
import { EncabezadoModal, ModalBase } from './modalShared';
import { ICONO_TIPO } from './reporteEstilos';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './usuarioEditStyles';

const ROTULO = 'text-[11px] font-bold uppercase tracking-wide text-light-on-surface-variant dark:text-dark-on-surface-variant';

function Pares({ pares }: { pares: [string, string][] }) {
  return (
    <dl className="flex flex-col gap-1.5 p-3 rounded-btn bg-light-surface-container dark:bg-dark-surface-container text-xs">
      {pares.map(([nombre, valor]) => (
        <div key={nombre} className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-[10rem_minmax(0,1fr)] gap-x-3">
          <dt className="font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">{nombre}</dt>
          <dd className="[overflow-wrap:anywhere]">{valor}</dd>
        </div>
      ))}
    </dl>
  );
}

export function FeedbackModal({
  reporte,
  onClose,
  onCambiar,
}: {
  reporte: FeedbackReport;
  onClose: () => void;
  onCambiar: (estatus: FeedbackStatus) => void;
}) {
  const { Icono } = ICONO_TIPO[reporte.tipo];
  const paso = COLUMNAS.findIndex((c) => c.estatus === reporte.estatus);

  return (
    <ModalBase tituloId="reporte-titulo" onEscape={onClose} className="w-[min(42rem,calc(100vw-1rem))]">
      <div className="flex flex-col max-h-[calc(100dvh-1rem)]">
        <EncabezadoModal
          tituloId="reporte-titulo"
          titulo={`Reporte #${reporte.id}`}
          resumen={`${TIPOS_REPORTE[reporte.tipo]} · ${reporte.modulo}`}
          icono={<Icono className="w-5 h-5" />}
          onClose={onClose}
        />

        <div className="min-h-0 overflow-y-auto flex flex-col gap-4 px-4 sm:px-6 py-4">
          <ol aria-label="Avance del reporte" className="grid grid-cols-3 gap-1.5">
            {COLUMNAS.map((columna, i) => (
              <li
                key={columna.estatus}
                aria-current={i === paso ? 'step' : undefined}
                className={`flex flex-col gap-1 text-xs ${i === paso ? 'font-bold text-light-title dark:text-dark-title' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}
              >
                <span aria-hidden="true" className={`h-1.5 rounded-pill ${i <= paso ? 'bg-light-primary dark:bg-dark-primary' : 'bg-light-surface-container dark:bg-dark-surface-container'}`} />
                <span className="inline-flex items-center gap-1">
                  {i < paso && <Check className="w-3 h-3" aria-hidden="true" />}
                  {ESTATUS_REPORTE[columna.estatus]}
                </span>
              </li>
            ))}
          </ol>

          <section aria-label="Lo que ocurrió" className="flex flex-col gap-1">
            <h3 className={ROTULO}>Lo que ocurrió</h3>
            <p className="text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{reporte.detalle}</p>
          </section>

          <dl className="grid grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-3 text-sm">
            {[
              ['Usuario', reporte.usuario, reporte.correo],
              ['Rol', reporte.rol, ''],
              ['Módulo', reporte.modulo, reporte.ruta],
              ['Fecha y hora', momentoTexto(reporte.momento), ''],
            ].map(([nombre, valor, nota]) => (
              <div key={nombre}>
                <dt className={ROTULO}>{nombre}</dt>
                <dd className="font-semibold [overflow-wrap:anywhere]">
                  {valor}
                  {nota && <span className="block text-xs font-normal text-light-on-surface-variant dark:text-dark-on-surface-variant">{nota}</span>}
                </dd>
              </div>
            ))}
          </dl>

          {reporte.incidente && (
            <section aria-label="Último incidente captado" className="flex flex-col gap-1">
              <h3 className={ROTULO}>Último incidente captado</h3>
              <Pares pares={reporte.incidente} />
            </section>
          )}

          {reporte.datos ? (
            <details className="group">
              <summary className={`${ROTULO} cursor-pointer list-none min-h-11 md:min-h-8 flex items-center gap-1.5`}>
                <ChevronDown className="w-4 h-4 -rotate-90 group-open:rotate-0 transition-transform" aria-hidden="true" />
                Datos técnicos del equipo
              </summary>
              <Pares pares={reporte.datos} />
            </details>
          ) : (
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">El usuario no incluyó datos técnicos.</p>
          )}

          <section aria-label="Historial" className="flex flex-col gap-2">
            <h3 className={ROTULO}>Historial</h3>
            <ol className="flex flex-col gap-2.5 ml-1 pl-4 border-l-2 border-light-outline dark:border-dark-outline">
              {reporte.historial.map((evento, i) => (
                <li key={`${evento.momento}-${i}`} className="relative text-sm">
                  <span aria-hidden="true" className="absolute -left-[21px] top-1.5 w-2 h-2 rounded-pill bg-light-primary dark:bg-dark-primary" />
                  <p className="font-semibold">
                    {evento.anterior ? `${ESTATUS_REPORTE[evento.anterior]} → ${ESTATUS_REPORTE[evento.estatus]}` : 'Se mandó el reporte'}
                  </p>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {evento.usuario} · {momentoTexto(evento.momento)}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <footer className="flex flex-wrap justify-end gap-2 px-4 sm:px-6 py-3 border-t border-light-outline dark:border-dark-outline">
          {/* El paso normal va como botón principal, a la derecha. */}
          {[...SIGUIENTES[reporte.estatus]].reverse().map((siguiente) => (
            <button
              key={siguiente.estatus}
              type="button"
              id={siguiente.estatus === SIGUIENTES[reporte.estatus][0].estatus ? 'reporte-paso' : undefined}
              onClick={() => {
                onCambiar(siguiente.estatus);
                // El botón pulsado puede desaparecer: el foco pasa al siguiente paso.
                window.setTimeout(() => document.getElementById('reporte-paso')?.focus());
              }}
              className={`flex-1 sm:flex-none ${siguiente.estatus === SIGUIENTES[reporte.estatus][0].estatus ? PRIMARY_BUTTON_CLASS : SECONDARY_BUTTON_CLASS}`}
            >
              {siguiente.accion}
            </button>
          ))}
        </footer>
      </div>
    </ModalBase>
  );
}
