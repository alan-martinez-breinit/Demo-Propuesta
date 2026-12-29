// Noticias de ejemplo y cómo se calcula su estado y a quién le salen.
import type { AppUser, NewsItem, NewsKind } from '../types';
import { diaCorto, diaLargo, HOY } from './bitacoraData';

export const TITULO_MAXIMO = 120;
export const TEXTO_MAXIMO = 1000;

export const TIPOS: Record<NewsKind, string> = { info: 'Informativa', advertencia: 'Advertencia', critica: 'Crítica' };

export const TIPO_AYUDA: Record<NewsKind, string> = {
  info: 'Un aviso general.',
  advertencia: 'Algo a lo que hay que prestar atención.',
  critica: 'Un aviso importante, como un modo suspendido.',
};

export type EstadoNoticia = 'vigente' | 'programada' | 'vencida' | 'apagada';

export const ESTADOS: Record<EstadoNoticia, string> = { vigente: 'En pantalla', programada: 'Programada', vencida: 'Vencida', apagada: 'Apagada' };

export function estadoDe(noticia: Pick<NewsItem, 'activa' | 'desde' | 'hasta'>): EstadoNoticia {
  if (!noticia.activa) return 'apagada';
  if (HOY < noticia.desde) return 'programada';
  return HOY > noticia.hasta ? 'vencida' : 'vigente';
}

export const diasDesde = (desde: string, hasta: string) => Math.round((Date.parse(hasta) - Date.parse(desde)) / 86400000);

export function rangoTexto({ desde, hasta }: Pick<NewsItem, 'desde' | 'hasta'>): string {
  if (desde === hasta) return diaLargo(desde);
  const mismoAnio = desde.slice(0, 4) === hasta.slice(0, 4);
  return `${mismoAnio ? diaCorto(desde) : diaLargo(desde)} – ${diaLargo(hasta)}`;
}

/** Cuánto falta o cuánto hace, en palabras, y la parte del rango que ya pasó (0 a 1). */
export function vigenciaDe({ desde, hasta }: Pick<NewsItem, 'desde' | 'hasta'>) {
  const total = diasDesde(desde, hasta) + 1;
  const pasados = Math.min(Math.max(diasDesde(desde, HOY) + 1, 0), total);
  let texto: string;
  if (HOY < desde) {
    const faltan = diasDesde(HOY, desde);
    texto = faltan === 1 ? 'Empieza mañana' : `Empieza en ${faltan} días`;
  } else if (HOY > hasta) {
    const hace = diasDesde(hasta, HOY);
    texto = hace === 1 ? 'Terminó ayer' : `Terminó hace ${hace} días`;
  } else {
    const quedan = diasDesde(HOY, hasta);
    texto = quedan === 0 ? 'Termina hoy' : quedan === 1 ? 'Termina mañana' : `Quedan ${quedan} días`;
  }
  return { texto, total, avance: pasados / total };
}

type Audiencia = Pick<NewsItem, 'roles' | 'usuarios'>;

export const paraTodos = ({ roles, usuarios }: Audiencia) => roles.length === 0 && usuarios.length === 0;

/** Las personas activas a quienes les sale. */
export function destinatariosDe(noticia: Audiencia, usuarios: AppUser[]): AppUser[] {
  return usuarios.filter((u) => u.activo && (paraTodos(noticia) || noticia.roles.includes(u.rol) || noticia.usuarios.includes(u.id)));
}

export function audienciaTexto(noticia: Audiencia, usuarios: AppUser[]): string {
  if (paraTodos(noticia)) return 'Todos los usuarios';
  return [...noticia.roles, ...noticia.usuarios.map((id) => usuarios.find((u) => u.id === id)?.nombre ?? id)].join(', ');
}

const PHP5 = (cliente: string) =>
  `Se reportan tareas vinculadas a PHP 5 en el cliente ${cliente}. Favor de revisarlas a fin de optimizar el control de las estadísticas de información.`;

export const INITIAL_NOTICIAS: NewsItem[] = [
  {
    id: 'NOT-01',
    titulo: 'Actualización pendiente de tareas en PHP 5',
    texto: 'Aún existen tareas configuradas en PHP 5. Actualízalas para asegurar la precisión de los informes estadísticos.',
    tipo: 'critica',
    desde: '2026-12-08',
    hasta: '2026-12-31',
    activa: true,
    roles: ['Administrador', 'Coordinador', 'Soporte Senior', 'Soporte Junior'],
    usuarios: [],
  },
  {
    id: 'NOT-02',
    titulo: 'Seguimiento de tareas PHP 5: Cliente Bours',
    texto: PHP5('Bours'),
    tipo: 'advertencia',
    desde: '2026-12-18',
    hasta: '2026-12-30',
    activa: true,
    roles: [],
    usuarios: ['USR-02', 'USR-03', 'USR-04'],
  },
  {
    id: 'NOT-03',
    titulo: 'Cierre de año: revisión de cargas',
    texto: 'Las cargas del 31 de diciembre y del 1 de enero se revisarán el sábado 2. Deja anotadas las fallas que queden pendientes.',
    tipo: 'info',
    desde: '2026-12-31',
    hasta: '2027-01-02',
    activa: true,
    roles: [],
    usuarios: [],
  },
  {
    id: 'NOT-04',
    titulo: 'Seguimiento de tareas PHP 5: Cliente Vanguardia',
    texto: PHP5('Vanguardia'),
    tipo: 'critica',
    desde: '2026-12-09',
    hasta: '2026-12-26',
    activa: true,
    roles: [],
    usuarios: ['USR-02', 'USR-03'],
  },
  {
    id: 'NOT-05',
    titulo: 'Seguimiento de tareas PHP 5: Cliente Charur',
    texto: PHP5('Charur'),
    tipo: 'advertencia',
    desde: '2026-12-09',
    hasta: '2026-12-19',
    activa: false,
    roles: [],
    usuarios: ['USR-01', 'USR-04'],
  },
  {
    id: 'NOT-06',
    titulo: 'Reinicio de servidores',
    texto: 'Por parte de Bitam se notifica que habrá reinicio de servidores a partir de las 10:00 p. m. del día 13 de diciembre. Toma tus precauciones y guarda tu trabajo a tiempo.',
    tipo: 'info',
    desde: '2026-12-08',
    hasta: '2026-12-13',
    activa: false,
    roles: [],
    usuarios: [],
  },
];
