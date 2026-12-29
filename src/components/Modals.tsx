import React from 'react';
import { CheckCircle2, Layers, Shield, X } from 'lucide-react';
import { DcaCard } from './DcaCard';
import { UserRole } from '../types';

interface WelcomeModalProps {
  open: boolean;
  onClose: () => void;
  currentRole: UserRole;
}

export function WelcomeModal({ open, onClose, currentRole }: WelcomeModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-background/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
    >
      <DcaCard className="w-full max-w-lg p-6 flex flex-col gap-5 rounded-modal">
        <div className="flex items-start justify-between gap-4 pt-1">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-btn bg-navy text-accent font-mono text-base font-bold shrink-0">
              D
            </span>
            <div>
              <h2
                id="welcome-modal-title"
                className="font-title text-lg font-bold text-light-title dark:text-dark-title"
              >
                Guía de bienvenida · DCA
              </h2>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Sesión actual: {currentRole}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guía"
            className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-btn text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <ul className="flex flex-col gap-3 font-body text-sm text-light-on-surface dark:text-dark-on-surface">
          <li className="flex items-start gap-3">
            <Layers className="w-5 h-5 text-light-secondary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Revisiones Diarias y Monitoreo:</strong> Supervisa el estado de las cargas ETL de la red de concesionarios BITAM, filtra por región y resuelve alertas.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-light-secondary dark:text-dark-primary shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Visibilidad por rol:</strong> Usa el selector de rol en la pantalla principal para validar cómo se ajustan las secciones del menú lateral.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-success dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Cambios locales:</strong> Todas tus acciones (alertas resueltas, reportes creados, cubos reanudados y preferencias) se guardan en este navegador.
            </span>
          </li>
        </ul>

        <div className="flex justify-end pt-2 border-t border-light-outline dark:border-dark-outline">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 rounded-btn bg-light-primary text-white font-label text-sm font-semibold hover:bg-light-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring transition-colors"
          >
            Entendido
          </button>
        </div>
      </DcaCard>
    </div>
  );
}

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
