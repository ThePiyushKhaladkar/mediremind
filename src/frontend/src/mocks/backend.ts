import type { backendInterface, Appointment, Medicine, MedicineHistoryEntry, DailyProgress, WeeklyAdherenceDay } from "../backend";
import { Frequency } from "../backend";
import { Principal } from "@icp-sdk/core/principal";

const mockOwner = Principal.fromText("aaaaa-aa");

const mockMedicines: Medicine[] = [
  {
    id: BigInt(1),
    dosage: "500mg",
    owner: mockOwner,
    name: "Amoxicillin",
    createdAt: BigInt(Date.now() * 1_000_000),
    isActive: true,
    scheduledTimes: ["08:00", "20:00"],
    frequency: Frequency.daily,
  },
  {
    id: BigInt(2),
    dosage: "10mg",
    owner: mockOwner,
    name: "Lisinopril",
    createdAt: BigInt(Date.now() * 1_000_000),
    isActive: true,
    scheduledTimes: ["09:00"],
    frequency: Frequency.daily,
  },
  {
    id: BigInt(3),
    dosage: "20mg",
    owner: mockOwner,
    name: "Atorvastatin",
    createdAt: BigInt(Date.now() * 1_000_000),
    isActive: true,
    scheduledTimes: ["21:00"],
    frequency: Frequency.daily,
  },
];

const mockAppointments: Appointment[] = [
  {
    id: BigInt(1),
    owner: mockOwner,
    date: "2026-04-15",
    createdAt: BigInt(Date.now() * 1_000_000),
    time: "10:30",
    notes: "Annual checkup",
    doctorName: "Dr. Sarah Johnson",
  },
  {
    id: BigInt(2),
    owner: mockOwner,
    date: "2026-04-22",
    createdAt: BigInt(Date.now() * 1_000_000),
    time: "14:00",
    notes: "Follow-up consultation",
    doctorName: "Dr. Michael Chen",
  },
];

const mockWeeklyAdherence: WeeklyAdherenceDay[] = [
  { date: "2026-04-02", taken: BigInt(3), scheduled: BigInt(4) },
  { date: "2026-04-03", taken: BigInt(4), scheduled: BigInt(4) },
  { date: "2026-04-04", taken: BigInt(2), scheduled: BigInt(4) },
  { date: "2026-04-05", taken: BigInt(4), scheduled: BigInt(4) },
  { date: "2026-04-06", taken: BigInt(3), scheduled: BigInt(4) },
  { date: "2026-04-07", taken: BigInt(1), scheduled: BigInt(4) },
  { date: "2026-04-08", taken: BigInt(3), scheduled: BigInt(4) },
];

export const mockBackend: backendInterface = {
  addAppointment: async (input) => ({
    id: BigInt(Date.now()),
    owner: mockOwner,
    createdAt: BigInt(Date.now() * 1_000_000),
    ...input,
  }),

  addMedicine: async (input) => ({
    id: BigInt(Date.now()),
    owner: mockOwner,
    createdAt: BigInt(Date.now() * 1_000_000),
    isActive: true,
    ...input,
  }),

  deleteAppointment: async () => true,
  deleteMedicine: async () => true,

  getAppointmentHistory: async () => mockAppointments,
  getAppointments: async () => mockAppointments,

  getCurrentStreak: async () => BigInt(7),

  getDailyProgress: async (): Promise<DailyProgress> => ({
    taken: BigInt(3),
    total: BigInt(4),
  }),

  getMedicineHistory: async (): Promise<MedicineHistoryEntry[]> => [
    {
      medicine: mockMedicines[0],
      takenAt: BigInt((Date.now() - 3600000) * 1_000_000),
    },
    {
      medicine: mockMedicines[1],
      takenAt: BigInt((Date.now() - 7200000) * 1_000_000),
    },
  ],

  getMedicines: async () => mockMedicines,
  getUpcomingAppointments: async () => mockAppointments,

  getWeeklyAdherence: async () => mockWeeklyAdherence,

  recordMedicineTaken: async () => true,
  updateAppointment: async () => true,
  updateMedicine: async () => true,
};
