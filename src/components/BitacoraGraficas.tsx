import React, { useEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { Area, Bar, BarChart, CartesianGrid, Cell, ComposedChart, LabelList, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { accesosPorDia, accesosPorHora, diaCorto, seccionesDe, traficoDe, type Registro } from '../data/bitacoraData';
import type { AppUser } from '../types';
import { DcaCard } from './DcaCard';
import { FOCUS_RING, HELP_CLASS } from './usuarioEditStyles';

const EJE = { fill: 'var(--bit-eje)', fontSize: 11 };
const CHIP = `inline-flex items-center gap-1.5 min-h-8 px-2.5 rounded-btn border text-xs font-semibold ${FOCUS_RING}`;

/** El botón (i) de cada tarjeta: explica cómo se calcula. */
function Ayuda({ titulo, texto }: { titulo: string; texto: string }) {
  const [abierta, setAbierta] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!abierta) return;
    const fuera = (e: MouseEvent) => !caja.current?.contains(e.target as Node) && setAbierta(false);
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && setAbierta(false);
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', fuera);
      document.removeEventListener('keydown', escape);
    };
  }, [abierta]);
  return (
    <div ref={caja} className="relative shrink-0">
      <button
        type="button"
        aria-expanded={abierta}
        aria-label={`Cómo se calcula ${titulo}`}
        onClick={() => setAbierta((v) => !v)}
        className={`inline-flex items-center justify-center w-8 h-8 rounded-btn border border-light-outline dark:border-dark-outline text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${FOCUS_RING}`}
      >
        <Info className="w-4 h-4" aria-hidden="true" />
      </button>
      {abierta && (
        <p className="absolute right-0 top-full mt-1 z-20 w-64 p-3 rounded-input border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface shadow-lg text-xs text-light-on-surface dark:text-dark-on-surface">
          {texto}
        </p>
      )}
    </div>
  );
}

function Tarjeta({ titulo, resumen, ayuda, children }: { titulo: string; resumen: React.ReactNode; ayuda: string; children: React.ReactNode }) {
  return (
    <DcaCard className="p-3.5 sm:p-4 flex flex-col gap-3 min-w-0">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-title text-sm font-bold text-light-title dark:text-dark-title">{titulo}</h2>
          <p className={HELP_CLASS}>{resumen}</p>
        </div>
        <Ayuda titulo={titulo} texto={ayuda} />
      </div>
      {children}
    </DcaCard>
  );
}

const SinDatos = ({ texto }: { texto: string }) => <p className={`${HELP_CLASS} py-10 text-center`}>{texto}</p>;

/** La lectura de la gráfica: el valor primero, con su serie al lado. */
function Lectura({ active, payload, label }: { active?: boolean; payload?: { name?: string; value?: number; color?: string }[]; label?: string | number }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-2.5 py-1.5 rounded-input border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface shadow-lg text-xs">
      <div className="font-semibold text-light-title dark:text-dark-title">{label}</div>
      {payload.map((serie) => (
        <div key={serie.name} className="flex items-center gap-1.5 text-light-on-surface dark:text-dark-on-surface">
          <span aria-hidden="true" className="w-3 h-0.5" style={{ background: serie.color }} />
          <strong>{serie.value}</strong> {serie.name?.toLowerCase()}
        </div>
      ))}
    </div>
  );
}

function Rombo({ cx, cy }: { cx?: number; cy?: number }) {
  if (cx === undefined || cy === undefined) return null;
  return <path d={`M${cx} ${cy - 5}L${cx + 5} ${cy}L${cx} ${cy + 5}L${cx - 5} ${cy}Z`} fill="var(--bit-f)" stroke="var(--bit-superficie)" strokeWidth={1.5} />;
}

