import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { X } from 'lucide-react';
import { inicialesDe } from '../data/usuariosData';
import type { AppUser, RouteId, UserRole } from '../types';
import { CuentasClientePanel } from './CuentasClientePanel';
import { useVistasDeRol } from './rolesContext';
import { UsuarioDatosPanel, type DatosUsuario, type ErroresDatos } from './UsuarioDatosPanel';
import { UsuarioVistasPanel } from './UsuarioVistasPanel';
import { FOCUS_RING, HELP_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './usuarioEditStyles';

export type UsuarioPatch = Pick<AppUser, 'nombre' | 'correo' | 'rol' | 'vistas' | 'cuentas'>;

type Pestana = 'datos' | 'vistas' | 'cuentas';

const PESTANAS: { id: Pestana; label: string }[] = [
  { id: 'datos', label: 'Datos' },
  { id: 'vistas', label: 'Vistas' },
  { id: 'cuentas', label: 'Cuentas' },
];

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const mismoConjunto = (a: string[], b: string[]) => a.length === b.length && a.every((item) => b.includes(item));

export function UsuarioEditModal({
  usuario,
  onClose,
  onSave,
  onNotify,
}: {
  usuario: AppUser;
  onClose: () => void;
  onSave: (patch: UsuarioPatch, activo: boolean) => void;
  onNotify: (message: string) => void;
}) {
  const vistasDeRol = useVistasDeRol();
  const vistasIniciales = () => {
    const permitidas = vistasDeRol(usuario.rol);
    return (usuario.vistas ?? permitidas).filter((vista) => permitidas.includes(vista));
  };
  const [datos, setDatos] = useState<DatosUsuario>({
    nombre: usuario.nombre,
    correo: usuario.correo,
    rol: usuario.rol,
    activo: usuario.activo,
  });
  const [vistas, setVistas] = useState<RouteId[]>(vistasIniciales);
  const [cuentas, setCuentas] = useState<string[]>(usuario.cuentas ?? []);
  const [password, setPassword] = useState<string | null>(null);
  const [pestana, setPestana] = useState<Pestana>('datos');
  const [intentoGuardar, setIntentoGuardar] = useState(false);
  const [confirmarSalida, setConfirmarSalida] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const focoAntesDeConfirmar = useRef<HTMLElement | null>(null);

  // <dialog> modal nativo: atrapa el foco y deja inerte el fondo; al cerrar, el foco vuelve a «Editar».
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const anterior = document.activeElement as HTMLElement | null;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
    return () => {
      dialog.close();
      anterior?.focus();
    };
  }, []);

  const permitidas = vistasDeRol(datos.rol);
  const activas = vistas.filter((vista) => permitidas.includes(vista));

  const errores: ErroresDatos = {
    nombre: datos.nombre.trim() ? undefined : 'Escribe el nombre completo.',
    correo: CORREO_VALIDO.test(datos.correo.trim()) ? undefined : 'Escribe un correo como nombre@empresa.mx.',
    password: password && password.length < 8 ? 'La contraseña necesita al menos 8 caracteres.' : undefined,
  };

  const cambios = [
    (datos.nombre !== usuario.nombre ||
      datos.correo !== usuario.correo ||
      datos.rol !== usuario.rol ||
      datos.activo !== usuario.activo ||
      Boolean(password)) &&
      'datos',
    !mismoConjunto(activas, vistasIniciales()) && 'vistas',
    !mismoConjunto(cuentas, usuario.cuentas ?? []) && 'cuentas',
  ].filter(Boolean);

  const cambiarDatos = (cambio: Partial<DatosUsuario>) => {
    // Al cambiar de rol se activan las vistas que el rol nuevo agrega; las demás se respetan.
    if (cambio.rol) {
      const antes = vistasDeRol(datos.rol);
      const nuevas = vistasDeRol(cambio.rol as UserRole).filter((vista) => !antes.includes(vista));
      setVistas((previas) => [...new Set([...previas, ...nuevas])]);
    }
    setDatos((previos) => ({ ...previos, ...cambio }));
  };

  const intentarCerrar = () => {
    if (cambios.length === 0) {
      onClose();
      return;
    }
    focoAntesDeConfirmar.current = document.activeElement as HTMLElement | null;
    setConfirmarSalida(true);
  };

  const seguirEditando = () => {
    setConfirmarSalida(false);
    focoAntesDeConfirmar.current?.focus();
  };

  const irA = (destino: Pestana, idCampo: string) => {
    // La pestaña tiene que estar visible antes de poder enfocar algo dentro de ella.
    flushSync(() => setPestana(destino));
    document.getElementById(idCampo)?.focus();
  };

  const guardar = (event: React.FormEvent) => {
    event.preventDefault();
    setIntentoGuardar(true);
    const campo = (['nombre', 'correo', 'password'] as const).find((item) => errores[item]);
    if (campo) return irA('datos', `usuario-${campo}`);
    if (activas.length === 0) return irA('vistas', 'tab-vistas');
    onSave(
      { nombre: datos.nombre.trim(), correo: datos.correo.trim(), rol: datos.rol, vistas: activas.length === permitidas.length ? undefined : activas, cuentas },
      datos.activo,
    );
    onNotify(password ? 'Usuario y contraseña actualizados (demo).' : 'Usuario actualizado.');
  };

  const navegarPestanas = (event: React.KeyboardEvent) => {
    const actual = PESTANAS.findIndex((item) => item.id === pestana);
    const destino = {
      ArrowRight: (actual + 1) % PESTANAS.length,
      ArrowLeft: (actual - 1 + PESTANAS.length) % PESTANAS.length,
      Home: 0,
      End: PESTANAS.length - 1,
    }[event.key];
    if (destino === undefined) return;
    event.preventDefault();
    irA(PESTANAS[destino].id, `tab-${PESTANAS[destino].id}`);
  };

  const conteo: Record<Pestana, string | null> = {
    datos: null,
    vistas: `${activas.length}/${permitidas.length}`,
    cuentas: String(cuentas.length),
  };

  const panel = (id: Pestana, contenido: React.ReactNode) => (
    <div role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={pestana !== id}>
      {contenido}
    </div>
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="editar-usuario-titulo"
      aria-describedby="editar-usuario-resumen"
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        if (confirmarSalida) seguirEditando();
        else intentarCerrar();
      }}
      onCancel={(event) => {
        event.preventDefault();
        intentarCerrar();
      }}
      className="m-auto w-[min(40rem,calc(100vw-1rem))] max-w-none h-[min(43rem,calc(100dvh-1rem))] max-h-none p-0 overflow-hidden rounded-modal border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface shadow-2xl backdrop:bg-dark-background/60"
    >
      <form noValidate onSubmit={guardar} className="h-full flex flex-col">
        <header className="flex items-center gap-3 px-4 sm:px-6 pt-3 pb-2">
          <span aria-hidden="true" className="inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-pill bg-light-primary/10 text-light-primary dark:bg-dark-surface-container dark:text-dark-title text-sm font-bold">
            {inicialesDe(usuario.nombre)}
          </span>
          <div className="flex-1 min-w-0">
            <h2 id="editar-usuario-titulo" className="font-title text-lg font-bold text-light-title dark:text-dark-title">
              Editar usuario
            </h2>
            <p id="editar-usuario-resumen" className={HELP_CLASS}>
              {usuario.nombre} · Alta {usuario.alta ?? '—'} · Último acceso {usuario.ultimoAcceso}
            </p>
          </div>
          <button type="button" onClick={intentarCerrar} aria-label="Cerrar" className={`inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-btn hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${FOCUS_RING}`}>
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <div role="tablist" aria-label="Secciones del usuario" onKeyDown={navegarPestanas} className="flex gap-1 px-4 sm:px-6 border-b border-light-outline dark:border-dark-outline">
          {PESTANAS.map((item) => {
            const activa = pestana === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`tab-${item.id}`}
                aria-selected={activa}
                aria-controls={`panel-${item.id}`}
                tabIndex={activa ? 0 : -1}
                onClick={() => setPestana(item.id)}
                className={`inline-flex items-center gap-2 min-h-11 px-3 sm:px-4 -mb-px border-b-[3px] text-sm font-semibold rounded-t-btn ${
                  activa
                    ? 'border-light-primary text-light-primary dark:border-dark-primary dark:text-dark-primary'
                    : 'border-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-title dark:hover:text-dark-title'
                } ${FOCUS_RING} -outline-offset-2!`}
              >
                {item.label}
                {conteo[item.id] !== null && (
                  <span className="px-1.5 py-0.5 rounded-pill bg-light-background dark:bg-dark-surface-container text-xs tabular-nums text-light-title dark:text-dark-title">
                    {conteo[item.id]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto dca-scroll px-4 sm:px-6 py-4">
          {panel(
            'datos',
            <UsuarioDatosPanel
              datos={datos}
              onChange={cambiarDatos}
              password={password}
              onPasswordChange={setPassword}
              errores={intentoGuardar ? errores : {}}
            />,
          )}
          {panel('vistas', <UsuarioVistasPanel rol={datos.rol} activas={activas} onChange={setVistas} />)}
          {panel('cuentas', <CuentasClientePanel marcadas={cuentas} onChange={setCuentas} />)}
        </div>

        <footer className="flex flex-wrap items-center justify-end gap-2 px-4 sm:px-6 py-3 border-t border-light-outline dark:border-dark-outline">
          <p aria-live="polite" className={`w-full sm:w-auto sm:mr-auto ${confirmarSalida ? 'text-sm font-semibold text-warning dark:text-amber-300' : HELP_CLASS}`}>
            {confirmarSalida
              ? '¿Descartar los cambios sin guardar?'
              : cambios.length > 0
                ? `Sin guardar: ${cambios.join(', ')}`
                : 'Sin cambios'}
          </p>
          {/* En el teléfono los dos botones comparten una fila. */}
          {confirmarSalida ? (
            <div key="confirmar" className="flex gap-2 w-full sm:w-auto *:flex-1 sm:*:flex-none">
              <button type="button" autoFocus onClick={seguirEditando} className={SECONDARY_BUTTON_CLASS}>
                Seguir editando
              </button>
              <button type="button" onClick={onClose} className={PRIMARY_BUTTON_CLASS}>
                Descartar
              </button>
            </div>
          ) : (
            <div key="normal" className="flex gap-2 w-full sm:w-auto *:flex-1 sm:*:flex-none">
              <button type="button" onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
                Cancelar
              </button>
              <button type="submit" disabled={cambios.length === 0} className={PRIMARY_BUTTON_CLASS}>
                Guardar cambios
              </button>
            </div>
          )}
        </footer>
      </form>
    </dialog>
  );
}
