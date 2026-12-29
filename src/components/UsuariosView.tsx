import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowUp, ClipboardList, Crown, Headset, KeyRound, LifeBuoy, Network, Pencil, ShieldCheck, UserCheck, UserPlus, UserX, X } from 'lucide-react';
import { USER_ROLES } from '../data/rolesData';
import { inicialesDe } from '../data/usuariosData';
import type { AppUser, UserRole } from '../types';
import { DcaCard } from './DcaCard';
import { UsuarioEditModal, type UsuarioPatch } from './UsuarioEditModal';
import { filterUsers, hasUsuarioFilters, type UsuariosState } from './usuariosState';

const ROL_ICON: Record<UserRole, typeof Crown> = {
  Superadministrador: Crown,
  Administrador: ShieldCheck,
  Coordinador: Network,
  'Soporte Senior': Headset,
  'Soporte Junior': Headset,
  'Revisión Diaria': ClipboardList,
  Backup: LifeBuoy,
};

const CHECKBOX_CLASS = 'w-4 h-4 accent-light-primary cursor-pointer';
const ROW_BUTTON_CLASS =
  'inline-flex items-center justify-center gap-1.5 min-h-[32px] px-2.5 rounded-btn border font-label text-xs font-semibold transition-colors whitespace-nowrap';

function Avatar({ nombre }: { nombre: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-pill bg-light-primary/10 text-light-primary dark:bg-dark-surface-container dark:text-dark-title text-xs font-bold"
    >
      {inicialesDe(nombre)}
    </span>
  );
}

function RolPill({ rol }: { rol: UserRole }) {
  const Icon = ROL_ICON[rol];
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-pill border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-xs font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {rol}
    </span>
  );
}

