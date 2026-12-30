import React from 'react';
import { CheckCircle2, X } from 'lucide-react';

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
