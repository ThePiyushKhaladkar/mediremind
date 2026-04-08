import { WeeklyAdherenceChart } from "@/components/WeeklyAdherenceChart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCurrentStreak,
  useDailyProgress,
  useMedicines,
  useUpcomingAppointments,
  useWeeklyAdherence,
} from "@/hooks/useQueries";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  CalendarDays,
  Flame,
  Pill,
  Plus,
  TrendingUp,
} from "lucide-react";
import { useMemo } from "react";

// ─── Greeting ────────────────────────────────────────────────────────────────

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function formatDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// ─── Stat Card ───────────────────────────────────────────────────────────────

interface StatCardProps {
  title: string;
  icon: React.ReactNode;
  value: React.ReactNode;
  sub: React.ReactNode;
  accent?: boolean;
  ocid: string;
}

function StatCard({ title, icon, value, sub, accent, ocid }: StatCardProps) {
  return (
    <Card
      data-ocid={ocid}
      className={`relative overflow-hidden transition-smooth hover:shadow-md ${accent ? "border-primary/30 bg-primary/5" : ""}`}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div
          className={`h-8 w-8 rounded-lg flex items-center justify-center ${accent ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}
        >
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold font-display text-foreground leading-tight">
          {value}
        </div>
        <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
      </CardContent>
    </Card>
  );
}

function StatCardSkeleton() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-8 rounded-lg" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-9 w-20 mb-2" />
        <Skeleton className="h-3 w-32" />
      </CardContent>
    </Card>
  );
}

// ─── Upcoming Doses ──────────────────────────────────────────────────────────

function UpcomingDosesSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-full shrink-0" />
          <div className="flex-1 min-w-0">
            <Skeleton className="h-3.5 w-24 mb-1" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Quick Action button link helper ─────────────────────────────────────────

function QuickActionLink({
  to,
  icon,
  label,
  ocid,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  ocid: string;
}) {
  return (
    <Button
      variant="outline"
      className="flex-1 gap-2 border-primary/30 text-primary hover:bg-primary/10 hover:border-primary/50 transition-smooth"
      data-ocid={ocid}
      asChild
    >
      <Link to={to}>
        {icon}
        {label}
      </Link>
    </Button>
  );
}

// ─── Dashboard Page ──────────────────────────────────────────────────────────

export default function DashboardPage() {
  const {
    data: progress,
    isLoading: progressLoading,
    isError: progressError,
  } = useDailyProgress();
  const { data: streak, isLoading: streakLoading } = useCurrentStreak();
  const { data: weeklyData, isLoading: weeklyLoading } = useWeeklyAdherence();
  const { data: medicines, isLoading: medLoading } = useMedicines();
  const { data: upcomingAppts, isLoading: apptsLoading } =
    useUpcomingAppointments();

  const taken = Number(progress?.taken ?? BigInt(0));
  const total = Number(progress?.total ?? BigInt(0));
  const streakDays = Number(streak ?? BigInt(0));
  const activeMeds = medicines?.filter((m) => m.isActive).length ?? 0;

  const progressPct = total > 0 ? Math.round((taken / total) * 100) : 0;

  const weeklyAvgPct = useMemo(() => {
    if (!weeklyData?.length) return 0;
    const days = weeklyData.filter((d) => Number(d.scheduled) > 0);
    if (!days.length) return 0;
    const sum = days.reduce((acc, d) => {
      const t = Number(d.taken);
      const s = Number(d.scheduled);
      return acc + (s > 0 ? t / s : 0);
    }, 0);
    return Math.round((sum / days.length) * 100);
  }, [weeklyData]);

  // Next upcoming dose from medicines today
  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();
  const upcomingDoses = useMemo(() => {
    if (!medicines) return [];
    const allDoses = medicines
      .filter((m) => m.isActive)
      .flatMap((m) =>
        m.scheduledTimes.map((t) => ({
          time: t,
          name: m.name,
          dosage: m.dosage,
          id: m.id,
        })),
      )
      .filter((d) => {
        const [hh, mm] = d.time.split(":").map(Number);
        return hh * 60 + mm >= nowMinutes;
      })
      .sort((a, b) => {
        const [ah, am] = a.time.split(":").map(Number);
        const [bh, bm] = b.time.split(":").map(Number);
        return ah * 60 + am - (bh * 60 + bm);
      });
    return allDoses.slice(0, 4);
  }, [medicines, nowMinutes]);

  const isStatsLoading = progressLoading || streakLoading || medLoading;

  return (
    <div
      className="p-6 space-y-6 max-w-screen-xl mx-auto"
      data-ocid="dashboard-page"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {getGreeting()}! 👋
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">{formatDate()}</p>
        </div>
        <div className="flex gap-2 flex-wrap" data-ocid="quick-actions">
          <QuickActionLink
            to="/app/medicines"
            icon={<Plus className="h-4 w-4" />}
            label="Add Medicine"
            ocid="quick-add-medicine"
          />
          <QuickActionLink
            to="/app/appointments"
            icon={<CalendarDays className="h-4 w-4" />}
            label="Add Appointment"
            ocid="quick-add-appointment"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {isStatsLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              ocid="stat-daily-progress"
              title="Daily Progress"
              icon={<Activity className="h-4 w-4" />}
              value={
                <span className={progressError ? "text-destructive" : ""}>
                  {progressPct}%
                </span>
              }
              sub={
                total > 0
                  ? `${taken} of ${total} medicines taken today`
                  : "No medicines scheduled"
              }
              accent={progressPct >= 80}
            />
            <StatCard
              ocid="stat-streak"
              title="Current Streak"
              icon={<Flame className="h-4 w-4" />}
              value={
                <span className="flex items-center gap-1.5">
                  {streakDays}
                  {streakDays > 0 && <span className="text-xl">🔥</span>}
                </span>
              }
              sub={
                streakDays === 0
                  ? "Start your streak today"
                  : streakDays === 1
                    ? "1 consecutive day — keep it up!"
                    : `${streakDays} consecutive days`
              }
              accent={streakDays >= 7}
            />
            <StatCard
              ocid="stat-weekly-adherence"
              title="Weekly Adherence"
              icon={<TrendingUp className="h-4 w-4" />}
              value={
                <span
                  className={
                    weeklyAvgPct >= 80
                      ? "text-primary"
                      : weeklyAvgPct >= 50
                        ? "text-amber-600"
                        : "text-destructive"
                  }
                >
                  {weeklyLoading ? "—" : `${weeklyAvgPct}%`}
                </span>
              }
              sub="Average this week"
              accent={weeklyAvgPct >= 80}
            />
            <StatCard
              ocid="stat-total-medicines"
              title="Total Medicines"
              icon={<Pill className="h-4 w-4" />}
              value={activeMeds}
              sub={
                activeMeds === 0
                  ? "No active medicines"
                  : activeMeds === 1
                    ? "1 active prescription"
                    : `${activeMeds} active prescriptions`
              }
            />
          </>
        )}
      </div>

      {/* Chart + Upcoming */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weekly adherence chart */}
        <Card className="lg:col-span-2" data-ocid="weekly-adherence-chart">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold text-foreground">
                Weekly Medicine Adherence
              </CardTitle>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-sm bg-primary inline-block" />
                  Taken
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-sm bg-chart-5 opacity-40 inline-block" />
                  Scheduled
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {weeklyLoading ? (
              <div className="h-[220px] flex items-center justify-center">
                <Skeleton className="h-full w-full rounded-md" />
              </div>
            ) : (
              <WeeklyAdherenceChart data={weeklyData ?? []} />
            )}
          </CardContent>
        </Card>

        {/* Upcoming doses or appointments */}
        <Card data-ocid="upcoming-doses">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-foreground">
              Upcoming Doses Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            {medLoading ? (
              <UpcomingDosesSkeleton />
            ) : upcomingDoses.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 gap-2 text-center">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Pill className="h-5 w-5 text-primary" />
                </div>
                <p className="text-sm font-medium text-foreground">
                  All done for today!
                </p>
                <p className="text-xs text-muted-foreground">
                  No more doses scheduled
                </p>
              </div>
            ) : (
              <ul className="space-y-2" aria-label="Upcoming doses">
                {upcomingDoses.map((dose) => (
                  <li
                    key={`${String(dose.id)}-${dose.time}`}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-muted transition-colors"
                    data-ocid="upcoming-dose-row"
                  >
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Pill className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {dose.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {dose.dosage}
                      </p>
                    </div>
                    <Badge
                      variant="secondary"
                      className="shrink-0 text-xs font-mono"
                    >
                      {dose.time}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}

            {/* Upcoming appointments preview */}
            {!apptsLoading && upcomingAppts && upcomingAppts.length > 0 && (
              <div className="mt-4 pt-4 border-t border-border">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  Upcoming Appointments
                </p>
                <ul className="space-y-1.5">
                  {upcomingAppts.slice(0, 2).map((appt) => (
                    <li
                      key={String(appt.id)}
                      className="flex items-center gap-2 text-xs"
                      data-ocid="upcoming-appt-row"
                    >
                      <CalendarDays className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="text-foreground font-medium truncate">
                        {appt.doctorName}
                      </span>
                      <span className="text-muted-foreground ml-auto shrink-0">
                        {appt.date}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
