// Datos de ejemplo de la Bitácora (todo es ficticio: las IP son de los rangos reservados para documentación) y sus cuentas.
import type { AppUser, AuditEntry, UserRole } from '../types';

export const HOY = '2026-12-29';
export const AHORA = '2026-12-29T15:48:00';
export const DIAS_TENDENCIA = 14;

export type Evento = 'login_success' | 'login_failure' | 'login_blocked' | 'logout' | 'navigation' | 'action';

export const EVENTOS: Record<Evento, string> = {
  login_success: 'Inicio de sesión',
  login_failure: 'Inicio fallido',
  login_blocked: 'Bloqueado',
  logout: 'Cierre de sesión',
  navigation: 'Navegación',
  action: 'Acción',
};

export const esFallido = (evento: Evento) => evento === 'login_failure' || evento === 'login_blocked';

export interface Registro {
  id: string;
  /** Fecha y hora local: 2026-12-29T15:48:00 */
  momento: string;
  evento: Evento;
  usuarioId: string;
  usuario: string;
  rol: UserRole;
  detalle: string;
  /** Pantalla a la que entró (solo navegación). */
  seccion?: string;
  ip: string;
  navegador: string;
}

const PERFILES: Record<string, { ip: string; navegador: string; peso: number }> = {
  'USR-01': { ip: '192.0.2.14', navegador: 'Microsoft Edge 159', peso: 5 },
  'USR-02': { ip: '198.51.100.23', navegador: 'Chrome 159', peso: 4 },
  'USR-03': { ip: '203.0.113.57', navegador: 'Chrome 159', peso: 3 },
  'USR-04': { ip: '198.51.100.88', navegador: 'Firefox 141', peso: 2 },
  'USR-05': { ip: '203.0.113.201', navegador: 'Chrome 120', peso: 1 },
};
const PERFIL_GENERAL = { ip: '192.0.2.200', navegador: 'Chrome 159' };

const SECCIONES = [
  'Dashboard',
  'Evaluación de Carga',
  'Evaluación de Carga',
  'Evaluación de Carga',
  'Análisis Filtrado',
  'Análisis Filtrado',
  'Alertas',
  'Cuentas',
  'Usuarios',
  'Cubos/tareas detenidos',
  'Tiempos de Cargas',
  'Cargas de noche',
];

interface Crudo {
  usuarioId: string;
  momento: string;
  evento: Evento;
  seccion?: string;
}

const dos = (n: number) => String(n).padStart(2, '0');
const fechaUtc = (dia: string) => new Date(`${dia}T00:00:00Z`);

export function sumarDias(dia: string, cuantos: number): string {
  const fecha = fechaUtc(dia);
  fecha.setUTCDate(fecha.getUTCDate() + cuantos);
  return fecha.toISOString().slice(0, 10);
}

export function diasEntre(desde: string, hasta: string): string[] {
  const dias: string[] = [];
  for (let dia = desde; dia <= hasta && dias.length < 366; dia = sumarDias(dia, 1)) dias.push(dia);
  return dias;
}

