import { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Send, X } from 'lucide-react';
import { datosDelEquipo, DETALLE_MAXIMO, DETALLE_MINIMO, OPCIONES_BOT } from '../data/reportesData';
import type { FeedbackReport, FeedbackType, UserRole } from '../types';
import { Avance, MisReportes } from './MisReportes';
import { ICONO_TIPO } from './reporteEstilos';
import { FOCUS_RING, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './usuarioEditStyles';

export interface NuevoReporte {
  tipo: FeedbackType;
  detalle: string;
  /** null = el usuario no quiso incluir los datos técnicos. */
  datos: [string, string][] | null;
}

const GRIS = 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
const SUPERFICIE = 'bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline';

/** Mensaje del asistente. */
function Asistente({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-end gap-2 motion-safe:animate-[burbuja_0.2s_ease-out]">
      <span aria-hidden="true" className="inline-flex items-center justify-center w-7 h-7 shrink-0 rounded-pill bg-navy text-white">
        <Bot className="w-3.5 h-3.5" />
      </span>
      <div className={`min-w-0 max-w-[85%] px-3 py-2 rounded-2xl rounded-bl-sm text-sm leading-snug ${SUPERFICIE}`}>{children}</div>
    </div>
  );
}

/** Mensaje del usuario. */
function Yo({ children }: { children: React.ReactNode }) {
  return (
    <p className="self-end max-w-[85%] px-3 py-2 rounded-2xl rounded-br-sm bg-navy text-white text-sm leading-snug whitespace-pre-wrap [overflow-wrap:anywhere] motion-safe:animate-[burbuja_0.2s_ease-out]">
      {children}
    </p>
  );
}

/** Asistente flotante: se reporta platicando, sin salir de la pantalla en la que pasó. */
export function BotReportes({
  modulo,
  ruta,
  usuario,
  rol,
  misReportes,
  onEnviar,
  onVerReportes,
}: {
  modulo: string;
  ruta: string;
  usuario: string;
  rol: UserRole;
  misReportes: FeedbackReport[];
  /** Devuelve el número del reporte creado. */
  onEnviar: (reporte: NuevoReporte) => number;
  /** Solo para quien puede entrar a Reportes. */
  onVerReportes?: () => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const [vista, setVista] = useState<'nuevo' | 'mios'>('nuevo');
  const [tipo, setTipo] = useState<FeedbackType | null>(null);
  const [detalle, setDetalle] = useState('');
  const [incluirDatos, setIncluirDatos] = useState(true);
  const [error, setError] = useState('');
  const [enviado, setEnviado] = useState<{ numero: number; texto: string; modulo: string } | null>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const cuerpo = useRef<HTMLDivElement>(null);
  const foco = useRef<HTMLElement | null>(null);
  const pestanaMios = useRef<HTMLButtonElement>(null);
  const ponerFoco = useCallback((nodo: HTMLElement | null) => {
    if (nodo) foco.current = nodo;
  }, []);
  const opcion = OPCIONES_BOT.find((o) => o.tipo === tipo);
  const paso = enviado ? 'enviado' : opcion ? 'detalle' : 'tipo';
  const borrador = !enviado && detalle.trim() !== '';

  // Cada paso lleva el foco a lo que toca hacer.
  useEffect(() => {
    if (abierto) foco.current?.focus({ preventScroll: true });
  }, [abierto, paso]);

  // En la plática queda a la vista el último mensaje; la lista empieza por arriba.
  useEffect(() => {
    if (abierto) cuerpo.current?.scrollTo({ top: vista === 'mios' || paso === 'tipo' ? 0 : cuerpo.current.scrollHeight });
  }, [abierto, paso, vista]);

  const reiniciar = () => {
    setTipo(null);
    setDetalle('');
    setIncluirDatos(true);
    setError('');
    setEnviado(null);
  };

  // Cerrar sin enviar conserva la plática; después de enviar se empieza de cero.
  const cerrar = () => {
    setAbierto(false);
    setVista('nuevo');
    setError('');
    if (enviado) reiniciar();
    window.setTimeout(() => boton.current?.focus());
  };

  const enviar = () => {
    if (!tipo) return;
    const texto = detalle.trim();
    if (texto.length < DETALLE_MINIMO) {
      setError(`Escribe al menos ${DETALLE_MINIMO} caracteres.`);
      foco.current?.focus();
      return;
    }
    setEnviado({ numero: onEnviar({ tipo, detalle: texto, datos: incluirDatos ? datosDelEquipo(ruta) : null }), texto, modulo });
    setError('');
  };

  const usarFrase = (frase: string) => {
    setDetalle((actual) => (actual.trim() ? `${actual.trimEnd()} ${frase}` : frase));
    setError('');
    foco.current?.focus();
  };

  return (
    <>
      {abierto && (
        <div
          role="dialog"
          aria-labelledby="bot-titulo"
          onKeyDown={(event) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            cerrar();
          }}
          className="fixed z-[35] inset-x-2 bottom-2 sm:inset-x-auto sm:right-5 sm:bottom-20 sm:w-[23rem] flex flex-col max-h-[85dvh] sm:max-h-[min(38rem,calc(100dvh-6.5rem))] overflow-hidden rounded-modal border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-[0_18px_50px_-12px_rgba(9,47,135,0.45)] dark:shadow-[0_18px_50px_-12px_rgba(0,0,0,0.7)] motion-safe:animate-[burbuja_0.2s_ease-out]"
        >
          <header className="flex items-center gap-3 px-3 py-2.5 bg-gradient-to-r from-panel to-panel-bright text-white">
            <span aria-hidden="true" className="relative inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-pill bg-white/15">
              <Bot className="w-5 h-5" />
              <span className="absolute right-0 bottom-0 w-2.5 h-2.5 rounded-pill bg-emerald-400 border-2 border-panel" />
            </span>
            <div className="min-w-0 mr-auto leading-tight">
              <h2 id="bot-titulo" className="font-title text-sm font-bold">
                Asistente DCA
              </h2>
              <p className="text-xs text-white/80 truncate">{vista === 'mios' ? 'Lo que has enviado' : 'Reporta un problema'}</p>
            </div>
            <button type="button" onClick={cerrar} aria-label="Cerrar el asistente" className="inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-btn text-white/90 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white">
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </header>

          <div role="group" aria-label="Vista del asistente" className="grid grid-cols-2 gap-1 p-1.5 border-b border-light-outline dark:border-dark-outline">
            {[
              { id: 'nuevo' as const, label: 'Reportar' },
              { id: 'mios' as const, label: `Mis reportes (${misReportes.length})` },
            ].map(({ id, label }) => (
              <button
                key={id}
                ref={id === 'mios' ? pestanaMios : undefined}
                type="button"
                aria-pressed={vista === id}
                onClick={() => setVista(id)}
                className={`min-h-11 sm:min-h-8 rounded-btn font-label text-xs font-semibold ${FOCUS_RING} ${vista === id ? 'bg-navy text-white' : 'text-light-title dark:text-dark-title hover:bg-light-surface-container dark:hover:bg-dark-surface-container'}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div ref={cuerpo} className="flex-1 min-h-0 overflow-y-auto p-3 bg-light-surface-container/60 dark:bg-dark-background/60">
            {vista === 'mios' ? (
              <MisReportes
                reportes={misReportes}
                onNuevo={() => {
                  reiniciar();
                  setVista('nuevo');
                }}
              />
            ) : (
              <div role="log" aria-label="Conversación" className="flex flex-col gap-2.5">
                <Asistente>
                  Hola, {usuario.split(' ')[0]}. Veo que estás en <strong>{enviado?.modulo ?? modulo}</strong>. ¿Qué te pasó?
                </Asistente>

                {!opcion ? (
                  <ul aria-label="Tipo de problema" className="flex flex-col gap-1.5 pl-9">
                    {OPCIONES_BOT.map((o, i) => {
                      const { Icono, ficha } = ICONO_TIPO[o.tipo];
                      return (
                        <li key={o.tipo}>
                          <button
                            type="button"
                            ref={i === 0 ? ponerFoco : undefined}
                            onClick={() => setTipo(o.tipo)}
                            className={`flex items-center gap-2.5 w-full min-h-11 px-2.5 py-1.5 rounded-2xl text-left hover:border-light-primary dark:hover:border-dark-primary transition-colors ${SUPERFICIE} ${FOCUS_RING}`}
                          >
                            <span aria-hidden="true" className={`inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-pill ${ficha}`}>
                              <Icono className="w-4 h-4" />
                            </span>
                            <span className="min-w-0 leading-tight">
                              <span className="block text-[13px] font-bold text-light-title dark:text-dark-title">{o.titulo}</span>
                              <span className={`block text-xs ${GRIS}`}>{o.ayuda}</span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <>
                    <Yo>{opcion.titulo}</Yo>
                    {!enviado && (
                      <button
                        type="button"
                        onClick={() => {
                          setTipo(null);
                          setError('');
                        }}
                        className={`self-end -mt-1.5 min-h-8 px-1 rounded-btn text-xs font-semibold text-light-primary dark:text-dark-primary hover:underline ${FOCUS_RING}`}
                      >
                        Cambiar
                      </button>
                    )}
                    <Asistente>{opcion.pregunta}</Asistente>
                  </>
                )}

                {paso === 'detalle' && opcion && (
                  <ul aria-label="Frases para empezar" className="flex flex-wrap gap-1.5 pl-9">
                    {opcion.frases.map((frase) => (
                      <li key={frase}>
                        <button
                          type="button"
                          onClick={() => usarFrase(frase)}
                          className={`min-h-11 sm:min-h-8 px-3 rounded-pill text-xs font-semibold text-light-title dark:text-dark-title hover:border-light-primary dark:hover:border-dark-primary ${SUPERFICIE} ${FOCUS_RING}`}
                        >
                          {frase}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {enviado && opcion && (
                  <>
                    <Yo>{enviado.texto}</Yo>
                    <Asistente>
                      <p>
                        <strong>¡Gracias! Tu reporte llegó.</strong> Es el número {enviado.numero}. El superadministrador lo va a revisar y puede contactarte si necesita más datos.
                      </p>
                      <div className="mt-2.5">
                        <Avance estatus="nuevo" conNombres />
                      </div>
                    </Asistente>
                    <div className="flex flex-wrap gap-2 pl-9">
                      <button
                        type="button"
                        ref={ponerFoco}
                        onClick={() => {
                          if (onVerReportes) {
                            cerrar();
                            onVerReportes();
                            return;
                          }
                          setVista('mios');
                          pestanaMios.current?.focus();
                        }}
                        className={PRIMARY_BUTTON_CLASS}
                      >
                        {onVerReportes ? 'Ver en Reportes' : 'Ver mis reportes'}
                      </button>
                      <button type="button" onClick={reiniciar} className={SECONDARY_BUTTON_CLASS}>
                        Reportar otra cosa
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {vista === 'nuevo' && paso === 'detalle' && (
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                enviar();
              }}
              className="flex flex-col gap-1.5 p-3 border-t border-light-outline dark:border-dark-outline"
            >
              <div className="flex items-end gap-2">
                <label htmlFor="bot-detalle" className="sr-only">
                  Cuéntanos qué pasó
                </label>
                <textarea
                  id="bot-detalle"
                  ref={ponerFoco}
                  rows={2}
                  maxLength={DETALLE_MAXIMO}
                  value={detalle}
                  placeholder="Escribe aquí…"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'bot-error' : 'bot-nota'}
                  onChange={(event) => {
                    setDetalle(event.target.value);
                    setError('');
                  }}
                  onKeyDown={(event) => {
                    // Con teclado físico, Enter envía; en el teléfono sigue siendo salto de línea.
                    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || !window.matchMedia('(pointer: fine)').matches) return;
                    event.preventDefault();
                    enviar();
                  }}
                  className={`flex-1 min-w-0 max-h-32 px-3 py-2 resize-none [field-sizing:content] rounded-2xl text-sm bg-light-surface dark:bg-dark-surface border ${error ? 'border-error' : 'border-slate-500'} ${FOCUS_RING}`}
                />
                <button type="submit" aria-label="Enviar reporte" className={`inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-pill bg-navy text-white hover:bg-navy-bright ${FOCUS_RING}`}>
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              {error && (
                <p id="bot-error" role="alert" className="text-xs font-semibold text-error dark:text-rose-300">
                  {error}
                </p>
              )}
              {DETALLE_MAXIMO - detalle.length <= 200 && <p className={`text-xs ${GRIS}`}>{DETALLE_MAXIMO - detalle.length} caracteres restantes</p>}
              <label className="flex items-center gap-2 min-h-11 sm:min-h-7 text-xs font-semibold cursor-pointer">
                <input type="checkbox" checked={incluirDatos} onChange={(event) => setIncluirDatos(event.target.checked)} className="w-4 h-4 shrink-0 accent-navy" />
                Incluir datos técnicos (pantalla y navegador)
              </label>
              <p id="bot-nota" className={`text-[11px] leading-snug ${GRIS}`}>
                Va con tu nombre, tu rol ({rol}), la pantalla y la hora.
              </p>
            </form>
          )}
        </div>
      )}

      <button
        ref={boton}
        type="button"
        onClick={() => (abierto ? cerrar() : setAbierto(true))}
        data-guia="bot"
        aria-expanded={abierto}
        aria-haspopup="dialog"
        aria-label={abierto ? 'Cerrar el asistente' : borrador ? 'Reportar un problema (tienes un borrador)' : 'Reportar un problema'}
        title={abierto ? 'Cerrar el asistente' : 'Reportar un problema'}
        className={`fixed right-4 bottom-4 sm:right-5 sm:bottom-5 z-30 inline-flex items-center justify-center w-12 h-12 rounded-pill bg-navy text-white border border-navy-bright shadow-[0_8px_22px_-6px_rgba(9,47,135,0.55)] hover:bg-navy-bright hover:-translate-y-0.5 transition motion-reduce:transition-none ${abierto ? 'max-sm:hidden' : ''} ${FOCUS_RING}`}
      >
        {abierto ? <X className="w-5 h-5" aria-hidden="true" /> : <Bot className="w-5 h-5" aria-hidden="true" />}
        {borrador && !abierto && <span aria-hidden="true" className="absolute top-0 right-0 w-3 h-3 rounded-pill bg-amber-400 border-2 border-light-surface dark:border-dark-surface" />}
      </button>
    </>
  );
}
