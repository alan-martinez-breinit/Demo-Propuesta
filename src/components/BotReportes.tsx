import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bot, Check, Send } from 'lucide-react';
import { datosDelEquipo, DETALLE_MAXIMO, DETALLE_MINIMO, OPCIONES_BOT } from '../data/reportesData';
import type { FeedbackType, UserRole } from '../types';
import { EncabezadoModal, ModalBase } from './modalShared';
import { ICONO_TIPO } from './reporteEstilos';
import { FOCUS_RING, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './usuarioEditStyles';

export interface NuevoReporte {
  tipo: FeedbackType;
  detalle: string;
  /** null = el usuario no quiso incluir los datos técnicos. */
  datos: [string, string][] | null;
}

type Paso = 'tipo' | 'detalle' | 'enviado';

const GRIS = 'text-light-on-surface-variant dark:text-dark-on-surface-variant';

/** Botón flotante para reportar un problema desde cualquier pantalla. */
export function BotReportes({
  modulo,
  ruta,
  usuario,
  rol,
  onEnviar,
}: {
  modulo: string;
  ruta: string;
  usuario: string;
  rol: UserRole;
  /** Devuelve el número del reporte creado. */
  onEnviar: (reporte: NuevoReporte) => number;
}) {
  const [abierto, setAbierto] = useState(false);
  const [paso, setPaso] = useState<Paso>('tipo');
  const [tipo, setTipo] = useState<FeedbackType | null>(null);
  const [detalle, setDetalle] = useState('');
  const [incluirDatos, setIncluirDatos] = useState(true);
  const [error, setError] = useState('');
  const [numero, setNumero] = useState<number | null>(null);
  const foco = useRef<HTMLElement | null>(null);
  const opcion = OPCIONES_BOT.find((o) => o.tipo === tipo);

  // Cada paso lleva el foco a lo que toca hacer.
  useEffect(() => {
    if (abierto) foco.current?.focus();
  }, [abierto, paso]);

  // Cerrar sin enviar conserva lo escrito; después de enviar se empieza de cero.
  const cerrar = () => {
    setAbierto(false);
    setError('');
    if (paso !== 'enviado') return;
    setPaso('tipo');
    setTipo(null);
    setDetalle('');
    setIncluirDatos(true);
  };

  const enviar = (event: React.FormEvent) => {
    event.preventDefault();
    if (!tipo) return;
    if (detalle.trim().length < DETALLE_MINIMO) {
      setError(`Escribe al menos ${DETALLE_MINIMO} caracteres.`);
      foco.current?.focus();
      return;
    }
    setNumero(onEnviar({ tipo, detalle: detalle.trim(), datos: incluirDatos ? datosDelEquipo(ruta) : null }));
    setError('');
    setPaso('enviado');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-label="Reportar un problema"
        aria-haspopup="dialog"
        title="Reportar un problema"
        className={`fixed right-4 bottom-4 sm:right-5 sm:bottom-5 z-30 inline-flex items-center justify-center w-12 h-12 rounded-pill bg-navy text-white border border-navy-bright shadow-[0_8px_22px_-6px_rgba(9,47,135,0.55)] hover:bg-navy-bright hover:-translate-y-0.5 transition motion-reduce:transition-none ${FOCUS_RING}`}
      >
        <Bot className="w-5 h-5" aria-hidden="true" />
      </button>

      {abierto && (
        <ModalBase tituloId="bot-titulo" onEscape={cerrar} className="w-[min(34rem,calc(100vw-1rem))]">
          <div className="flex flex-col max-h-[calc(100dvh-1rem)]">
            <EncabezadoModal tituloId="bot-titulo" titulo="Reportar un problema" resumen={`Módulo: ${modulo}`} icono={<Bot className="w-5 h-5" />} onClose={cerrar} />

            {paso === 'tipo' && (
              <div className="min-h-0 overflow-y-auto flex flex-col gap-3 px-4 sm:px-6 py-4">
                <p className="text-sm font-bold text-light-title dark:text-dark-title">¿Qué te pasó?</p>
                <ul className="grid grid-cols-[minmax(0,1fr)] sm:grid-cols-2 gap-2.5">
                  {OPCIONES_BOT.map((o, i) => {
                    const { Icono, ficha } = ICONO_TIPO[o.tipo];
                    return (
                      <li key={o.tipo} className="flex">
                        <button
                          type="button"
                          ref={o.tipo === (tipo ?? OPCIONES_BOT[0].tipo) ? (nodo) => void (foco.current = nodo) : undefined}
                          aria-describedby={`bot-ayuda-${i}`}
                          onClick={() => {
                            setTipo(o.tipo);
                            setPaso('detalle');
                          }}
                          className={`flex sm:flex-col items-start gap-3 sm:gap-2 w-full p-3 rounded-card border text-left hover:border-light-primary dark:hover:border-dark-primary hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${FOCUS_RING} ${tipo === o.tipo ? 'border-light-primary dark:border-dark-primary' : 'border-light-outline-variant dark:border-dark-outline-variant'}`}
                        >
                          <span aria-hidden="true" className={`inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-btn ${ficha}`}>
                            <Icono className="w-4 h-4" />
                          </span>
                          <span className="flex flex-col gap-0.5">
                            <span className="text-sm font-bold text-light-title dark:text-dark-title">{o.titulo}</span>
                            <span id={`bot-ayuda-${i}`} className={`text-xs ${GRIS}`}>
                              {o.ayuda}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {paso === 'detalle' && opcion && (
              <form noValidate onSubmit={enviar} className="min-h-0 flex flex-col">
                <div className="min-h-0 overflow-y-auto flex flex-col gap-3 px-4 sm:px-6 py-4">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="bot-detalle" className="text-sm font-bold text-light-title dark:text-dark-title">
                      {opcion.titulo}: cuéntanos qué pasó
                    </label>
                    <textarea
                      id="bot-detalle"
                      ref={(nodo) => void (foco.current = nodo)}
                      rows={5}
                      maxLength={DETALLE_MAXIMO}
                      value={detalle}
                      placeholder={opcion.ejemplo}
                      aria-invalid={Boolean(error)}
                      aria-describedby={error ? 'bot-error' : 'bot-cuenta'}
                      onChange={(e) => {
                        setDetalle(e.target.value);
                        setError('');
                      }}
                      className={`w-full min-h-28 p-3 resize-y rounded-input text-sm bg-light-surface dark:bg-dark-surface border ${error ? 'border-error' : 'border-slate-500'} ${FOCUS_RING}`}
                    />
                    <div className="flex flex-wrap justify-between gap-2 text-xs">
                      <span id="bot-error" role="alert" className="font-semibold text-error dark:text-rose-300">
                        {error}
                      </span>
                      <span id="bot-cuenta" className={`ml-auto ${GRIS}`}>
                        {DETALLE_MAXIMO - detalle.length} caracteres restantes
                      </span>
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 min-h-11 text-sm cursor-pointer">
                    <input type="checkbox" checked={incluirDatos} onChange={(e) => setIncluirDatos(e.target.checked)} className="mt-0.5 w-4 h-4 shrink-0 accent-navy" />
                    Incluir los datos técnicos (la pantalla, tu navegador y el tamaño de la ventana)
                  </label>
                  <p className={`p-3 rounded-btn bg-light-surface-container dark:bg-dark-surface-container text-xs ${GRIS}`}>
                    Se enviará con tu nombre ({usuario}), tu rol ({rol}), el módulo ({modulo}) y la hora.
                  </p>
                </div>

                <footer className="flex justify-between gap-2 px-4 sm:px-6 py-3 border-t border-light-outline dark:border-dark-outline">
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setPaso('tipo');
                    }}
                    className={SECONDARY_BUTTON_CLASS}
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    Atrás
                  </button>
                  <button type="submit" className={PRIMARY_BUTTON_CLASS}>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    Enviar reporte
                  </button>
                </footer>
              </form>
            )}

            {paso === 'enviado' && (
              <div className="flex flex-col items-center gap-3 px-4 sm:px-6 py-8 text-center">
                <span aria-hidden="true" className="inline-flex items-center justify-center w-14 h-14 rounded-pill bg-emerald-100 text-success dark:bg-emerald-950/60 dark:text-emerald-300">
                  <Check className="w-7 h-7" />
                </span>
                <div role="status">
                  <p className="text-base font-bold text-light-title dark:text-dark-title">¡Gracias! Tu reporte llegó.</p>
                  <p className={`text-sm ${GRIS}`}>Es el reporte número {numero}. El superadministrador lo va a revisar y puede contactarte si necesita más datos.</p>
                </div>
                <button type="button" ref={(nodo) => void (foco.current = nodo)} onClick={cerrar} className={PRIMARY_BUTTON_CLASS}>
                  Cerrar
                </button>
              </div>
            )}
          </div>
        </ModalBase>
      )}
    </>
  );
}
