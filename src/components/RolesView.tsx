import React, { useState } from 'react';
import { CircleAlert, CircleCheck, Lock } from 'lucide-react';
import { TODAS_LAS_VISTAS, USER_ROLES } from '../data/rolesData';
import type { AppUser, RouteId, UserRole, VistasPorRol } from '../types';
import { DcaCard } from './DcaCard';
import {
  FOCUS_RING,
  HELP_CLASS,
  LABEL_CLASS,
  PRIMARY_BUTTON_CLASS,
  SECONDARY_BUTTON_CLASS,
  TEXT_BUTTON_CLASS,
} from './usuarioEditStyles';
import { VistasChecklist } from './VistasChecklist';

const SUPER: UserRole = 'Superadministrador';

const mismoConjunto = (a: RouteId[], b: RouteId[]) => a.length === b.length && a.every((item) => b.includes(item));

const resumenDe = (personas: number) => {
  if (personas === 0) return 'Hoy nadie tiene este rol (mínimo 1 vista).';
  if (personas === 1) return 'Lo que ve la persona con este rol (mínimo 1 vista).';
  return `Lo que ven las ${personas} personas con este rol (mínimo 1 vista).`;
};

export function RolesView({
  vistasPorRol,
  users,
  onSave,
  onPreview,
}: {
  vistasPorRol: VistasPorRol;
  users: AppUser[];
  onSave: (rol: UserRole, vistas: RouteId[]) => void;
  /** Muestra el menú como lo ve ese rol. */
  onPreview: (rol: UserRole) => void;
}) {
  const [rol, setRol] = useState<UserRole>('Administrador');
  const [borrador, setBorrador] = useState<RouteId[]>(vistasPorRol.Administrador);
  // Rol al que se quiso pasar con cambios sin guardar.
  const [pendiente, setPendiente] = useState<UserRole | null>(null);
  const [bloqueado, setBloqueado] = useState(false);
  const [guardado, setGuardado] = useState(false);

  const soloLectura = rol === SUPER;
  const actuales = vistasPorRol[rol];
  const agregadas = borrador.filter((vista) => !actuales.includes(vista));
  const quitadas = actuales.filter((vista) => !borrador.includes(vista));
  const hayCambios = !mismoConjunto(borrador, actuales);
  const personas = users.filter((user) => user.rol === rol).length;

  const editar = (vistas: RouteId[]) => {
    setBorrador(vistas);
    setBloqueado(false);
    setGuardado(false);
    setPendiente(null);
  };

  const toggle = (id: RouteId) => {
    if (!borrador.includes(id)) return editar([...borrador, id]);
    if (borrador.length === 1) return setBloqueado(true);
    editar(borrador.filter((item) => item !== id));
  };

  const abrir = (destino: UserRole) => {
    setRol(destino);
    setBorrador(vistasPorRol[destino]);
    setBloqueado(false);
    setGuardado(false);
    setPendiente(null);
  };

  const elegir = (destino: UserRole) => {
    if (destino === rol) return setPendiente(null);
    if (hayCambios) return setPendiente(destino);
    abrir(destino);
  };

  const guardar = () => {
    onSave(rol, borrador);
    setGuardado(true);
  };

  const estado = hayCambios
    ? `Sin guardar: ${[
        agregadas.length && `se ${agregadas.length === 1 ? 'agrega 1' : `agregan ${agregadas.length}`}`,
        quitadas.length && `se ${quitadas.length === 1 ? 'quita 1' : `quitan ${quitadas.length}`}`,
      ]
        .filter(Boolean)
        .join(', ')}`
    : guardado
      ? 'Cambios guardados.'
      : 'Sin cambios';

  return (
    <div className="flex flex-col gap-3">
      <p className={HELP_CLASS}>
        Elige qué vistas ve cada rol. En Usuarios se le puede quitar alguna a una persona, pero nunca darle una que su rol no tenga.
      </p>

      <label data-guia="roles-lista" className="flex flex-col gap-1 lg:hidden">
        <span className={LABEL_CLASS}>Rol</span>
        <select
          value={pendiente ?? rol}
          onChange={(e) => elegir(e.target.value as UserRole)}
          className={`min-h-11 px-3 rounded-input bg-light-surface dark:bg-dark-surface border border-slate-500 text-sm text-light-title dark:text-dark-title ${FOCUS_RING}`}
        >
          {USER_ROLES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-1 lg:grid-cols-[16rem_minmax(0,1fr)] items-start gap-3">
        <DcaCard guia="roles-lista" className="hidden lg:block p-2">
          <nav aria-label="Roles" className="flex flex-col gap-0.5">
            {USER_ROLES.map((item) => {
              const elegido = item === rol;
              return (
                <button
                  key={item}
                  type="button"
                  aria-current={elegido ? 'true' : undefined}
                  onClick={() => elegir(item)}
                  className={`flex items-center justify-between gap-2 min-h-11 px-3 rounded-btn border text-left text-sm font-semibold ${FOCUS_RING} ${
                    elegido
                      ? 'border-light-primary bg-light-primary/10 text-light-primary dark:border-dark-primary dark:bg-dark-surface-container dark:text-dark-primary'
                      : 'border-transparent text-light-title dark:text-dark-title hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <span className="truncate">{item}</span>
                  <span className={`${HELP_CLASS} shrink-0 font-normal tabular-nums`}>
                    {item === SUPER ? 'Ve todo' : `${vistasPorRol[item].length} de ${TODAS_LAS_VISTAS.length}`}
                  </span>
                </button>
              );
            })}
          </nav>
        </DcaCard>

        <DcaCard guia="roles-detalle" className="p-4 sm:p-5">
          <section aria-labelledby="rol-titulo" className="@container flex flex-col gap-4">
            <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <div>
                <h2 id="rol-titulo" className="font-title text-base font-bold text-light-title dark:text-dark-title">
                  {rol}
                </h2>
                <p className={HELP_CLASS}>
                  {soloLectura ? 'Siempre ve todo, incluidas Roles y Noticias.' : resumenDe(personas)}
                </p>
              </div>
              {!soloLectura && (
                <div className="flex flex-wrap gap-x-2">
                  <button type="button" onClick={() => editar(TODAS_LAS_VISTAS)} className={TEXT_BUTTON_CLASS}>
                    Marcar todas
                  </button>
                  <button type="button" onClick={() => editar(['dashboard'])} className={TEXT_BUTTON_CLASS}>
                    Solo Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => onPreview(rol)}
                    disabled={hayCambios}
                    title={hayCambios ? 'Guarda o descarta los cambios primero' : undefined}
                    className={`${TEXT_BUTTON_CLASS} disabled:opacity-50 disabled:cursor-not-allowed disabled:no-underline`}
                  >
                    Ver el menú con este rol
                  </button>
                </div>
              )}
            </header>

            {bloqueado && (
              <p role="alert" className="flex items-center gap-1.5 text-xs font-semibold text-error dark:text-rose-300">
                <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                El rol debe tener al menos 1 vista activa.
              </p>
            )}

            <VistasChecklist
              disponibles={TODAS_LAS_VISTAS}
              marcadas={borrador}
              onToggle={toggle}
              soloLectura={soloLectura}
              columnas="grid-cols-1 @md:grid-cols-2 @4xl:grid-cols-4"
              nota={(id) => (agregadas.includes(id) ? 'Se agrega' : quitadas.includes(id) ? 'Se quita' : null)}
            />

            <footer className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-3 border-t border-light-outline dark:border-dark-outline">
              {soloLectura ? (
                <p className={`${HELP_CLASS} flex items-center gap-1.5`}>
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  Solo lectura
                </p>
              ) : pendiente ? (
                <React.Fragment key="confirmar">
                  <p role="alert" className="w-full sm:w-auto sm:mr-auto text-sm font-semibold text-light-title dark:text-dark-title">
                    ¿Descartar los cambios de «{rol}»?
                  </p>
                  <button type="button" autoFocus onClick={() => setPendiente(null)} className={SECONDARY_BUTTON_CLASS}>
                    Seguir editando
                  </button>
                  <button type="button" onClick={() => abrir(pendiente)} className={PRIMARY_BUTTON_CLASS}>
                    Descartar y cambiar
                  </button>
                </React.Fragment>
              ) : (
                <React.Fragment key="normal">
                  <p
                    role="status"
                    className={`w-full sm:w-auto sm:mr-auto flex items-center gap-1.5 text-xs ${
                      hayCambios
                        ? 'font-semibold text-warning dark:text-amber-300'
                        : guardado
                          ? 'font-semibold text-success dark:text-emerald-300'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    {guardado && !hayCambios && <CircleCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    {estado}
                  </p>
                  <button
                    type="button"
                    onClick={() => editar(actuales)}
                    disabled={!hayCambios}
                    className={`${SECONDARY_BUTTON_CLASS} disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    Descartar
                  </button>
                  <button type="button" onClick={guardar} disabled={!hayCambios} className={PRIMARY_BUTTON_CLASS}>
                    Guardar cambios
                  </button>
                </React.Fragment>
              )}
            </footer>
          </section>
        </DcaCard>
      </div>
    </div>
  );
}