function azar(semilla: number) {
  let a = semilla;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Lo de hoy va escrito a mano, para que «Conexiones» tenga gente en cada grupo. */
const HOY_GUION: Record<string, string[]> = {
  'USR-01': [
    '07:05:19 entra', '07:06:02 Dashboard', '07:15:44 Comparativo', '08:02:10 Evaluación de Carga', '09:15:33 entra', '09:16:01 Dashboard',
    '09:40:27 Evaluación de Carga', '10:46:17 Evaluación de Carga', '13:07:47 Dashboard', '13:26:09 Análisis Filtrado',
    '13:58:04 Roles', '14:13:02 Cuentas', '15:46:31 Bitácora',
  ],
  'USR-02': [
    '06:52:40 entra', '06:53:12 Dashboard', '06:59:05 Tiempos de Cargas', '07:31:48 Alertas', '09:10:22 entra', '09:12:09 Dashboard',
    '09:25:51 Evaluación de Carga', '10:40:13 Análisis Filtrado', '12:15:30 Cargas de noche', '13:34:40 Usuarios', '15:05:18 Cuentas',
  ],
  'USR-03': [
    '06:40:12 entra', '06:41:03 Dashboard', '06:45:30 Reportes', '07:20:11 Alertas', '09:02:44 entra', '09:03:20 Dashboard',
    '09:18:36 Evaluación de Carga', '09:52:07 Cubos/tareas detenidos', '11:05:55 Análisis Filtrado', '14:12:40 sale',
  ],
  'USR-05': ['09:40:02 falla', '09:40:31 falla', '09:41:05 falla', '09:41:40 bloqueo'],
};

const ACCIONES_GUION: Record<string, Evento> = { entra: 'login_success', sale: 'logout', falla: 'login_failure', bloqueo: 'login_blocked' };

/** [día, usuario, intentos fallidos, terminó bloqueado] */
const FALLOS: [string, string, number, boolean][] = [
  ['2026-12-15', 'USR-04', 2, false],
  ['2026-12-16', 'USR-02', 3, false],
  ['2026-12-17', 'USR-03', 1, false],
  ['2026-12-21', 'USR-05', 4, true],
  ['2026-12-21', 'USR-03', 2, false],
  ['2026-12-22', 'USR-04', 2, false],
  ['2026-12-23', 'USR-01', 1, false],
  ['2026-12-28', 'USR-02', 2, false],
];

function generar(): Crudo[] {
  const crudos: Crudo[] = [];
  const random = azar(1229);
  for (let atras = DIAS_TENDENCIA; atras >= 1; atras -= 1) {
    const dia = sumarDias(HOY, -atras);
    const semana = fechaUtc(dia).getUTCDay();
    const descanso = semana === 0 || semana === 6 || dia.endsWith('-12-25');
    for (const usuarioId of ['USR-01', 'USR-02', 'USR-03', 'USR-04']) {
      if (descanso && !(usuarioId === 'USR-03' && random() < 0.4)) continue;
      const { peso } = PERFILES[usuarioId];
      const sesion = (hora: number, pantallas: number) => {
        let minutos = hora * 60 + Math.floor(random() * 50);
        const poner = (evento: Evento, seccion?: string) => {
          crudos.push({ usuarioId, evento, seccion, momento: `${dia}T${dos(Math.floor(minutos / 60))}:${dos(minutos % 60)}:${dos(Math.floor(random() * 60))}` });
          minutos += 4 + Math.floor(random() * 24);
        };
        poner('login_success');
        for (let i = 0; i < pantallas; i += 1) poner('navigation', SECCIONES[Math.floor(random() * SECCIONES.length)]);
        if (random() < 0.5) poner('logout');
      };
      // La hora de entrada se carga hacia las 9.
      const hora = random() < 0.5 ? 9 : 7 + Math.floor(random() * 2);
      sesion(hora, descanso ? 1 : peso + Math.floor(random() * peso));
      if (!descanso && random() < 0.35) sesion(13 + Math.floor(random() * 3), 1 + Math.floor(random() * 3));
      // Ayer Sofía entró de noche (lo mismo que dice su «último acceso» en Usuarios).
      if (atras === 1 && usuarioId === 'USR-04') {
        crudos.push({ usuarioId, evento: 'login_success', momento: `${dia}T19:22:08` });
        crudos.push({ usuarioId, evento: 'logout', momento: `${dia}T19:40:51` });
      }
    }
  }
  for (const [dia, usuarioId, intentos, bloqueado] of FALLOS) {
    for (let i = 0; i < intentos; i += 1) crudos.push({ usuarioId, evento: 'login_failure', momento: `${dia}T08:1${i}:2${i}` });
    if (bloqueado) crudos.push({ usuarioId, evento: 'login_blocked', momento: `${dia}T08:19:40` });
  }
  for (const [usuarioId, pasos] of Object.entries(HOY_GUION)) {
    for (const paso of pasos) {
      const hora = paso.slice(0, 8);
      const que = paso.slice(9);
      const evento = ACCIONES_GUION[que];
      crudos.push({ usuarioId, momento: `${HOY}T${hora}`, evento: evento ?? 'navigation', seccion: evento ? undefined : que });
    }
  }
  return crudos;
}

const CRUDOS = generar();
export const PRIMER_DIA = sumarDias(HOY, -DIAS_TENDENCIA);

/** Los accesos de ejemplo más lo que se ha hecho en el demo (como «Acción»), de lo más reciente a lo más antiguo. */
export function registrosDe(usuarios: AppUser[], audit: AuditEntry[]): Registro[] {
  const porId = new Map(usuarios.map((u) => [u.id, u]));
  const porNombre = new Map(usuarios.map((u) => [u.nombre, u]));
  const perfil = (id: string) => PERFILES[id] ?? PERFIL_GENERAL;

  const accesos = CRUDOS.flatMap((crudo, i): Registro[] => {
    const persona = porId.get(crudo.usuarioId);
    if (!persona) return [];
    const { ip, navegador } = perfil(persona.id);
    const detalle = crudo.seccion ? `Abrió ${crudo.seccion}` : '';
    return [{ ...crudo, id: `ACC-${i}`, usuario: persona.nombre, rol: persona.rol, detalle, ip, navegador }];
  });

  const acciones = audit.map((entrada): Registro => {
    const [cuando, hora = '00:00'] = entrada.fecha.split(' · ');
    const persona = porNombre.get(entrada.usuario);
    const { ip, navegador } = perfil(persona?.id ?? '');
    return {
      id: entrada.id,
      momento: `${cuando === 'Ayer' ? sumarDias(HOY, -1) : HOY}T${hora}:00`,
      evento: 'action',
      usuarioId: persona?.id ?? entrada.usuario,
      usuario: entrada.usuario,
      rol: persona?.rol ?? entrada.rol,
      detalle: `${entrada.accion} · ${entrada.detalle}`,
      ip,
      navegador,
    };
  });

  return [...accesos, ...acciones].sort((a, b) => b.momento.localeCompare(a.momento));
}

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const diaCorto = (dia: string) => `${dia.slice(8, 10)} ${MESES[Number(dia.slice(5, 7)) - 1]}`;
export const diaLargo = (dia: string) => `${diaCorto(dia)} ${dia.slice(0, 4)}`;
export const momentoTexto = (momento: string) => `${diaLargo(momento.slice(0, 10))} · ${momento.slice(11, 19)}`;

const minutosDesde = (momento: string) => Math.max(0, Math.floor((Date.parse(`${AHORA}Z`) - Date.parse(`${momento}Z`)) / 60000));

export function haceTexto(momento: string): string {
  const minutos = minutosDesde(momento);
  if (minutos < 1) return 'ahora';
  if (minutos < 60) return `hace ${minutos} min`;
  if (minutos < 1440) return `hace ${Math.floor(minutos / 60)} h ${minutos % 60} min`;
  return `hace ${Math.floor(minutos / 1440)} d`;
}

export type GrupoPresencia = 'conectados' | 'recientes' | 'sin';
export interface Persona {
  usuario: AppUser;
  ultimo?: Registro;
}

/** Con el último movimiento de cada persona activa; un intento fallido no cuenta como movimiento. */
export function presenciaDe(usuarios: AppUser[], registros: Registro[]): Record<GrupoPresencia, Persona[]> {
  const grupos: Record<GrupoPresencia, Persona[]> = { conectados: [], recientes: [], sin: [] };
  for (const usuario of usuarios.filter((u) => u.activo)) {
    const ultimo = registros.find((r) => r.usuarioId === usuario.id && !esFallido(r.evento));
    const minutos = ultimo ? minutosDesde(ultimo.momento) : Infinity;
    const grupo = minutos <= 15 && ultimo?.evento !== 'logout' ? 'conectados' : minutos <= 60 ? 'recientes' : 'sin';
    grupos[grupo].push({ usuario, ultimo });
  }
  return grupos;
}

export interface Trafico {
  usuario: AppUser;
  movimientos: number;
}

/** Mayor tráfico: en el promedio de quienes se movieron o arriba; menor: debajo; nulo: sin movimientos. */
export function traficoDe(usuarios: AppUser[], registros: Registro[]) {
  const todos: Trafico[] = usuarios.map((usuario) => ({
    usuario,
    movimientos: registros.filter((r) => r.usuarioId === usuario.id && !esFallido(r.evento) && r.evento !== 'logout').length,
  }));
  const activos = todos.filter((t) => t.movimientos > 0);
  const promedio = activos.length ? activos.reduce((suma, t) => suma + t.movimientos, 0) / activos.length : 0;
  return {
    promedio,
    mayor: activos.filter((t) => t.movimientos >= promedio).sort((a, b) => b.movimientos - a.movimientos),
    menor: activos.filter((t) => t.movimientos < promedio).sort((a, b) => a.movimientos - b.movimientos),
    nulo: todos.filter((t) => t.movimientos === 0).sort((a, b) => a.usuario.nombre.localeCompare(b.usuario.nombre, 'es')),
  };
}

/** Sin el Dashboard: ahí entran todos al iniciar sesión. */
export function seccionesDe(registros: Registro[]) {
  const cuenta = new Map<string, number>();
  for (const r of registros) {
    if (r.seccion && r.seccion !== 'Dashboard') cuenta.set(r.seccion, (cuenta.get(r.seccion) ?? 0) + 1);
  }
  const lista = [...cuenta].map(([nombre, visitas]) => ({ nombre, visitas })).sort((a, b) => b.visitas - a.visitas);
  return { lista, total: lista.reduce((suma, s) => suma + s.visitas, 0) };
}

export function accesosPorDia(registros: Registro[], dias: string[]) {
  return dias.map((dia) => {
    const delDia = registros.filter((r) => r.momento.startsWith(dia));
    return {
      dia,
      etiqueta: diaCorto(dia),
      accesos: delDia.filter((r) => r.evento === 'login_success').length,
      fallidos: delDia.filter((r) => esFallido(r.evento)).length,
    };
  });
}

export function accesosPorHora(registros: Registro[]) {
  return Array.from({ length: 24 }, (_, hora) => ({
    hora,
    etiqueta: `${dos(hora)}h`,
    accesos: registros.filter((r) => r.evento === 'login_success' && Number(r.momento.slice(11, 13)) === hora).length,
  }));
}
