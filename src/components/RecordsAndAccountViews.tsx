import React, { useState } from 'react';
import { Moon, Plus, Sun, X } from 'lucide-react';
import {
  AuditEntry,
  BugReport,
  NewsItem,
  ReportStatus,
  UserPreferences,
  UserRole,
} from '../types';
import { DcaCard, StatusPill } from './DcaCard';

export function BitacoraView({ entries }: { entries: AuditEntry[] }) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
          Bitácora de Actividad
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Registro cronológico de cambios de rol, resoluciones de alertas y operaciones administrativas.
        </p>
      </div>

      <DcaCard className="p-4 sm:p-5">
        <div className="overflow-x-auto dca-scroll">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-light-outline dark:border-dark-outline text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2.5 pr-3">Fecha</th>
                <th className="py-2.5 px-3">Usuario</th>
                <th className="py-2.5 px-3">Módulo</th>
                <th className="py-2.5 px-3">Acción</th>
                <th className="py-2.5 pl-3">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-sm">
              {entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-light-surface-container dark:hover:bg-dark-surface-container">
                  <td className="py-3 pr-3 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap tabular-nums">
                    {entry.fecha}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-light-title dark:text-dark-title">{entry.usuario}</div>
                    <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{entry.rol}</div>
                  </td>
                  <td className="py-3 px-3 text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {entry.modulo}
                  </td>
                  <td className="py-3 px-3 font-semibold text-light-secondary dark:text-dark-primary whitespace-nowrap">
                    {entry.accion}
                  </td>
                  <td className="py-3 pl-3 text-light-on-surface dark:text-dark-on-surface">
                    {entry.detalle}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DcaCard>
    </div>
  );
}

export function NoticiasView({
  news,
  onAddNews,
}: {
  news: NewsItem[];
  onAddNews: (item: Omit<NewsItem, 'id' | 'fecha'>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState<NewsItem['categoria']>('Aviso operativo');
  const [contenido, setContenido] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !contenido.trim()) return;
    onAddNews({
      titulo: titulo.trim(),
      categoria,
      contenido: contenido.trim(),
      autor: 'Carlos Mendoza',
      fijada: false,
    });
    setTitulo('');
    setContenido('');
    setOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
            Noticias y Avisos
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Comunicados de mantenimiento y actualizaciones del entorno BITAM.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-btn bg-light-primary text-white font-label text-sm font-semibold hover:bg-light-secondary transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Publicar aviso</span>
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {news.map((item) => (
          <DcaCard key={item.id} className="p-5 flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant pt-0.5">
              <span className="font-semibold text-light-secondary dark:text-dark-primary">{item.categoria}</span>
              <span aria-hidden="true">·</span>
              <span>{item.fecha}</span>
              <span aria-hidden="true">·</span>
              <span>{item.autor}</span>
              {item.fijada && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-warning dark:text-amber-400">Destacado</span>
                </>
              )}
            </div>
            <h2 className="font-title text-lg font-bold text-light-title dark:text-dark-title">
              {item.titulo}
            </h2>
            <p className="font-body text-sm text-light-on-surface dark:text-dark-on-surface leading-relaxed">
              {item.contenido}
            </p>
          </DcaCard>
        ))}
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-background/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <DcaCard className="w-full max-w-md p-6 rounded-modal">
            <div className="flex items-center justify-between mb-4 pt-1">
              <h2 className="font-title text-lg font-bold text-light-title dark:text-dark-title">
                Publicar nuevo aviso
              </h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar" className="p-2">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Título
                <input
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Categoría
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value as NewsItem['categoria'])}
                  className="min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  <option value="Aviso operativo">Aviso operativo</option>
                  <option value="Mantenimiento">Mantenimiento</option>
                  <option value="Actualización">Actualización</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Contenido
                <textarea
                  required
                  rows={4}
                  value={contenido}
                  onChange={(e) => setContenido(e.target.value)}
                  className="p-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="min-h-[42px] px-4 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-4 rounded-btn bg-light-primary text-white text-sm font-semibold hover:bg-light-secondary"
                >
                  Publicar
                </button>
              </div>
            </form>
          </DcaCard>
        </div>
      )}
    </div>
  );
}

