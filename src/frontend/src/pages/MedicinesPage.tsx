import { Frequency, type Medicine, type MedicineInput } from "@/backend";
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
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import { useReminders } from "@/hooks/use-reminders";
import { useActor } from "@/lib/backend-client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  BellOff,
  Check,
  Clock,
  Edit2,
  Pill,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

// ─── Frequency helpers ────────────────────────────────────────────────────────

function toBackendFrequency(val: "daily" | "weekly"): Frequency {
  return val === "daily" ? Frequency.daily : Frequency.weekly;
}

function fromBackendFrequency(freq: Frequency): "daily" | "weekly" {
  return freq === Frequency.daily ? "daily" : "weekly";
}

function frequencyLabel(freq: Frequency): string {
  return freq === Frequency.daily ? "Daily" : "Weekly";
}

// ─── Form state ───────────────────────────────────────────────────────────────

interface MedicineFormState {
  name: string;
  dosage: string;
  frequency: "daily" | "weekly";
  scheduledTimes: string[];
}

const emptyForm = (): MedicineFormState => ({
  name: "",
  dosage: "",
  frequency: "daily",
  scheduledTimes: ["08:00"],
});

function formToInput(form: MedicineFormState): MedicineInput {
  return {
    name: form.name.trim(),
    dosage: form.dosage.trim(),
    frequency: toBackendFrequency(form.frequency),
    scheduledTimes: form.scheduledTimes.filter((t) => t.trim() !== ""),
  };
}

function validate(form: MedicineFormState): string | null {
  if (!form.name.trim()) return "Medicine name is required.";
  if (!form.dosage.trim()) return "Dosage is required.";
  if (form.scheduledTimes.filter((t) => t.trim()).length === 0)
    return "At least one scheduled time is required.";
  return null;
}

// ─── Medicine form dialog ─────────────────────────────────────────────────────

interface MedicineFormDialogProps {
  open: boolean;
  onClose: () => void;
  initial?: Medicine;
  onSave: (input: MedicineInput, id?: bigint) => Promise<void>;
  isSaving: boolean;
}

