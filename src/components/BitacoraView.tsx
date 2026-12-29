import { useState } from 'react';
import { diaLargo, diasEntre, presenciaDe, type Registro } from '../data/bitacoraData';
import type { AppUser } from '../types';
import { HorarioCard, SeccionesCard, TendenciaCard, UsuariosTraficoCard } from './BitacoraGraficas';
import { BitacoraPresencia } from './BitacoraPresencia';
import { filtrarRegistros, rangoDe, rangoTendencia, type BitacoraState } from './bitacoraState';
import { BitacoraTabla } from './BitacoraTabla';
import { HistorialUsuarioModal } from './HistorialUsuarioModal';

export function BitacoraView({ registros, usuarios, state }: { registros: Registro[]; usuarios: AppUser[]; state: BitacoraState }) {
  const [historialDe, setHistorialDe] = useState<string | null>(null);
  const { filters } = state;
  const rango = rangoDe(filters);
  const filtrados = filtrarRegistros(registros, filters);
  const tendencia = rangoTendencia(filters);
  const sinFechas = !filters.desde && !filters.hasta;
  const enTrafico = usuarios.filter((u) => u.activo && (filters.empleados.length === 0 || filters.empleados.includes(u.id)));

  const persona = usuarios.find((u) => u.id === historialDe);
  // El historial usa solo las fechas elegidas; sin fechas, todo lo registrado.
  const historial = registros.filter((r) => r.usuarioId === historialDe && (sinFechas || (r.momento.slice(0, 10) >= rango.desde && r.momento.slice(0, 10) <= rango.hasta)));

  return (
    // Los colores de las series, validados para daltonismo en claro y en oscuro.
    <div className="flex flex-col gap-3 [--bit-a:#1046bc] [--bit-f:#e11d48] [--bit-barra:#5b84d6] [--bit-pico:#092f87] [--bit-eje:#475569] [--bit-rejilla:#e2e8f0] [--bit-superficie:#ffffff] dark:[--bit-a:#3b82f6] dark:[--bit-f:#f43f5e] dark:[--bit-barra:#3b82f6] dark:[--bit-pico:#bfdbfe] dark:[--bit-eje:#cbd5e1] dark:[--bit-rejilla:#2a3858] dark:[--bit-superficie:#111b30]">
      <p className="font-body text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <strong className="text-light-title dark:text-dark-title">
          {filtrados.length} {filtrados.length === 1 ? 'registro' : 'registros'}
        </strong>{' '}
        {sinFechas ? '· hoy, en tiempo real' : `· ${diaLargo(rango.desde)} a ${diaLargo(rango.hasta)}`} · cada uno con su IP y navegador. Se conserva por un tiempo limitado.
      </p>

      <div data-guia="presencia">
        <BitacoraPresencia presencia={presenciaDe(usuarios, registros)} />
      </div>

      <section data-guia="accesos" aria-label="Estadísticas de acceso" className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <TendenciaCard registros={filtrarRegistros(registros, filters, tendencia)} dias={diasEntre(tendencia.desde, tendencia.hasta)} />
        <HorarioCard registros={filtrados} dias={diasEntre(rango.desde, rango.hasta)} />
        <UsuariosTraficoCard registros={filtrados} usuarios={enTrafico} onVerHistorial={setHistorialDe} />
        <SeccionesCard registros={filtrados} />
      </section>

      <div data-guia="historial">
        <BitacoraTabla registros={filtrados} state={state} onVerHistorial={setHistorialDe} />
      </div>

      {persona && (
        <HistorialUsuarioModal
          nombre={persona.nombre}
          registros={historial}
          periodo={`${persona.rol} · ${sinFechas ? 'Todo lo registrado' : `${diaLargo(rango.desde)} a ${diaLargo(rango.hasta)}`}`}
          onClose={() => setHistorialDe(null)}
        />
      )}
    </div>
  );
}