export function ReportesView({
  reports,
  onAddReport,
  onUpdateReportStatus,
  userName,
}: {
  reports: BugReport[];
  onAddReport: (report: Omit<BugReport, 'id' | 'fecha' | 'estado'>) => void;
  onUpdateReportStatus: (id: string, estado: ReportStatus) => void;
  userName: string;
}) {
  const [open, setOpen] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [modulo, setModulo] = useState('Dashboard');
  const [prioridad, setPrioridad] = useState<BugReport['prioridad']>('Media');
  const [descripcion, setDescripcion] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !descripcion.trim()) return;
    onAddReport({
      titulo: titulo.trim(),
      modulo,
      prioridad,
      descripcion: descripcion.trim(),
      reportadoPor: userName,
    });
    setTitulo('');
    setDescripcion('');
    setOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
            Reportes de Incidencias
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Levanta y da seguimiento a fallas técnicas. Los reportes abiertos se reflejan en el menú lateral.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-btn bg-light-primary text-white font-label text-sm font-semibold hover:bg-light-secondary transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Nuevo reporte</span>
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {reports.map((rep) => (
          <DcaCard key={rep.id} className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col gap-1.5 pt-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {rep.id} · {rep.modulo}
                </span>
                <StatusPill status={rep.prioridad} />
                <StatusPill status={rep.estado} />
              </div>
              <h2 className="font-title text-base font-bold text-light-title dark:text-dark-title">
                {rep.titulo}
              </h2>
              <p className="font-body text-sm text-light-on-surface dark:text-dark-on-surface">
                {rep.descripcion}
              </p>
              <p className="font-body text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Reportado por {rep.reportadoPor} · {rep.fecha}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 shrink-0">
              {(['Abierto', 'En progreso', 'Cerrado'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onUpdateReportStatus(rep.id, st)}
                  className={`min-h-[36px] px-3 rounded-btn font-label text-xs font-semibold transition-colors whitespace-nowrap ${
                    rep.estado === st
                      ? 'bg-light-primary text-white dark:bg-dark-primary dark:text-dark-on-primary'
                      : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-title dark:hover:text-dark-title'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </DcaCard>
        ))}
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-background/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <DcaCard className="w-full max-w-md p-6 rounded-modal">
            <div className="flex items-center justify-between mb-4 pt-1">
              <h2 className="font-title text-lg font-bold text-light-title dark:text-dark-title">
                Nuevo reporte
              </h2>
              <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar" className="p-2">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Título
                <input
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Módulo
                  <select
                    value={modulo}
                    onChange={(e) => setModulo(e.target.value)}
                    className="min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
                  >
                    <option value="Dashboard">Dashboard</option>
                    <option value="Análisis Filtrado">Análisis Filtrado</option>
                    <option value="Alertas">Alertas</option>
                    <option value="Cargas de noche">Cargas de noche</option>
                    <option value="Cuentas">Cuentas</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Prioridad
                  <select
                    value={prioridad}
                    onChange={(e) => setPrioridad(e.target.value as BugReport['prioridad'])}
                    className="min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
                  >
                    <option value="Alta">Alta</option>
                    <option value="Media">Media</option>
                    <option value="Baja">Baja</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Descripción
                <textarea
                  required
                  rows={3}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className="p-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="min-h-[42px] px-4 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-4 rounded-btn bg-light-primary text-white text-sm font-semibold hover:bg-light-secondary"
                >
                  Crear reporte
                </button>
              </div>
            </form>
          </DcaCard>
        </div>
      )}
    </div>
  );
}

export function PerfilView({
  userName,
  userEmail,
  currentRole,
  onSaveProfile,
}: {
  userName: string;
  userEmail: string;
  currentRole: UserRole;
  onSaveProfile: (name: string, email: string) => void;
}) {
  const [name, setName] = useState(userName);
  const [email, setEmail] = useState(userEmail);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('');

  return (
    <div className="flex flex-col gap-5 max-w-2xl">
      <div>
        <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
          Perfil de Usuario
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Actualiza tu información visible en la barra lateral y en la bitácora de acciones.
        </p>
      </div>

      <DcaCard className="p-6 flex flex-col gap-5">
        <div className="flex items-center gap-4 pt-1">
          <div className="w-16 h-16 rounded-pill bg-gradient-to-b from-navy to-navy-bright text-accent font-label text-xl font-bold flex items-center justify-center shrink-0">
            {initials || 'U'}
          </div>
          <div>
            <p className="font-title text-lg font-bold text-light-title dark:text-dark-title">{userName}</p>
            <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {currentRole} · Dirección de Datos
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !email.trim()) return;
            onSaveProfile(name.trim(), email.trim());
          }}
          className="flex flex-col gap-4"
        >
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Nombre completo
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-[44px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Correo electrónico
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[44px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
            />
          </label>
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="min-h-[44px] px-5 rounded-btn bg-light-primary text-white font-label text-sm font-semibold hover:bg-light-secondary transition-colors"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </DcaCard>
    </div>
  );
}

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
