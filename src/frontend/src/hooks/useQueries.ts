import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Appointment,
  AppointmentInput,
  DailyProgress,
  Medicine,
  MedicineHistoryEntry,
  MedicineInput,
  WeeklyAdherenceDay,
} from "../backend";
import { useActor } from "../lib/backend-client";

// ─── Medicines ───────────────────────────────────────────────────────────────

export function useMedicines() {
  const { actor, isFetching } = useActor();
  return useQuery<Medicine[]>({
    queryKey: ["medicines"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMedicines();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddMedicine() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: MedicineInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addMedicine(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["medicines"] });
      qc.invalidateQueries({ queryKey: ["dailyProgress"] });
    },
  });
}

export function useUpdateMedicine() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: bigint; input: MedicineInput }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateMedicine(id, input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["medicines"] });
    },
  });
}

export function useDeleteMedicine() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteMedicine(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["medicines"] });
      qc.invalidateQueries({ queryKey: ["dailyProgress"] });
    },
  });
}

export function useRecordMedicineTaken() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      medicineId,
      takenAt,
    }: {
      medicineId: bigint;
      takenAt: bigint;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.recordMedicineTaken(medicineId, takenAt);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dailyProgress"] });
      qc.invalidateQueries({ queryKey: ["weeklyAdherence"] });
      qc.invalidateQueries({ queryKey: ["currentStreak"] });
    },
  });
}

// ─── Progress & Stats ────────────────────────────────────────────────────────

export function useDailyProgress() {
  const { actor, isFetching } = useActor();
  return useQuery<DailyProgress>({
    queryKey: ["dailyProgress"],
    queryFn: async () => {
      if (!actor) return { taken: BigInt(0), total: BigInt(0) };
      return actor.getDailyProgress();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 60_000,
  });
}

export function useCurrentStreak() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["currentStreak"],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      return actor.getCurrentStreak();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useWeeklyAdherence() {
  const { actor, isFetching } = useActor();
  return useQuery<WeeklyAdherenceDay[]>({
    queryKey: ["weeklyAdherence"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getWeeklyAdherence();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Appointments ────────────────────────────────────────────────────────────

export function useAppointments() {
  const { actor, isFetching } = useActor();
  return useQuery<Appointment[]>({
    queryKey: ["appointments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAppointments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpcomingAppointments() {
  const { actor, isFetching } = useActor();
  return useQuery<Appointment[]>({
    queryKey: ["upcomingAppointments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUpcomingAppointments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddAppointment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: AppointmentInput) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.addAppointment(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      qc.invalidateQueries({ queryKey: ["upcomingAppointments"] });
    },
  });
}

export function useUpdateAppointment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: bigint;
      input: AppointmentInput;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateAppointment(id, input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      qc.invalidateQueries({ queryKey: ["upcomingAppointments"] });
    },
  });
}

export function useDeleteAppointment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteAppointment(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      qc.invalidateQueries({ queryKey: ["upcomingAppointments"] });
    },
  });
}

// ─── History ─────────────────────────────────────────────────────────────────

export function useMedicineHistory(fromDate: string, toDate: string) {
  const { actor, isFetching } = useActor();
  return useQuery<MedicineHistoryEntry[]>({
    queryKey: ["medicineHistory", fromDate, toDate],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMedicineHistory(fromDate, toDate);
    },
    enabled: !!actor && !isFetching && !!fromDate && !!toDate,
  });
}

export function useAppointmentHistory(fromDate: string, toDate: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Appointment[]>({
    queryKey: ["appointmentHistory", fromDate, toDate],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAppointmentHistory(fromDate, toDate);
    },
    enabled: !!actor && !isFetching && !!fromDate && !!toDate,
  });
}
