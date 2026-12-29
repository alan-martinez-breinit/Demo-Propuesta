import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { DcaCard } from './DcaCard';

interface LogoutScreenProps {
  onReconnect: () => void;
  userName: string;
}

export function LogoutScreen({ onReconnect, userName }: LogoutScreenProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-light-background dark:bg-dark-background">
      <DcaCard className="w-full max-w-md p-8 flex flex-col items-center text-center gap-5">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-card bg-gradient-to-b from-navy to-navy-bright text-accent font-mono text-2xl font-bold">
          D
        </span>
        <div className="flex flex-col gap-1.5">
          <h1 className="font-headline text-xl font-bold text-light-title dark:text-dark-title">
            Sesión cerrada
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Has salido de DCA — Monitoreo ETL ({userName}). Tus preferencias de vista y registros locales siguen disponibles al volver a ingresar.
          </p>
        </div>
        <button
          type="button"
          onClick={onReconnect}
          className="w-full min-h-[44px] px-6 py-2.5 rounded-btn bg-light-primary text-white font-label text-sm font-semibold hover:bg-light-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring transition-colors"
        >
          Volver a ingresar
        </button>
      </DcaCard>
    </div>
  );
}

export function Toast({ message, onDismiss }: { message: string | null; onDismiss: () => void }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 right-4 sm:right-5 z-50 max-w-sm flex items-center gap-3 px-4 py-3 rounded-btn bg-navy text-white shadow-lg border border-navy-bright"
    >
      <CheckCircle2 className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
      <span className="font-body text-sm flex-1">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Cerrar notificación"
        className="text-white/80 hover:text-white p-1"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
