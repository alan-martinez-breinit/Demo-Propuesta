import React, { useMemo, useState } from 'react';
import { Check, Minus, Plus, Search, X } from 'lucide-react';
import { NAV_SECTIONS } from '../data/mockData';
import { AppUser, DealershipAccount, UserRole } from '../types';
import { DcaCard, StatusPill } from './DcaCard';

export function UsuariosView({
  users,
  onAddUser,
  onToggleActive,
  onChangeUserRole,
}: {
  users: AppUser[];
  onAddUser: (user: Omit<AppUser, 'id' | 'ultimoAcceso'>) => void;
  onToggleActive: (id: string) => void;
  onChangeUserRole: (id: string, role: UserRole) => void;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [departamento, setDepartamento] = useState('Operaciones ETL');
  const [rol, setRol] = useState<UserRole>('Soporte');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !correo.trim()) return;
    onAddUser({
      nombre: nombre.trim(),
      correo: correo.trim(),
      departamento: departamento.trim() || 'Operaciones ETL',
      rol,
      activo: true,
    });
    setNombre('');
    setCorreo('');
    setRol('Soporte');
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
            Gestión de Usuarios
          </h1>
          <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Administra accesos, roles y estado de cuentas del personal operativo.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-btn bg-light-primary text-white font-label text-sm font-semibold hover:bg-light-secondary transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Nuevo usuario</span>
        </button>
      </div>

      <DcaCard className="p-4 sm:p-5">
        <div className="overflow-x-auto dca-scroll">
          <table className="w-full text-left border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-light-outline dark:border-dark-outline text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-2.5 pr-3">Usuario</th>
                <th className="py-2.5 px-3">Departamento</th>
                <th className="py-2.5 px-3">Rol</th>
                <th className="py-2.5 px-3">Último acceso</th>
                <th className="py-2.5 pl-3 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-sm">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-light-surface-container dark:hover:bg-dark-surface-container">
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-light-title dark:text-dark-title">{u.nombre}</div>
                    <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {u.correo}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-light-on-surface dark:text-dark-on-surface">
                    {u.departamento}
                  </td>
                  <td className="py-3 px-3">
                    <select
                      aria-label={`Rol de ${u.nombre}`}
                      value={u.rol}
                      onChange={(e) => onChangeUserRole(u.id, e.target.value as UserRole)}
                      className="min-h-[36px] px-2.5 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-on-surface dark:text-dark-on-surface"
                    >
                      <option value="Superadministrador">Superadministrador</option>
                      <option value="Administrador">Administrador</option>
                      <option value="Soporte">Soporte</option>
                    </select>
                  </td>
                  <td className="py-3 px-3 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {u.ultimoAcceso}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleActive(u.id)}
                      className={`inline-flex items-center px-3 py-1 rounded-pill font-label text-xs font-semibold transition-colors ${
                        u.activo
                          ? 'bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-light-surface-container text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DcaCard>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-background/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <DcaCard className="w-full max-w-md p-6 rounded-modal">
            <div className="flex items-center justify-between mb-4 pt-1">
              <h2 className="font-title text-lg font-bold text-light-title dark:text-dark-title">
                Registrar nuevo usuario
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Cerrar"
                className="p-2 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Nombre completo
                <input
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Correo corporativo
                <input
                  required
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  className="min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Departamento
                <input
                  value={departamento}
                  onChange={(e) => setDepartamento(e.target.value)}
                  className="min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Rol asignado
                <select
                  value={rol}
                  onChange={(e) => setRol(e.target.value as UserRole)}
                  className="min-h-[42px] px-3 rounded-input bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  <option value="Superadministrador">Superadministrador</option>
                  <option value="Administrador">Administrador</option>
                  <option value="Soporte">Soporte</option>
                </select>
              </label>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[42px] px-4 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant text-sm font-semibold text-light-on-surface dark:text-dark-on-surface"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-4 rounded-btn bg-light-primary text-white text-sm font-semibold hover:bg-light-secondary"
                >
                  Guardar usuario
                </button>
              </div>
            </form>
          </DcaCard>
        </div>
      )}
    </div>
  );
}

export function RolesView({
  currentRole,
  onChangeRole,
}: {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
}) {
  const roles: UserRole[] = ['Superadministrador', 'Administrador', 'Soporte'];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
          Roles y Permisos
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Matriz de visibilidad aplicada dinámicamente al menú lateral y módulos de DCA.
        </p>
      </div>

      <DcaCard className="p-4 sm:p-5">
        <div className="overflow-x-auto dca-scroll">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-light-outline dark:border-dark-outline text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-3 pr-3">Sección / Módulo</th>
                {roles.map((r) => (
                  <th key={r} className="py-3 px-3 text-center">
                    <button
                      type="button"
                      onClick={() => onChangeRole(r)}
                      className={`px-3 py-1.5 rounded-pill text-xs font-semibold transition-colors ${
                        currentRole === r
                          ? 'bg-light-primary text-white dark:bg-dark-primary dark:text-dark-on-primary'
                          : 'bg-light-surface-container dark:bg-dark-surface-container text-light-title dark:text-dark-title hover:border-light-primary'
                      }`}
                    >
                      {r}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline dark:divide-dark-outline text-sm">
              {NAV_SECTIONS.map((sec) => (
                <React.Fragment key={sec.id}>
                  <tr className="bg-light-surface-container/60 dark:bg-dark-surface-container/60">
                    <td
                      colSpan={4}
                      className="py-2 px-2 text-xs font-label font-bold tracking-wider text-light-title dark:text-dark-title"
                    >
                      {sec.title}
                    </td>
                  </tr>
                  {sec.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3 pl-2 text-light-on-surface dark:text-dark-on-surface">
                        {item.label}
                      </td>
                      {roles.map((r) => {
                        const allowed = item.roles.includes(r);
                        return (
                          <td key={r} className="py-2.5 px-3 text-center">
                            {allowed ? (
                              <span
                                aria-label="Permitido"
                                className="inline-flex items-center justify-center w-7 h-7 rounded-pill bg-success-container text-success dark:bg-emerald-950/60 dark:text-emerald-300"
                              >
                                <Check className="w-4 h-4" aria-hidden="true" />
                              </span>
                            ) : (
                              <span
                                aria-label="Sin permiso"
                                className="inline-flex items-center justify-center w-7 h-7 rounded-pill text-light-on-surface-variant/50 dark:text-dark-on-surface-variant/50"
                              >
                                <Minus className="w-4 h-4" aria-hidden="true" />
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </DcaCard>
    </div>
  );
}

export function CuentasView({
  accounts,
  onNotify,
}: {
  accounts: DealershipAccount[];
  onNotify: (msg: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('Todas');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((a) => {
      const okQ = !q || a.nombre.toLowerCase().includes(q) || a.codigo.toLowerCase().includes(q);
      const okR = region === 'Todas' || a.region === region;
      return okQ && okR;
    });
  }, [accounts, search, region]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-headline dca-fluid-title font-bold text-light-title dark:text-dark-title">
          Cuentas de Concesionarios
        </h1>
        <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Directorio de conectores activos en la red de concesionarios BITAM.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar concesionario o código..."
            className="w-full min-h-[42px] pl-9 pr-3 rounded-input bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
          />
        </div>
        <select
          aria-label="Filtrar cuentas por región"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          className="min-h-[42px] px-3 rounded-input bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-sm text-light-on-surface dark:text-dark-on-surface"
        >
          <option value="Todas">Todas las regiones</option>
          <option value="Norte">Norte</option>
          <option value="Centro">Centro</option>
          <option value="Bajío">Bajío</option>
          <option value="Occidente">Occidente</option>
          <option value="Sur">Sur</option>
        </select>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))' }}>
        {filtered.map((acc) => (
          <DcaCard key={acc.id} className="p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2 pt-0.5">
              <div>
                <p className="font-mono text-xs font-semibold text-light-secondary dark:text-dark-primary">
                  {acc.codigo} · {acc.region}
                </p>
                <h2 className="font-title text-base font-bold text-light-title dark:text-dark-title mt-0.5">
                  {acc.nombre}
                </h2>
              </div>
              <StatusPill status={acc.estado} />
            </div>

            <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-1">
              <span>{acc.grupo} · {acc.conector}</span>
              <span className="font-mono tabular-nums">Últ. sync: {acc.ultimaSincronizacion} · {acc.cubosActivos} cubos</span>
            </div>

            <div className="pt-2 border-t border-light-outline dark:border-dark-outline flex justify-end">
              <button
                type="button"
                onClick={() => onNotify(`Diagnóstico ejecutado para ${acc.nombre} (${acc.codigo}).`)}
                className="min-h-[38px] px-3 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-light-title dark:text-dark-title hover:border-light-primary transition-colors"
              >
                Probar conexión
              </button>
            </div>
          </DcaCard>
        ))}
      </div>
    </div>
  );
}
