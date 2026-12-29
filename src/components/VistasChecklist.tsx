import {
  Bell,
  Building2,
  CircleSlash,
  ClipboardCheck,
  Eye,
  Filter,
  Flag,
  GitCompare,
  LayoutGrid,
  Moon,
  Timer,
  Users,
} from 'lucide-react';
import { VISTAS_ADMIN, VISTAS_ETL } from '../data/rolesData';
import type { RouteId } from '../types';
import { CHECKBOX_CLASS, CHECK_ROW_CLASS, HELP_CLASS, LABEL_CLASS } from './usuarioEditStyles';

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
  cuentas: Building2,
  reportes: Flag,
};

const GRUPOS = [
  { titulo: 'ETL — BITAM', vistas: VISTAS_ETL },
  { titulo: 'Administración', vistas: VISTAS_ADMIN },
];

/** Casillas de vistas agrupadas como en el menú. Las usan «Roles» y «Editar usuario». */
export function VistasChecklist({
  disponibles,
  marcadas,
  onToggle,
  soloLectura = false,
  columnas,
  nota,
}: {
  disponibles: RouteId[];
  marcadas: RouteId[];
  onToggle: (id: RouteId) => void;
  soloLectura?: boolean;
  /** Clases de la rejilla: cada pantalla tiene un ancho distinto. */
  columnas: string;
  /** Aviso corto junto a una vista, p. ej. que se va a quitar al guardar. */
  nota?: (id: RouteId) => string | null;
}) {
  return (
    <>
      {GRUPOS.map(({ titulo, vistas }) => {
        const delGrupo = vistas.filter((vista) => disponibles.includes(vista.id));
        if (delGrupo.length === 0) return null;
        return (
          <fieldset key={titulo} className="min-w-0" disabled={soloLectura}>
            <legend className={`${LABEL_CLASS} w-full pb-1 border-b border-light-outline dark:border-dark-outline`}>
              {titulo}{' '}
              <span className={`${HELP_CLASS} font-normal`}>
                · {delGrupo.filter((vista) => marcadas.includes(vista.id)).length} de {delGrupo.length}
              </span>
            </legend>
            <div className={`grid gap-x-4 pt-1 ${columnas}`}>
              {delGrupo.map((vista) => {
                const Icon = VISTA_ICON[vista.id] ?? Eye;
                const aviso = nota?.(vista.id);
                return (
                  <label key={vista.id} className={`${CHECK_ROW_CLASS} ${soloLectura ? 'cursor-default' : ''}`}>
                    <input type="checkbox" className={CHECKBOX_CLASS} checked={marcadas.includes(vista.id)} onChange={() => onToggle(vista.id)} />
                    <Icon className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
                    <span className="min-w-0">{vista.label}</span>
                    {aviso && <span className="ml-auto shrink-0 text-xs font-semibold text-warning dark:text-amber-300">{aviso}</span>}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </>
  );
}
