import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, ChevronUp, HelpCircle, LogOut, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { NAV_SECTIONS } from '../data/mockData';
import { puedeVer } from '../data/rolesData';
import { RouteId, UserRole } from '../types';
import { NavIcon } from './Icon';
import { useVistasDeRol } from './rolesContext';

interface SidebarProps {
  activeRoute: RouteId;
  onSelectRoute: (route: RouteId) => void;
  currentRole: UserRole;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  openAlertsCount: number;
  openReportsCount: number;
  userName: string;
  userInitials: string;
  onOpenWelcome: () => void;
  onLogout: () => void;
}

/**
 * Etiqueta flotante para el menú colapsado: aparece casi de inmediato, con fundido suave,
 * y se dibuja en un portal para que el scroll del menú no la recorte.
 */
function CollapsedTip({
  label,
  enabled,
  children,
}: {
  label: string;
  enabled: boolean;
  children: React.ReactNode;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!anchor) {
      setVisible(false);
      return;
    }
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [anchor]);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  if (!enabled) return <>{children}</>;

  const open = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const rect = wrapRef.current?.getBoundingClientRect();
      if (rect) setAnchor({ x: rect.right + 12, y: rect.top + rect.height / 2 });
    }, 80);
  };

  const close = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setAnchor(null);
  };

  return (
    <div ref={wrapRef} className="relative" onMouseEnter={open} onMouseLeave={close} onFocus={open} onBlur={close}>
      {children}
      {anchor &&
        createPortal(
          <div
            role="tooltip"
            style={{ left: anchor.x, top: anchor.y }}
            className={`fixed z-[80] -translate-y-1/2 pointer-events-none whitespace-nowrap rounded-btn border border-light-outline bg-white px-3 py-1.5 font-label text-xs font-semibold text-navy shadow-lg transition-all duration-200 ease-out ${
              visible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-1'
            }`}
          >
            {label}
          </div>,
          document.body
        )}
    </div>
  );
}

/**
 * El nombre de quien tiene la sesión: al tocarlo aparece «Cerrar sesión» encima.
 * El nombre no se mueve, así un doble toque no cierra la sesión sin querer.
 */
