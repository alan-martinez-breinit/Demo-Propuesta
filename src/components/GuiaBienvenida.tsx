import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LayoutGrid, Play, X } from 'lucide-react';
import { NAV_SECTIONS } from '../data/mockData';
import { GUIA, PARADAS_FINALES, type ParadaGuia } from '../data/guiaData';
import { puedeVer } from '../data/rolesData';
import type { RouteId, UserRole } from '../types';
import { NavIcon } from './Icon';
import { useVistasDeRol } from './rolesContext';
import { ubicarTarjeta, useCajaGuia } from './guiaFoco';
import { FOCUS_RING, HELP_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS, TEXT_BUTTON_CLASS } from './usuarioEditStyles';

interface Paso extends ParadaGuia {
  seccion: number;
}

interface GuiaBienvenidaProps {
  nombre: string;
  rol: UserRole;
  rutaActual: RouteId;
  onIr: (ruta: RouteId) => void;
  onClose: () => void;
  oculta: boolean;
  onOculta: (oculta: boolean) => void;
  vistas: RouteId[];
  onVista: (ruta: RouteId) => void;
}

const ANCHO_TARJETA = 368;

/**
 * Guía de bienvenida: una portada con el índice de secciones y, desde ahí, un recorrido
 * que ilumina cada parte de la pantalla. Se puede saltar a cualquier sección en todo momento.
 */
