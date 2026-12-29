import React, { useEffect, useRef, useState } from 'react';
import { CircleAlert, X } from 'lucide-react';
import { FOCUS_RING, HELP_CLASS, LABEL_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './usuarioEditStyles';

/** <dialog> modal nativo: atrapa el foco, deja inerte el fondo y al cerrar devuelve el foco a quien lo abrió. */
export function ModalBase({
  tituloId,
  onEscape,
  className = 'w-[min(28rem,calc(100vw-1rem))]',
  children,
}: {
  tituloId: string;
  onEscape: () => void;
  /** Ancho (y alto, si es fijo) de la ventana. */
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const anterior = document.activeElement as HTMLElement | null;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-foco-inicial]')?.focus();
    return () => {
      dialog.close();
      anterior?.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={tituloId}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        onEscape();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onEscape();
      }}
      className={`m-auto max-w-none max-h-[calc(100dvh-1rem)] p-0 overflow-hidden rounded-modal border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-2xl backdrop:bg-dark-background/60 ${className}`}
    >
      {children}
    </dialog>
  );
}

export function EncabezadoModal({
  tituloId,
  titulo,
  resumen,
  iniciales,
  icono,
  onClose,
}: {
  tituloId: string;
  titulo: string;
  resumen: string;
  /** Letras del círculo, o un icono en su lugar. */
  iniciales?: string;
  icono?: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <header className="flex items-center gap-3 px-4 sm:px-6 pt-3 pb-2">
      <span aria-hidden="true" className="inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-pill bg-light-primary/10 text-light-primary dark:bg-dark-surface-container dark:text-dark-title text-sm font-bold">
        {icono ?? iniciales}
      </span>
      <div className="flex-1 min-w-0">
        <h2 id={tituloId} className="font-title text-lg font-bold text-light-title dark:text-dark-title">
          {titulo}
        </h2>
        <p className={HELP_CLASS}>{resumen}</p>
      </div>
      <button type="button" onClick={onClose} aria-label="Cerrar" className={`inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-btn hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${FOCUS_RING}`}>
        <X className="w-5 h-5" aria-hidden="true" />
      </button>
    </header>
  );
}

