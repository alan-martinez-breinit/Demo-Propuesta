import React, { useState } from 'react';
import { flushSync } from 'react-dom';
import { ChevronRight, ListChecks } from 'lucide-react';
import { erpDe, inicialesCliente, tareasDe } from '../data/cuentasData';
import type { AppUser, ClientAccount } from '../types';
import { Campo, EncabezadoModal, FilaInterruptor, ModalBase, PanelPestana, Pestanas, PieDeModal, describe, useSalidaConCambios } from './modalShared';
import { HELP_CLASS, INPUT_CLASS, SECONDARY_BUTTON_CLASS } from './usuarioEditStyles';

type Pestana = 'datos' | 'responsables' | 'dms' | 'erp';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const alternar = <T,>(lista: T[], item: T) => (lista.includes(item) ? lista.filter((x) => x !== item) : [...lista, item]);
const mismoConjunto = (a: string[], b: string[]) => a.length === b.length && a.every((item) => b.includes(item));

export function ClienteDetalleModal({
  cliente,
  responsables,
  otrosNombres,
  onClose,
  onSave,
  onOpenCatalogo,
}: {
  cliente: ClientAccount;
  responsables: AppUser[];
  /** Para no repetir nombres. */
  otrosNombres: string[];
  onClose: () => void;
  onSave: (cliente: ClientAccount, desvinculados: string[]) => void;
  onOpenCatalogo: () => void;
}) {
  const [datos, setDatos] = useState({ nombre: cliente.nombre, correo: cliente.correo, top: cliente.top, activo: cliente.activo });
  const [quitados, setQuitados] = useState<string[]>([]);
  const [dmsSuspendidos, setDmsSuspendidos] = useState(cliente.dmsSuspendidos);
  const [erpSuspendidos, setErpSuspendidos] = useState(cliente.erpSuspendidos);
  const [pestana, setPestana] = useState<Pestana>('datos');
  const [intentoGuardar, setIntentoGuardar] = useState(false);

  const nombre = datos.nombre.trim();
  const errores = {
    nombre: !nombre
      ? 'Escribe el nombre del cliente.'
      : otrosNombres.some((n) => n.toLowerCase() === nombre.toLowerCase())
        ? 'Ya hay un cliente con ese nombre.'
        : undefined,
    correo: datos.correo.trim() && !CORREO_VALIDO.test(datos.correo.trim()) ? 'Escribe un correo como nombre@empresa.mx, o déjalo vacío.' : undefined,
  };
  const visibles = intentoGuardar ? errores : { nombre: undefined, correo: undefined };

  const cambios = [
    (datos.nombre !== cliente.nombre || datos.correo !== cliente.correo || datos.top !== cliente.top || datos.activo !== cliente.activo) && 'datos',
    quitados.length > 0 && 'responsables',
    !mismoConjunto(dmsSuspendidos, cliente.dmsSuspendidos) && 'DMS',
    !mismoConjunto(erpSuspendidos, cliente.erpSuspendidos) && 'ERP',
  ].filter(Boolean) as string[];
  const salida = useSalidaConCambios(cambios.length > 0);

  const guardar = (event: React.FormEvent) => {
    event.preventDefault();
    setIntentoGuardar(true);
    const campo = (['nombre', 'correo'] as const).find((item) => errores[item]);
    if (campo) {
      flushSync(() => setPestana('datos'));
      document.getElementById(`cliente-${campo}`)?.focus();
      return;
    }
    onSave({ ...cliente, ...datos, nombre, correo: datos.correo.trim(), dmsSuspendidos, erpSuspendidos }, quitados);
  };

  const tareas = tareasDe(cliente).length;
  // «2/3» solo cuando hay algo suspendido.
  const activos = (suspendidos: number) => (suspendidos ? `${cliente.dms.length - suspendidos}/${cliente.dms.length}` : String(cliente.dms.length));

  return (
    <ModalBase
      tituloId="detalle-cuenta-titulo"
      onEscape={() => (salida.confirmando ? salida.seguir() : salida.salir(onClose))}
      className="w-[min(36rem,calc(100vw-1rem))] h-[min(40rem,calc(100dvh-1rem))]"
    >
      <form noValidate onSubmit={guardar} className="h-full flex flex-col">
        <EncabezadoModal
          tituloId="detalle-cuenta-titulo"
          titulo="Detalle de la cuenta"
          resumen={`${cliente.nombre} · Top ${cliente.top} · ${cliente.activo ? 'Activo' : 'Suspendido'}`}
          iniciales={inicialesCliente(cliente.nombre)}
          onClose={() => salida.salir(onClose)}
        />
        <Pestanas
          etiqueta="Secciones de la cuenta"
          activa={pestana}
          onSelect={setPestana}
          items={[
            { id: 'datos', label: 'Datos' },
            { id: 'responsables', label: 'Responsables', conteo: String(responsables.length - quitados.length) },
            { id: 'dms', label: 'DMS', conteo: activos(dmsSuspendidos.length) },
            { id: 'erp', label: 'ERP', conteo: activos(erpSuspendidos.length) },
          ]}
        />

        <div className="flex-1 min-h-0 overflow-y-auto dca-scroll px-4 sm:px-6 py-4">
          <PanelPestana id="datos" activa={pestana === 'datos'}>
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_8rem] gap-3 items-start">
                <Campo id="cliente-nombre" label="Nombre del cliente" error={visibles.nombre}>
                  <input
                    id="cliente-nombre"
                    required
                    autoComplete="off"
                    value={datos.nombre}
                    onChange={(e) => setDatos({ ...datos, nombre: e.target.value })}
                    aria-invalid={Boolean(visibles.nombre)}
                    aria-describedby={describe(visibles.nombre && 'cliente-nombre-error')}
                    className={INPUT_CLASS}
                  />
                </Campo>
                <Campo id="cliente-top" label="Top">
                  <select id="cliente-top" value={datos.top} onChange={(e) => setDatos({ ...datos, top: Number(e.target.value) as ClientAccount['top'] })} className={INPUT_CLASS}>
                    <option value={1}>Top 1</option>
                    <option value={2}>Top 2</option>
                    <option value={3}>Top 3</option>
                  </select>
                </Campo>
              </div>
              <Campo id="cliente-correo" label="Correo de BITAM" ayuda="Con esta cuenta nombra BITAM al cliente. Puede quedar vacío." error={visibles.correo}>
                <input
                  id="cliente-correo"
                  type="email"
                  autoComplete="off"
                  value={datos.correo}
                  onChange={(e) => setDatos({ ...datos, correo: e.target.value })}
                  aria-invalid={Boolean(visibles.correo)}
                  aria-describedby={describe('cliente-correo-ayuda', visibles.correo && 'cliente-correo-error')}
                  className={`${INPUT_CLASS} font-mono`}
                />
              </Campo>
              <FilaInterruptor
                id="cliente-activo"
                titulo="Cliente activo"
                detalle={datos.activo ? 'Cuenta en el monitoreo y las alertas.' : 'Suspendido: no cuenta en el monitoreo ni en las alertas.'}
                encendido={datos.activo}
                onToggle={() => setDatos({ ...datos, activo: !datos.activo })}
              />
              <button type="button" onClick={() => salida.salir(onOpenCatalogo)} className={`${SECONDARY_BUTTON_CLASS} w-full justify-start!`}>
                <ListChecks className="w-4 h-4" aria-hidden="true" />
                Ver catálogo de tareas
                <span className={`${HELP_CLASS} font-normal`}>{tareas}</span>
                <ChevronRight className="w-4 h-4 ml-auto" aria-hidden="true" />
              </button>
            </div>
          </PanelPestana>

          <PanelPestana id="responsables" activa={pestana === 'responsables'}>
            <div className="flex flex-col gap-3">
              <p className={HELP_CLASS}>Quitar a alguien solo lo desvincula: sigue en el sistema. Para asignar, edita a la persona en Usuarios.</p>
              {responsables.length === 0 ? (
                <p className={`${HELP_CLASS} py-6 text-center`}>Este cliente no tiene responsables.</p>
              ) : (
                <ul className="flex flex-col divide-y divide-light-outline dark:divide-dark-outline rounded-input border border-light-outline dark:border-dark-outline">
                  {responsables.map((persona) => {
                    const quitado = quitados.includes(persona.id);
                    return (
                      <li key={persona.id} className="flex items-center gap-3 px-3 py-2">
                        <span aria-hidden="true" className="inline-flex items-center justify-center w-9 h-9 shrink-0 rounded-pill bg-light-surface-container dark:bg-dark-surface-container text-xs font-bold">
                          {inicialesCliente(persona.nombre)}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className={`block text-sm font-semibold text-light-title dark:text-dark-title ${quitado ? 'line-through' : ''}`}>{persona.nombre}</span>
                          <span className={HELP_CLASS}>
                            {persona.rol}
                            {quitado && <span className="font-semibold text-warning dark:text-amber-300"> · Se quita</span>}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuitados(alternar(quitados, persona.id))}
                          aria-label={`${quitado ? 'No quitar' : 'Quitar'} a ${persona.nombre}`}
                          className={`${SECONDARY_BUTTON_CLASS} min-w-24`}
                        >
                          {quitado ? 'Deshacer' : 'Quitar'}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </PanelPestana>

          <PanelPestana id="dms" activa={pestana === 'dms'}>
            <div className="flex flex-col gap-2">
              <p className={HELP_CLASS}>Un DMS suspendido deja de verse en el monitoreo y en Evaluación de Carga; no se borra nada.</p>
              {cliente.dms.map((dms) => {
                const activo = !dmsSuspendidos.includes(dms);
                return (
                  <FilaInterruptor
                    key={dms}
                    id={`dms-${dms}`}
                    titulo={dms}
                    encendido={activo}
                    estado={activo ? 'Activo' : 'Suspendido'}
                    onToggle={() => setDmsSuspendidos(alternar(dmsSuspendidos, dms))}
                  />
                );
              })}
            </div>
          </PanelPestana>

          <PanelPestana id="erp" activa={pestana === 'erp'}>
            <div className="flex flex-col gap-2">
              <p className={HELP_CLASS}>Un ERP suspendido deja de verse en el monitoreo y en Evaluación de Carga; no se borra nada.</p>
              {cliente.dms.map((dms) => {
                const erp = erpDe(dms);
                const activo = !erpSuspendidos.includes(erp);
                return (
                  <FilaInterruptor
                    key={erp}
                    id={`erp-${dms}`}
                    titulo={erp}
                    detalle={`DMS: ${dms}`}
                    encendido={activo}
                    estado={activo ? 'Activo' : 'Suspendido'}
                    onToggle={() => setErpSuspendidos(alternar(erpSuspendidos, erp))}
                  />
                );
              })}
            </div>
          </PanelPestana>
        </div>

        <PieDeModal cambios={cambios} salida={salida} onCancelar={onClose} />
      </form>
    </ModalBase>
  );
}
