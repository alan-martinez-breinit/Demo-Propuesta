import React, { useRef, useState } from 'react';
import { CircleAlert, Eye, EyeOff, KeyRound } from 'lucide-react';
import { USER_ROLES } from '../data/rolesData';
import { useVistasDeRol } from './rolesContext';
import type { UserRole } from '../types';
import { HELP_CLASS, INPUT_CLASS, LABEL_CLASS, SECONDARY_BUTTON_CLASS, TEXT_BUTTON_CLASS, FOCUS_RING } from './usuarioEditStyles';

export interface DatosUsuario {
  nombre: string;
  correo: string;
  rol: UserRole;
  activo: boolean;
}

export type ErroresDatos = Partial<Record<'nombre' | 'correo' | 'password', string>>;

const describe = (...ids: (string | false | undefined)[]) => ids.filter(Boolean).join(' ') || undefined;

function Campo({
  id,
  label,
  ayuda,
  error,
  children,
}: {
  id: string;
  label: string;
  ayuda?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      {children}
      {ayuda && (
        <p id={`${id}-ayuda`} className={HELP_CLASS}>
          {ayuda}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-xs font-semibold text-error dark:text-rose-300">
          <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

export function UsuarioDatosPanel({
  datos,
  onChange,
  password,
  onPasswordChange,
  errores,
}: {
  datos: DatosUsuario;
  onChange: (cambio: Partial<DatosUsuario>) => void;
  /** null = no se cambia la contraseña. */
  password: string | null;
  onPasswordChange: (password: string | null) => void;
  errores: ErroresDatos;
}) {
  const vistasDeRol = useVistasDeRol();
  const [verPassword, setVerPassword] = useState(false);
  // Al cancelar el cambio de contraseña, el foco regresa al botón que lo abrió.
  const devolverFoco = useRef(false);

  return (
    <div className="flex flex-col gap-4">
      <Campo id="usuario-nombre" label="Nombre completo" error={errores.nombre}>
        <input
          id="usuario-nombre"
          required
          autoComplete="off"
          value={datos.nombre}
          onChange={(e) => onChange({ nombre: e.target.value })}
          aria-invalid={Boolean(errores.nombre)}
          aria-describedby={describe(errores.nombre && 'usuario-nombre-error')}
          className={INPUT_CLASS}
        />
      </Campo>

      <Campo id="usuario-correo" label="Correo electrónico" error={errores.correo}>
        <input
          id="usuario-correo"
          type="email"
          required
          autoComplete="off"
          value={datos.correo}
          onChange={(e) => onChange({ correo: e.target.value })}
          aria-invalid={Boolean(errores.correo)}
          aria-describedby={describe(errores.correo && 'usuario-correo-error')}
          className={INPUT_CLASS}
        />
      </Campo>

      <Campo
        id="usuario-rol"
        label="Rol del sistema"
        ayuda={`Este rol permite hasta ${vistasDeRol(datos.rol).length} vistas. Se eligen en la pestaña «Vistas».`}
      >
        <select
          id="usuario-rol"
          value={datos.rol}
          onChange={(e) => onChange({ rol: e.target.value as UserRole })}
          aria-describedby="usuario-rol-ayuda"
          className={INPUT_CLASS}
        >
          {USER_ROLES.map((rol) => (
            <option key={rol} value={rol}>
              {rol}
            </option>
          ))}
        </select>
      </Campo>

      {password === null ? (
        <div className="flex flex-col items-start gap-1.5">
          <span className={LABEL_CLASS}>Contraseña</span>
          <button
            type="button"
            ref={(boton) => {
              if (boton && devolverFoco.current) {
                devolverFoco.current = false;
                boton.focus();
              }
            }}
            onClick={() => onPasswordChange('')}
            className={SECONDARY_BUTTON_CLASS}
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            Cambiar contraseña
          </button>
        </div>
      ) : (
        <Campo id="usuario-password" label="Nueva contraseña" ayuda="Mínimo 8 caracteres." error={errores.password}>
          <div className="flex gap-2">
            <input
              id="usuario-password"
              type={verPassword ? 'text' : 'password'}
              autoComplete="new-password"
              autoFocus
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              aria-invalid={Boolean(errores.password)}
              aria-describedby={describe('usuario-password-ayuda', errores.password && 'usuario-password-error')}
              className={INPUT_CLASS}
            />
            <button
              type="button"
              aria-pressed={verPassword}
              aria-label="Mostrar contraseña"
              onClick={() => setVerPassword((ver) => !ver)}
              className={`${SECONDARY_BUTTON_CLASS} w-11 px-0! shrink-0`}
            >
              {verPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              devolverFoco.current = true;
              setVerPassword(false);
              onPasswordChange(null);
            }}
            className={`${TEXT_BUTTON_CLASS} self-start`}
          >
            No cambiar la contraseña
          </button>
        </Campo>
      )}

      <div className="flex items-center justify-between gap-3 p-3 rounded-input border border-light-outline dark:border-dark-outline">
        <div>
          <span id="usuario-activo-titulo" className={LABEL_CLASS}>
            Cuenta activa
          </span>
          <p id="usuario-activo-ayuda" className={HELP_CLASS}>
            {datos.activo ? 'Puede iniciar sesión.' : 'No puede iniciar sesión.'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span aria-hidden="true" className="w-6 text-right text-xs font-semibold">
            {datos.activo ? 'Sí' : 'No'}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={datos.activo}
            aria-labelledby="usuario-activo-titulo"
            aria-describedby="usuario-activo-ayuda"
            onClick={() => onChange({ activo: !datos.activo })}
            className={`relative h-7 w-12 rounded-pill transition-colors ${datos.activo ? 'bg-success' : 'bg-slate-500'} ${FOCUS_RING}`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-1 left-1 h-5 w-5 rounded-pill bg-white transition-transform ${datos.activo ? 'translate-x-5' : ''}`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
