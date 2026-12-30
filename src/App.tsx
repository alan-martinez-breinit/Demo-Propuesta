import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import {
  DEFAULT_PREFERENCES,
  INITIAL_ALERTS,
  INITIAL_AUDIT_LOG,
  INITIAL_ETL_LOADS,
  INITIAL_STOPPED_CUBES,
  INITIAL_USERS,
  NAV_SECTIONS,
  ROUTE_TITLES,
} from './data/mockData';
import { CLIENT_OPTIONS, PeriodKey } from './data/dashboardData';
import { COMPARATIVO_DATES } from './data/comparativoData';
import { LOAD_ACCOUNTS_DATA, TIEMPOS_DATES } from './data/tiemposCargasData';
import {
  AlertState,
  AppUser,
  AuditEntry,
  AccessRequest,
  FeedbackReport,
  FeedbackStatus,
  EtlAlert,
  NewsItem,
  RouteId,
  StoppedCube,
  TemaElegido,
  UserPreferences,
  ClientAccount,
  UserRole,
  VistasPorRol,
} from './types';
import { Sidebar } from './components/Sidebar';
import { SectionTopbar } from './components/SectionTopbar';
import { PerfilView } from './components/PerfilView';
import { DashboardView } from './components/DashboardView';
import { AnalisisFiltradoView } from './components/AnalisisFiltradoView';
import { AlertasView } from './components/AlertasView';
import { ComparativoView } from './components/ComparativoView';
import { TiemposCargasView } from './components/TiemposCargasView';
import {
  CubosDetenidosFilters,
  CubosDetenidosView,
  CubosFilter,
  CubosSort,
  PARTIAL_TASKS,
} from './components/StoppedCubesView';
import type { AnalisisRef } from './components/StoppedCubesView';
import { CargasNocheView } from './components/EvaluationViews';
import { EvaluacionCargaBreadcrumb, EvaluacionCargaView } from './components/EvaluacionCargaView';
import { EvaluacionCargaFilters } from './components/EvaluacionCargaFilters';
import { useEvaluacionCargaState } from './components/evaluacionCargaState';
import { CargasNocheFilters } from './components/CargasNocheFilters';
import { useCargasNocheState } from './components/cargasNocheState';
import { CuentasView } from './components/CuentasView';
import { BitacoraView } from './components/BitacoraView';
import { BotReportes, type NuevoReporte } from './components/BotReportes';
import { ReportesFilters } from './components/ReportesFilters';
import { ReportesView } from './components/ReportesView';
import { filtrarFeedback, filtrarSolicitudes, useReportesState } from './components/reportesState';
import { ESTATUS_REPORTE, INITIAL_FEEDBACK, INITIAL_SOLICITUDES, TIPOS_REPORTE } from './data/reportesData';
import { NoticiasView } from './components/NoticiasView';
import { NoticiasFilters } from './components/NoticiasFilters';
import { useNoticiasState } from './components/noticiasState';
import { INITIAL_NOTICIAS } from './data/noticiasData';
import { BitacoraFilters } from './components/BitacoraFilters';
import { filtrarRegistros, useBitacoraState } from './components/bitacoraState';
import { AHORA, esFallido, EVENTOS, registrosDe } from './data/bitacoraData';
import { CatalogoBreadcrumb, CuentasFilters, TareasFilters } from './components/CuentasFilters';
import { filterClientes, useCuentasState } from './components/cuentasState';
import { NombresClientesContext } from './components/clientesContext';
import { INITIAL_CLIENTES } from './data/cuentasData';
import { RolesView } from './components/RolesView';
import { VistasDeRolContext } from './components/rolesContext';
import { USER_ROLES, VISTAS_POR_ROL_INICIAL, puedeVer } from './data/rolesData';
import { UsuariosView } from './components/UsuariosView';
import { UsuariosFilters } from './components/UsuariosFilters';
import type { UsuarioPatch } from './components/UsuarioEditModal';
import { filterUsers, useUsuariosState } from './components/usuariosState';
import { downloadCsv } from './utils/downloadCsv';
import { ConfiguracionView } from './components/ConfiguracionView';
import { LogoutScreen, Toast } from './components/Modals';
import { GuiaBienvenida } from './components/GuiaBienvenida';
import { useGuiaBienvenida } from './components/guiaState';
import { formatDates } from './utils/formatDates';

const STORAGE_KEY = 'dca-etl-state-v1';

interface PersistedState {
  isDark: boolean;
  temaDelSistema: boolean;
  vistasPorRol: VistasPorRol;
  sidebarCollapsed: boolean;
  userName: string;
  userEmail: string;
  alerts: EtlAlert[];
  stoppedCubes: StoppedCube[];
  users: AppUser[];
  clientes: ClientAccount[];
  auditLog: AuditEntry[];
  noticias: NewsItem[];
  feedback: FeedbackReport[];
  solicitudes: AccessRequest[];
  preferences: UserPreferences;
}

function loadState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<PersistedState>;
  } catch {
    return {};
  }
}

function formatNowShort(): string {
  const now = new Date();
  return now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
}

/** El usuario con la sesión iniciada en el demo. */
const ID_SESION = 'USR-01';

