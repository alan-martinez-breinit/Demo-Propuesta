import { CircleAlert } from 'lucide-react';
import { TODAS_LAS_VISTAS, VISTAS_ADMIN, VISTAS_ETL } from '../data/rolesData';
import type { RouteId, UserRole } from '../types';
import { useVistasDeRol } from './rolesContext';
import { HELP_CLASS, TEXT_BUTTON_CLASS } from './usuarioEditStyles';
import { VistasChecklist } from './VistasChecklist';

export function UsuarioVistasPanel({
  rol,
  activas,
  onChange,
}: {
  rol: UserRole;
  activas: RouteId[];
  onChange: (vistas: RouteId[]) => void;
}) {
  const permitidas = useVistasDeRol()(rol);
  const fueraDelRol = [...VISTAS_ETL, ...VISTAS_ADMIN].filter((vista) => !permitidas.includes(vista.id));
  const toggle = (id: RouteId) => onChange(activas.includes(id) ? activas.filter((item) => item !== id) : [...activas, id]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <p className={HELP_CLASS}>Secciones del menú que puede abrir.</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => onChange(permitidas)} className={TEXT_BUTTON_CLASS}>
            Marcar todas
          </button>
          {permitidas.includes('dashboard') && (
            <button type="button" onClick={() => onChange(['dashboard'])} className={TEXT_BUTTON_CLASS}>
              Solo Dashboard
            </button>
          )}
        </div>
      </div>

      {activas.length === 0 && (
        <p role="alert" className="flex items-center gap-1.5 text-xs font-semibold text-error dark:text-rose-300">
          <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Marca al menos una vista para poder guardar.
        </p>
      )}

      <VistasChecklist disponibles={permitidas} marcadas={activas} onToggle={toggle} columnas="grid-cols-1 sm:grid-cols-2" />

      {fueraDelRol.length > 0 && fueraDelRol.length < TODAS_LAS_VISTAS.length && (
        <p className={HELP_CLASS}>
          El rol {rol} no incluye: {fueraDelRol.map((vista) => vista.label).join(', ')}. Se cambia en la pantalla Roles.
        </p>
      )}
    </div>
  );
}
