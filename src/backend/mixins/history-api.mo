import List "mo:core/List";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import MedTypes "../types/medicine";
import AptTypes "../types/appointment";
import Common "../types/common";
import MedicineLib "../lib/medicine";
import AppointmentLib "../lib/appointment";

mixin (
  medicines : List.List<MedTypes.Medicine>,
  medicineRecords : List.List<MedTypes.MedicineRecord>,
  appointments : List.List<AptTypes.Appointment>,
) {
  public type MedicineHistoryEntry = {
    medicine : MedTypes.Medicine;
    takenAt : Common.Timestamp;
  };

  public shared query ({ caller }) func getMedicineHistory(fromDate : Text, toDate : Text) : async [MedicineHistoryEntry] {
    let pairs = MedicineLib.getMedicineHistory(medicineRecords, medicines, caller, fromDate, toDate);
    pairs.map<(MedTypes.Medicine, Common.Timestamp), MedicineHistoryEntry>(
      func((med, ts)) { { medicine = med; takenAt = ts } }
    )
  };

  public shared query ({ caller }) func getAppointmentHistory(fromDate : Text, toDate : Text) : async [AptTypes.Appointment] {
    AppointmentLib.getAppointmentHistory(appointments, caller, fromDate, toDate)
  };

  public shared query ({ caller }) func getWeeklyAdherence() : async [MedTypes.WeeklyAdherenceDay] {
    let now = Time.now();
    // Build array of last 7 days starting from 6 days ago up to today
    let todayDays : Int = now / (86400 * 1_000_000_000);
    let weekDates = Array.tabulate(7, func(i : Nat) : Common.ISODate {
      MedicineLib.timestampToISODate((todayDays - 6 + i.toInt()) * 86400 * 1_000_000_000)
    });
    MedicineLib.getWeeklyAdherence(medicines, medicineRecords, caller, weekDates)
  };

  public shared query ({ caller }) func getCurrentStreak() : async Nat {
    let todayDate = MedicineLib.timestampToISODate(Time.now());
    MedicineLib.getCurrentStreak(medicines, medicineRecords, caller, todayDate)
  };
};