export function GuiaBienvenida({ nombre, rol, rutaActual, onIr, onClose, oculta, onOculta, vistas, onVista }: GuiaBienvenidaProps) {
  const vistasDelRol = useVistasDeRol()(rol);
  const grupos = NAV_SECTIONS.map((grupo) => ({
    ...grupo,
    items: grupo.items.filter((item) => puedeVer(item.id, rol, vistasDelRol)),
  })).filter((grupo) => grupo.items.length > 0);
  const secciones = grupos.flatMap((grupo) => grupo.items);

  const pasos: Paso[] = [
    ...secciones.flatMap((item, seccion) => [
      { seccion, ancla: 'pantalla', titulo: item.label, texto: GUIA[item.id].resumen },
      ...GUIA[item.id].paradas.map((parada) => ({ seccion, ...parada })),
    ]),
    ...PARADAS_FINALES.map((parada) => ({ seccion: secciones.length, ...parada })),
  ];

  /** null = la portada con el índice. */
  const [indice, setIndice] = useState<number | null>(null);
  const paso = indice === null ? null : pasos[indice];
  const caja = useCajaGuia(paso?.ancla ?? null);

  const dialogo = useRef<HTMLDialogElement>(null);
  const tarjeta = useRef<HTMLDivElement>(null);
  const rutaDeInicio = useRef(rutaActual);
  const [alto, setAlto] = useState(260);
  const [ancha, setAncha] = useState(() => window.matchMedia('(min-width: 640px)').matches);

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    const anterior = document.activeElement as HTMLElement | null;
    d.showModal();
    d.querySelector<HTMLElement>('[data-foco-inicial]')?.focus();
    return () => {
      d.close();
      anterior?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const consulta = window.matchMedia('(min-width: 640px)');
    const cambio = () => setAncha(consulta.matches);
    consulta.addEventListener('change', cambio);
    return () => consulta.removeEventListener('change', cambio);
  }, []);

  // En celular la tarjeta va abajo: se agrega espacio para que lo último de la página pueda subir.
  const recorriendo = indice !== null;
  useEffect(() => {
    if (!recorriendo || ancha) return;
    document.body.style.paddingBottom = '60vh';
    return () => {
      document.body.style.paddingBottom = '';
    };
  }, [recorriendo, ancha]);

  useEffect(() => {
    dialogo.current?.querySelector<HTMLElement>('[data-foco-inicial]')?.focus({ preventScroll: true });
  }, [indice]);

  useLayoutEffect(() => {
    const medida = tarjeta.current?.offsetHeight;
    if (medida && medida !== alto) setAlto(medida);
  });

  const irAPaso = (n: number) => {
    const item = secciones[pasos[n].seccion];
    if (item) {
      onIr(item.id);
      onVista(item.id);
    }
    setIndice(n);
  };
  const irASeccion = (seccion: number) => irAPaso(pasos.findIndex((p) => p.seccion === seccion));
  const cerrar = () => {
    if (rutaActual !== rutaDeInicio.current) onIr(rutaDeInicio.current);
    if (indice !== null) window.scrollTo({ top: 0, behavior: 'instant' });
    onClose();
  };
  const siguiente = () => (indice !== null && indice < pasos.length - 1 ? irAPaso(indice + 1) : cerrar());
  const anterior = () => (indice !== null && indice > 0 ? irAPaso(indice - 1) : setIndice(null));

  const casilla = (
    <label className={`flex items-center gap-2.5 min-h-11 cursor-pointer select-none ${HELP_CLASS}`}>
      <input type="checkbox" checked={oculta} onChange={(e) => onOculta(e.target.checked)} className={`w-4 h-4 shrink-0 accent-navy ${FOCUS_RING}`} />
      No abrir al iniciar sesión
    </label>
  );

  const botonCerrar = (clase: string) => (
    <button type="button" onClick={cerrar} aria-label="Cerrar la guía" className={`inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-btn ${clase} ${FOCUS_RING}`}>
      <X className="w-5 h-5" aria-hidden="true" />
    </button>
  );

  const portada = () => (
    <div className="absolute inset-0 flex items-end justify-center sm:items-center sm:p-4 bg-dark-background/65">
      <div className="flex flex-col w-full sm:max-w-2xl max-h-[calc(100dvh-1rem)] overflow-hidden rounded-t-modal sm:rounded-modal bg-light-surface dark:bg-dark-surface shadow-2xl">
        <header className="flex items-start gap-3 sm:gap-4 px-4 sm:px-6 py-4 sm:py-5 bg-gradient-to-br from-navy to-navy-bright text-white">
          <span aria-hidden="true" className="inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-card bg-accent text-navy font-mono text-lg font-bold">
            D
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="guia-titulo" className="font-headline text-lg sm:text-xl font-bold leading-snug">
              Te damos la bienvenida a DCA Analytics
            </h2>
            <p id="guia-texto" className="mt-1 text-sm text-white/85">
              Hola, {nombre.split(' ')[0]}. Toca una sección para conocerla o haz el recorrido completo.{' '}
              {rol === 'Superadministrador' ? 'Verás la información de todos los clientes.' : 'Verás la información de tus clientes asignados.'}
            </p>
          </div>
          {botonCerrar('text-white hover:bg-white/15 focus-visible:outline-white')}
        </header>

        <div className="dca-scroll overflow-y-auto px-4 sm:px-6 py-4 flex flex-col gap-4">
          {grupos.map((grupo) => (
            <section key={grupo.id} aria-label={grupo.title} className="flex flex-col gap-2">
              <h3 className="text-[11px] font-semibold tracking-wider text-light-on-surface-variant dark:text-dark-on-surface-variant">{grupo.title}</h3>
              <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {grupo.items.map((item) => {
                  const vista = vistas.includes(item.id);
                  const aqui = item.id === rutaDeInicio.current;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => irASeccion(secciones.findIndex((s) => s.id === item.id))}
                        className={`flex items-center gap-2.5 w-full h-full min-h-12 px-3 py-1.5 rounded-input border text-left transition-colors hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${
                          aqui ? 'border-light-primary dark:border-dark-primary' : 'border-light-outline-variant dark:border-dark-outline-variant'
                        } ${FOCUS_RING}`}
                      >
                        <NavIcon name={item.icon} className="w-4.5 h-4.5 shrink-0 text-light-primary dark:text-dark-primary" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-semibold leading-tight text-light-title dark:text-dark-title">{item.label}</span>
                          {aqui && <span className="block text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Estás aquí</span>}
                        </span>
                        {vista && (
                          <>
                            <Check className="w-4 h-4 shrink-0 text-success dark:text-emerald-400" aria-hidden="true" />
                            <span className="sr-only">, ya la viste</span>
                          </>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 sm:px-6 py-3 border-t border-light-outline dark:border-dark-outline">
          {casilla}
          <div className="flex gap-2 max-sm:w-full">
            <button type="button" onClick={cerrar} className={`${SECONDARY_BUTTON_CLASS} max-sm:flex-1`}>
              Ahora no
            </button>
            <button type="button" data-foco-inicial onClick={() => irAPaso(0)} className={`${PRIMARY_BUTTON_CLASS} max-sm:flex-1 whitespace-nowrap`}>
              <Play className="w-4 h-4" aria-hidden="true" />
              Recorrido completo
            </button>
          </div>
        </footer>
      </div>
    </div>
  );

  const recorrido = (actual: Paso, n: number) => {
    const total = secciones.length + 1;
    const delGrupo = pasos.filter((p) => p.seccion === actual.seccion);
    const dentro = delGrupo.findIndex((p) => p === actual);
    const item = secciones[actual.seccion];
    const ultimo = n === pasos.length - 1;
    const haySiguienteSeccion = actual.seccion < total - 1;
    const posicion = ancha ? ubicarTarjeta(caja, ANCHO_TARJETA, alto) : undefined;
    // En celular la tarjeta va abajo, salvo que lo señalado esté ahí abajo.
    const hoja = caja && caja.top > window.innerHeight / 2 ? 'inset-x-0 top-0 rounded-b-modal' : 'inset-x-0 bottom-0 rounded-t-modal';

    return (
      <>
        {/* El hueco iluminado: la sombra gigante oscurece todo lo demás. */}
        {caja ? (
          <div
            aria-hidden="true"
            className="fixed pointer-events-none rounded-card ring-2 ring-accent transition-[top,left,width,height] duration-200 motion-reduce:transition-none"
            style={{ ...caja, boxShadow: '0 0 0 200vmax rgba(9, 15, 29, 0.62)' }}
          />
        ) : (
          <div aria-hidden="true" className="absolute inset-0 bg-dark-background/65" />
        )}

        <div
          ref={tarjeta}
          style={posicion ? { ...posicion, width: ANCHO_TARJETA } : undefined}
          className={`fixed flex flex-col gap-3 p-4 bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shadow-2xl max-h-[calc(100dvh-1rem)] overflow-y-auto ${
            ancha ? 'rounded-modal' : hoja
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-btn bg-light-primary/10 text-light-primary dark:bg-dark-surface-container dark:text-dark-primary">
              {item ? <NavIcon name={item.icon} className="w-4.5 h-4.5" /> : <Check className="w-4.5 h-4.5" />}
            </span>
            <p className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[13px] font-semibold text-light-title dark:text-dark-title">{item?.label ?? 'Para terminar'}</span>
              <span className="block text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Sección {actual.seccion + 1} de {total} · paso {dentro + 1} de {delGrupo.length}
              </span>
            </p>
            {botonCerrar('text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container')}
          </div>

          <div aria-live="polite">
            <h2 id="guia-titulo" className="font-title text-base font-bold text-light-title dark:text-dark-title">
              {actual.titulo}
            </h2>
            <p id="guia-texto" className="mt-1 text-sm leading-relaxed">
              {actual.texto}
            </p>
          </div>

          {/* Un tramo por sección; el de ahora se va llenando. */}
          <div
            role="progressbar"
            aria-label="Avance de la guía"
            aria-valuemin={1}
            aria-valuemax={pasos.length}
            aria-valuenow={n + 1}
            className="flex gap-0.5"
          >
            {Array.from({ length: total }, (_, s) => (
              <span key={s} className="h-1.5 flex-1 overflow-hidden rounded-pill bg-light-outline-variant dark:bg-dark-outline-variant">
                <span
                  className="block h-full bg-light-primary dark:bg-dark-primary"
                  style={{ width: s < actual.seccion ? '100%' : s > actual.seccion ? '0%' : `${((dentro + 1) / delGrupo.length) * 100}%` }}
                />
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2 -my-1">
            <button type="button" onClick={() => setIndice(null)} className={TEXT_BUTTON_CLASS}>
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              Índice
            </button>
            {haySiguienteSeccion && (
              <button type="button" onClick={() => irASeccion(actual.seccion + 1)} className={TEXT_BUTTON_CLASS}>
                Saltar sección
              </button>
            )}
          </div>

          {ultimo && casilla}

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={anterior} className={SECONDARY_BUTTON_CLASS}>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Anterior
            </button>
            <button type="button" data-foco-inicial onClick={siguiente} className={PRIMARY_BUTTON_CLASS}>
              {ultimo ? 'Terminar' : 'Siguiente'}
              {!ultimo && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </>
    );
  };

  return (
    <dialog
      ref={dialogo}
      aria-labelledby="guia-titulo"
      aria-describedby="guia-texto"
      onCancel={(event) => {
        event.preventDefault();
        cerrar();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          cerrar();
        } else if (indice !== null && event.key === 'ArrowRight') {
          event.preventDefault();
          siguiente();
        } else if (indice !== null && event.key === 'ArrowLeft') {
          event.preventDefault();
          anterior();
        }
      }}
      className="fixed inset-0 m-0 w-full h-full max-w-none max-h-none overflow-hidden border-0 bg-transparent p-0 text-light-on-surface dark:text-dark-on-surface backdrop:bg-transparent"
    >
      {paso === null || indice === null ? portada() : recorrido(paso, indice)}
    </dialog>
  );
}
