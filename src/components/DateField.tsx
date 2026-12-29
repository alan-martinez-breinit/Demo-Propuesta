import React from 'react';
import { Calendar } from 'lucide-react';
import { formatDates } from '../utils/formatDates';

interface DateFieldProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  /** Alto y tamaño de letra; por defecto, el compacto de los filtros. */
  className?: string;
}

/** Campo de fecha que muestra «01 Dic 2026»; el calendario es el del navegador. */
export function DateField({ label, placeholder, value, onChange, className = 'min-h-[32px] text-xs' }: DateFieldProps) {
  return (
    <label className={`relative flex items-center justify-between gap-1.5 w-full min-w-0 px-2 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-medium text-light-on-surface dark:text-dark-on-surface focus-within:ring-2 focus-within:ring-focus-ring ${className}`}>
      <span className={`truncate ${value ? '' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
        {value ? formatDates(value) : placeholder}
      </span>
      <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <input
        type="date"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onClick={(e) => e.currentTarget.showPicker?.()}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
    </label>
  );
}
