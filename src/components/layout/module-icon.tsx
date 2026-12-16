import {
  Activity,
  Bell,
  ChartNoAxesCombined,
  CloudSun,
  FileClock,
  LayoutDashboard,
  MessageSquareText,
  Palette,
  ScanLine,
  Settings,
  ShieldCheck,
  Shirt,
  Sparkles,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { modules, type DashboardPath } from "@/config/navigation";

const icons = {
  [modules.overview.href]: LayoutDashboard,
  [modules.users.href]: Users,
  [modules.wardrobes.href]: Shirt,
  [modules.recognition.href]: ScanLine,
  [modules.recommendations.href]: Sparkles,
  [modules.color.href]: Palette,
  [modules.weather.href]: CloudSun,
  [modules.analytics.href]: ChartNoAxesCombined,
  [modules.feedback.href]: MessageSquareText,
  [modules.notifications.href]: Bell,
  [modules.admins.href]: UsersRound,
  [modules.security.href]: ShieldCheck,
  [modules.audit.href]: FileClock,
  [modules.system.href]: Activity,
  [modules.settings.href]: Settings,
} satisfies Record<DashboardPath, LucideIcon>;

export function ModuleIcon({ href, className }: { href: DashboardPath; className?: string }) {
  const Icon = icons[href];
  return <Icon className={className} strokeWidth={1.8} aria-hidden="true" />;
}
