import { useState } from 'react';
import { Building2, CalendarDays, Check, Clock, KeyRound, Mail, Minus, Pencil, Plus, ShieldCheck } from 'lucide-react';
import { PERMISOS, PERMISOS_POR_ROL } from '../data/perfilData';
import type { AppUser, ClientAccount, UserRole } from '../types';
import { DcaCard } from './DcaCard';
import { ContrasenaModal, DatosModal } from './PerfilModales';
import { inicialesDe } from './reporteEstilos';
import { FOCUS_RING, HELP_CLASS, INPUT_CLASS, LABEL_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './usuarioEditStyles';

/** La portada: degradado de la marca con una retícula tenue, sin imagen que cargar. */
const PORTADA = {
  background:
    'linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px), radial-gradient(circle at 15% 25%, var(--portada-brillo), transparent 45%), linear-gradient(120deg, var(--color-panel) 0%, var(--portada-medio) 60%, var(--portada-fin) 100%)',
  backgroundSize: '28px 28px, 28px 28px, auto, auto',
};

const TITULO = 'font-title text-base font-bold text-light-title dark:text-dark-title';
const BORDE = 'border-light-outline dark:border-dark-outline';

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
/** '02/03/2026' → '2 Mar 2026' */
const fechaCorta = (ddmmaaaa: string) => {
  const [dia, mes, anio] = ddmmaaaa.split('/').map(Number);
  return `${dia} ${MESES[mes - 1]} ${anio}`;
};

export function PerfilView({
  userName,
  userEmail,
  currentRole,
  usuario,
  clientes,
  onSaveProfile,
  onAssignClient,
  onChangePassword,
}: {
  userName: string;
  userEmail: string;
  currentRole: UserRole;
  /** Registro del usuario en «Usuarios»: departamento, alta y clientes a su cargo. */
  usuario?: AppUser;
  clientes: ClientAccount[];
  onSaveProfile: (name: string, email: string) => void;
  onAssignClient: (nombre: string) => void;
  onChangePassword: () => void;
}) {
  const [modal, setModal] = useState<'datos' | 'contrasena' | null>(null);
  const [agregando, setAgregando] = useState(false);
  const [elegido, setElegido] = useState('');

  const nombres = usuario?.cuentas ?? [];
  const asignados = clientes.filter((c) => nombres.includes(c.nombre)).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const disponibles = clientes.filter((c) => !nombres.includes(c.nombre)).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const puedeAgregar = (currentRole === 'Superadministrador' || currentRole === 'Administrador') && disponibles.length > 0;
  const permisos = PERMISOS_POR_ROL[currentRole];

  const datos = [
    { Icono: Mail, etiqueta: 'Correo', valor: userEmail },
    ...(usuario ? [{ Icono: Building2, etiqueta: 'Área', valor: usuario.departamento }] : []),
    ...(usuario?.alta ? [{ Icono: CalendarDays, etiqueta: 'Alta', valor: `Alta ${fechaCorta(usuario.alta)}` }] : []),
    ...(usuario ? [{ Icono: Clock, etiqueta: 'Último acceso', valor: `Último acceso ${usuario.ultimoAcceso.toLowerCase()}` }] : []),
  ];

  const cerrarAgregar = () => {
    setAgregando(false);
    setElegido('');
    document.getElementById('perfil-agregar')?.focus();
  };

  return (
    <>
      <DcaCard guia="perfil-datos" stripe={false} className="shrink-0">
        <div aria-hidden="true" className="h-20 sm:h-24" style={PORTADA} />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-5 gap-y-3 px-4 pb-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:px-6 sm:pb-5 xl:grid-cols-[auto_minmax(0,1fr)_auto]">
          <div className="relative justify-self-start self-start -mt-10 sm:-mt-12">
            <span aria-hidden="true" className="flex items-center justify-center w-20 h-20 sm:w-28 sm:h-28 rounded-pill border-4 border-light-surface dark:border-dark-surface bg-gradient-to-br from-navy to-navy-bright text-white font-headline text-2xl sm:text-3xl font-bold shadow-lg">
              {inicialesDe(userName)}
            </span>
            <span title="Cuenta activa" className="absolute right-1 bottom-1 sm:right-2 sm:bottom-2 w-4 h-4 sm:w-5 sm:h-5 rounded-pill bg-emerald-500 border-[3px] border-light-surface dark:border-dark-surface">
              <span className="sr-only">Cuenta activa</span>
            </span>
          </div>

          <div className="min-w-0 sm:pt-3">
            <h2 className="font-headline text-xl sm:text-2xl font-bold leading-tight text-light-title dark:text-dark-title [overflow-wrap:anywhere]">{userName}</h2>
            <p className="flex flex-wrap items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill bg-navy text-white text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                {currentRole}
              </span>
              <span className={`px-3 py-1 rounded-pill border text-xs font-semibold text-light-primary dark:text-dark-primary ${BORDE}`}>
                {currentRole === 'Superadministrador' ? 'Todos los clientes' : 'Solo tus clientes'}
              </span>
            </p>
            <ul className={`flex flex-col sm:flex-row sm:flex-wrap gap-x-5 gap-y-1.5 mt-3 ${HELP_CLASS}`}>
              {datos.map(({ Icono, etiqueta, valor }) => (
                <li key={etiqueta} className="inline-flex items-center gap-1.5 min-w-0">
                  <Icono className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{valor}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-2 *:flex-auto *:whitespace-nowrap max-sm:*:px-3 sm:col-span-2 sm:*:flex-none xl:col-span-1 xl:self-end">
            <button type="button" onClick={() => setModal('datos')} className={SECONDARY_BUTTON_CLASS}>
              <Pencil className="w-4 h-4" aria-hidden="true" />
              Editar datos
            </button>
            <button type="button" onClick={() => setModal('contrasena')} className={PRIMARY_BUTTON_CLASS}>
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              Cambiar contraseña
            </button>
          </div>
        </div>
      </DcaCard>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,21rem)]">
        <DcaCard guia="perfil-clientes" className="flex flex-col">
          <header className={`flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 pt-4 pb-3 border-b ${BORDE}`}>
            <div>
              <h2 className={TITULO}>Clientes asignados</h2>
              <p className={HELP_CLASS}>
                {asignados.length === 0
                  ? 'Aún no tienes clientes asignados'
                  : `${plural(asignados.length, 'cliente', 'clientes')} · ${plural(asignados.filter((c) => c.correo).length, 'cuenta', 'cuentas')}`}
              </p>
            </div>
            {puedeAgregar && (
              <button id="perfil-agregar" type="button" aria-expanded={agregando} onClick={() => (agregando ? cerrarAgregar() : setAgregando(true))} className={SECONDARY_BUTTON_CLASS}>
                <Plus className="w-4 h-4" aria-hidden="true" />
                Agregar cuenta
              </button>
            )}
          </header>

          {puedeAgregar && agregando && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!elegido) return;
                onAssignClient(elegido);
                cerrarAgregar();
              }}
              onKeyDown={(event) => event.key === 'Escape' && cerrarAgregar()}
              className={`flex flex-wrap items-end gap-2 px-4 sm:px-5 py-3 border-b bg-light-surface-container/50 dark:bg-dark-surface-container/40 ${BORDE}`}
            >
              <label className={`flex flex-col gap-1.5 flex-1 min-w-52 ${LABEL_CLASS}`}>
                Cliente
                <select autoFocus value={elegido} onChange={(event) => setElegido(event.target.value)} className={INPUT_CLASS}>
                  <option value="">Elige un cliente…</option>
                  {disponibles.map((c) => (
                    <option key={c.id} value={c.nombre}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" disabled={!elegido} className={PRIMARY_BUTTON_CLASS}>
                Añadir
              </button>
              <button type="button" onClick={cerrarAgregar} className={SECONDARY_BUTTON_CLASS}>
                Cancelar
              </button>
            </form>
          )}

          {asignados.length > 0 && (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(19rem,100%),1fr))] xl:grid-cols-2 gap-2.5 content-start p-4 sm:p-5">
              {asignados.map((cliente) => (
                <li key={cliente.id} className={`flex items-center gap-3 p-3 rounded-input border ${BORDE}`}>
                  <span aria-hidden="true" className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-btn bg-light-primary/10 dark:bg-dark-surface-container text-xs font-bold text-light-primary dark:text-dark-title">
                    {cliente.nombre.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-light-title dark:text-dark-title truncate">{cliente.nombre}</h3>
                    <p title={cliente.correo || undefined} className={`font-mono truncate ${HELP_CLASS}`}>
                      {cliente.correo || 'Sin cuenta registrada'}
                    </p>
                  </div>
                  <span className="flex flex-col items-end gap-0.5 shrink-0 text-[11px] font-semibold">
                    <span className={HELP_CLASS}>Top {cliente.top}</span>
                    {!cliente.activo && <span className="text-warning dark:text-amber-300">Suspendido</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </DcaCard>

        <DcaCard guia="perfil-permisos" className="flex flex-col">
          <header className={`px-4 sm:px-5 pt-4 pb-3 border-b ${BORDE}`}>
            <h2 className={TITULO}>Permisos</h2>
            <p className={HELP_CLASS}>
              {permisos.length} de {PERMISOS.length} incluidos en tu rol
            </p>
          </header>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-1 gap-x-6 px-4 sm:px-5 py-2 xl:divide-y divide-light-outline dark:divide-dark-outline">
            {PERMISOS.map((permiso) => {
              const incluido = permisos.includes(permiso);
              return (
                <li key={permiso} className="flex items-center gap-3 min-h-11 py-1.5">
                  <span
                    aria-hidden="true"
                    className={`inline-flex items-center justify-center w-6 h-6 shrink-0 rounded-pill ${
                      incluido ? 'bg-light-primary/10 text-light-primary dark:bg-dark-surface-container dark:text-dark-primary' : `border ${BORDE} text-light-on-surface-variant dark:text-dark-on-surface-variant`
                    }`}
                  >
                    {incluido ? <Check className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                  </span>
                  <span className={`text-sm ${incluido ? 'font-medium text-light-title dark:text-dark-title' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}`}>
                    {permiso}
                    <span className="sr-only">{incluido ? ' (incluido)' : ' (tu rol no lo incluye)'}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </DcaCard>
      </div>

      {modal === 'datos' && (
        <DatosModal
          nombre={userName}
          correo={userEmail}
          onClose={() => setModal(null)}
          onGuardar={(nombre, correo) => {
            onSaveProfile(nombre, correo);
            setModal(null);
          }}
        />
      )}
      {modal === 'contrasena' && (
        <ContrasenaModal
          onClose={() => setModal(null)}
          onGuardar={() => {
            onChangePassword();
            setModal(null);
          }}
        />
      )}
    </>
  );
}
