import {
  Bell,
  Building2,
  CircleAlert,
  CircleSlash,
  ClipboardCheck,
  Eye,
  Filter,
  Flag,
  GitCompare,
  LayoutGrid,
  Moon,
  Newspaper,
  ScrollText,
  ShieldCheck,
  Timer,
  Users,
} from 'lucide-react';
import { VISTAS_ADMIN, VISTAS_ETL, vistasDeRol } from '../data/usuariosData';
import type { RouteId, UserRole } from '../types';
import { CHECKBOX_CLASS, CHECK_ROW_CLASS, HELP_CLASS, LABEL_CLASS, TEXT_BUTTON_CLASS } from './usuarioEditStyles';

const VISTA_ICON: Partial<Record<RouteId, typeof LayoutGrid>> = {
  dashboard: LayoutGrid,
  'analisis-filtrado': Filter,
  alertas: Bell,
  'tiempos-cargas': Timer,
  'cubos-detenidos': CircleSlash,
  comparativo: GitCompare,
  'evaluacion-carga': ClipboardCheck,
  'cargas-noche': Moon,
  usuarios: Users,
  roles: ShieldCheck,
  cuentas: Building2,
  bitacora: ScrollText,
  noticias: Newspaper,
  reportes: Flag,
};

const GRUPOS = [
  { titulo: 'ETL — BITAM', vistas: VISTAS_ETL },
  { titulo: 'Administración', vistas: VISTAS_ADMIN },
];

export function UsuarioVistasPanel({
  rol,
  activas,
  onChange,
}: {
  rol: UserRole;
  activas: RouteId[];
  onChange: (vistas: RouteId[]) => void;
}) {
  const permitidas = vistasDeRol(rol);
  const fueraDelRol = GRUPOS.flatMap((grupo) => grupo.vistas).filter((vista) => !permitidas.includes(vista.id));
  const toggle = (id: RouteId) => onChange(activas.includes(id) ? activas.filter((item) => item !== id) : [...activas, id]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <p className={HELP_CLASS}>Secciones del menú que puede abrir.</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => onChange(permitidas)} className={TEXT_BUTTON_CLASS}>
            Marcar todas
          </button>
          <button type="button" onClick={() => onChange(['dashboard'])} className={TEXT_BUTTON_CLASS}>
            Solo Dashboard
          </button>
        </div>
      </div>

      {activas.length === 0 && (
        <p role="alert" className="flex items-center gap-1.5 text-xs font-semibold text-error dark:text-rose-300">
          <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Marca al menos una vista para poder guardar.
        </p>
      )}

      {GRUPOS.map(({ titulo, vistas }) => {
        const delRol = vistas.filter((vista) => permitidas.includes(vista.id));
        if (delRol.length === 0) return null;
        return (
          <fieldset key={titulo} className="min-w-0">
            <legend className={`${LABEL_CLASS} w-full pb-1 border-b border-light-outline dark:border-dark-outline`}>
              {titulo}{' '}
              <span className={`${HELP_CLASS} font-normal`}>
                · {delRol.filter((vista) => activas.includes(vista.id)).length} de {delRol.length}
              </span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 pt-1">
              {delRol.map((vista) => {
                const Icon = VISTA_ICON[vista.id] ?? Eye;
                return (
                  <label key={vista.id} className={CHECK_ROW_CLASS}>
                    <input type="checkbox" className={CHECKBOX_CLASS} checked={activas.includes(vista.id)} onChange={() => toggle(vista.id)} />
                    <Icon className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
                    {vista.label}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}

      {fueraDelRol.length > 0 && (
        <p className={HELP_CLASS}>
          El rol {rol} no incluye: {fueraDelRol.map((vista) => vista.label).join(', ')}. Se cambia en la pantalla Roles.
        </p>
      )}
    </div>
  );
}
