"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  RefreshCw,
  FileText,
  CreditCard,
  BookOpen,
  PiggyBank,
  Share2,
  Coins,
  LogOut,
  FileSignature,
  UserRound,
  ClipboardCheck,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { RollLabel } from "@/components/motion/RollLabel";
import { useAuth } from "@/hooks/useAuth";
import type { UserRole } from "@/lib/types";
import { SidebarBrand } from "./SidebarBrand";
import { SidebarUserFooter } from "./SidebarUserFooter";
import { PortalMobileNav } from "./PortalMobileNav";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  isPortalSwitch?: boolean;
  /** The roles that may open this screen. */
  roles: UserRole[];
}

/** Any officer, including a read-only COMMITTEE_MEMBER. */
const OFFICER: UserRole[] = ["COMMITTEE_MEMBER", "EXECUTIVE", "SOCIETY_ADMIN"];
/** Roles that may act, not just read. */
const EXECUTIVE: UserRole[] = ["EXECUTIVE", "SOCIETY_ADMIN"];
const MEMBER_SELF_SERVICE: UserRole[] = ["EXECUTIVE", "SOCIETY_ADMIN"];

const NAV: NavItem[] = [
  { label: "Dashboard",         href: "/executive/dashboard",  icon: LayoutDashboard, roles: OFFICER },
  { label: "Cycles",            href: "/executive/cycles",     icon: RefreshCw,      roles: OFFICER },
  // The ledger is read-only, so a COMMITTEE_MEMBER may open it. Schedules
  // are generated and exported, so only an EXECUTIVE sees them. Contribution
  // plans are society configuration, so only the society admin opens them.
  { label: "Financial Ledger",  href: "/executive/ledger",     icon: BookOpen,       roles: OFFICER },
  { label: "Loan Applications", href: "/executive/loans",      icon: CreditCard,     roles: OFFICER },
  { label: "Share Capital",     href: "/executive/shares",     icon: Share2,         roles: EXECUTIVE },
  { label: "Dividends",         href: "/executive/dividends",  icon: Coins,          roles: EXECUTIVE },
  { label: "Exit Requests",     href: "/executive/exit-requests", icon: LogOut,       roles: EXECUTIVE },
  { label: "Agreements",        href: "/executive/agreements", icon: FileSignature,  roles: ["SOCIETY_ADMIN"] },
  { label: "Schedules",         href: "/executive/schedules",  icon: FileText,       roles: EXECUTIVE },
  { label: "Contribution Plans", href: "/executive/plans",     icon: PiggyBank,      roles: ["SOCIETY_ADMIN"] },
  // Executives are cooperative members too: let them report and review their
  // own contributions without leaving the executive portal.
  { label: "My Contributions", href: "/executive/contributions", icon: PiggyBank, roles: MEMBER_SELF_SERVICE },
  { label: "Payment reports", href: "/executive/contribution-claims", icon: ClipboardCheck, roles: EXECUTIVE },
  { label: "Member self-service", href: "/member/dashboard", icon: UserRound, isPortalSwitch: true, roles: MEMBER_SELF_SERVICE },
];

export function ExecutiveSidebar() {
  const pathname = usePathname();
  const { isLoading, hasRole, role } = useAuth();

  // While the session is being read from its cookie the role is not known
  // yet. Rendering the full list for a frame would flash links the user
  // cannot open, so the list waits instead.
  const nav = isLoading ? [] : NAV.filter((item) => hasRole(item.roles));
  const subtitle = role?.replace(/_/g, " ") ?? "EXECUTIVE";

  return (
    <div className="portal-nav-column">
      <PortalMobileNav items={nav} subtitle={subtitle} />
    <aside className="hidden lg:flex flex-col w-64 min-h-screen bg-sidebar-bg text-sidebar-fg shrink-0">
      <SidebarBrand />

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {nav.map(({ label, href, icon: Icon, isPortalSwitch }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "roll-link flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
              isPortalSwitch && "portal-switch-link",
              pathname.startsWith(href)
                ? "bg-sidebar-active-bg text-sidebar-active-fg"
                : "text-sidebar-fg hover:bg-sidebar-hover-bg"
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <RollLabel>{label}</RollLabel>
          </Link>
        ))}
      </nav>

      <SidebarUserFooter />
    </aside>
    </div>
  );
}
