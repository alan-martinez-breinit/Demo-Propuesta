import React from 'react';
import {
  BellRing,
  Bug,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Filter,
  GitCompareArrows,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PauseCircle,
  Settings,
  ShieldCheck,
  Store,
  User,
  Users,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
  dashboard: LayoutDashboard,
  filter_alt: Filter,
  notifications_active: BellRing,
  compare_arrows: GitCompareArrows,
  schedule: Clock,
  pause_circle: PauseCircle,
  fact_check: ClipboardCheck,
  nights_stay: Moon,
  group: Users,
  admin_panel_settings: ShieldCheck,
  storefront: Store,
  history: History,
  campaign: Megaphone,
  bug_report: Bug,
  person: User,
  settings: Settings,
  help: HelpCircle,
  logout: LogOut,
  expand_more: ChevronDown,
  expand_less: ChevronUp,
  dock_to_right: PanelLeftClose,
  dock_to_left: PanelLeftOpen,
  calendar_clock: CalendarClock,
};

interface NavIconProps {
  name: string;
  className?: string;
}

export function NavIcon({ name, className = 'w-5 h-5' }: NavIconProps) {
  const Component = ICON_MAP[name] || LayoutDashboard;
  return <Component className={className} aria-hidden={true} />;
}
