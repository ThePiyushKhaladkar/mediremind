import { PageLoader } from "@/components/ui/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useNavigate } from "@tanstack/react-router";
import { Activity, BarChart2, Bell, ShieldCheck } from "lucide-react";
import { useEffect } from "react";

const FEATURES = [
  {
    icon: Activity,
    title: "Smart Scheduling",
    desc: "Set daily or weekly medicine reminders tailored to your routine.",
  },
  {
    icon: Bell,
    title: "Real-time Alerts",
    desc: "In-app toasts and browser notifications when it's time to take your medicine.",
  },
  {
    icon: BarChart2,
    title: "Weekly Adherence",
    desc: "Visual bar chart tracking how well you've kept up with your schedule.",
  },
  {
    icon: ShieldCheck,
    title: "Private & Secure",
    desc: "Authenticated via Internet Identity — your data stays yours.",
  },
];

export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: "/app/dashboard" });
    }
  }, [isAuthenticated, navigate]);

  if (isLoading) return <PageLoader />;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-border px-6 py-4 flex items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
          <Activity className="h-4 w-4 text-primary" />
        </div>
        <span className="font-display text-lg font-bold text-foreground tracking-tight">
          MediRemind
        </span>
      </header>

      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
        <div className="w-full max-w-md text-center space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary border border-primary/20">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure Healthcare Management
          </div>

          {/* Headline */}
          <h1 className="font-display text-4xl font-bold text-foreground leading-tight">
            Stay on top of your{" "}
            <span className="text-primary">health journey</span>
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Track medications, manage doctor appointments, and never miss a dose
            with smart reminders — all in one place.
          </p>

          {/* Login CTA */}
          <Button
            size="lg"
            onClick={login}
            data-ocid="login-btn"
            className="w-full gap-2 h-12 text-base font-semibold shadow-elevated"
          >
            <Activity className="h-4 w-4" />
            Sign in with Internet Identity
          </Button>

          <p className="text-xs text-muted-foreground">
            Decentralized authentication — no passwords, no data sharing.
          </p>
        </div>

        {/* Feature grid */}
        <div className="mt-16 grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="card-elevated rounded-lg p-5 text-left space-y-2.5 animate-fade-in"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                <f.icon className="h-4 w-4 text-primary" />
              </div>
              <p className="font-semibold text-foreground text-sm">{f.title}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/40 py-4 px-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          className="text-primary hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