export function TendenciaCard({ registros, dias }: { registros: Registro[]; dias: string[] }) {
  const [verAccesos, setVerAccesos] = useState(true);
  const [verFallidos, setVerFallidos] = useState(true);
  const datos = accesosPorDia(registros, dias);
  const accesos = datos.reduce((s, d) => s + d.accesos, 0);
  const fallidos = datos.reduce((s, d) => s + d.fallidos, 0);
  const promedio = (accesos / Math.max(1, datos.length)).toFixed(1);

  return (
    <Tarjeta
      titulo="Tendencia de acceso"
      resumen={
        <>
          <strong className="text-light-title dark:text-dark-title">{accesos} accesos</strong> en {datos.length} {datos.length === 1 ? 'día' : 'días'} ({promedio}/día) ·{' '}
          <strong className="text-error dark:text-rose-300">{fallidos} fallidos</strong>
        </>
      }
      ayuda="Inicios de sesión correctos (línea continua) contra intentos fallidos o bloqueados (línea punteada con rombos), día por día. Si los fallidos se disparan, puede ser alguien que olvidó su contraseña o un intento no autorizado."
    >
      <div role="group" aria-label="Series visibles" className="flex flex-wrap gap-2">
        {[
          { nombre: 'Accesos', visible: verAccesos, alternar: () => setVerAccesos((v) => !v), linea: 'border-t-2 border-(--bit-a)' },
          { nombre: 'Fallidos y bloqueos', visible: verFallidos, alternar: () => setVerFallidos((v) => !v), linea: 'border-t-2 border-dashed border-(--bit-f)' },
        ].map((serie) => (
          <button
            key={serie.nombre}
            type="button"
            aria-pressed={serie.visible}
            onClick={serie.alternar}
            className={`${CHIP} border-light-outline-variant dark:border-dark-outline-variant ${serie.visible ? 'text-light-title dark:text-dark-title' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant line-through opacity-70'}`}
          >
            <span aria-hidden="true" className={`w-4 ${serie.linea}`} />
            {serie.nombre}
          </button>
        ))}
      </div>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={datos} margin={{ top: 8, right: 8, left: -26, bottom: 0 }} title="Accesos y fallidos por día">
            <CartesianGrid stroke="var(--bit-rejilla)" vertical={false} />
            <XAxis dataKey="etiqueta" tick={EJE} tickLine={false} axisLine={{ stroke: 'var(--bit-rejilla)' }} minTickGap={14} />
            <YAxis tick={EJE} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip content={<Lectura />} cursor={{ stroke: 'var(--bit-eje)', strokeDasharray: '4 3' }} />
            {verAccesos && (
              <Area
                dataKey="accesos"
                name="Accesos"
                stroke="var(--bit-a)"
                strokeWidth={2}
                fill="var(--bit-a)"
                fillOpacity={0.1}
                dot={{ r: 4, fill: 'var(--bit-a)', stroke: 'var(--bit-superficie)', strokeWidth: 1.5 }}
                isAnimationActive={false}
              />
            )}
            {verFallidos && (
              <Line dataKey="fallidos" name="Fallidos" stroke="var(--bit-f)" strokeWidth={2} strokeDasharray="5 3" dot={(p) => <Rombo key={p.index} cx={p.cx} cy={p.cy} />} isAnimationActive={false} />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Accesos y fallidos por día</caption>
        <tbody>
          {datos.map((d) => (
            <tr key={d.dia}>
              <th scope="row">{d.etiqueta}</th>
              <td>{d.accesos} accesos</td>
              <td>{d.fallidos} fallidos</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Tarjeta>
  );
}

export function HorarioCard({ registros, dias }: { registros: Registro[]; dias: string[] }) {
  // Con un rango de varios días se ve por fecha; al elegir una, sus horas.
  const [elegido, setElegido] = useState('');
  const varios = dias.length > 1;
  const dia = varios && dias.includes(elegido) ? elegido : '';
  const porFecha = varios && !dia;
  const datos = porFecha
    ? accesosPorDia(registros, dias).map((d) => ({ clave: d.dia, etiqueta: d.etiqueta, accesos: d.accesos }))
    : accesosPorHora(dia ? registros.filter((r) => r.momento.startsWith(dia)) : registros).map((h) => ({ clave: h.etiqueta, etiqueta: h.etiqueta, accesos: h.accesos }));
  const maximo = Math.max(0, ...datos.map((d) => d.accesos));
  const picos = datos.filter((d) => maximo > 0 && d.accesos === maximo);

  return (
    <Tarjeta
      titulo="Horario de mayor acceso"
      resumen={
        maximo === 0 ? (
          'Sin accesos en este período.'
        ) : (
          <>
            Pico: <strong className="text-light-title dark:text-dark-title">{picos.map((p) => (porFecha ? p.etiqueta : `${p.etiqueta.slice(0, 2)}:00–${p.etiqueta.slice(0, 2)}:59`)).join(', ')}</strong> con {maximo}{' '}
            {maximo === 1 ? 'acceso' : 'accesos'}
          </>
        )
      }
      ayuda="Inicios de sesión correctos por hora del día. Se destacan todas las horas que alcanzan el máximo. Sirve para elegir cuándo dar un mantenimiento o un aviso. Con un rango de varios días se ve por fecha y puedes elegir una para ver sus horas."
    >
      {varios && (
        <label className="flex items-center gap-2 text-xs font-semibold text-light-title dark:text-dark-title">
          Ver horas de
          <select value={dia} onChange={(e) => setElegido(e.target.value)} className={`min-h-8 px-2 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface ${FOCUS_RING}`}>
            <option value="">Todo el período (por fecha)</option>
            {dias.map((d) => (
              <option key={d} value={d}>
                {diaCorto(d)}
              </option>
            ))}
          </select>
        </label>
      )}
      {maximo === 0 ? (
        <SinDatos texto="Sin accesos en este período." />
      ) : (
        <div className="h-52 mt-auto">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datos} margin={{ top: 18, right: 4, left: -26, bottom: 0 }} barCategoryGap={2} title="Accesos por hora">
              <CartesianGrid stroke="var(--bit-rejilla)" vertical={false} />
              <XAxis dataKey="etiqueta" tick={EJE} tickLine={false} axisLine={{ stroke: 'var(--bit-rejilla)' }} minTickGap={10} />
              <YAxis tick={EJE} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip content={<Lectura />} cursor={{ fill: 'var(--bit-rejilla)', opacity: 0.4 }} />
              <Bar dataKey="accesos" name="Accesos" maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} onClick={(barra) => porFecha && setElegido(String((barra.payload as { clave: string }).clave))}>
                {datos.map((d) => (
                  <Cell key={d.clave} fill={d.accesos === maximo ? 'var(--bit-pico)' : 'var(--bit-barra)'} />
                ))}
                <LabelList dataKey="accesos" position="top" formatter={(v) => (Number(v) === maximo ? String(v) : '')} style={{ fill: 'var(--bit-eje)', fontSize: 11, fontWeight: 700 }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      <table className="sr-only">
        <caption>{porFecha ? 'Accesos por fecha' : 'Accesos por hora'}</caption>
        <tbody>
          {datos
            .filter((d) => d.accesos > 0)
            .map((d) => (
              <tr key={d.clave}>
                <th scope="row">{d.etiqueta}</th>
                <td>{d.accesos} accesos</td>
              </tr>
            ))}
        </tbody>
      </table>
    </Tarjeta>
  );
}

function Barra({ porcentaje }: { porcentaje: number }) {
  return (
    <span aria-hidden="true" className="block h-1.5 rounded-pill bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
      <span className="block h-full rounded-pill bg-(--bit-a)" style={{ width: `${Math.max(porcentaje, 2)}%` }} />
    </span>
  );
}

const MODOS = [
  { id: 'mayor', corto: 'Mayor', titulo: 'Usuarios con mayor tráfico', vacio: 'Sin movimientos en este período.' },
  { id: 'menor', corto: 'Menor', titulo: 'Usuarios con menor tráfico', vacio: 'Nadie por debajo del promedio.' },
  { id: 'nulo', corto: 'Nulo', titulo: 'Usuarios sin tráfico', vacio: 'Todos han entrado.' },
] as const;

export function UsuariosTraficoCard({ registros, usuarios, onVerHistorial }: { registros: Registro[]; usuarios: AppUser[]; onVerHistorial: (id: string) => void }) {
  const [modo, setModo] = useState<(typeof MODOS)[number]['id']>('mayor');
  const trafico = traficoDe(usuarios, registros);
  const actual = MODOS.find((m) => m.id === modo)!;
  const lista = trafico[modo];
  const tope = trafico.mayor[0]?.movimientos ?? 1;
  const promedio = Math.round(trafico.promedio * 10) / 10;

  return (
    <Tarjeta
      titulo={actual.titulo}
      resumen={`${usuarios.length} usuarios · promedio de ${promedio} movimientos`}
      ayuda="Movimientos = inicios de sesión, cambios de pantalla y acciones. Mayor: en el promedio de quienes se movieron o por encima. Menor: por debajo. Nulo: no han entrado. Elige a alguien para ver su historial."
    >
      <div role="group" aria-label="Ver usuarios por tráfico" className="flex flex-wrap gap-2">
        {MODOS.map((m) => (
          <button
            key={m.id}
            type="button"
            aria-pressed={modo === m.id}
            onClick={() => setModo(m.id)}
            className={`${CHIP} ${modo === m.id ? 'bg-navy text-white border-navy' : 'border-light-outline-variant dark:border-dark-outline-variant text-light-title dark:text-dark-title hover:border-light-primary'}`}
          >
            {m.corto} ({trafico[m.id].length})
          </button>
        ))}
      </div>
      {lista.length === 0 ? (
        <SinDatos texto={actual.vacio} />
      ) : (
        <ol aria-label={actual.titulo} className="flex flex-col max-h-64 overflow-y-auto -mx-2">
          {lista.map((item, i) => (
            <li key={item.usuario.id}>
              <button type="button" onClick={() => onVerHistorial(item.usuario.id)} className={`group w-full flex flex-col gap-1 px-2 py-1.5 rounded-input text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container ${FOCUS_RING}`}>
                <span className="flex items-baseline gap-2 text-xs">
                  <span className="w-4 tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">{i + 1}</span>
                  <span className="flex-1 min-w-0 truncate text-[13px] font-semibold text-light-title dark:text-dark-title group-hover:underline">{item.usuario.nombre}</span>
                  <span className="tabular-nums">
                    <strong>{item.movimientos}</strong> mov.
                  </span>
                </span>
                <span className="block pl-6">
                  <Barra porcentaje={item.movimientos ? (item.movimientos / tope) * 100 : 0} />
                </span>
                <span className="sr-only">Ver su historial</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </Tarjeta>
  );
}

export function SeccionesCard({ registros }: { registros: Registro[] }) {
  const { lista, total } = seccionesDe(registros);
  const tope = lista[0]?.visitas ?? 1;
  return (
    <Tarjeta
      titulo="Secciones más visitadas"
      resumen={`${total} visitas · sin contar el Dashboard`}
      ayuda="Cada cambio de pantalla cuenta una visita. El Dashboard no cuenta porque todos entran ahí al iniciar sesión. Sirve para saber qué pantallas se usan y cuáles casi no."
    >
      {lista.length === 0 ? (
        <SinDatos texto="Sin visitas en este período." />
      ) : (
        <ol aria-label="Secciones más visitadas" className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 content-start">
          {lista.map((s) => (
            <li key={s.nombre} className="flex flex-col gap-1">
              <span className="flex items-baseline justify-between gap-2 text-xs">
                <span className="min-w-0 truncate font-semibold text-light-title dark:text-dark-title" title={s.nombre}>
                  {s.nombre}
                </span>
                <span className="tabular-nums whitespace-nowrap">
                  <strong>{s.visitas}</strong> <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">· {Math.round((s.visitas / total) * 100)}%</span>
                </span>
              </span>
              <Barra porcentaje={(s.visitas / tope) * 100} />
            </li>
          ))}
        </ol>
      )}
    </Tarjeta>
  );
}
