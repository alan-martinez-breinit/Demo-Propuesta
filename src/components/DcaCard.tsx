import React from 'react';

interface DcaCardProps {
  children: React.ReactNode;
  className?: string;
  stripe?: boolean;
  onClick?: () => void;
  /** Nombre con el que la guía de bienvenida encuentra esta tarjeta. */
  guia?: string;
}

export function DcaCard({ children, className = '', stripe = true, onClick, guia }: DcaCardProps) {
  return (
    <article
      onClick={onClick}
      data-guia={guia}
      className={`relative overflow-hidden rounded-card bg-light-surface dark:bg-dark-surface border border-light-outline dark:border-dark-outline shadow-[0_1px_3px_rgba(9,47,135,0.06),0_1px_2px_rgba(9,47,135,0.04)] dark:shadow-none ${className}`}
    >
      {stripe && <div className="dca-card-stripe absolute inset-x-0 top-0" aria-hidden="true" />}
      {children}
    </article>
  );
}

export function StatusPill({
  status,
}: {
  status:
    | 'Éxito'
    | 'Advertencia'
    | 'Error'
    | 'En curso'
    | 'Crítica'
    | 'Alta'
    | 'Media'
    | 'Baja'
    | 'Abierta'
    | 'Abierto'
    | 'En revisión'
    | 'En progreso'
    | 'Resuelta'
    | 'Cerrado'
    | 'Detenido'
    | 'Reanudando'
    | 'Activo'
    | 'Aprobada'
    | 'Observaciones'
    | 'Pendiente'
    | 'Conectado'
    | 'Intermitente'
    | 'Sin conexión';
}) {
  const styles: Record<string, string> = {
    Éxito: 'bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300',
    Activo: 'bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300',
    Resuelta: 'bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300',
    Cerrado: 'bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300',
    Aprobada: 'bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300',
    Conectado: 'bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300',
    Advertencia: 'bg-warning-container text-warning dark:bg-amber-950/60 dark:text-amber-300',
    Alta: 'bg-warning-container text-warning dark:bg-amber-950/60 dark:text-amber-300',
    'En revisión': 'bg-warning-container text-warning dark:bg-amber-950/60 dark:text-amber-300',
    Observaciones: 'bg-warning-container text-warning dark:bg-amber-950/60 dark:text-amber-300',
    Intermitente: 'bg-warning-container text-warning dark:bg-amber-950/60 dark:text-amber-300',
    Error: 'bg-error-container text-error dark:bg-rose-950/60 dark:text-rose-300',
    Crítica: 'bg-error-container text-error dark:bg-rose-950/60 dark:text-rose-300',
    Detenido: 'bg-error-container text-error dark:bg-rose-950/60 dark:text-rose-300',
    'Sin conexión': 'bg-error-container text-error dark:bg-rose-950/60 dark:text-rose-300',
    Abierta: 'bg-error-container text-error dark:bg-rose-950/60 dark:text-rose-300',
    Abierto: 'bg-error-container text-error dark:bg-rose-950/60 dark:text-rose-300',
    'En curso': 'bg-info-container text-info dark:bg-blue-950/60 dark:text-blue-300',
    'En progreso': 'bg-info-container text-info dark:bg-blue-950/60 dark:text-blue-300',
    Reanudando: 'bg-info-container text-info dark:bg-blue-950/60 dark:text-blue-300',
    Media: 'bg-info-container text-info dark:bg-blue-950/60 dark:text-blue-300',
    Baja: 'bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant',
    Pendiente: 'bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-pill font-label text-xs font-semibold whitespace-nowrap ${
        styles[status] || styles.Pendiente
      }`}
    >
      {status}
    </span>
  );
}
