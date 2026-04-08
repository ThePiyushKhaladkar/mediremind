import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarDays,
  ChevronRight,
  Clock,
  Edit2,
  FileText,
  Plus,
  Trash2,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Appointment, AppointmentInput } from "../backend";
import { useActor } from "../lib/backend-client";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(timeStr: string): string {
  const [h, m] = timeStr.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${m.toString().padStart(2, "0")} ${ampm}`;
}

function isUpcoming(dateStr: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const apptDate = new Date(`${dateStr}T00:00:00`);
  return apptDate >= today;
}

// ─── Validation ───────────────────────────────────────────────────────────────

interface FormErrors {
  doctorName?: string;
  date?: string;
  time?: string;
}

function validateForm(input: AppointmentInput): FormErrors {
  const errors: FormErrors = {};
  if (!input.doctorName.trim()) errors.doctorName = "Doctor name is required.";
  if (!input.date) {
    errors.date = "Date is required.";
  } else {
    const d = new Date(`${input.date}T00:00:00`);
    if (Number.isNaN(d.getTime())) errors.date = "Invalid date.";
  }
  if (!input.time) {
    errors.time = "Time is required.";
  } else if (!/^\d{2}:\d{2}$/.test(input.time)) {
    errors.time = "Enter time as HH:MM.";
  }
  return errors;
}

// ─── Form ─────────────────────────────────────────────────────────────────────

const EMPTY_FORM: AppointmentInput = {
  doctorName: "",
  date: "",
  time: "",
  notes: "",
};

interface AppointmentFormProps {
  initial?: AppointmentInput;
  onSubmit: (data: AppointmentInput) => void;
  onCancel: () => void;
  isPending: boolean;
  title: string;
}

function AppointmentForm({
  initial = EMPTY_FORM,
  onSubmit,
  onCancel,
  isPending,
  title,
}: AppointmentFormProps) {
  const [form, setForm] = useState<AppointmentInput>(initial);
  const [errors, setErrors] = useState<FormErrors>({});

  const set =
    (field: keyof AppointmentInput) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateForm(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }
    setErrors({});
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <DialogHeader>
        <DialogTitle className="font-display text-lg">{title}</DialogTitle>
      </DialogHeader>

      <div className="space-y-4">
        {/* Doctor Name */}
        <div className="space-y-1.5">
          <Label htmlFor="doctorName" className="text-sm font-medium">
            Doctor Name <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="doctorName"
              data-ocid="form-doctor-name"
              placeholder="Dr. Jane Smith"
              value={form.doctorName}
              onChange={set("doctorName")}
              onBlur={() => {
                if (!form.doctorName.trim())
                  setErrors((e) => ({
                    ...e,
                    doctorName: "Doctor name is required.",
                  }));
                else
                  setErrors((e) => {
                    const { doctorName: _, ...rest } = e;
                    return rest;
                  });
              }}
              className="pl-9"
            />
          </div>
          {errors.doctorName && (
            <p className="text-xs text-destructive">{errors.doctorName}</p>
          )}
        </div>

        {/* Date + Time row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="date" className="text-sm font-medium">
              Date <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="date"
                data-ocid="form-date"
                type="date"
                value={form.date}
                onChange={set("date")}
                onBlur={() => {
                  if (!form.date)
                    setErrors((e) => ({ ...e, date: "Date is required." }));
                  else
                    setErrors((e) => {
                      const { date: _, ...rest } = e;
                      return rest;
                    });
                }}
                className="pl-9"
              />
            </div>
            {errors.date && (
              <p className="text-xs text-destructive">{errors.date}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="time" className="text-sm font-medium">
              Time <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="time"
                data-ocid="form-time"
                type="time"
                value={form.time}
                onChange={set("time")}
                onBlur={() => {
                  if (!form.time)
                    setErrors((e) => ({ ...e, time: "Time is required." }));
                  else
                    setErrors((e) => {
                      const { time: _, ...rest } = e;
                      return rest;
                    });
                }}
                className="pl-9"
              />
            </div>
            {errors.time && (
              <p className="text-xs text-destructive">{errors.time}</p>
            )}
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <Label
            htmlFor="notes"
            className="text-sm font-medium flex items-center gap-1.5"
          >
            <FileText className="h-3.5 w-3.5 text-muted-foreground" />
            Notes{" "}
            <span className="text-muted-foreground font-normal">
              (optional)
            </span>
          </Label>
          <Textarea
            id="notes"
            data-ocid="form-notes"
            placeholder="Reason for visit, questions to ask…"
            value={form.notes}
            onChange={set("notes")}
            rows={3}
            className="resize-none"
          />
        </div>
      </div>

      <DialogFooter className="gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button type="submit" data-ocid="form-submit" disabled={isPending}>
          {isPending ? "Saving…" : "Save Appointment"}
        </Button>
      </DialogFooter>
    </form>
  );
}

// ─── Appointment Card ─────────────────────────────────────────────────────────

interface AppointmentCardProps {
  appt: Appointment;
  onEdit: (appt: Appointment) => void;
  onDelete: (appt: Appointment) => void;
  index: number;
}

function AppointmentCard({
  appt,
  onEdit,
  onDelete,
  index,
}: AppointmentCardProps) {
  const upcoming = isUpcoming(appt.date);
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.06 }}
      data-ocid={`appointment-card-${appt.id}`}
      className="card-elevated rounded-xl p-4 flex flex-col sm:flex-row sm:items-start gap-4 hover:shadow-sm transition-smooth"
    >
      {/* Color strip / icon */}
      <div
        className={`flex-shrink-0 w-12 h-12 rounded-lg flex items-center justify-center ${upcoming ? "bg-primary/10" : "bg-muted"}`}
      >
        <CalendarDays
          className={`h-6 w-6 ${upcoming ? "text-primary" : "text-muted-foreground"}`}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-0.5">
          <h3 className="font-display font-semibold text-base text-foreground truncate">
            {appt.doctorName}
          </h3>
          {upcoming ? (
            <Badge
              variant="secondary"
              className="text-xs bg-primary/10 text-primary border-0 shrink-0"
            >
              Upcoming
            </Badge>
          ) : (
            <Badge variant="secondary" className="text-xs shrink-0">
              Past
            </Badge>
          )}
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mt-1">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatDate(appt.date)}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {formatTime(appt.time)}
          </span>
        </div>

        {appt.notes && (
          <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
            {appt.notes}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          data-ocid={`edit-btn-${appt.id}`}
          aria-label={`Edit appointment with ${appt.doctorName}`}
          className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
          onClick={() => onEdit(appt)}
        >
          <Edit2 className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          data-ocid={`delete-btn-${appt.id}`}
          aria-label={`Delete appointment with ${appt.doctorName}`}
          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(appt)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  );
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────

function CardSkeleton() {
  return (
    <div className="card-elevated rounded-xl p-4 flex gap-4">
      <Skeleton className="h-12 w-12 rounded-lg shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

// ─── Section header ───────────────────────────────────────────────────────────

function SectionHeader({ title, count }: { title: string; count?: number }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <ChevronRight className="h-4 w-4 text-primary" />
      <h2 className="font-display text-lg font-semibold text-foreground">
        {title}
      </h2>
      {count !== undefined && (
        <span className="ml-auto text-sm text-muted-foreground">
          {count} appointment{count !== 1 ? "s" : ""}
        </span>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AppointmentsPage() {
  const { actor, isFetching } = useActor();
  const qc = useQueryClient();

  // ── Queries ──
  const { data: upcoming = [], isLoading: loadingUpcoming } = useQuery<
    Appointment[]
  >({
    queryKey: ["appointments", "upcoming"],
    queryFn: async () => {
      if (!actor) return [];
      const result = await actor.getUpcomingAppointments();
      return [...result].sort((a, b) => a.date.localeCompare(b.date));
    },
    enabled: !!actor && !isFetching,
  });

  const { data: all = [], isLoading: loadingAll } = useQuery<Appointment[]>({
    queryKey: ["appointments", "all"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAppointments();
    },
    enabled: !!actor && !isFetching,
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["appointments"] });
  };

  // ── Mutations ──
  const addMutation = useMutation({
    mutationFn: async (data: AppointmentInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.addAppointment(data);
    },
    onSuccess: () => {
      invalidate();
      toast.success("Appointment added!");
      setShowAdd(false);
    },
    onError: () => toast.error("Failed to add appointment."),
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: { id: bigint; data: AppointmentInput }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateAppointment(id, data);
    },
    onSuccess: () => {
      invalidate();
      toast.success("Appointment updated!");
      setEditing(null);
    },
    onError: () => toast.error("Failed to update appointment."),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteAppointment(id);
    },
    onSuccess: () => {
      invalidate();
      toast.success("Appointment deleted.");
      setDeleting(null);
    },
    onError: () => toast.error("Failed to delete appointment."),
  });

  // ── UI state ──
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [deleting, setDeleting] = useState<Appointment | null>(null);

  const isLoading = loadingUpcoming || loadingAll;

  return (
    <div className="space-y-8 max-w-3xl mx-auto p-6">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Appointments
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track your upcoming and past doctor visits.
          </p>
        </div>
        <Button
          data-ocid="add-appointment-btn"
          onClick={() => setShowAdd(true)}
          className="shrink-0 gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Appointment
        </Button>
      </div>

      {/* ── Upcoming Section ── */}
      <section data-ocid="upcoming-section">
        <SectionHeader
          title="Upcoming Appointments"
          count={isLoading ? undefined : upcoming.length}
        />
        {isLoading ? (
          <div className="space-y-3">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : upcoming.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            data-ocid="upcoming-empty"
            className="rounded-xl border border-dashed border-border p-10 text-center"
          >
            <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <CalendarDays className="h-6 w-6 text-primary" />
            </div>
            <p className="font-medium text-foreground">
              No upcoming appointments
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Click "Add Appointment" to schedule your next visit.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((appt, i) => (
              <AppointmentCard
                key={String(appt.id)}
                appt={appt}
                index={i}
                onEdit={setEditing}
                onDelete={setDeleting}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── All Appointments Section ── */}
      <section data-ocid="all-section">
        <SectionHeader
          title="All Appointments"
          count={isLoading ? undefined : all.length}
        />
        {isLoading ? (
          <div className="space-y-3">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : all.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            data-ocid="all-empty"
            className="rounded-xl border border-dashed border-border p-8 text-center"
          >
            <p className="text-muted-foreground text-sm">
              No appointments recorded yet.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {all.map((appt, i) => (
              <AppointmentCard
                key={String(appt.id)}
                appt={appt}
                index={i}
                onEdit={setEditing}
                onDelete={setDeleting}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── Add Dialog ── */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="sm:max-w-md" data-ocid="add-dialog">
          <AppointmentForm
            title="Add Appointment"
            onSubmit={(data) => addMutation.mutate(data)}
            onCancel={() => setShowAdd(false)}
            isPending={addMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      {/* ── Edit Dialog ── */}
      <Dialog
        open={!!editing}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="sm:max-w-md" data-ocid="edit-dialog">
          {editing && (
            <AppointmentForm
              title="Edit Appointment"
              initial={{
                doctorName: editing.doctorName,
                date: editing.date,
                time: editing.time,
                notes: editing.notes,
              }}
              onSubmit={(data) =>
                updateMutation.mutate({ id: editing.id, data })
              }
              onCancel={() => setEditing(null)}
              isPending={updateMutation.isPending}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirm ── */}
      <AlertDialog
        open={!!deleting}
        onOpenChange={(open) => {
          if (!open) setDeleting(null);
        }}
      >
        <AlertDialogContent data-ocid="delete-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Appointment?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove your appointment with{" "}
              <span className="font-medium text-foreground">
                {deleting?.doctorName}
              </span>{" "}
              on {deleting ? formatDate(deleting.date) : ""}. This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="delete-cancel">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="delete-confirm"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleting && deleteMutation.mutate(deleting.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