function MenuUsuario({
  userName,
  userInitials,
  currentRole,
  collapsed = false,
  onLogout,
}: {
  userName: string;
  userInitials: string;
  currentRole: UserRole;
  collapsed?: boolean;
  onLogout: () => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const idAcciones = useId();

  useEffect(() => {
    if (!abierto) return;
    const fuera = (event: PointerEvent) => {
      if (!caja.current?.contains(event.target as Node)) setAbierto(false);
    };
    document.addEventListener('pointerdown', fuera);
    return () => document.removeEventListener('pointerdown', fuera);
  }, [abierto]);

  return (
    // DOM: primero el nombre (así Tab pasa de él a la acción); en pantalla la acción va arriba.
    <div
      ref={caja}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !abierto) return;
        event.preventDefault();
        setAbierto(false);
        boton.current?.focus();
      }}
      className="flex flex-col-reverse gap-1"
    >
      <CollapsedTip label={userName} enabled={collapsed}>
        <button
          ref={boton}
          type="button"
          aria-expanded={abierto}
          aria-controls={idAcciones}
          aria-label={collapsed ? `${userName}, ${currentRole}` : undefined}
          onClick={() => setAbierto((a) => !a)}
          className={`flex items-center gap-3 w-full rounded-btn bg-navy/60 border border-navy-bright hover:bg-navy/80 transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            collapsed ? 'justify-center min-h-[44px] p-1' : 'p-2.5'
          }`}
        >
          <span className="w-9 h-9 rounded-pill bg-accent text-navy font-label text-xs font-bold flex items-center justify-center shrink-0">
            {userInitials}
          </span>
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block font-title text-sm font-semibold text-white truncate">{userName}</span>
                <span className="block font-body text-xs text-accent truncate">{currentRole}</span>
              </span>
              <ChevronUp className={`w-4 h-4 shrink-0 text-white/80 transition-transform motion-reduce:transition-none ${abierto ? 'rotate-180' : ''}`} aria-hidden="true" />
            </>
          )}
        </button>
      </CollapsedTip>

      <div id={idAcciones} hidden={!abierto}>
        <CollapsedTip label="Cerrar sesión" enabled={collapsed}>
          <button
            type="button"
            onClick={() => {
              setAbierto(false);
              onLogout();
            }}
            aria-label={collapsed ? 'Cerrar sesión' : undefined}
            className={`flex items-center gap-3 w-full min-h-[44px] ${
              collapsed ? 'justify-center px-0' : 'px-3'
            } rounded-btn bg-white text-navy shadow-sm hover:bg-info-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
          >
            <LogOut className="w-5 h-5 shrink-0" aria-hidden="true" />
            {!collapsed && <span className="font-label text-sm font-semibold truncate">Cerrar sesión</span>}
          </button>
        </CollapsedTip>
      </div>
    </div>
  );
}

export function Sidebar({
  activeRoute,
  onSelectRoute,
  currentRole,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  openAlertsCount,
  openReportsCount,
  userName,
  userInitials,
  onOpenWelcome,
  onLogout,
}: SidebarProps) {
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());
  const vistas = useVistasDeRol()(currentRole);

  const toggleSection = (sectionId: string) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      return next;
    });
  };

  const getBadgeCount = (badgeKey?: 'alertas' | 'reportes'): number | null => {
    if (badgeKey === 'alertas') return openAlertsCount > 0 ? openAlertsCount : null;
    if (badgeKey === 'reportes') return openReportsCount > 0 ? openReportsCount : null;
    return null;
  };

  const renderNavSections = (isMobileDrawer: boolean) => {
    const showLabels = isMobileDrawer || !collapsed;

    return NAV_SECTIONS.map((section) => {
      const visibleItems = section.items.filter((item) => puedeVer(item.id, currentRole, vistas));
      if (visibleItems.length === 0) return null;

      const isSectionCollapsed = showLabels && collapsedSections.has(section.id);

      return (
        <div key={section.id} className="flex flex-col gap-1">
          {showLabels && (
            <button
              type="button"
              onClick={() => toggleSection(section.id)}
              aria-expanded={!isSectionCollapsed}
              className="flex items-center justify-between w-full min-h-[40px] px-3 rounded-btn text-info-container/90 hover:bg-navy-bright/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors"
            >
              <span className="font-label text-[11px] font-semibold tracking-wider text-left truncate">
                {section.title}
              </span>
              {isSectionCollapsed ? (
                <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
            </button>
          )}

          {!isSectionCollapsed && (
            <ul className="flex flex-col gap-1">
              {visibleItems.map((item) => {
                const isActive = activeRoute === item.id;
                const badgeCount = getBadgeCount(item.badgeKey);

                return (
                  <li key={item.id}>
                    <CollapsedTip label={item.label} enabled={!showLabels}>
                    <button
                      type="button"
                      aria-label={!showLabels ? item.label : undefined}
                      onClick={() => {
                        onSelectRoute(item.id);
                        if (isMobileDrawer) onCloseMobile();
                      }}
                      className={`relative w-full flex items-center gap-3 min-h-[44px] ${
                        showLabels ? 'px-3' : 'px-0 justify-center'
                      } rounded-btn font-label text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        isActive
                          ? 'bg-white text-navy shadow-sm'
                          : 'text-white/95 hover:bg-navy-bright'
                      }`}
                    >
                      <NavIcon name={item.icon} className="w-5 h-5 shrink-0" />
                      {showLabels && (
                        <>
                          <span className="truncate text-left flex-1">{item.label}</span>
                          {badgeCount !== null && (
                            <span
                              className={`ml-auto inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-pill font-mono text-xs font-semibold tabular-nums ${
                                item.badgeTone === 'error'
                                  ? 'bg-error text-white'
                                  : 'bg-accent text-navy'
                              }`}
                            >
                              {badgeCount}
                            </span>
                          )}
                        </>
                      )}
                      {!showLabels && badgeCount !== null && (
                        <span
                          className={`absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-pill font-mono text-[10px] font-bold flex items-center justify-center tabular-nums ${
                            item.badgeTone === 'error'
                              ? 'bg-error text-white'
                              : 'bg-accent text-navy'
                          }`}
                        >
                          {badgeCount}
                        </span>
                      )}
                    </button>
                    </CollapsedTip>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      );
    });
  };

  return (
    <>
      {/* Desktop Sidebar (1024px+): Navy 256px collapsible to 64px */}
      <aside
        aria-label="Navegación principal"
        className={`hidden lg:flex lg:flex-col lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-gradient-to-b from-navy to-navy-bright text-white border-r border-navy-bright transition-[width] duration-200 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div
          className={`flex items-center ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          } h-14 border-b border-navy-bright shrink-0`}
        >
          {!collapsed && (
            <div className="flex items-center gap-2.5 overflow-hidden">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-btn bg-accent text-navy font-mono text-sm font-bold shrink-0">
                D
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-headline text-xs font-bold text-white leading-tight truncate">
                  Estadísticas de las
                </span>
                <span className="font-body text-xs text-accent leading-tight truncate">
                  cargas diarias
                </span>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
            aria-expanded={!collapsed}
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-btn text-white hover:bg-navy-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-5 h-5" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto dca-scroll px-2 py-3 flex flex-col gap-3">
          {renderNavSections(false)}
        </nav>

        <div className="p-2 border-t border-navy-bright flex flex-col gap-1 shrink-0">
          <CollapsedTip label="Guía de bienvenida" enabled={collapsed}>
            <button
              type="button"
              onClick={onOpenWelcome}
              data-guia="ayuda"
              aria-label={collapsed ? 'Guía de bienvenida' : undefined}
              className={`flex items-center gap-3 w-full min-h-[44px] ${
                collapsed ? 'justify-center px-0' : 'px-3'
              } rounded-btn text-white/95 hover:bg-navy-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-colors`}
            >
              <HelpCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              {!collapsed && <span className="font-label text-sm font-semibold truncate">Guía de bienvenida</span>}
            </button>
          </CollapsedTip>

          <MenuUsuario
            userName={userName}
            userInitials={userInitials}
            currentRole={currentRole}
            collapsed={collapsed}
            onLogout={onLogout}
          />
        </div>
      </aside>

      {/* Mobile & Tablet Drawer (<1024px) */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-dark-background/70 lg:hidden transition-opacity"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-drawer-title"
        hidden={!mobileOpen}
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-gradient-to-b from-navy to-navy-bright text-white flex flex-col shadow-2xl lg:hidden transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <header className="flex items-center justify-between h-14 px-4 border-b border-navy-bright shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-btn bg-accent text-navy font-mono text-sm font-bold">
              D
            </span>
            <h2 id="mobile-drawer-title" className="font-title text-base font-bold text-white">
              DCA · Menú
            </h2>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú de navegación"
            className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-btn text-white hover:bg-navy-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <nav className="flex-1 overflow-y-auto dca-scroll px-2 py-3 flex flex-col gap-3">
          {renderNavSections(true)}
        </nav>

        <footer className="p-3 border-t border-navy-bright flex flex-col gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onOpenWelcome();
            }}
            className="flex items-center gap-3 w-full min-h-[44px] px-3 rounded-btn text-white hover:bg-navy-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent text-left"
          >
            <HelpCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="font-label text-sm font-semibold">Guía de bienvenida</span>
          </button>

          <MenuUsuario
            userName={userName}
            userInitials={userInitials}
            currentRole={currentRole}
            onLogout={() => {
              onCloseMobile();
              onLogout();
            }}
          />
        </footer>
      </aside>
    </>
  );
}
