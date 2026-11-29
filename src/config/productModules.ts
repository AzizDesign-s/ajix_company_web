import {
  CalendarDays,
  Clock,
  Gauge,
  ListChecks,
  Package,
  Target,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

// Icons for product modules, keyed by module _key.
const MODULE_ICONS: Readonly<Record<string, LucideIcon>> = {
  // CRM
  leads: Users,
  pipeline: Target,
  tasks: ListChecks,
  reports: Gauge,
  // HRMS
  employees: UserRound,
  attendance: Clock,
  leave: CalendarDays,
  payroll: Wallet,
};

export function moduleIcon(key: string): LucideIcon {
  return MODULE_ICONS[key] ?? Package;
}
