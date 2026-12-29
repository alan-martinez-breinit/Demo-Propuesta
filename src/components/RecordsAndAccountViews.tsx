import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  UserPreferences,
} from '../types';
import { DcaCard } from './DcaCard';

export function ConfiguracionView({
  isDark,
  onToggleTheme,
  preferences,
  onChangePreferences,
  onResetDemo,
}: {
  isDark: boolean;
  onToggleTheme: () => void;
  preferences: UserPreferences;
  onChangePreferences: (next: UserPreferences) => void;
  onResetDemo: () => void;
}) {
  return (
    <div className="flex flex-col gap-5 max-w-2xl">
      <div>
        <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
          Configuración
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Personaliza la apariencia, notificaciones y frecuencia de actualización del monitoreo.
        </p>
      </div>

      <DcaCard className="p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-light-outline dark:border-dark-outline pt-1">
          <div>
            <h2 className="font-title text-base font-bold text-light-title dark:text-dark-title">
              Apariencia de interfaz
            </h2>
            <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Alterna entre el tema claro institucional y el tema oscuro de monitoreo.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-sm font-semibold text-light-title dark:text-dark-title whitespace-nowrap shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
            <span>{isDark ? 'Tema claro' : 'Tema oscuro'}</span>
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="font-title text-base font-bold text-light-title dark:text-dark-title">
            Notificaciones
          </h2>
          {(
            [
              ['emailAlertas', 'Recibir alertas críticas por correo electrónico'],
              ['resumenDiario', 'Enviar resumen diario de cargas ETL (07:30 h)'],
              ['alertasCriticasPush', 'Mostrar avisos prioritarios dentro de la consola'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex items-center justify-between gap-3 py-1 cursor-pointer">
              <span className="font-body text-sm text-light-on-surface dark:text-dark-on-surface">{label}</span>
              <input
                type="checkbox"
                checked={preferences[key]}
                onChange={(e) => onChangePreferences({ ...preferences, [key]: e.target.checked })}
                className="w-4 h-4 rounded border-light-outline-variant text-light-primary focus:ring-focus-ring"
              />
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-light-outline dark:border-dark-outline">
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Intervalo de actualización
            <select
              value={preferences.intervaloRefresco}
              onChange={(e) =>
                onChangePreferences({
                  ...preferences,
                  intervaloRefresco: e.target.value as UserPreferences['intervaloRefresco'],
                })
              }
              className="min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
            >
              <option value="1m">Cada 1 minuto</option>
              <option value="5m">Cada 5 minutos</option>
              <option value="15m">Cada 15 minutos</option>
              <option value="manual">Solo manual</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Zona horaria
            <select
              value={preferences.zonaHoraria}
              onChange={(e) => onChangePreferences({ ...preferences, zonaHoraria: e.target.value })}
              className="min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
            >
              <option value="America/Mexico_City (CST)">America/Mexico_City (CST)</option>
              <option value="America/Monterrey (CST)">America/Monterrey (CST)</option>
              <option value="America/Cancun (EST)">America/Cancun (EST)</option>
            </select>
          </label>
        </div>

        <div className="flex justify-end pt-4 border-t border-light-outline dark:border-dark-outline">
          <button
            type="button"
            onClick={onResetDemo}
            className="min-h-[40px] px-4 rounded-btn border border-error/40 text-error dark:text-rose-400 font-label text-xs font-semibold hover:bg-error-container dark:hover:bg-rose-950/40 transition-colors"
          >
            Restablecer datos locales
          </button>
        </div>
      </DcaCard>
    </div>
  );
}
