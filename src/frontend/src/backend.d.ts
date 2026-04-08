import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export type Timestamp = bigint;
export interface MedicineHistoryEntry {
    medicine: Medicine;
    takenAt: Timestamp;
}
export interface DailyProgress {
    taken: bigint;
    total: bigint;
}
export interface AppointmentInput {
    date: ISODate;
    time: HHMMTime;
    notes: string;
    doctorName: string;
}
export interface MedicineInput {
    dosage: string;
    name: string;
    scheduledTimes: Array<HHMMTime>;
    frequency: Frequency;
}
export type HHMMTime = string;
export interface Medicine {
    id: bigint;
    dosage: string;
    owner: UserId;
    name: string;
    createdAt: Timestamp;
    isActive: boolean;
    scheduledTimes: Array<HHMMTime>;
    frequency: Frequency;
}
export type ISODate = string;
export interface Appointment {
    id: bigint;
    owner: UserId;
    date: ISODate;
    createdAt: Timestamp;
    time: HHMMTime;
    notes: string;
    doctorName: string;
}
export interface WeeklyAdherenceDay {
    scheduled: bigint;
    taken: bigint;
    date: ISODate;
}
export enum Frequency {
    daily = "daily",
    weekly = "weekly"
}
export interface backendInterface {
    addAppointment(input: AppointmentInput): Promise<Appointment>;
    addMedicine(input: MedicineInput): Promise<Medicine>;
    deleteAppointment(id: bigint): Promise<boolean>;
    deleteMedicine(id: bigint): Promise<boolean>;
    getAppointmentHistory(fromDate: string, toDate: string): Promise<Array<Appointment>>;
    getAppointments(): Promise<Array<Appointment>>;
    getCurrentStreak(): Promise<bigint>;
    getDailyProgress(): Promise<DailyProgress>;
    getMedicineHistory(fromDate: string, toDate: string): Promise<Array<MedicineHistoryEntry>>;
    getMedicines(): Promise<Array<Medicine>>;
    getUpcomingAppointments(): Promise<Array<Appointment>>;
    getWeeklyAdherence(): Promise<Array<WeeklyAdherenceDay>>;
    recordMedicineTaken(medicineId: bigint, takenAt: bigint): Promise<boolean>;
    updateAppointment(id: bigint, input: AppointmentInput): Promise<boolean>;
    updateMedicine(id: bigint, input: MedicineInput): Promise<boolean>;
}
