export type MedicineFrequency = { daily: null } | { weekly: null };

export interface Medicine {
  id: bigint;
  name: string;
  dosage: string;
  frequency: MedicineFrequency;
  scheduledTimes: string[];
  createdAt: bigint;
  isActive: boolean;
}

export interface MedicineInput {
  name: string;
  dosage: string;
  frequency: MedicineFrequency;
  scheduledTimes: string[];
}

export interface Appointment {
  id: bigint;
  doctorName: string;
  date: string;
  time: string;
  notes: string;
  createdAt: bigint;
}

export interface AppointmentInput {
  doctorName: string;
  date: string;
  time: string;
  notes: string;
}

export interface DailyProgress {
  taken: bigint;
  total: bigint;
}

export interface WeeklyAdherenceDay {
  date: string;
  taken: bigint;
  scheduled: bigint;
}

export interface MedicineHistoryEntry {
  medicine: Medicine;
  takenAt: bigint;
}
