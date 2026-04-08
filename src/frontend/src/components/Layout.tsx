import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { Outlet, useNavigate } from "@tanstack/react-router";
import { Bell, Menu } from "lucide-react";
import { useState } from "react";
import { useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { PageLoader } from "./ui/LoadingSpinner";

export function Layout() {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate({ to: "/login" });
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) return <PageLoader />;
  if (!isAuthenticated) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar — persistent */}
      {!isMobile && (
        <div className="hidden lg:flex shrink-0 animate-slide-in">
          <Sidebar />
        </div>
      )}

      {/* Mobile Sidebar — overlay */}
      {isMobile && sidebarOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm animate-fade-in"
            onClick={() => setSidebarOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && setSidebarOpen(false)}
            role="button"
            tabIndex={-1}
            aria-label="Close sidebar"
          />
          {/* Sidebar panel */}
          <div className="fixed inset-y-0 left-0 z-50 animate-slide-in">
            <Sidebar onClose={() => setSidebarOpen(false)} isOverlay />
          </div>
        </>
      )}

      {/* Main content area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top header bar (mobile + tablet) */}
        <header className="flex items-center justify-between px-4 py-3 bg-card border-b border-border shrink-0 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
            data-ocid="header-menu-btn"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-1.5">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/10">
              <span className="text-xs font-bold text-primary">M</span>
            </div>
            <span className="font-display font-bold text-foreground">
              MediRemind
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Notifications"
            data-ocid="header-notifications"
          >
            <Bell className="h-5 w-5" />
          </Button>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
