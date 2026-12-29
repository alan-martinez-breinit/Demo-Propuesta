import { useState } from 'react';
import { Search } from 'lucide-react';
import { useNombresClientes } from './clientesContext';
import { CHECKBOX_CLASS, CHECK_ROW_CLASS, HELP_CLASS, INPUT_CLASS, TEXT_BUTTON_CLASS } from './usuarioEditStyles';

/** Cuentas de cliente que atiende el usuario. Es una pestaña de «Editar usuario»: nada cambia hasta guardar. */
export function CuentasClientePanel({ marcadas, onChange }: { marcadas: string[]; onChange: (cuentas: string[]) => void }) {
  const clientes = useNombresClientes();
  const [busqueda, setBusqueda] = useState('');
  // Foto de las vinculadas al activar el filtro: así una cuenta no desaparece (ni pierde el foco) al desmarcarla.
  const [soloEstas, setSoloEstas] = useState<string[] | null>(null);

  const query = busqueda.trim().toLowerCase();
  const visibles = clientes.filter(
    (cuenta) => cuenta.toLowerCase().includes(query) && (!soloEstas || soloEstas.includes(cuenta)),
  );

  const toggle = (cuenta: string) =>
    onChange(marcadas.includes(cuenta) ? marcadas.filter((item) => item !== cuenta) : [...marcadas, cuenta]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant pointer-events-none" aria-hidden="true" />
        <input
          type="search"
          aria-label="Buscar cuenta de cliente"
          placeholder="Buscar cuenta..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.preventDefault();
          }}
          className={`${INPUT_CLASS} pl-9`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <label className={`${CHECK_ROW_CLASS} text-[13px]!`}>
          <input
            type="checkbox"
            className={CHECKBOX_CLASS}
            checked={soloEstas !== null}
            onChange={(e) => setSoloEstas(e.target.checked ? marcadas : null)}
          />
          Ver solo vinculadas
        </label>
        <div className="flex gap-2">
          <button type="button" onClick={() => onChange([...new Set([...marcadas, ...visibles])])} className={TEXT_BUTTON_CLASS}>
            Marcar las mostradas
          </button>
          <button type="button" onClick={() => onChange([])} className={TEXT_BUTTON_CLASS}>
            Quitar todas
          </button>
        </div>
      </div>

      <p className={HELP_CLASS} aria-live="polite">
        {marcadas.length} de {clientes.length} vinculadas · {visibles.length} en la lista
      </p>

      {visibles.length === 0 ? (
        <p className={`${HELP_CLASS} py-6 text-center`}>No hay cuentas con ese filtro.</p>
      ) : (
        <fieldset className="min-w-0">
          <legend className="sr-only">Cuentas que atiende</legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3">
            {visibles.map((cuenta) => (
              <label key={cuenta} className={CHECK_ROW_CLASS}>
                <input type="checkbox" className={CHECKBOX_CLASS} checked={marcadas.includes(cuenta)} onChange={() => toggle(cuenta)} />
                {cuenta}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}
