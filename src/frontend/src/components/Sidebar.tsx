import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  CalendarDays,
  History,
  LayoutDashboard,
  LogOut,
  Pill,
  X,
} from "lucide-react";

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  ocid: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    to: "/app/dashboard",
    icon: LayoutDashboard,
    ocid: "nav-dashboard",
  },
  {
    label: "Medicines",
    to: "/app/medicines",
    icon: Pill,
    ocid: "nav-medicines",
  },
  {
    label: "Appointments",
    to: "/app/appointments",
    icon: CalendarDays,
    ocid: "nav-appointments",
  },
  { label: "History", to: "/app/history", icon: History, ocid: "nav-history" },
];

interface SidebarProps {
  onClose?: () => void;
  isOverlay?: boolean;
}

export function Sidebar({ onClose, isOverlay = false }: SidebarProps) {
  const { logout } = useAuth();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <aside
      className={cn(
        "flex h-full w-64 flex-col bg-sidebar border-r border-sidebar-border",
        isOverlay && "shadow-elevated",
      )}
    >
      {/* Logo / Brand */}
      <div className="flex items-center justify-between px-5 py-4">
        <Link
          to="/app/dashboard"
          className="flex items-center gap-2.5 group"
          onClick={onClose}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <Activity className="h-4 w-4 text-primary" />
          </div>
          <span className="font-display text-lg font-bold text-sidebar-foreground tracking-tight">
            MediRemind
          </span>
        </Link>
        {isOverlay && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close sidebar"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <Separator className="bg-sidebar-border" />

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const isActive =
            currentPath === item.to || currentPath.startsWith(`${item.to}/`);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onClose}
              data-ocid={item.ocid}
              className={cn(
                "sidebar-nav-item group",
                isActive &&
                  "bg-primary/10 text-primary hover:bg-primary/15 font-medium",
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <item.icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground group-hover:text-foreground",
                )}
              />
              <span className="text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <Separator className="bg-sidebar-border" />

      {/* Logout */}
      <div className="px-3 py-4">
        <button
          type="button"
          onClick={logout}
          data-ocid="nav-logout"
          className="sidebar-nav-item w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span className="text-sm">Logout</span>
        </button>
      </div>
    </aside>
  );
}
