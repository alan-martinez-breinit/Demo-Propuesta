import { Info, OctagonAlert, TriangleAlert } from 'lucide-react';
import type { NewsKind } from '../types';

/** El color y el icono de cada tipo de aviso (siempre acompañados de su nombre). */
export const ESTILO_TIPO = {
  info: {
    Icono: Info,
    ficha: 'bg-info-container text-info dark:bg-blue-950/60 dark:text-blue-300',
    solido: 'bg-info dark:bg-blue-400',
    suave: 'border-info bg-info-container dark:border-blue-400 dark:bg-blue-950/60',
  },
  advertencia: {
    Icono: TriangleAlert,
    ficha: 'bg-warning-container text-warning dark:bg-amber-950/60 dark:text-amber-300',
    solido: 'bg-warning dark:bg-amber-400',
    suave: 'border-warning bg-warning-container dark:border-amber-400 dark:bg-amber-950/60',
  },
  critica: {
    Icono: OctagonAlert,
    ficha: 'bg-error-container text-error dark:bg-rose-950/60 dark:text-rose-300',
    solido: 'bg-error dark:bg-rose-400',
    suave: 'border-error bg-error-container dark:border-rose-400 dark:bg-rose-950/60',
  },
} satisfies Record<NewsKind, unknown>;
