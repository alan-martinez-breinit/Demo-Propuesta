import React, { useState } from 'react';
import type { ClientAccount } from '../types';
import { Campo, FilaInterruptor, ModalBase, describe } from './modalShared';
import { INPUT_CLASS, PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from './usuarioEditStyles';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NuevoClienteModal({
  nombres,
  onClose,
  onCreate,
}: {
  nombres: string[];
  onClose: () => void;
  onCreate: (cliente: Pick<ClientAccount, 'nombre' | 'correo' | 'top' | 'activo'>) => void;
}) {
  const [datos, setDatos] = useState({ nombre: '', correo: '', top: 3 as ClientAccount['top'], activo: true });
  const [intento, setIntento] = useState(false);

  const nombre = datos.nombre.trim();
  const errores = {
    nombre: !nombre
      ? 'Escribe el nombre del cliente.'
      : nombres.some((n) => n.toLowerCase() === nombre.toLowerCase())
        ? 'Ya hay un cliente con ese nombre.'
        : undefined,
    correo: datos.correo.trim() && !CORREO_VALIDO.test(datos.correo.trim()) ? 'Escribe un correo como nombre@empresa.mx, o déjalo vacío.' : undefined,
  };
  const visibles = intento ? errores : { nombre: undefined, correo: undefined };

  const crear = (event: React.FormEvent) => {
    event.preventDefault();
    setIntento(true);
    const campo = (['nombre', 'correo'] as const).find((item) => errores[item]);
    if (campo) return document.getElementById(`nuevo-cliente-${campo}`)?.focus();
    onCreate({ ...datos, nombre, correo: datos.correo.trim() });
  };

  return (
    <ModalBase tituloId="nuevo-cliente-titulo" onEscape={onClose}>
      <form noValidate onSubmit={crear} className="flex flex-col gap-4 p-4 sm:p-5 max-h-[calc(100dvh-1rem)] overflow-y-auto">
        <h2 id="nuevo-cliente-titulo" className="font-title text-lg font-bold text-light-title dark:text-dark-title">
          Nuevo cliente
        </h2>
        <Campo id="nuevo-cliente-nombre" label="Nombre del cliente" error={visibles.nombre}>
          <input
            id="nuevo-cliente-nombre"
            data-foco-inicial=""
            required
            autoComplete="off"
            value={datos.nombre}
            onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
            aria-invalid={Boolean(visibles.nombre)}
            aria-describedby={describe(visibles.nombre && 'nuevo-cliente-nombre-error')}
            className={INPUT_CLASS}
          />
        </Campo>
        <Campo id="nuevo-cliente-top" label="Top">
          <select id="nuevo-cliente-top" value={datos.top} onChange={(e) => setDatos({ ...datos, top: Number(e.target.value) as ClientAccount['top'] })} className={INPUT_CLASS}>
            <option value={1}>Top 1</option>
            <option value={2}>Top 2</option>
            <option value={3}>Top 3</option>
          </select>
        </Campo>
        <Campo id="nuevo-cliente-correo" label="Correo de BITAM (opcional)" error={visibles.correo}>
          <input
            id="nuevo-cliente-correo"
            type="email"
            autoComplete="off"
            value={datos.correo}
            onChange={(e) => setDatos({ ...datos, correo: e.target.value })}
            aria-invalid={Boolean(visibles.correo)}
            aria-describedby={describe(visibles.correo && 'nuevo-cliente-correo-error')}
            className={`${INPUT_CLASS} font-mono`}
          />
        </Campo>
        <FilaInterruptor id="nuevo-cliente-activo" titulo="Cliente activo" encendido={datos.activo} onToggle={() => setDatos({ ...datos, activo: !datos.activo })} />
        <div className="flex justify-end gap-2 *:flex-1 sm:*:flex-none">
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON_CLASS}>
            Cancelar
          </button>
          <button type="submit" className={PRIMARY_BUTTON_CLASS}>
            Crear cliente
          </button>
        </div>
      </form>
    </ModalBase>
  );
}
