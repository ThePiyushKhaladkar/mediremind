import Common "common";

module {
  public type Frequency = { #daily; #weekly };

  public type Medicine = {
    id : Nat;
    owner : Common.UserId;
    name : Text;
    dosage : Text;
    frequency : Frequency;
    scheduledTimes : [Common.HHMMTime]; // ["08:00", "20:00"]
    createdAt : Common.Timestamp;
    isActive : Bool;
  };

  public type MedicineRecord = {
    medicineId : Nat;
    owner : Common.UserId;
    takenAt : Common.Timestamp;
  };

  // Shared API types (no mutable fields)
  public type MedicineInput = {
    name : Text;
    dosage : Text;
    frequency : Frequency;
    scheduledTimes : [Common.HHMMTime];
  };

  public type DailyProgress = {
    taken : Nat;
    total : Nat;
  };

  public type WeeklyAdherenceDay = {
    date : Common.ISODate;
    taken : Nat;
    scheduled : Nat;
  };
};
