import { useActor as _useActor } from "@caffeineai/core-infrastructure";
import { type Backend, createActor } from "../backend";
import type {
  Appointment,
  AppointmentInput,
  DailyProgress,
  Medicine,
  MedicineHistoryEntry,
  MedicineInput,
  WeeklyAdherenceDay,
} from "../backend";

export type {
  Medicine,
  MedicineInput,
  Appointment,
  AppointmentInput,
  DailyProgress,
  WeeklyAdherenceDay,
  MedicineHistoryEntry,
};

// Typed useActor that always uses the backend createActor factory
export function useActor() {
  return _useActor<Backend>(createActor);
}
