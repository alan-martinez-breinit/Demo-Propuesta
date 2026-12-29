// Datos ficticios de «Cuentas». Los correos son de ejemplo: el repositorio es público.
import { EVAL_CLIENTS } from './evaluacionCargaData';
import { CUENTAS_CLIENTE } from './usuariosData';
import type { ClientAccount } from '../types';

export const erpDe = (dms: string) => `DCA ${dms}`;

export const inicialesCliente = (nombre: string) => {
  const [a, b] = nombre.trim().split(/\s+/);
  return (b ? a[0] + b[0] : a.slice(0, 2)).toUpperCase();
};

const slug = (nombre: string) => nombre.toLowerCase().replace(/[^a-z0-9]+/g, '');

export const INITIAL_CLIENTES: ClientAccount[] = CUENTAS_CLIENTE.map((nombre, i) => ({
  id: `CLI-${String(i + 1).padStart(2, '0')}`,
  nombre,
  correo: `dca.${slug(nombre)}@example.com`,
  top: (((i * 5) % 3) + 1) as ClientAccount['top'],
  activo: nombre !== 'Chev del Rio',
  dms: EVAL_CLIENTS.find((cliente) => cliente.name === nombre)?.dms.slice(0, 3) ?? ['BPRO', 'MYSQL', 'TXT'],
  dmsSuspendidos: [],
  erpSuspendidos: [],
  tareasInactivas: [],
  semilla: i + 1,
}));

export interface Tarea {
  id: number;
  nombre: string;
  equipo: string;
  dms: string;
  servidor: string;
  cubo: string;
  empresa: string;
  ultima: string;
  primera: string;
  /** Días sin ejecutarse, si ya conviene revisarla. */
  diasSinEjecutar: number | null;
}

const CUBOS = ['CxC', 'Finanzas', 'Inventario Refacciones', 'Venta Autos'];
const dos = (n: number) => String(n).padStart(2, '0');

/** Catálogo de un cliente. Los clientes creados en la demo aún no tienen tareas. */
export function tareasDe(cliente: ClientAccount): Tarea[] {
  const { semilla } = cliente;
  if (semilla === undefined) return [];
  const empresas = ['Centro', 'Norte'].map((sede) => `${cliente.nombre} ${sede}`);
  return cliente.dms.flatMap((dms, d) =>
    CUBOS.flatMap((cubo, c) =>
      empresas.map((empresa, e): Tarea => {
        const id = 50000 + semilla * 100 + d * 10 + c * 2 + e;
        // Algunos clientes llevan una tarea atrasada por DMS, para que «Por revisar» tenga qué mostrar.
        const atrasada = semilla % 3 === 2 && cubo === 'Finanzas' && e === 1;
        const hora = `${dos(6 + ((id * 3) % 6))}:${dos((id * 13) % 60)}`;
        return {
          id,
          nombre: `${erpDe(dms)} - ${cubo} - ${empresa}`,
          equipo: `${slug(empresa).toUpperCase()}-SRV`,
          dms,
          servidor: erpDe(dms),
          cubo,
          empresa,
          ultima: `${atrasada ? '19' : '28'} Dic 2026 · ${hora}`,
          primera: `01 Ago 2026 · ${dos(8 + (id % 5))}:${dos((id * 29) % 60)}`,
          diasSinEjecutar: atrasada ? 10 : null,
        };
      }),
    ),
  );
}