function MedicineFormDialog({
  open,
  onClose,
  initial,
  onSave,
  isSaving,
}: MedicineFormDialogProps) {
  const [form, setForm] = useState<MedicineFormState>(
    initial
      ? {
          name: initial.name,
          dosage: initial.dosage,
          frequency: fromBackendFrequency(initial.frequency),
          scheduledTimes: [...initial.scheduledTimes],
        }
      : emptyForm(),
  );
  const [error, setError] = useState<string | null>(null);

  // Reset form when dialog opens with new initial value
  // biome-ignore lint/correctness/useExhaustiveDependencies: only reset on open toggle
  useEffect(() => {
    if (open) {
      setForm(
        initial
          ? {
              name: initial.name,
              dosage: initial.dosage,
              frequency: fromBackendFrequency(initial.frequency),
              scheduledTimes: [...initial.scheduledTimes],
            }
          : emptyForm(),
      );
      setError(null);
    }
  }, [open]);

  function addTime() {
    setForm((f) => ({ ...f, scheduledTimes: [...f.scheduledTimes, "12:00"] }));
  }

  function removeTime(idx: number) {
    setForm((f) => ({
      ...f,
      scheduledTimes: f.scheduledTimes.filter((_, i) => i !== idx),
    }));
  }

  function updateTime(idx: number, val: string) {
    setForm((f) => {
      const times = [...f.scheduledTimes];
      times[idx] = val;
      return { ...f, scheduledTimes: times };
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validate(form);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    await onSave(formToInput(form), initial?.id);
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md" data-ocid="medicine-form-dialog">
        <DialogHeader>
          <DialogTitle className="font-display">
            {initial ? "Edit Medicine" : "Add New Medicine"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-1">
          {/* Name */}
          <div className="space-y-1.5">
            <Label htmlFor="med-name">Medicine Name</Label>
            <Input
              id="med-name"
              placeholder="e.g. Lisinopril"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              data-ocid="med-name-input"
            />
          </div>

          {/* Dosage */}
          <div className="space-y-1.5">
            <Label htmlFor="med-dosage">Dosage</Label>
            <Input
              id="med-dosage"
              placeholder="e.g. 10mg"
              value={form.dosage}
              onChange={(e) =>
                setForm((f) => ({ ...f, dosage: e.target.value }))
              }
              data-ocid="med-dosage-input"
            />
          </div>

          {/* Frequency */}
          <div className="space-y-1.5">
            <Label>Frequency</Label>
            <div className="flex gap-2">
              {(["daily", "weekly"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setForm((s) => ({ ...s, frequency: f }))}
                  className={`flex-1 py-2 rounded-md border text-sm font-medium transition-smooth capitalize ${
                    form.frequency === f
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border text-foreground hover:bg-muted"
                  }`}
                  data-ocid={`freq-${f}-btn`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Scheduled Times */}
          <div className="space-y-2">
            <Label>Scheduled Times</Label>
            <div className="space-y-2">
              {form.scheduledTimes.map((time, idx) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: order stable
                <div key={idx} className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                  <Input
                    type="time"
                    value={time}
                    onChange={(e) => updateTime(idx, e.target.value)}
                    className="flex-1"
                    data-ocid={`time-input-${idx}`}
                  />
                  {form.scheduledTimes.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0 text-destructive hover:text-destructive"
                      onClick={() => removeTime(idx)}
                      aria-label="Remove time"
                      data-ocid={`remove-time-${idx}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addTime}
              className="mt-1 gap-1.5"
              data-ocid="add-time-btn"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Time
            </Button>
          </div>

          {error && (
            <p className="text-sm text-destructive font-medium">{error}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              data-ocid="medicine-form-cancel"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              data-ocid="medicine-form-submit"
            >
              {isSaving ? "Saving…" : initial ? "Save Changes" : "Add Medicine"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Medicine card ────────────────────────────────────────────────────────────

interface MedicineCardProps {
  medicine: Medicine;
  hasReminderActive: boolean;
  onEdit: (m: Medicine) => void;
  onDelete: (id: bigint) => void;
  onMarkTaken: (id: bigint) => void;
  isMarkingTaken: boolean;
}

function MedicineCard({
  medicine,
  hasReminderActive,
  onEdit,
  onDelete,
  onMarkTaken,
  isMarkingTaken,
}: MedicineCardProps) {
  return (
    <Card
      className="card-elevated group hover:shadow-md transition-smooth"
      data-ocid="medicine-card"
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Pill className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="font-display font-semibold text-foreground truncate">
                {medicine.name}
              </p>
              <p className="text-sm text-muted-foreground">{medicine.dosage}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {hasReminderActive ? (
              <Bell
                className="h-4 w-4 text-primary"
                aria-label="Reminder active"
              />
            ) : (
              <BellOff
                className="h-4 w-4 text-muted-foreground"
                aria-label="No reminder"
              />
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Frequency + Times */}
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="text-xs capitalize">
            {frequencyLabel(medicine.frequency)}
          </Badge>
          {medicine.scheduledTimes.map((time) => (
            <Badge key={time} variant="outline" className="text-xs gap-1">
              <Clock className="h-3 w-3" />
              {time}
            </Badge>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-1">
          <Button
            size="sm"
            className="flex-1 gap-1.5"
            onClick={() => onMarkTaken(medicine.id)}
            disabled={isMarkingTaken}
            data-ocid="mark-taken-btn"
          >
            <Check className="h-3.5 w-3.5" />
            {isMarkingTaken ? "Marking…" : "Mark Taken"}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => onEdit(medicine)}
            aria-label="Edit medicine"
            data-ocid="edit-medicine-btn"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive hover:border-destructive"
            onClick={() => onDelete(medicine.id)}
            aria-label="Delete medicine"
            data-ocid="delete-medicine-btn"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────

function MedicineCardSkeleton() {
  return (
    <Card className="card-elevated">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-lg" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-14 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-8 w-full rounded-md" />
      </CardContent>
    </Card>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function MedicinesPage() {
  const { actor, isFetching: actorFetching } = useActor();
  const queryClient = useQueryClient();

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Medicine | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<bigint | null>(null);
  const [markingTakenId, setMarkingTakenId] = useState<bigint | null>(null);

  // ── Queries ──────────────────────────────────────────────────────────────────
  const {
    data: medicines = [],
    isLoading,
    isError,
  } = useQuery<Medicine[]>({
    queryKey: ["medicines"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMedicines();
    },
    enabled: !!actor && !actorFetching,
  });

  // Reminder hook — pass active medicines
  useReminders(medicines.filter((m) => m.isActive));

  // Which medicines have active reminders (all active medicines do)
  const activeReminderIds = new Set(
    medicines.filter((m) => m.isActive).map((m) => m.id.toString()),
  );

  // ── Add mutation ─────────────────────────────────────────────────────────────
  const addMutation = useMutation({
    mutationFn: async (input: MedicineInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.addMedicine(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      toast.success("Medicine added", {
        description: "Your new medicine has been scheduled.",
      });
    },
    onError: () => {
      toast.error("Failed to add medicine", {
        description: "Please try again.",
      });
    },
  });

  // ── Update mutation ───────────────────────────────────────────────────────────
  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: bigint;
      input: MedicineInput;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateMedicine(id, input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      toast.success("Medicine updated");
    },
    onError: () => {
      toast.error("Failed to update medicine");
    },
  });

  // ── Delete mutation ───────────────────────────────────────────────────────────
  const deleteMutation = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteMedicine(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      queryClient.invalidateQueries({ queryKey: ["dailyProgress"] });
      toast.success("Medicine removed");
    },
    onError: () => {
      toast.error("Failed to delete medicine");
    },
  });

  // ── Mark taken mutation ───────────────────────────────────────────────────────
  const markTakenMutation = useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.recordMedicineTaken(id, BigInt(Date.now()));
    },
    onSuccess: (_, id) => {
      setMarkingTakenId(null);
      queryClient.invalidateQueries({ queryKey: ["dailyProgress"] });
      queryClient.invalidateQueries({ queryKey: ["medicineHistory"] });
      const med = medicines.find((m) => m.id === id);
      toast.success(`${med?.name ?? "Medicine"} marked as taken`, {
        description: `Logged at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
      });
    },
    onError: () => {
      setMarkingTakenId(null);
      toast.error("Failed to mark medicine as taken");
    },
  });

  // ── Handlers ─────────────────────────────────────────────────────────────────
  function handleEdit(medicine: Medicine) {
    setEditTarget(medicine);
    setFormOpen(true);
  }

  function handleAddNew() {
    setEditTarget(undefined);
    setFormOpen(true);
  }

  function handleCloseForm() {
    setFormOpen(false);
    setEditTarget(undefined);
  }

  async function handleSave(input: MedicineInput, id?: bigint) {
    if (id !== undefined) {
      await updateMutation.mutateAsync({ id, input });
    } else {
      await addMutation.mutateAsync(input);
    }
  }

  function handleMarkTaken(id: bigint) {
    setMarkingTakenId(id);
    markTakenMutation.mutate(id);
  }

  function handleDeleteConfirm() {
    if (deleteTarget !== null) {
      deleteMutation.mutate(deleteTarget);
      setDeleteTarget(null);
    }
  }

  const isSaving = addMutation.isPending || updateMutation.isPending;
  const activeMedicines = medicines.filter((m) => m.isActive);
  const inactiveMedicines = medicines.filter((m) => !m.isActive);

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            My Medicines
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {activeMedicines.length} active prescription
            {activeMedicines.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button
          onClick={handleAddNew}
          className="gap-2 shrink-0"
          data-ocid="add-medicine-btn"
        >
          <Plus className="h-4 w-4" />
          Add Medicine
        </Button>
      </div>

      {/* Error state */}
      {isError && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="py-4 text-sm text-destructive">
            Failed to load medicines. Please refresh and try again.
          </CardContent>
        </Card>
      )}

      {/* Loading skeletons */}
      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton
            <MedicineCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && medicines.length === 0 && (
        <div
          className="flex flex-col items-center justify-center py-20 gap-4 text-center"
          data-ocid="medicines-empty-state"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Pill className="h-7 w-7 text-primary" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-foreground">
              No medicines yet
            </h3>
            <p className="text-sm text-muted-foreground mt-1 max-w-xs">
              Add your first medicine to start tracking your daily doses and
              receive reminders.
            </p>
          </div>
          <Button
            onClick={handleAddNew}
            className="gap-2"
            data-ocid="empty-add-medicine-btn"
          >
            <Plus className="h-4 w-4" />
            Add Your First Medicine
          </Button>
        </div>
      )}

      {/* Active medicines */}
      {!isLoading && activeMedicines.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Active
            </h2>
            <Badge variant="secondary" className="text-xs">
              {activeMedicines.length}
            </Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {activeMedicines.map((medicine) => (
              <MedicineCard
                key={medicine.id.toString()}
                medicine={medicine}
                hasReminderActive={activeReminderIds.has(
                  medicine.id.toString(),
                )}
                onEdit={handleEdit}
                onDelete={(id) => setDeleteTarget(id)}
                onMarkTaken={handleMarkTaken}
                isMarkingTaken={markingTakenId === medicine.id}
              />
            ))}
          </div>
        </section>
      )}

      {/* Inactive medicines */}
      {!isLoading && inactiveMedicines.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Inactive
            </h2>
            <Badge variant="outline" className="text-xs">
              {inactiveMedicines.length}
            </Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 opacity-60">
            {inactiveMedicines.map((medicine) => (
              <MedicineCard
                key={medicine.id.toString()}
                medicine={medicine}
                hasReminderActive={false}
                onEdit={handleEdit}
                onDelete={(id) => setDeleteTarget(id)}
                onMarkTaken={handleMarkTaken}
                isMarkingTaken={markingTakenId === medicine.id}
              />
            ))}
          </div>
        </section>
      )}

      {/* Add/Edit form dialog */}
      <MedicineFormDialog
        open={formOpen}
        onClose={handleCloseForm}
        initial={editTarget}
        onSave={handleSave}
        isSaving={isSaving}
      />

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
      >
        <AlertDialogContent data-ocid="delete-confirm-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove medicine?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the medicine and all associated
              reminders. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="delete-cancel-btn">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="delete-confirm-btn"
            >
              {deleteMutation.isPending ? "Removing…" : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