function EstatusPill({ activo }: { activo: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill text-xs font-semibold whitespace-nowrap ${
        activo
          ? 'bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300'
          : 'bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant'
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
      {activo ? 'Activo' : 'Inactivo'}
    </span>
  );
}

export function UsuariosView({
  users,
  state,
  onAddUser,
  onToggleActive,
  onUpdateUser,
  onNotify,
}: {
  users: AppUser[];
  state: UsuariosState;
  onAddUser: (user: Omit<AppUser, 'id' | 'ultimoAcceso'>) => void;
  onToggleActive: (id: string) => void;
  onUpdateUser: (id: string, patch: UsuarioPatch) => void;
  onNotify: (message: string) => void;
}) {
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [seleccion, setSeleccion] = useState<string[]>([]);
  const [ascendente, setAscendente] = useState(true);

  const visibles = filterUsers(users, state.filters).sort(
    (a, b) => a.nombre.localeCompare(b.nombre, 'es') * (ascendente ? 1 : -1),
  );
  // Las acciones en bloque solo tocan lo que está a la vista, nunca filas ocultas por un filtro.
  const seleccionados = visibles.filter((user) => seleccion.includes(user.id));
  const activosSeleccionados = seleccionados.filter((user) => user.activo);
  const todosMarcados = visibles.length > 0 && seleccionados.length === visibles.length;
  const editing = users.find((user) => user.id === editingId);

  const toggleSeleccion = (id: string) =>
    setSeleccion((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  const toggleTodos = () => setSeleccion(todosMarcados ? [] : visibles.map((user) => user.id));

  const cambiarEstado = (user: AppUser) => {
    onToggleActive(user.id);
    onNotify(`${user.nombre} ahora está ${user.activo ? 'inactivo' : 'activo'}.`);
  };

  const desactivarSeleccionados = () => {
    activosSeleccionados.forEach((user) => onToggleActive(user.id));
    onNotify(`Usuarios desactivados: ${activosSeleccionados.length}.`);
    setSeleccion([]);
  };

  const renderAcciones = (user: AppUser) => (
    <>
      <button
        type="button"
        onClick={() => setEditingId(user.id)}
        aria-label={`Editar a ${user.nombre}`}
        className={`${ROW_BUTTON_CLASS} border-light-outline-variant dark:border-dark-outline-variant text-light-title dark:text-dark-title hover:border-light-primary`}
      >
        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
        Editar
      </button>
      <button
        type="button"
        onClick={() => cambiarEstado(user)}
        aria-label={`${user.activo ? 'Desactivar' : 'Activar'} a ${user.nombre}`}
        className={`${ROW_BUTTON_CLASS} min-w-28 ${
          user.activo
            ? 'border-error/30 text-error hover:bg-error-container dark:text-rose-300 dark:hover:bg-rose-950/60'
            : 'border-success/30 text-success hover:bg-success-container dark:text-emerald-300 dark:hover:bg-emerald-950/60'
        }`}
      >
        {user.activo ? <UserX className="w-3.5 h-3.5" aria-hidden="true" /> : <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />}
        {user.activo ? 'Desactivar' : 'Activar'}
      </button>
    </>
  );

  const SortIcon = ascendente ? ArrowUp : ArrowDown;

  return (
    <div className="flex flex-col gap-3">
      <div data-guia="usuarios-barra" className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <strong className="text-light-title dark:text-dark-title">
            {visibles.length === users.length ? users.length : `${visibles.length} de ${users.length}`} usuarios
          </strong>{' '}
          · quién puede entrar, con qué rol y el estado de su cuenta.
        </p>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex items-center justify-center gap-2 min-h-[38px] px-4 rounded-btn bg-navy text-white font-label text-xs font-semibold hover:bg-navy-bright transition-colors whitespace-nowrap"
        >
          <UserPlus className="w-4 h-4" aria-hidden="true" />
          Nuevo usuario
        </button>
      </div>

      {seleccionados.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-card border border-light-primary/25 bg-light-primary/5 dark:border-dark-outline dark:bg-dark-surface-container">
          <span className="text-sm font-semibold text-light-title dark:text-dark-title" aria-live="polite">
            {seleccionados.length} {seleccionados.length === 1 ? 'usuario seleccionado' : 'usuarios seleccionados'}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setSeleccion([])} className="px-2 text-xs font-semibold text-light-primary dark:text-dark-title hover:underline">
              Limpiar selección
            </button>
            <button
              type="button"
              onClick={() => onNotify(`Credenciales exportadas de ${seleccionados.length} usuario(s) (demo).`)}
              className={`${ROW_BUTTON_CLASS} border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-title dark:text-dark-title hover:border-light-primary`}
            >
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              Exportar credenciales
            </button>
            <button
              type="button"
              onClick={desactivarSeleccionados}
              disabled={activosSeleccionados.length === 0}
              className={`${ROW_BUTTON_CLASS} border-error bg-error text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              <UserX className="w-3.5 h-3.5" aria-hidden="true" />
              Desactivar seleccionados
            </button>
          </div>
        </div>
      )}

      {visibles.length === 0 ? (
        <DcaCard className="p-8 flex flex-col items-center gap-2 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span>Ningún usuario coincide con los filtros.</span>
          {hasUsuarioFilters(state.filters) && (
            <button type="button" onClick={state.clearFilters} className="text-xs font-semibold text-light-primary dark:text-dark-title hover:underline">
              Limpiar filtros
            </button>
          )}
        </DcaCard>
      ) : (
        <>
          <DcaCard guia="usuarios-tabla" className="hidden lg:block">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-[11px] uppercase tracking-wide font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="w-12 py-2.5 pl-4">
                    <input type="checkbox" className={CHECKBOX_CLASS} checked={todosMarcados} onChange={toggleTodos} aria-label="Seleccionar todos" />
                  </th>
                  <th className="py-2.5 px-3" aria-sort={ascendente ? 'ascending' : 'descending'}>
                    <button type="button" onClick={() => setAscendente((value) => !value)} className="inline-flex items-center gap-1 uppercase tracking-wide font-semibold">
                      Nombre
                      <SortIcon className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </th>
                  <th className="hidden xl:table-cell py-2.5 px-3">Correo</th>
                  <th className="py-2.5 px-3">Rol</th>
                  <th className="py-2.5 px-3">Estatus</th>
                  <th className="py-2.5 px-3">Alta</th>
                  <th className="py-2.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-sm">
                {visibles.map((user) => (
                  <tr
                    key={user.id}
                    className={`${seleccion.includes(user.id) ? 'bg-light-primary/5 dark:bg-dark-surface-container' : ''} hover:bg-light-surface-container dark:hover:bg-dark-surface-container`}
                  >
                    <td className="py-2.5 pl-4">
                      <input
                        type="checkbox"
                        className={CHECKBOX_CLASS}
                        checked={seleccion.includes(user.id)}
                        onChange={() => toggleSeleccion(user.id)}
                        aria-label={`Seleccionar a ${user.nombre}`}
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar nombre={user.nombre} />
                        <div className="min-w-0">
                          <div className="font-semibold text-light-title dark:text-dark-title whitespace-nowrap">{user.nombre}</div>
                          {/* Sin columna propia bajo xl: el correo va debajo del nombre. */}
                          <div className="xl:hidden font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">{user.correo}</div>
                        </div>
                      </div>
                    </td>
                    <td className="hidden xl:table-cell py-2.5 px-3 font-mono text-xs text-light-on-surface dark:text-dark-on-surface">{user.correo}</td>
                    <td className="py-2.5 px-3">
                      <RolPill rol={user.rol} />
                    </td>
                    <td className="py-2.5 px-3">
                      <EstatusPill activo={user.activo} />
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">{user.alta ?? '—'}</td>
                    <td className="py-2.5 px-4">
                      <div className="flex justify-end gap-2">{renderAcciones(user)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DcaCard>

          {/* Bajo lg la tabla no cabe: una tarjeta por usuario. */}
          <ul data-guia="usuarios-tabla" className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {visibles.map((user) => (
              <li key={user.id}>
                <DcaCard stripe={false} className="h-full p-3 flex flex-col gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      className={CHECKBOX_CLASS}
                      checked={seleccion.includes(user.id)}
                      onChange={() => toggleSeleccion(user.id)}
                      aria-label={`Seleccionar a ${user.nombre}`}
                    />
                    <Avatar nombre={user.nombre} />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-light-title dark:text-dark-title truncate">{user.nombre}</div>
                      <div className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">{user.correo}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <RolPill rol={user.rol} />
                    <EstatusPill activo={user.activo} />
                    <span className="ml-auto font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">Alta {user.alta ?? '—'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">{renderAcciones(user)}</div>
                </DcaCard>
              </li>
            ))}
          </ul>
        </>
      )}

      {creating && (
        <NuevoUsuarioModal
          onClose={() => setCreating(false)}
          onCreate={(user) => {
            onAddUser(user);
            setCreating(false);
          }}
        />
      )}

      {editing && (
        <UsuarioEditModal
          key={editing.id}
          usuario={editing}
          onClose={() => setEditingId(null)}
          onSave={(patch, activo) => {
            if (activo !== editing.activo) onToggleActive(editing.id);
            onUpdateUser(editing.id, patch);
            setEditingId(null);
          }}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}

function NuevoUsuarioModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (user: Omit<AppUser, 'id' | 'ultimoAcceso'>) => void;
}) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [departamento, setDepartamento] = useState('Operaciones ETL');
  const [rol, setRol] = useState<UserRole>('Soporte Junior');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!nombre.trim() || !correo.trim()) return;
    onCreate({
      nombre: nombre.trim(),
      correo: correo.trim(),
      departamento: departamento.trim() || 'Operaciones ETL',
      rol,
      activo: true,
      alta: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' }),
      cuentas: [],
    });
  };

  const inputClass =
    'min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface';
  const labelClass = 'flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant';

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-background/60 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label="Registrar nuevo usuario">
      <DcaCard className="w-full max-w-md max-h-full overflow-y-auto p-6 rounded-modal">
        <div className="flex items-center justify-between mb-4 pt-1">
          <h2 className="font-title text-lg font-bold text-light-title dark:text-dark-title">Registrar nuevo usuario</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="p-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className={labelClass}>
            Nombre completo
            <input required value={nombre} onChange={(e) => setNombre(e.target.value)} className={inputClass} />
          </label>
          <label className={labelClass}>
            Correo corporativo
            <input required type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} className={inputClass} />
          </label>
          <label className={labelClass}>
            Departamento
            <input value={departamento} onChange={(e) => setDepartamento(e.target.value)} className={inputClass} />
          </label>
          <label className={labelClass}>
            Rol asignado
            <select value={rol} onChange={(e) => setRol(e.target.value as UserRole)} className={inputClass}>
              {USER_ROLES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} className="min-h-[42px] px-4 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold text-light-on-surface dark:text-dark-on-surface">
              Cancelar
            </button>
            <button type="submit" className="min-h-[42px] px-4 rounded-btn bg-navy text-white text-sm font-semibold hover:bg-navy-bright">
              Guardar usuario
            </button>
          </div>
        </form>
      </DcaCard>
    </div>,
    document.body,
  );
}