export function Pestanas<T extends string>({
  etiqueta,
  items,
  activa,
  onSelect,
}: {
  etiqueta: string;
  items: { id: T; label: string; conteo?: string }[];
  activa: T;
  onSelect: (id: T) => void;
}) {
  const navegar = (event: React.KeyboardEvent) => {
    const actual = items.findIndex((item) => item.id === activa);
    const destino = {
      ArrowRight: (actual + 1) % items.length,
      ArrowLeft: (actual - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (destino === undefined) return;
    event.preventDefault();
    onSelect(items[destino].id);
    document.getElementById(`tab-${items[destino].id}`)?.focus();
  };

  return (
    <div role="tablist" aria-label={etiqueta} onKeyDown={navegar} className="flex sm:gap-1 overflow-x-auto overflow-y-hidden shrink-0 px-2 sm:px-6 border-b border-light-outline dark:border-dark-outline">
      {items.map((item) => {
        const elegida = activa === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={elegida}
            aria-controls={`panel-${item.id}`}
            tabIndex={elegida ? 0 : -1}
            data-foco-inicial={elegida ? '' : undefined}
            onClick={() => onSelect(item.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 min-h-11 px-2 sm:px-4 -mb-px border-b-[3px] text-[13px] sm:text-sm font-semibold rounded-t-btn ${
              elegida
                ? 'border-light-primary text-light-primary dark:border-dark-primary dark:text-dark-primary'
                : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-title dark:hover:text-dark-title'
            } ${FOCUS_RING} -outline-offset-2!`}
          >
            {item.label}
            {item.conteo !== undefined && (
              <span className="px-1.5 py-0.5 rounded-pill bg-light-background dark:bg-dark-surface-container text-xs tabular-nums text-light-title dark:text-dark-title">
                {item.conteo}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function PanelPestana({ id, activa, children }: { id: string; activa: boolean; children: React.ReactNode }) {
  return (
    <div role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={!activa}>
      {children}
    </div>
  );
}

/** Si hay cambios sin guardar, pregunta antes de hacer lo que se pidió (cerrar, ir a otra pantalla). */
export function useSalidaConCambios(hayCambios: boolean) {
  const [pendiente, setPendiente] = useState<(() => void) | null>(null);
  const foco = useRef<HTMLElement | null>(null);
  return {
    confirmando: pendiente !== null,
    salir: (accion: () => void) => {
      if (!hayCambios) return accion();
      foco.current = document.activeElement as HTMLElement | null;
      setPendiente(() => accion);
    },
    seguir: () => {
      setPendiente(null);
      foco.current?.focus();
    },
    descartar: () => pendiente?.(),
  };
}

export function PieDeModal({
  accion = 'Guardar cambios',
  cambios,
  salida,
  onCancelar,
}: {
  accion?: string;
  /** Nombres de las secciones con cambios. */
  cambios: string[];
  salida: ReturnType<typeof useSalidaConCambios>;
  onCancelar: () => void;
}) {
  return (
    <footer className="flex flex-wrap items-center justify-end gap-2 px-4 sm:px-6 py-3 border-t border-light-outline dark:border-dark-outline">
      <p aria-live="polite" className={`w-full sm:w-auto sm:mr-auto ${salida.confirmando ? 'text-sm font-semibold text-warning dark:text-amber-300' : HELP_CLASS}`}>
        {salida.confirmando
          ? '¿Descartar los cambios sin guardar?'
          : cambios.length > 0
            ? `Sin guardar: ${cambios.join(', ')}`
            : 'Sin cambios'}
      </p>
      {/* En el teléfono los dos botones comparten una fila. */}
      {salida.confirmando ? (
        <div key="confirmar" className="flex gap-2 w-full sm:w-auto *:flex-1 sm:*:flex-none">
          <button type="button" autoFocus onClick={salida.seguir} className={SECONDARY_BUTTON_CLASS}>
            Seguir editando
          </button>
          <button type="button" onClick={salida.descartar} className={PRIMARY_BUTTON_CLASS}>
            Descartar
          </button>
        </div>
      ) : (
        <div key="normal" className="flex gap-2 w-full sm:w-auto *:flex-1 sm:*:flex-none">
          <button type="button" onClick={onCancelar} className={SECONDARY_BUTTON_CLASS}>
            Cancelar
          </button>
          <button type="submit" disabled={cambios.length === 0} className={PRIMARY_BUTTON_CLASS}>
            {accion}
          </button>
        </div>
      )}
    </footer>
  );
}

export const describe = (...ids: (string | false | undefined)[]) => ids.filter(Boolean).join(' ') || undefined;

export function Campo({
  id,
  label,
  ayuda,
  error,
  children,
}: {
  id: string;
  label: string;
  ayuda?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      {children}
      {ayuda && (
        <p id={`${id}-ayuda`} className={HELP_CLASS}>
          {ayuda}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-xs font-semibold text-error dark:text-rose-300">
          <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

/** Fila con un interruptor: título, explicación, el estado en palabras y el control. */
export function FilaInterruptor({
  id,
  titulo,
  detalle,
  encendido,
  estado = encendido ? 'Sí' : 'No',
  onToggle,
}: {
  id: string;
  titulo: string;
  detalle?: string;
  encendido: boolean;
  estado?: string;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 p-3 rounded-input border border-light-outline dark:border-dark-outline">
      <div className="min-w-0">
        <span id={`${id}-titulo`} className={LABEL_CLASS}>
          {titulo}
        </span>
        {detalle && (
          <p id={`${id}-detalle`} className={HELP_CLASS}>
            {detalle}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span aria-hidden="true" className="text-right text-xs font-semibold">
          {estado}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={encendido}
          aria-labelledby={`${id}-titulo`}
          aria-describedby={detalle ? `${id}-detalle` : undefined}
          onClick={onToggle}
          className={`relative h-7 w-12 rounded-pill transition-colors ${encendido ? 'bg-success' : 'bg-slate-500'} ${FOCUS_RING}`}
        >
          <span aria-hidden="true" className={`absolute top-1 left-1 h-5 w-5 rounded-pill bg-white transition-transform ${encendido ? 'translate-x-5' : ''}`} />
        </button>
      </div>
    </div>
  );
}
