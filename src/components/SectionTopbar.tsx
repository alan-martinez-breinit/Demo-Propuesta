import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Download, Home, Menu, Moon, RefreshCw, Sun } from 'lucide-react';
import { RouteId } from '../types';

interface SectionTopbarProps {
  title: string;
  subtitle?: string;
  activeRoute: RouteId;
  breadcrumbLabel: string;
  isDark: boolean;
  onToggleTheme: () => void;
  onRefresh: () => void;
  onExport?: () => void;
  exportLabel?: string;
  onOpenMobileMenu: () => void;
  onNavigateHome: () => void;
  headerFilters?: React.ReactNode;
  /** En el teléfono la sección ya pone ese control junto a sus filtros, así que no lleva renglón propio. */
  headerFiltersSoloEnBarra?: boolean;
  subFilters?: React.ReactNode;
  /** Miga extra a la derecha de «breadcrumbLabel» (p. ej. Clientes > cliente). */
  breadcrumbTrail?: React.ReactNode;
}

function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function SectionTopbar({
  title,
  subtitle = 'Datos en tiempo real · Período 27 Dic 2026, 20:00 a 28 Dic 2026',
  activeRoute,
  breadcrumbLabel,
  isDark,
  onToggleTheme,
  onRefresh,
  onExport,
  exportLabel = 'Descargar en Excel',
  onOpenMobileMenu,
  onNavigateHome,
  headerFilters,
  headerFiltersSoloEnBarra,
  subFilters,
  breadcrumbTrail,
}: SectionTopbarProps) {
  const [countdown, setCountdown] = useState(178); // 2:58 matching screenshot
  const [refreshing, setRefreshing] = useState(false);
  // «Pegado»: la página ya se desplazó y la barra quedó fija arriba (sticky en top 0).
  const headerRef = useRef<HTMLElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 180 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const checkStuck = () => {
      const top = headerRef.current?.getBoundingClientRect().top ?? 0;
      setStuck(window.scrollY > 0 && top <= 0);
    };
    checkStuck();
    window.addEventListener('scroll', checkStuck, { passive: true });
    window.addEventListener('resize', checkStuck);
    return () => {
      window.removeEventListener('scroll', checkStuck);
      window.removeEventListener('resize', checkStuck);
    };
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setCountdown(180);
    onRefresh();
    window.setTimeout(() => setRefreshing(false), 380);
  };

  return (
    <header
      data-guia-tope
      ref={headerRef}
      className={`sticky top-0 z-30 backdrop-blur-sm border-b border-light-outline dark:border-dark-outline dark:bg-dark-surface/95 ${
        stuck && !isDark ? 'bg-slate-200/95' : 'bg-light-surface/95'
      }`}
    >
      {/* Main Row */}
      <div className="max-w-[1680px] mx-auto px-3 sm:px-4 md:px-6 min-h-[56px] lg:min-h-[64px] py-2 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile menu + Title + status */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            data-guia="ayuda"
            aria-label="Abrir menú de navegación"
            className="lg:hidden inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-btn bg-light-surface-container dark:bg-dark-surface-container text-light-title dark:text-dark-title border border-light-outline dark:border-dark-outline hover:bg-light-outline dark:hover:bg-dark-outline transition-colors shrink-0"
          >
            <Menu className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-headline text-[15px] sm:text-xl font-bold text-[#0e3d73] dark:text-dark-title leading-tight truncate">
                {title}
              </h1>
              <span className="hidden xl:inline-flex items-center gap-1.5 text-[11px] font-label font-semibold text-[#187556] dark:text-emerald-400 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1e8e68]" aria-hidden="true" />
                Conectado a BITAM
              </span>
            </div>
            <p className="hidden sm:block font-body text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate mt-0.5">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Right: Filters (desktop) + Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {headerFilters && (
            <div className="hidden lg:flex items-center gap-2 mr-1">
              {headerFilters}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] sm:min-h-[38px] sm:min-w-[38px] rounded-btn bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary transition-colors shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[36px] sm:min-h-[38px] px-2 sm:px-3 rounded-btn bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container font-label text-xs font-semibold transition-colors whitespace-nowrap tabular-nums"
          >
            <RefreshCw className={`w-3.5 h-3.5 shrink-0 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span className="hidden sm:inline">Actualizar</span>
            <span className="font-mono text-[10.5px] sm:text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant font-normal">
              {formatCountdown(countdown)}
            </span>
          </button>

          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 sm:px-3.5 rounded-btn bg-navy text-white hover:bg-navy-bright font-label text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{exportLabel}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile/Tablet compact filter row inside topbar */}
      {headerFilters && (
        <div className={`lg:hidden max-w-[1680px] mx-auto px-3 sm:px-4 pb-2 flex items-center gap-2 ${headerFiltersSoloEnBarra ? 'max-md:hidden' : ''}`}>
          {activeRoute === 'dashboard' && (
            <span className="text-xs font-label font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
              Clientes:
            </span>
          )}
          <div className="flex-1 min-w-0">{headerFilters}</div>
        </div>
      )}

      {/* Unified compact Breadcrumb + optional right-aligned filter pills row */}
      {(activeRoute !== 'dashboard' || subFilters) && (
        <div className="border-t border-light-outline/60 dark:border-dark-outline/60 bg-light-surface-container/30 dark:bg-dark-surface-container/20">
          <div className="max-w-[1680px] mx-auto px-3 sm:px-4 md:px-6 py-2 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2">
            {activeRoute !== 'dashboard' ? (
              <nav
                aria-label="Ruta de navegación"
                className="flex flex-wrap items-center gap-1.5 whitespace-nowrap text-[11.5px] font-label shrink-0"
              >
                <button
                  type="button"
                  onClick={onNavigateHome}
                  className={`inline-flex items-center gap-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors ${
                    breadcrumbTrail ? 'max-sm:p-1.5 max-sm:-m-1.5' : ''
                  }`}
                >
                  <Home className="w-3 h-3" aria-hidden="true" />
                  <span className={breadcrumbTrail ? 'max-sm:sr-only' : undefined}>Dashboard</span>
                </button>
                <ChevronRight className="w-3 h-3 text-light-on-surface-variant/60" aria-hidden="true" />
                <span
                  className={
                    breadcrumbTrail
                      ? 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      : 'font-semibold text-[#0e3d73] dark:text-dark-title'
                  }
                >
                  {breadcrumbLabel}
                </span>
                {breadcrumbTrail}
              </nav>
            ) : (
              <div />
            )}

            {subFilters && <div className="min-w-0 xl:flex xl:justify-end">{subFilters}</div>}
          </div>
        </div>
      )}
    </header>
  );
}
