import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDaysIcon,
  CalendarIcon,
  ClockIcon,
  FileTextIcon,
  PillIcon,
  StethoscopeIcon,
} from "lucide-react";
import { useState } from "react";
import type { Appointment, MedicineHistoryEntry } from "../backend";
import { useActor } from "../lib/backend-client";

// ─── Date helpers ────────────────────────────────────────────────────────────

function getDefaultDateRange() {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 30);
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

function toISO(dateStr: string, isEnd = false) {
  return isEnd ? `${dateStr}T23:59:59Z` : `${dateStr}T00:00:00Z`;
}

function formatDateTime(nanoseconds: bigint) {
  const ms = Number(nanoseconds / 1_000_000n);
  const date = new Date(ms);
  return {
    date: date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    time: date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

function formatAppointmentDate(dateStr: string, timeStr: string) {
  try {
    const date = new Date(`${dateStr}T${timeStr}`);
    return {
      date: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  } catch {
    return { date: dateStr, time: timeStr };
  }
}

// ─── Date range filter ───────────────────────────────────────────────────────

interface DateRangeFilterProps {
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
}

function DateRangeFilter({ from, to, onChange }: DateRangeFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 p-4 bg-muted/40 rounded-lg border border-border">
      <CalendarIcon className="h-4 w-4 text-muted-foreground shrink-0" />
      <span className="text-sm font-medium text-foreground">Date Range:</span>
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <label
            htmlFor="history-date-from"
            className="text-xs text-muted-foreground"
          >
            From
          </label>
          <input
            id="history-date-from"
            type="date"
            value={from}
            max={to}
            onChange={(e) => onChange(e.target.value, to)}
            data-ocid="history-date-from"
            className="text-sm border border-input rounded-md px-2 py-1 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <label
            htmlFor="history-date-to"
            className="text-xs text-muted-foreground"
          >
            To
          </label>
          <input
            id="history-date-to"
            type="date"
            value={to}
            min={from}
            onChange={(e) => onChange(from, e.target.value)}
            data-ocid="history-date-to"
            className="text-sm border border-input rounded-md px-2 py-1 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>
    </div>
  );
}

// ─── Empty state ─────────────────────────────────────────────────────────────

function EmptyState({
  icon: Icon,
  title,
  description,
}: { icon: React.ElementType; title: string; description: string }) {
  return (
    <div
      data-ocid="history-empty-state"
      className="flex flex-col items-center justify-center py-16 gap-4 text-center"
    >
      <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
        <Icon className="h-7 w-7 text-primary" />
      </div>
      <div>
        <p className="font-display font-semibold text-foreground text-base">
          {title}
        </p>
        <p className="text-sm text-muted-foreground mt-1">{description}</p>
      </div>
    </div>
  );
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function HistoryListSkeleton() {
  return (
    <div className="space-y-3">
      {(["a", "b", "c", "d"] as const).map((id) => (
        <div
          key={id}
          className="flex items-start gap-4 p-4 rounded-lg border border-border bg-card"
        >
          <Skeleton className="h-9 w-9 rounded-full shrink-0" />
          <div className="flex-1 space-y-2 min-w-0">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

// ─── Medicine history list ────────────────────────────────────────────────────

function MedicineHistoryList({ entries }: { entries: MedicineHistoryEntry[] }) {
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={PillIcon}
        title="No medicine history found"
        description="No medicines were taken in the selected date range."
      />
    );
  }

  const sorted = [...entries].sort((a, b) => {
    const aTs = Number(a.takenAt);
    const bTs = Number(b.takenAt);
    return bTs - aTs;
  });

  return (
    <div className="space-y-3" data-ocid="medicine-history-list">
      {sorted.map((entry, idx) => {
        const { medicine, takenAt } = entry;
        const { date, time } = formatDateTime(takenAt);
        return (
          <div
            key={`${medicine.id.toString()}-${idx}`}
            data-ocid="medicine-history-row"
            className="flex items-start gap-4 p-4 rounded-lg border border-border bg-card hover:bg-muted/30 transition-smooth"
          >
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              <PillIcon className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground text-sm truncate">
                {medicine.name}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {medicine.dosage}
              </p>
              <div className="flex items-center gap-1 mt-1.5">
                <ClockIcon className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {time} · {date}
                </span>
              </div>
            </div>
            <Badge variant="secondary" className="shrink-0 text-xs">
              Taken
            </Badge>
          </div>
        );
      })}
    </div>
  );
}

// ─── Appointment history list ─────────────────────────────────────────────────

function AppointmentHistoryList({
  appointments,
}: { appointments: Appointment[] }) {
  if (appointments.length === 0) {
    return (
      <EmptyState
        icon={CalendarDaysIcon}
        title="No appointment history found"
        description="No appointments were scheduled in the selected date range."
      />
    );
  }

  const sorted = [...appointments].sort((a, b) => {
    const aDate = new Date(`${a.date}T${a.time}`).getTime();
    const bDate = new Date(`${b.date}T${b.time}`).getTime();
    return bDate - aDate;
  });

  return (
    <div className="space-y-3" data-ocid="appointment-history-list">
      {sorted.map((appt) => {
        const { date, time } = formatAppointmentDate(appt.date, appt.time);
        return (
          <div
            key={appt.id.toString()}
            data-ocid="appointment-history-row"
            className="flex items-start gap-4 p-4 rounded-lg border border-border bg-card hover:bg-muted/30 transition-smooth"
          >
            <div className="h-9 w-9 rounded-full bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
              <StethoscopeIcon className="h-4 w-4 text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground text-sm truncate">
                Dr. {appt.doctorName}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <ClockIcon className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {time} · {date}
                </span>
              </div>
              {appt.notes && (
                <div className="flex items-start gap-1 mt-1.5">
                  <FileTextIcon className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {appt.notes}
                  </p>
                </div>
              )}
            </div>
            <Badge variant="outline" className="shrink-0 text-xs">
              Completed
            </Badge>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function HistoryPage() {
  const defaults = getDefaultDateRange();
  const [dateFrom, setDateFrom] = useState(defaults.from);
  const [dateTo, setDateTo] = useState(defaults.to);
  const { actor, isFetching: actorLoading } = useActor();

  const {
    data: medicineHistory = [],
    isLoading: medLoading,
    error: medError,
  } = useQuery<MedicineHistoryEntry[]>({
    queryKey: ["medicineHistory", dateFrom, dateTo],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMedicineHistory(toISO(dateFrom), toISO(dateTo, true));
    },
    enabled: !!actor && !actorLoading,
  });

  const {
    data: appointmentHistory = [],
    isLoading: apptLoading,
    error: apptError,
  } = useQuery<Appointment[]>({
    queryKey: ["appointmentHistory", dateFrom, dateTo],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAppointmentHistory(toISO(dateFrom), toISO(dateTo, true));
    },
    enabled: !!actor && !actorLoading,
  });

  function handleDateChange(from: string, to: string) {
    setDateFrom(from);
    setDateTo(to);
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-8">
      {/* Page header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          History
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review your past medicines taken and appointments completed.
        </p>
      </div>

      {/* Date range filter */}
      <DateRangeFilter
        from={dateFrom}
        to={dateTo}
        onChange={handleDateChange}
      />

      {/* Tabs */}
      <Tabs defaultValue="medicines" data-ocid="history-tabs">
        <TabsList className="w-full grid grid-cols-2">
          <TabsTrigger
            value="medicines"
            data-ocid="tab-medicine-history"
            className="gap-2"
          >
            <PillIcon className="h-4 w-4" />
            Medicine History
          </TabsTrigger>
          <TabsTrigger
            value="appointments"
            data-ocid="tab-appointment-history"
            className="gap-2"
          >
            <CalendarDaysIcon className="h-4 w-4" />
            Appointment History
          </TabsTrigger>
        </TabsList>

        {/* Medicine History Tab */}
        <TabsContent value="medicines" className="mt-4">
          <Card className="card-elevated">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-base flex items-center gap-2">
                <PillIcon className="h-4 w-4 text-primary" />
                Medicines Taken
                {!medLoading && !medError && (
                  <Badge
                    variant="secondary"
                    className="ml-auto text-xs font-normal"
                  >
                    {medicineHistory.length} records
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {medError ? (
                <div
                  data-ocid="medicine-history-error"
                  className="text-sm text-destructive text-center py-8"
                >
                  Failed to load medicine history. Please try again.
                </div>
              ) : medLoading || actorLoading ? (
                <HistoryListSkeleton />
              ) : (
                <MedicineHistoryList entries={medicineHistory} />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appointment History Tab */}
        <TabsContent value="appointments" className="mt-4">
          <Card className="card-elevated">
            <CardHeader className="pb-3">
              <CardTitle className="font-display text-base flex items-center gap-2">
                <CalendarDaysIcon className="h-4 w-4 text-primary" />
                Past Appointments
                {!apptLoading && !apptError && (
                  <Badge
                    variant="secondary"
                    className="ml-auto text-xs font-normal"
                  >
                    {appointmentHistory.length} records
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {apptError ? (
                <div
                  data-ocid="appointment-history-error"
                  className="text-sm text-destructive text-center py-8"
                >
                  Failed to load appointment history. Please try again.
                </div>
              ) : apptLoading || actorLoading ? (
                <HistoryListSkeleton />
              ) : (
                <AppointmentHistoryList appointments={appointmentHistory} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
