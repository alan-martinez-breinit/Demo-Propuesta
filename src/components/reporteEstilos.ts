import { Bug, Database, MessageSquare, Timer } from 'lucide-react';
import type { FeedbackStatus, FeedbackType } from '../types';

export const ICONO_TIPO: Record<FeedbackType, { Icono: typeof Bug; ficha: string }> = {
  error: { Icono: Bug, ficha: 'bg-rose-100 text-error dark:bg-rose-950/60 dark:text-rose-300' },
  lenta: { Icono: Timer, ficha: 'bg-amber-100 text-warning dark:bg-amber-950/60 dark:text-amber-300' },
  dato: { Icono: Database, ficha: 'bg-info-container text-info dark:bg-blue-950/60 dark:text-blue-300' },
  otra: { Icono: MessageSquare, ficha: 'bg-light-surface-container text-light-title dark:bg-dark-surface-container dark:text-dark-title' },
};

/** Punto de color y línea superior de cada estatus. */
export const TONO_ESTATUS: Record<FeedbackStatus, { punto: string; borde: string; marca: string }> = {
  nuevo: { punto: 'bg-error', borde: 'border-t-error', marca: 'bg-rose-100 text-error dark:bg-rose-950/60 dark:text-rose-300' },
  revision: { punto: 'bg-warning', borde: 'border-t-warning', marca: 'bg-amber-100 text-warning dark:bg-amber-950/60 dark:text-amber-300' },
  resuelto: { punto: 'bg-success', borde: 'border-t-success', marca: 'bg-emerald-100 text-success dark:bg-emerald-950/60 dark:text-emerald-300' },
};

export const inicialesDe = (nombre: string) =>
  nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toUpperCase();
