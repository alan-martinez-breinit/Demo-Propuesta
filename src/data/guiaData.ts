import type { RouteId } from '../types';

export interface ParadaGuia {
  /** Valor de `data-guia` del elemento que se ilumina. */
  ancla: string;
  titulo: string;
  texto: string;
}

export interface SeccionGuia {
  /** Qué es la pantalla, en una frase: es lo primero que se lee al llegar. */
  resumen: string;
  paradas: ParadaGuia[];
}

export const GUIA: Record<RouteId, SeccionGuia> = {
  dashboard: {
    resumen: 'El resumen de las cargas de BITAM del período: cuántas salieron bien, cuáles hay que revisar y dónde.',
    paradas: [
      { ancla: 'resumen', titulo: 'Resumen de cargas', texto: 'Las cifras clave comparadas con el período anterior, el desglose por estatus y las cargas por revisar. Los enlaces «ver lista» abren el detalle.' },
      { ancla: 'estatus', titulo: 'Estatus y fallas', texto: 'Tres vistas en una tarjeta: el porcentaje de cada estatus, las causas de falla y las fallas por hora.' },
      { ancla: 'rankings', titulo: 'Menor éxito', texto: 'Las cuentas y los cubos con menor porcentaje de éxito, para saber por dónde empezar.' },
      { ancla: 'tendencia', titulo: 'Tendencia', texto: 'Cómo ha ido el éxito día a día, para saber si lo de hoy es un caso aislado.' },
    ],
  },
  'analisis-filtrado': {
    resumen: 'El mismo análisis, pero a tu medida, para investigar un caso concreto.',
    paradas: [
      { ancla: 'filtros', titulo: 'Filtros de análisis', texto: 'Elige qué quieres revisar y el período: todo lo de abajo se recalcula.' },
      { ancla: 'tareas', titulo: 'Tareas de integración', texto: 'El detalle de las tareas que quedaron con tus filtros.' },
    ],
  },
  alertas: {
    resumen: 'Lo que pide revisión, separado por tipo de problema.',
    paradas: [
      { ancla: 'tipos', titulo: 'Tipos de alerta', texto: 'Cada tarjeta es un tipo de problema con su cantidad. Elige una para ver sus casos.' },
      { ancla: 'casos', titulo: 'Casos del tipo elegido', texto: 'Aquí salen los casos de ese tipo para revisarlos uno por uno.' },
    ],
  },
  'tiempos-cargas': {
    resumen: 'Cuánto tardó cada carga del día, para encontrar las lentas.',
    paradas: [
      { ancla: 'rangos', titulo: 'Rango de duración', texto: 'Cuántas cargas cayeron en cada rango de tiempo. Elige un rango para ver cuáles fueron.' },
      { ancla: 'cargas', titulo: 'Cargas por cuenta', texto: 'Despliega una cuenta para ver sus cargas y abre una para ver su detalle.' },
    ],
  },
  'cubos-detenidos': {
    resumen: 'Los cubos y tareas que dejaron de cargar, para atenderlos antes de que el cliente lo note.',
    paradas: [
      { ancla: 'detenidos-resumen', titulo: 'Tamaño del problema', texto: 'Cuántos cubos y tareas están detenidos y a cuántos clientes afectan.' },
      { ancla: 'detenidos-lista', titulo: 'Listado por cliente', texto: 'Cada cliente con lo que tiene detenido. Ordénalo para atender primero lo más grave.' },
    ],
  },
  comparativo: {
    resumen: 'Compara el día elegido con períodos anteriores para ver si algo empeoró.',
    paradas: [
      { ancla: 'comparativo-resumen', titulo: 'Resumen del día', texto: 'Las cifras del día frente a las de períodos anteriores.' },
      { ancla: 'comparativo-detalle', titulo: 'Detalle por cuenta y cubo', texto: 'Abre una cuenta para ver sus cubos, y un cubo para su detalle.' },
    ],
  },
  'evaluacion-carga': {
    resumen: 'La calificación diaria de la calidad de las cargas, de 0 a 10, por cliente y por cubo.',
    paradas: [
      { ancla: 'rangos-calidad', titulo: 'Rangos de calidad', texto: 'Cuántos clientes cayeron en cada rango de calificación.' },
      { ancla: 'calificaciones', titulo: 'Calificación por cliente', texto: 'Entra a un cliente para ver el detalle por cubo.' },
    ],
  },
  'cargas-noche': {
    resumen: 'Las horas en que ejecuta cada servidor alrededor de la medianoche.',
    paradas: [{ ancla: 'noche-lista', titulo: 'Servidores por hora', texto: 'Cada servidor con su cliente, su DMS y en qué tramo ejecuta: antes o después de la medianoche.' }],
  },
  usuarios: {
    resumen: 'Quién puede entrar a la plataforma, con qué rol y el estado de su cuenta.',
    paradas: [
      { ancla: 'usuarios-barra', titulo: 'Altas y acciones', texto: '«Nuevo usuario» da de alta a otra persona. Al marcar usuarios aparecen las acciones en grupo.' },
      { ancla: 'usuarios-tabla', titulo: 'Lista de usuarios', texto: 'Cada persona con su rol y estatus. Desde aquí editas sus datos y lo que puede ver.' },
    ],
  },
  roles: {
    resumen: 'Qué pantallas puede abrir cada rol.',
    paradas: [
      { ancla: 'roles-lista', titulo: 'Roles', texto: 'Elige un rol para ver lo que puede abrir.' },
      { ancla: 'roles-detalle', titulo: 'Vistas del rol', texto: 'Las pantallas de ese rol. El menú de quien lo tenga cambia con ellas.' },
    ],
  },
  cuentas: {
    resumen: 'Los clientes, su cuenta de BITAM y quién los atiende.',
    paradas: [
      { ancla: 'cuentas-barra', titulo: 'Clientes', texto: '«Nuevo cliente» registra uno. Los filtros de arriba buscan el que necesitas.' },
      { ancla: 'cuentas-tabla', titulo: 'Clientes y responsables', texto: 'Abre un cliente para ver sus responsables, sus DMS y ERP y el catálogo de sus tareas.' },
    ],
  },
  bitacora: {
    resumen: 'Quién ha entrado a la plataforma, cuándo y qué ha visitado.',
    paradas: [
      { ancla: 'presencia', titulo: 'Quién está conectado', texto: 'Las personas que están dentro en este momento.' },
      { ancla: 'accesos', titulo: 'Estadísticas de acceso', texto: 'Cómo se ha usado la plataforma: tendencia, horarios, usuarios y secciones.' },
      { ancla: 'historial', titulo: 'Historial', texto: 'Cada registro con su IP y navegador. Desde aquí abres el historial de una persona.' },
    ],
  },
  noticias: {
    resumen: 'Los avisos que la plataforma muestra a las personas.',
    paradas: [
      { ancla: 'noticias-barra', titulo: 'Publicar y ver', texto: '«Nueva noticia» crea un aviso; aquí también cambias cómo verlas.' },
      { ancla: 'noticias-activas', titulo: 'En pantalla y programadas', texto: 'Los avisos vigentes y los que vienen.' },
    ],
  },
  reportes: {
    resumen: 'Lo que reportan las personas desde el asistente y las solicitudes de acceso.',
    paradas: [
      { ancla: 'bandejas', titulo: 'Dos bandejas', texto: 'Los reportes de fallas y las solicitudes de quien no pudo entrar.' },
      { ancla: 'seguimiento', titulo: 'Seguimiento', texto: 'Cada reporte con su estado. Ábrelo para ver sus datos y darle seguimiento.' },
    ],
  },
  perfil: {
    resumen: 'Tu cuenta: tus datos, tus clientes y lo que puedes hacer.',
    paradas: [
      { ancla: 'perfil-datos', titulo: 'Tus datos', texto: 'Aquí editas tus datos o cambias tu contraseña.' },
      { ancla: 'perfil-clientes', titulo: 'Clientes asignados', texto: 'Los clientes que tienes a tu cargo.' },
      { ancla: 'perfil-permisos', titulo: 'Permisos', texto: 'Lo que tu rol te deja ver y hacer.' },
    ],
  },
  configuracion: {
    resumen: 'Cómo se ve la plataforma y qué avisos recibes.',
    paradas: [
      { ancla: 'apariencia', titulo: 'Apariencia', texto: 'Claro, Oscuro o el mismo tema de tu equipo.' },
      { ancla: 'avisos', titulo: 'Notificaciones', texto: 'Elige qué te avisamos y por dónde.' },
    ],
  },
};

/** Lo que se enseña al final, fuera de cualquier pantalla. */
export const PARADAS_FINALES: ParadaGuia[] = [
  { ancla: 'bot', titulo: '¿Algo falló?', texto: 'Con este botón lo reportas sin salir de la pantalla, y en «Mis reportes» sigues su avance.' },
  { ancla: 'ayuda', titulo: '¿Quieres verla otra vez?', texto: 'Ábrela cuando quieras desde «Guía de bienvenida», en el menú.' },
];