export default function App() {
  const saved = useMemo(() => loadState(), []);

  const [isDark, setIsDark] = useState<boolean>(saved.isDark ?? false);
  const [temaDelSistema, setTemaDelSistema] = useState<boolean>(saved.temaDelSistema ?? false);
  const [currentRole, setCurrentRole] = useState<UserRole>('Superadministrador');
  // La vista previa de otro rol no se guarda: al recargar se vuelve a Superadministrador.
  const [vistasPorRol, setVistasPorRol] = useState<VistasPorRol>({ ...VISTAS_POR_ROL_INICIAL, ...saved.vistasPorRol });
  const vistasDeRol = useCallback((rol: UserRole) => vistasPorRol[rol], [vistasPorRol]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(saved.sidebarCollapsed ?? false);
  const [activeRoute, setActiveRoute] = useState<RouteId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const guia = useGuiaBienvenida();
  const [loggedOut, setLoggedOut] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [dashboardPeriod, setDashboardPeriod] = useState<PeriodKey>('dia-anterior');
  const [comparativoDateKey, setComparativoDateKey] = useState<string>(COMPARATIVO_DATES[0].value);
  const [tiemposDateKey, setTiemposDateKey] = useState<string>(TIEMPOS_DATES[0].value);
  const [tiemposResponsable, setTiemposResponsable] = useState<string>('Todos');
  const [tiemposCuenta, setTiemposCuenta] = useState<string>('Todas las Cuentas');
  const [tiemposServidor, setTiemposServidor] = useState<string>('Todos los Servidores');
  const [tiemposCubo, setTiemposCubo] = useState<string>('Todos los Cubos');
  const [tiemposFiltersOpenMobile, setTiemposFiltersOpenMobile] = useState<boolean>(false);
  const [dashboardClient, setDashboardClient] = useState<string>('Todos los clientes');
  const [cubosFilter, setCubosFilter] = useState<CubosFilter>('todos');
  const [cubosSort, setCubosSort] = useState<CubosSort>('impacto');
  const [cubosQuery, setCubosQuery] = useState<string>('');
  const evaluacionCarga = useEvaluacionCargaState();
  const cargasNoche = useCargasNocheState();
  const [analisisPreset, setAnalisisPreset] = useState<AnalisisRef | null>(null);

  const [userName, setUserName] = useState<string>(saved.userName ?? 'Carlos Mendoza');
  const [userEmail, setUserEmail] = useState<string>(saved.userEmail ?? 'c.mendoza@dca-bitam.mx');
  const [alerts, setAlerts] = useState<EtlAlert[]>(saved.alerts ?? INITIAL_ALERTS);
  const [stoppedCubes, setStoppedCubes] = useState<StoppedCube[]>(saved.stoppedCubes ?? INITIAL_STOPPED_CUBES);
  const [users, setUsers] = useState<AppUser[]>(
    // Lo guardado en el navegador se completa con los campos nuevos de los datos de ejemplo.
    saved.users?.map((u) => {
      const ejemplo = INITIAL_USERS.find((i) => i.id === u.id);
      // Un rol que ya no existe (el antiguo «Soporte») toma el del ejemplo.
      const rol = USER_ROLES.includes(u.rol) ? u.rol : (ejemplo?.rol ?? 'Soporte Senior');
      return { ...ejemplo, ...u, rol };
    }) ?? INITIAL_USERS,
  );
  const usuarios = useUsuariosState();
  const [clientes, setClientes] = useState<ClientAccount[]>(saved.clientes ?? INITIAL_CLIENTES);
  const cuentas = useCuentasState();
  const bitacora = useBitacoraState();
  const nombresClientes = useMemo(() => clientes.map((c) => c.nombre), [clientes]);
  const clienteEnCatalogo = clientes.find((c) => c.id === cuentas.catalogoDe);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>(saved.auditLog ?? INITIAL_AUDIT_LOG);
  const [noticias, setNoticias] = useState<NewsItem[]>(saved.noticias ?? INITIAL_NOTICIAS);
  const noticiasVista = useNoticiasState();
  // A lo guardado se le suman los ejemplos nuevos (en el demo no se borran reportes).
  const [feedback, setFeedback] = useState<FeedbackReport[]>(() =>
    saved.feedback ? [...saved.feedback, ...INITIAL_FEEDBACK.filter((r) => !saved.feedback?.some((g) => g.id === r.id))] : INITIAL_FEEDBACK,
  );
  const [solicitudes, setSolicitudes] = useState<AccessRequest[]>(saved.solicitudes ?? INITIAL_SOLICITUDES);
  const reportesVista = useReportesState();
  const [preferences, setPreferences] = useState<UserPreferences>({ ...DEFAULT_PREFERENCES, ...saved.preferences });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Con el tema «Sistema» se sigue al equipo, también si cambia con la app abierta.
  useEffect(() => {
    if (!temaDelSistema) return;
    const consulta = window.matchMedia('(prefers-color-scheme: dark)');
    const aplicar = () => setIsDark(consulta.matches);
    aplicar();
    consulta.addEventListener('change', aplicar);
    return () => consulta.removeEventListener('change', aplicar);
  }, [temaDelSistema]);

  const elegirTema = (tema: TemaElegido) => {
    setTemaDelSistema(tema === 'sistema');
    if (tema !== 'sistema') setIsDark(tema === 'oscuro');
  };
  // El botón de sol y luna fija claro u oscuro.
  const alternarTema = () => elegirTema(isDark ? 'claro' : 'oscuro');

  useEffect(() => {
    const payload: PersistedState = {
      isDark,
      temaDelSistema,
      vistasPorRol,
      sidebarCollapsed,
      userName,
      userEmail,
      alerts,
      stoppedCubes,
      users,
      clientes,
      auditLog,
      noticias,
      feedback,
      solicitudes,
      preferences,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    isDark,
    temaDelSistema,
    vistasPorRol,
    sidebarCollapsed,
    userName,
    userEmail,
    alerts,
    stoppedCubes,
    users,
    clientes,
    auditLog,
    noticias,
    feedback,
    solicitudes,
    preferences,
  ]);

  const notify = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const recordAudit = (modulo: string, accion: string, detalle: string, rolOverride?: UserRole) => {
    const newEntry: AuditEntry = {
      id: `BIT-${Math.floor(1000 + Math.random() * 8999)}`,
      fecha: `Hoy · ${formatNowShort().slice(0, 5)}`,
      usuario: userName,
      rol: rolOverride ?? currentRole,
      modulo,
      accion,
      detalle,
    };
    setAuditLog((prev) => [newEntry, ...prev].slice(0, 50));
  };

  const handleRoleChange = (nextRole: UserRole) => {
    setCurrentRole(nextRole);
    recordAudit('Sistema', 'Cambio de rol', `Vista actualizada al perfil ${nextRole}.`, nextRole);
    if (!puedeVer(activeRoute, nextRole, vistasPorRol[nextRole])) setActiveRoute('dashboard');
    notify(`Menú como ${nextRole}. Recarga la página para volver a Superadministrador.`);
  };

  const handleSaveRoleViews = (rol: UserRole, vistas: RouteId[]) => {
    setVistasPorRol((prev) => ({ ...prev, [rol]: vistas }));
    recordAudit('Roles', 'Cambio de vistas', `${rol} quedó con ${vistas.length} vistas.`);
    notify(`Vistas de ${rol} guardadas.`);
  };

  // Como en la app real, un administrador no ve a los superadministradores en la Bitácora.
  const usuariosDeBitacora = useMemo(
    () => (currentRole === 'Superadministrador' ? users : users.filter((u) => u.rol !== 'Superadministrador')),
    [users, currentRole],
  );
  const registrosBitacora = useMemo(() => {
    const visibles = new Set(usuariosDeBitacora.map((u) => u.id));
    return registrosDe(users, auditLog).filter((r) => visibles.has(r.usuarioId));
  }, [users, auditLog, usuariosDeBitacora]);

  const handleSaveClient = (cliente: ClientAccount, desvinculados: string[]) => {
    const anterior = clientes.find((c) => c.id === cliente.id)?.nombre ?? cliente.nombre;
    setClientes((prev) => prev.map((c) => (c.id === cliente.id ? cliente : c)));
    // Los usuarios guardan el nombre del cliente: se desvincula o se renombra con él.
    setUsers((prev) =>
      prev.map((u) => {
        if (!u.cuentas?.includes(anterior)) return u;
        const cuentas = desvinculados.includes(u.id)
          ? u.cuentas.filter((n) => n !== anterior)
          : u.cuentas.map((n) => (n === anterior ? cliente.nombre : n));
        return { ...u, cuentas };
      }),
    );
    recordAudit('Cuentas', 'Edición de cliente', `Actualizado ${cliente.nombre}.`);
    notify('Cuenta actualizada.');
  };

  const handleCreateClient = (nuevo: Pick<ClientAccount, 'nombre' | 'correo' | 'top' | 'activo'>) => {
    setClientes((prev) => [
      ...prev,
      { ...nuevo, id: `CLI-${Date.now()}`, dms: ['BPRO', 'MYSQL', 'TXT'], dmsSuspendidos: [], erpSuspendidos: [], tareasInactivas: [] },
    ]);
    recordAudit('Cuentas', 'Alta de cliente', `Registrado ${nuevo.nombre}.`);
    notify(`Cliente ${nuevo.nombre} creado.`);
  };

  const handleToggleClient = (id: string) => {
    const cliente = clientes.find((c) => c.id === id);
    if (!cliente) return;
    setClientes((prev) => prev.map((c) => (c.id === id ? { ...c, activo: !c.activo } : c)));
    recordAudit('Cuentas', cliente.activo ? 'Cliente suspendido' : 'Cliente reactivado', cliente.nombre);
  };

  const handleSetTareasInactivas = (id: string, tareasInactivas: number[]) => {
    setClientes((prev) => prev.map((c) => (c.id === id ? { ...c, tareasInactivas } : c)));
  };

  const handleRefresh = () => {
    notify('Datos de monitoreo ETL actualizados.');
  };

  const handleUpdateAlertState = (id: string, nextState: AlertState) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, estado: nextState } : a)));
    recordAudit('Alertas', 'Actualización de alerta', `${id} cambió a estado "${nextState}".`);
    notify(`Alerta ${id} marcada como ${nextState}.`);
  };

  const handleAddUser = (data: Omit<AppUser, 'id' | 'ultimoAcceso'>) => {
    const newUser: AppUser = {
      ...data,
      id: `USR-${String(users.length + 1).padStart(2, '0')}`,
      ultimoAcceso: 'Pendiente',
    };
    setUsers((prev) => [newUser, ...prev]);
    recordAudit('Usuarios', 'Alta de usuario', `Registrado ${newUser.nombre} (${newUser.rol}).`);
    notify(`Usuario ${newUser.nombre} registrado.`);
  };

  const handleToggleUserActive = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const next = !u.activo;
        recordAudit('Usuarios', 'Cambio de estado', `${u.nombre} ahora está ${next ? 'Activo' : 'Inactivo'}.`);
        return { ...u, activo: next };
      }),
    );
  };

  const handleUpdateUser = (id: string, patch: UsuarioPatch) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
    recordAudit('Usuarios', 'Edición de usuario', `Actualizado ${patch.nombre} (${patch.rol}).`);
  };

  const handleSaveNews = (campos: Omit<NewsItem, 'id'>, id?: string) => {
    setNoticias((prev) => (id ? prev.map((n) => (n.id === id ? { ...campos, id } : n)) : [{ ...campos, id: `NOT-${Date.now()}` }, ...prev]));
    recordAudit('Noticias', id ? 'Edición de aviso' : 'Publicación de aviso', campos.titulo);
    notify(id ? 'Noticia guardada.' : 'Noticia publicada.');
  };

  const handleToggleNews = (id: string) => {
    const noticia = noticias.find((n) => n.id === id);
    if (!noticia) return;
    setNoticias((prev) => prev.map((n) => (n.id === id ? { ...n, activa: !n.activa } : n)));
    recordAudit('Noticias', noticia.activa ? 'Aviso apagado' : 'Aviso encendido', noticia.titulo);
    notify(noticia.activa ? 'Noticia apagada.' : 'Noticia encendida.');
  };

  const handleDeleteNews = (id: string) => {
    const noticia = noticias.find((n) => n.id === id);
    if (!noticia) return;
    setNoticias((prev) => prev.filter((n) => n.id !== id));
    recordAudit('Noticias', 'Aviso borrado', noticia.titulo);
    notify('Noticia borrada.');
  };

  const moduloActual =
    NAV_SECTIONS.flatMap((seccion) => seccion.items).find((item) => item.id === activeRoute)?.label ?? ROUTE_TITLES[activeRoute];

  // Lo que manda el bot entra como «Nuevo» a la bandeja de Reportes.
  const handleSendReport = ({ tipo, detalle, datos }: NuevoReporte): number => {
    const id = feedback.reduce((mayor, r) => Math.max(mayor, r.id), 0) + 1;
    setFeedback((prev) => [
      {
        id,
        usuario: userName,
        correo: userEmail,
        rol: currentRole,
        tipo,
        modulo: moduloActual,
        ruta: `/${activeRoute}`,
        detalle,
        automatico: false,
        estatus: 'nuevo',
        momento: AHORA,
        datos,
        incidente: null,
        historial: [{ estatus: 'nuevo', anterior: null, usuario: userName, momento: AHORA }],
      },
      ...prev,
    ]);
    recordAudit('Reportes', 'Reporte enviado', `#${id} desde ${moduloActual}.`);
    return id;
  };

  const handleReportStatus = (id: number, estatus: FeedbackStatus) => {
    const reporte = feedback.find((r) => r.id === id);
    if (!reporte || reporte.estatus === estatus) return;
    const evento = { estatus, anterior: reporte.estatus, usuario: userName, momento: AHORA };
    setFeedback((prev) => prev.map((r) => (r.id === id ? { ...r, estatus, historial: [...r.historial, evento] } : r)));
    const cambio = `${ESTATUS_REPORTE[reporte.estatus]} → ${ESTATUS_REPORTE[estatus]}`;
    recordAudit('Reportes', 'Estatus de reporte', `#${id}: ${cambio}`);
    notify(`Reporte #${id}: ${cambio}.`);
  };

  const handleAttendRequest = (id: number) => {
    const solicitud = solicitudes.find((s) => s.id === id);
    if (!solicitud) return;
    setSolicitudes((prev) => prev.map((s) => (s.id === id ? { ...s, atendidaPor: userName, atendidaEn: AHORA } : s)));
    recordAudit('Reportes', 'Solicitud atendida', `Acceso de ${solicitud.usuario}.`);
    notify(`Solicitud de ${solicitud.usuario} marcada como atendida.`);
  };

  const handleGoToUser = (correo: string) => {
    usuarios.patchFilters({ busqueda: correo, rol: 'Todos', estatus: 'Todos' });
    setActiveRoute('usuarios');
  };

  const handleSaveProfile = (name: string, email: string) => {
    setUserName(name);
    setUserEmail(email);
    setUsers((prev) => prev.map((u) => (u.id === ID_SESION ? { ...u, nombre: name, correo: email } : u)));
    // Sus reportes siguen siendo suyos aunque cambie de correo.
    setFeedback((prev) => prev.map((r) => (r.correo === userEmail ? { ...r, usuario: name, correo: email } : r)));
    recordAudit('Perfil', 'Actualización de datos', `Perfil actualizado para ${name}.`);
    notify('Perfil guardado correctamente.');
  };

  const handleAssignOwnClient = (nombre: string) => {
    setUsers((prev) => prev.map((u) => (u.id === ID_SESION ? { ...u, cuentas: [...(u.cuentas ?? []), nombre] } : u)));
    recordAudit('Perfil', 'Cliente asignado', `${nombre} quedó a cargo de ${userName}.`);
    notify(`${nombre} se agregó a tus clientes.`);
  };

  const handleChangeOwnPassword = () => {
    recordAudit('Perfil', 'Cambio de contraseña', 'Contraseña propia actualizada.');
    notify('Tu contraseña se actualizó.');
  };

  const openAlertsCount = alerts.filter((a) => a.estado !== 'Resuelta').length;
  // Solo el superadministrador ve las solicitudes de acceso.
  const verSolicitudes = currentRole === 'Superadministrador';
  const seccionReportes = verSolicitudes ? reportesVista.seccion : 'feedback';
  const openReportsCount =
    feedback.filter((r) => r.estatus === 'nuevo').length + (verSolicitudes ? solicitudes.filter((s) => !s.atendidaEn).length : 0);

  const userInitials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'CM';

  const tiemposFilterOptions = useMemo(() => {
    const responsables = new Set<string>();
    const cuentas = new Set<string>();
    const servidores = new Set<string>();
    const cubos = new Set<string>();
    LOAD_ACCOUNTS_DATA.forEach((acc) => {
      cuentas.add(acc.cuenta);
      acc.tasks.forEach((t) => {
        responsables.add(t.responsable);
        servidores.add(t.servidor);
        cubos.add(t.cubo);
      });
    });
    return {
      responsables: ['Todos', ...Array.from(responsables).sort()],
      cuentas: ['Todas las Cuentas', ...Array.from(cuentas).sort()],
      servidores: ['Todos los Servidores', ...Array.from(servidores).sort()],
      cubos: ['Todos los Cubos', ...Array.from(cubos).sort()],
    };
  }, []);

  const irA = (ruta: RouteId) => {
    // Volver a «Cuentas» siempre muestra la lista.
    if (ruta === 'cuentas') cuentas.cerrarCatalogo();
    setActiveRoute(ruta);
  };

  if (loggedOut) {
    return (
      <LogoutScreen
        userName={userName}
        onReconnect={() => {
          setLoggedOut(false);
          guia.alVolverAIngresar();
        }}
      />
    );
  }

  const topbarTitle =
    activeRoute === 'dashboard'
      ? 'Dashboard ETL'
      : activeRoute === 'analisis-filtrado'
        ? 'Análisis Filtrado ETL'
        : activeRoute === 'cuentas' && clienteEnCatalogo
          ? 'Catálogo de tareas'
          : ROUTE_TITLES[activeRoute] || 'DCA';

  const handleGlobalExport =
    activeRoute === 'dashboard' || activeRoute === 'analisis-filtrado'
      ? () => {
          const rows = [
            ['Sección', 'ID', 'Concesionario', 'Cubo', 'Duración', 'Estado'],
            ...INITIAL_ETL_LOADS.map((l) => [
              activeRoute,
              l.id,
              l.concesionario,
              l.cubo,
              `${l.duracionMin} min`,
              l.estado,
            ]),
          ];
          const csv =
            '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${activeRoute}-etl.csv`;
          a.click();
          URL.revokeObjectURL(url);
          notify(`Excel (${activeRoute}) descargado correctamente.`);
        }
      : activeRoute === 'bitacora'
        ? () => {
            downloadCsv('bitacora.csv', [
              ['Fecha', 'Hora', 'Evento', 'Resultado', 'Usuario', 'Rol', 'Detalle', 'IP', 'Navegador'],
              ...filtrarRegistros(registrosBitacora, bitacora.filters).map((r) => [
                r.momento.slice(0, 10),
                r.momento.slice(11, 19),
                EVENTOS[r.evento],
                esFallido(r.evento) ? 'No exitoso' : 'Exitoso',
                r.usuario,
                r.rol,
                r.detalle,
                r.ip,
                r.navegador,
              ]),
            ]);
            notify('Excel de la bitácora descargado correctamente.');
          }
      : activeRoute === 'reportes'
        ? () => {
            if (seccionReportes === 'feedback') {
              downloadCsv('reportes-de-feedback.csv', [
                ['ID', 'Fecha', 'Usuario', 'Correo', 'Rol', 'Tipo', 'Módulo', 'Ruta', 'Detalle', 'Estatus', 'Con captura'],
                ...filtrarFeedback(feedback, reportesVista.filters).map((r) => [
                  String(r.id),
                  r.momento.replace('T', ' '),
                  r.usuario,
                  r.correo,
                  r.rol,
                  TIPOS_REPORTE[r.tipo],
                  r.modulo,
                  r.ruta,
                  r.detalle,
                  ESTATUS_REPORTE[r.estatus],
                  r.automatico ? 'Sí' : 'No',
                ]),
              ]);
              notify('Excel de reportes descargado correctamente.');
            } else {
              downloadCsv('solicitudes-de-acceso.csv', [
                ['Fecha', 'Usuario', 'Correo', 'Mensaje', 'Estatus', 'Atendida por', 'Atendida el'],
                ...filtrarSolicitudes(solicitudes, reportesVista.filters).map((s) => [
                  s.momento.replace('T', ' '),
                  s.usuario,
                  s.correo,
                  s.mensaje,
                  s.atendidaEn ? 'Atendida' : 'Nueva',
                  s.atendidaPor ?? '',
                  s.atendidaEn?.replace('T', ' ') ?? '',
                ]),
              ]);
              notify('Excel de solicitudes descargado correctamente.');
            }
          }
      : activeRoute === 'cuentas'
        ? () => {
            downloadCsv('cuentas.csv', [
              ['Cliente', 'Cuenta BITAM', 'Estatus', 'Top', 'Responsables'],
              ...filterClientes(clientes, cuentas.filters).map((c) => [
                c.nombre,
                c.correo,
                c.activo ? 'Activo' : 'Suspendido',
                `Top ${c.top}`,
                users
                  .filter((u) => u.cuentas?.includes(c.nombre))
                  .map((u) => u.nombre)
                  .join(', '),
              ]),
            ]);
            notify('Excel de cuentas descargado correctamente.');
          }
      : activeRoute === 'usuarios'
        ? () => {
            downloadCsv('usuarios.csv', [
              ['Nombre', 'Correo', 'Rol', 'Estatus', 'Alta'],
              ...filterUsers(users, usuarios.filters).map((u) => [
                u.nombre,
                u.correo,
                u.rol,
                u.activo ? 'Activo' : 'Inactivo',
                u.alta ?? '',
              ]),
            ]);
            notify('Excel de usuarios descargado correctamente.');
          }
        : undefined;

  const tiemposDiaSelect = (
    <div className="relative flex md:inline-flex items-center min-w-0">
      <Calendar className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute left-2.5" aria-hidden="true" />
      <select
        aria-label="Seleccionar día de cargas"
        value={tiemposDateKey}
        onChange={(e) => setTiemposDateKey(e.target.value)}
        className="w-full lg:w-auto appearance-none min-h-[38px] max-md:min-h-11 pl-8 pr-7 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs font-semibold text-[#0e3d73] dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring cursor-pointer"
      >
        {TIEMPOS_DATES.map((d) => (
          <option key={d.value} value={d.value}>
            Día: {formatDates(d.value)}
          </option>
        ))}
      </select>
      <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
    </div>
  );

  const headerFilters =
    activeRoute === 'dashboard' ? (
      <div className="relative min-w-0">
        <select
          aria-label="Filtrar por clientes"
          value={dashboardClient}
          onChange={(e) => setDashboardClient(e.target.value)}
          className="w-full lg:w-auto appearance-none min-h-[38px] pl-3 pr-7 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-[#0e3d73] dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring cursor-pointer truncate"
        >
          {CLIENT_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
      </div>
    ) : activeRoute === 'comparativo' ? (
      <div className="relative inline-flex items-center min-w-0">
        <Calendar className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute left-2.5" aria-hidden="true" />
        <select
          aria-label="Seleccionar día comparativo"
          value={comparativoDateKey}
          onChange={(e) => setComparativoDateKey(e.target.value)}
          className="w-full lg:w-auto appearance-none min-h-[38px] pl-8 pr-7 rounded-btn bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-xs font-semibold text-[#0e3d73] dark:text-dark-title focus:outline-none focus:ring-2 focus:ring-focus-ring cursor-pointer"
        >
          {COMPARATIVO_DATES.map((d) => (
            <option key={d.value} value={d.value}>
              Día: {formatDates(d.value)}
            </option>
          ))}
        </select>
        <ChevronDown className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" aria-hidden="true" />
      </div>
    ) : activeRoute === 'tiempos-cargas' ? (
      tiemposDiaSelect
    ) : undefined;

  const activeTiemposFilterCount =
    (tiemposResponsable !== 'Todos' ? 1 : 0) +
    (tiemposCuenta !== 'Todas las Cuentas' ? 1 : 0) +
    (tiemposServidor !== 'Todos los Servidores' ? 1 : 0) +
    (tiemposCubo !== 'Todos los Cubos' ? 1 : 0);

  const clearTiemposFilters = () => {
    setTiemposResponsable('Todos');
    setTiemposCuenta('Todas las Cuentas');
    setTiemposServidor('Todos los Servidores');
    setTiemposCubo('Todos los Cubos');
  };

  const handleVerDetallesCubo = (ref: AnalisisRef) => {
    setAnalisisPreset(ref);
    setActiveRoute('analisis-filtrado');
    notify(`Filtrado por ${ref.cuenta} · ${ref.cubo}.`);
  };

  const cubosSubFilters = (
    <CubosDetenidosFilters
      query={cubosQuery}
      onQueryChange={setCubosQuery}
      filter={cubosFilter}
      onFilterChange={setCubosFilter}
      sort={cubosSort}
      onSortChange={setCubosSort}
      cubesCount={stoppedCubes.length}
      tasksCount={PARTIAL_TASKS.length}
    />
  );

  const evaluacionSubFilters = <EvaluacionCargaFilters state={evaluacionCarga} />;

  const cargasNocheSubFilters = <CargasNocheFilters state={cargasNoche} />;

  const tiemposSubFilters =
    activeRoute === 'tiempos-cargas' ? (
      <div className="flex flex-col gap-2 w-full xl:w-auto">
        <div className="flex items-center gap-2 md:hidden">
          <div className="flex-1 min-w-0">{tiemposDiaSelect}</div>
          <button
            type="button"
            aria-expanded={tiemposFiltersOpenMobile}
            onClick={() => setTiemposFiltersOpenMobile((o) => !o)}
            className="inline-flex items-center gap-1.5 min-h-11 px-3 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-xs font-semibold text-[#0e3d73] dark:text-dark-title"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Filtros{activeTiemposFilterCount > 0 ? ` (${activeTiemposFilterCount})` : ''}
            </span>
          </button>
          {activeTiemposFilterCount > 0 && (
            <button
              type="button"
              onClick={clearTiemposFilters}
              aria-label="Limpiar filtros"
              className="inline-flex items-center justify-center w-11 h-11 rounded-btn border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface-variant hover:text-navy"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          className={`${
            tiemposFiltersOpenMobile ? 'grid' : 'hidden md:flex'
          } grid-cols-1 sm:grid-cols-2 md:flex-wrap md:items-center md:justify-end gap-1.5 sm:gap-2`}
        >
          {(
            [
              {
                label: 'Resp.',
                fullLabel: 'Responsable',
                value: tiemposResponsable,
                defaultVal: 'Todos',
                onChange: setTiemposResponsable,
                opts: tiemposFilterOptions.responsables,
              },
              {
                label: 'Cuenta',
                fullLabel: 'Cuenta',
                value: tiemposCuenta,
                defaultVal: 'Todas las Cuentas',
                onChange: setTiemposCuenta,
                opts: tiemposFilterOptions.cuentas,
              },
              {
                label: 'Servidor',
                fullLabel: 'Servidor',
                value: tiemposServidor,
                defaultVal: 'Todos los Servidores',
                onChange: setTiemposServidor,
                opts: tiemposFilterOptions.servidores,
              },
              {
                label: 'Cubo',
                fullLabel: 'Cubo',
                value: tiemposCubo,
                defaultVal: 'Todos los Cubos',
                onChange: setTiemposCubo,
                opts: tiemposFilterOptions.cubos,
              },
            ] as const
          ).map((f) => {
            const isActive = f.value !== f.defaultVal;
            return (
              <label
                key={f.fullLabel}
                title={f.fullLabel}
                className={`relative inline-flex items-center gap-1 min-h-[30px] max-md:min-h-11 pl-2.5 pr-6 rounded-btn border text-xs transition-colors focus-within:ring-2 focus-within:ring-focus-ring min-w-0 ${
                  isActive
                    ? 'bg-blue-50/80 dark:bg-sky-950/40 border-navy/45 dark:border-dark-primary/50'
                    : 'bg-light-surface dark:bg-dark-surface border-light-outline-variant dark:border-dark-outline-variant hover:border-navy/40'
                }`}
              >
                <span className="font-label text-[11px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                  <span className="sm:hidden">{f.fullLabel}:</span>
                  <span className="max-sm:hidden">{f.label}:</span>
                </span>
                <select
                  aria-label={f.fullLabel}
                  value={f.value}
                  onChange={(e) => f.onChange(e.target.value)}
                  className="appearance-none bg-transparent font-semibold text-[#0e3d73] dark:text-dark-title focus:outline-none cursor-pointer truncate w-full md:w-auto md:max-w-[138px]"
                >
                  {f.opts.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-3.5 h-3.5 text-light-on-surface-variant pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
              </label>
            );
          })}

          {activeTiemposFilterCount > 0 && (
            <button
              type="button"
              onClick={clearTiemposFilters}
              className="hidden md:inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-btn bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-[11px] font-semibold text-light-on-surface-variant hover:text-navy hover:border-navy transition-colors whitespace-nowrap shrink-0"
            >
              <X className="w-3 h-3" aria-hidden="true" />
              Limpiar
            </button>
          )}
        </div>
      </div>
    ) : undefined;

  return (
    <VistasDeRolContext.Provider value={vistasDeRol}>
    <NombresClientesContext.Provider value={nombresClientes}>
      <div className="min-h-screen flex flex-col lg:flex-row bg-light-background dark:bg-dark-background text-light-on-background dark:text-dark-on-background">
        <Sidebar
          activeRoute={activeRoute}
          onSelectRoute={irA}
          currentRole={currentRole}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          openAlertsCount={openAlertsCount}
          openReportsCount={openReportsCount}
          userName={userName}
          userInitials={userInitials}
          onOpenWelcome={guia.abrir}
          onLogout={() => setLoggedOut(true)}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <SectionTopbar
            title={topbarTitle}
            subtitle={
              activeRoute === 'bitacora'
                ? 'Accesos, cambios de pantalla y acciones de cada usuario'
                : activeRoute === 'noticias'
                  ? 'Avisos que cada persona ve al entrar al sistema'
                  : activeRoute === 'reportes'
                    ? 'Lo que mandan los usuarios y quién pide ayuda para entrar'
                    : activeRoute === 'perfil'
                      ? 'Tu cuenta, tus clientes y tu acceso'
                      : activeRoute === 'configuracion'
                        ? 'Apariencia y avisos'
                        : undefined
            }
            activeRoute={activeRoute}
            breadcrumbLabel={ROUTE_TITLES[activeRoute] || topbarTitle}
            isDark={isDark}
            onToggleTheme={alternarTema}
            onRefresh={handleRefresh}
            onExport={handleGlobalExport}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onNavigateHome={() => setActiveRoute('dashboard')}
            headerFilters={headerFilters}
            headerFiltersSoloEnBarra={activeRoute === 'tiempos-cargas'}
            breadcrumbTrail={
              activeRoute === 'evaluacion-carga' && evaluacionCarga.openClient ? (
                <EvaluacionCargaBreadcrumb state={evaluacionCarga} />
              ) : activeRoute === 'cuentas' && clienteEnCatalogo ? (
                <CatalogoBreadcrumb cliente={clienteEnCatalogo} onVolver={cuentas.cerrarCatalogo} />
              ) : undefined
            }
            subFilters={
              activeRoute === 'cubos-detenidos'
                ? cubosSubFilters
                : activeRoute === 'evaluacion-carga'
                  ? evaluacionSubFilters
                  : activeRoute === 'cargas-noche'
                    ? cargasNocheSubFilters
                    : activeRoute === 'usuarios'
                      ? <UsuariosFilters state={usuarios} />
                      : activeRoute === 'noticias'
                        ? <NoticiasFilters state={noticiasVista} />
                      : activeRoute === 'reportes'
                        ? <ReportesFilters state={reportesVista} seccion={seccionReportes} reportes={feedback} solicitudes={solicitudes} />
                      : activeRoute === 'bitacora'
                        ? <BitacoraFilters state={bitacora} usuarios={usuariosDeBitacora} />
                      : activeRoute === 'cuentas'
                        ? clienteEnCatalogo
                          ? <TareasFilters state={cuentas} cliente={clienteEnCatalogo} />
                          : <CuentasFilters state={cuentas} clientes={clientes} />
                        : tiemposSubFilters
            }
          />

          {/* Main Content Container (max 1680px) */}
          <main data-guia="pantalla" className="flex-1 w-full mx-auto p-2.5 pb-20 sm:p-4 sm:pb-20 md:p-6 md:pb-20 flex flex-col gap-4 sm:gap-5 max-w-[1680px]">
            {activeRoute === 'dashboard' && (
              <DashboardView
                currentRole={currentRole}
                onChangeRole={handleRoleChange}
                isDark={isDark}
                onToggleTheme={alternarTema}
                onRefresh={handleRefresh}
                onNavigate={setActiveRoute}
                onNotify={notify}
                period={dashboardPeriod}
                onChangePeriod={setDashboardPeriod}
                client={dashboardClient}
              />
            )}

            {activeRoute === 'analisis-filtrado' && (
              <AnalisisFiltradoView
                isDark={isDark}
                onNavigate={setActiveRoute}
                onNotify={notify}
                initialFilter={analisisPreset}
                onInitialFilterApplied={() => setAnalisisPreset(null)}
              />
            )}

            {activeRoute === 'alertas' && (
              <AlertasView
                alerts={alerts}
                onUpdateAlertState={handleUpdateAlertState}
                onNavigate={setActiveRoute}
                onNotify={notify}
              />
            )}

            {activeRoute === 'comparativo' && <ComparativoView dateKey={comparativoDateKey} />}

            {activeRoute === 'tiempos-cargas' && (
              <TiemposCargasView
                dateKey={tiemposDateKey}
                responsable={tiemposResponsable}
                cuentaFilter={tiemposCuenta}
                servidorFilter={tiemposServidor}
                cuboFilter={tiemposCubo}
              />
            )}

            {activeRoute === 'cubos-detenidos' && (
              <CubosDetenidosView
                cubes={stoppedCubes}
                onVerDetalles={handleVerDetallesCubo}
                filter={cubosFilter}
                query={cubosQuery}
                sort={cubosSort}
                onReset={() => {
                  setCubosFilter('todos');
                  setCubosQuery('');
                }}
              />
            )}

            {activeRoute === 'evaluacion-carga' && (
              <EvaluacionCargaView state={evaluacionCarga} />
            )}

            {activeRoute === 'cargas-noche' && (
              <CargasNocheView state={cargasNoche} onOpenAnalysis={() => setActiveRoute('analisis-filtrado')} />
            )}

            {activeRoute === 'usuarios' && (
              <UsuariosView
                users={users}
                state={usuarios}
                onAddUser={handleAddUser}
                onToggleActive={handleToggleUserActive}
                onUpdateUser={handleUpdateUser}
                onNotify={notify}
              />
            )}

            {activeRoute === 'roles' && (
              <RolesView vistasPorRol={vistasPorRol} users={users} onSave={handleSaveRoleViews} onPreview={handleRoleChange} />
            )}

            {activeRoute === 'cuentas' && (
              <CuentasView
                clientes={clientes}
                users={users}
                state={cuentas}
                onSaveClient={handleSaveClient}
                onCreateClient={handleCreateClient}
                onToggleClient={handleToggleClient}
                onSetTareasInactivas={handleSetTareasInactivas}
                onNotify={notify}
              />
            )}

            {activeRoute === 'bitacora' && <BitacoraView registros={registrosBitacora} usuarios={usuariosDeBitacora} state={bitacora} />}

            {activeRoute === 'noticias' && (
              <NoticiasView noticias={noticias} usuarios={users} state={noticiasVista} onSave={handleSaveNews} onToggle={handleToggleNews} onDelete={handleDeleteNews} />
            )}

            {activeRoute === 'reportes' && (
              <ReportesView
                reportes={feedback}
                solicitudes={solicitudes}
                state={reportesVista}
                seccion={seccionReportes}
                verSolicitudes={verSolicitudes}
                onCambiar={handleReportStatus}
                onAtender={handleAttendRequest}
                onIrAUsuarios={handleGoToUser}
              />
            )}

            {activeRoute === 'perfil' && (
              <PerfilView
                userName={userName}
                userEmail={userEmail}
                currentRole={currentRole}
                usuario={users.find((u) => u.id === ID_SESION)}
                clientes={clientes}
                onSaveProfile={handleSaveProfile}
                onAssignClient={handleAssignOwnClient}
                onChangePassword={handleChangeOwnPassword}
              />
            )}

            {activeRoute === 'configuracion' && (
              <ConfiguracionView
                tema={temaDelSistema ? 'sistema' : isDark ? 'oscuro' : 'claro'}
                onTema={elegirTema}
                preferences={preferences}
                onChangePreferences={setPreferences}
                userEmail={userEmail}
              />
            )}
          </main>
        </div>

        {guia.abierta && (
          <GuiaBienvenida
            nombre={userName}
            rol={currentRole}
            rutaActual={activeRoute}
            onIr={irA}
            onClose={guia.cerrar}
            oculta={guia.oculta}
            onOculta={guia.setOculta}
            vistas={guia.vistas}
            onVista={guia.marcarVista}
          />
        )}

        <BotReportes
          modulo={moduloActual}
          ruta={`/${activeRoute}`}
          usuario={userName}
          rol={currentRole}
          misReportes={feedback.filter((r) => r.correo === userEmail)}
          onEnviar={handleSendReport}
          onVerReportes={
            puedeVer('reportes', currentRole, vistasPorRol[currentRole])
              ? () => {
                  reportesVista.setSeccion('feedback');
                  setActiveRoute('reportes');
                }
              : undefined
          }
        />

        <Toast message={toast} onDismiss={() => setToast(null)} />
      </div>
    </NombresClientesContext.Provider>
    </VistasDeRolContext.Provider>
  );
}
