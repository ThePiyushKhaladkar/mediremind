import List "mo:core/List";
import Time "mo:core/Time";
import MedTypes "../types/medicine";
import MedicineLib "../lib/medicine";

mixin (
  medicines : List.List<MedTypes.Medicine>,
  medicineRecords : List.List<MedTypes.MedicineRecord>,
) {
  var nextMedicineId : Nat = 1;

  public shared ({ caller }) func addMedicine(input : MedTypes.MedicineInput) : async MedTypes.Medicine {
    let med = MedicineLib.addMedicine(medicines, nextMedicineId, caller, input, Time.now());
    nextMedicineId += 1;
    med
  };

  public shared ({ caller }) func updateMedicine(id : Nat, input : MedTypes.MedicineInput) : async Bool {
    MedicineLib.updateMedicine(medicines, caller, id, input)
  };

  public shared ({ caller }) func deleteMedicine(id : Nat) : async Bool {
    MedicineLib.deleteMedicine(medicines, caller, id)
  };

  public shared query ({ caller }) func getMedicines() : async [MedTypes.Medicine] {
    MedicineLib.getMedicines(medicines, caller)
  };

  public shared ({ caller }) func recordMedicineTaken(medicineId : Nat, takenAt : Int) : async Bool {
    MedicineLib.recordMedicineTaken(medicineRecords, medicines, caller, medicineId, takenAt)
  };

  public shared query ({ caller }) func getDailyProgress() : async MedTypes.DailyProgress {
    let now = Time.now();
    let todayDate = MedicineLib.timestampToISODate(now);
    MedicineLib.getDailyProgress(medicines, medicineRecords, caller, todayDate, now)
  };
};
