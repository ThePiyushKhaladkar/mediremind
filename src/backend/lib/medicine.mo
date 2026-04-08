import List "mo:core/List";
import Int "mo:core/Int";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Common "../types/common";
import Types "../types/medicine";

module {
  // Convert nanosecond timestamp to ISODate "YYYY-MM-DD"
  public func timestampToISODate(ns : Common.Timestamp) : Common.ISODate {
    let secs : Int = ns / 1_000_000_000;
    let days : Int = secs / 86400;
    // Gregorian calendar from epoch days (civil_from_days algorithm)
    let z : Int = days + 719468;
    // Floor division for negative values
    let era : Int = if (z >= 0) z / 146097 else (z - 146096) / 146097;
    let doe : Int = z - era * 146097;
    let yoe : Int = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y : Int = yoe + era * 400;
    let doy : Int = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp : Int = (5 * doy + 2) / 153;
    let d : Int = doy - (153 * mp + 2) / 5 + 1;
    let m : Int = mp + (if (mp < 10) 3 else -9);
    let yr : Int = y + (if (m <= 2) 1 else 0);
    let pad2 = func(n : Int) : Text {
      if (n < 10) "0" # n.toText() else n.toText()
    };
    yr.toText() # "-" # pad2(m) # "-" # pad2(d)
  };

  // Parse "YYYY-MM-DD" to epoch days (days since 1970-01-01)
  public func parseDateToDays(isoDate : Common.ISODate) : ?Int {
    let parts = isoDate.split(#char '-').toArray();
    if (parts.size() != 3) { return null };
    let y = switch (Int.fromText(parts[0])) { case (?v) v; case null { return null } };
    let m = switch (Int.fromText(parts[1])) { case (?v) v; case null { return null } };
    let d = switch (Int.fromText(parts[2])) { case (?v) v; case null { return null } };
    // days_from_civil algorithm (inverse of civil_from_days)
    let adjY = if (m <= 2) y - 1 else y;
    let era : Int = if (adjY >= 0) adjY / 400 else (adjY - 399) / 400;
    let yoe : Int = adjY - era * 400;
    let doy : Int = (153 * (m + (if (m > 2) -3 else 9)) + 2) / 5 + d - 1;
    let doe : Int = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    ?(era * 146097 + doe - 719468)
  };

  public func addMedicine(
    medicines : List.List<Types.Medicine>,
    nextId : Nat,
    owner : Common.UserId,
    input : Types.MedicineInput,
    now : Common.Timestamp,
  ) : Types.Medicine {
    let med : Types.Medicine = {
      id = nextId;
      owner = owner;
      name = input.name;
      dosage = input.dosage;
      frequency = input.frequency;
      scheduledTimes = input.scheduledTimes;
      createdAt = now;
      isActive = true;
    };
    medicines.add(med);
    med
  };

  public func updateMedicine(
    medicines : List.List<Types.Medicine>,
    owner : Common.UserId,
    id : Nat,
    input : Types.MedicineInput,
  ) : Bool {
    var found = false;
    medicines.mapInPlace(
      func(med) {
        if (med.id == id and Principal.equal(med.owner, owner)) {
          found := true;
          { med with
            name = input.name;
            dosage = input.dosage;
            frequency = input.frequency;
            scheduledTimes = input.scheduledTimes;
          }
        } else {
          med
        }
      }
    );
    found
  };

  public func deleteMedicine(
    medicines : List.List<Types.Medicine>,
    owner : Common.UserId,
    id : Nat,
  ) : Bool {
    var found = false;
    medicines.mapInPlace(
      func(med) {
        if (med.id == id and Principal.equal(med.owner, owner) and med.isActive) {
          found := true;
          { med with isActive = false }
        } else {
          med
        }
      }
    );
    found
  };

  public func getMedicines(
    medicines : List.List<Types.Medicine>,
    owner : Common.UserId,
  ) : [Types.Medicine] {
    medicines.filter(func(med) { Principal.equal(med.owner, owner) and med.isActive }).toArray()
  };

  public func recordMedicineTaken(
    records : List.List<Types.MedicineRecord>,
    medicines : List.List<Types.Medicine>,
    owner : Common.UserId,
    medicineId : Nat,
    takenAt : Common.Timestamp,
  ) : Bool {
    let med = medicines.find(func(m) {
      m.id == medicineId and Principal.equal(m.owner, owner) and m.isActive
    });
    switch (med) {
      case null { false };
      case (?_) {
        records.add({
          medicineId = medicineId;
          owner = owner;
          takenAt = takenAt;
        });
        true
      };
    }
  };

  public func getDailyProgress(
    medicines : List.List<Types.Medicine>,
    records : List.List<Types.MedicineRecord>,
    owner : Common.UserId,
    todayDate : Common.ISODate,
    _nowNs : Common.Timestamp,
  ) : Types.DailyProgress {
    let myMeds = medicines.filter(func(m) { Principal.equal(m.owner, owner) and m.isActive });
    let total = myMeds.size();

    let takenToday = records.filter(func(r) {
      Principal.equal(r.owner, owner) and timestampToISODate(r.takenAt) == todayDate
    });

    var takenCount = 0;
    myMeds.forEach(func(med) {
      switch (takenToday.find(func(r) { r.medicineId == med.id })) {
        case (?_) { takenCount += 1 };
        case null {};
      }
    });

    { taken = takenCount; total = total }
  };

  public func getMedicineHistory(
    records : List.List<Types.MedicineRecord>,
    medicines : List.List<Types.Medicine>,
    owner : Common.UserId,
    fromDate : Common.ISODate,
    toDate : Common.ISODate,
  ) : [(Types.Medicine, Common.Timestamp)] {
    let filtered = records.filter(func(r) {
      let dateStr = timestampToISODate(r.takenAt);
      Principal.equal(r.owner, owner) and dateStr >= fromDate and dateStr <= toDate
    });

    let result = List.empty<(Types.Medicine, Common.Timestamp)>();
    filtered.forEach(func(r) {
      switch (medicines.find(func(m) { m.id == r.medicineId })) {
        case (?m) { result.add((m, r.takenAt)) };
        case null {};
      }
    });
    result.toArray()
  };

  public func getWeeklyAdherence(
    medicines : List.List<Types.Medicine>,
    records : List.List<Types.MedicineRecord>,
    owner : Common.UserId,
    weekDates : [Common.ISODate],
  ) : [Types.WeeklyAdherenceDay] {
    let myMeds = medicines.filter(func(m) { Principal.equal(m.owner, owner) and m.isActive });
    let myRecords = records.filter(func(r) { Principal.equal(r.owner, owner) });

    weekDates.map<Common.ISODate, Types.WeeklyAdherenceDay>(func(date) {
      let scheduled = myMeds.size();
      var takenCount = 0;
      myMeds.forEach(func(med) {
        switch (myRecords.find(func(r) {
          r.medicineId == med.id and timestampToISODate(r.takenAt) == date
        })) {
          case (?_) { takenCount += 1 };
          case null {};
        }
      });
      { date = date; taken = takenCount; scheduled = scheduled }
    })
  };

  public func getCurrentStreak(
    medicines : List.List<Types.Medicine>,
    records : List.List<Types.MedicineRecord>,
    owner : Common.UserId,
    todayDate : Common.ISODate,
  ) : Nat {
    let myMeds = medicines.filter(func(m) { Principal.equal(m.owner, owner) and m.isActive });
    if (myMeds.size() == 0) { return 0 };

    let myRecords = records.filter(func(r) { Principal.equal(r.owner, owner) });

    let allTakenOnDate = func(date : Common.ISODate) : Bool {
      myMeds.all(func(med) {
        switch (myRecords.find(func(r) {
          r.medicineId == med.id and timestampToISODate(r.takenAt) == date
        })) {
          case (?_) { true };
          case null { false };
        }
      })
    };

    switch (parseDateToDays(todayDate)) {
      case null { 0 };
      case (?baseDays) {
        var streak = 0;
        var dayOffset = 0;
        var keepCounting = true;
        while (keepCounting) {
          let checkDate = timestampToISODate((baseDays - dayOffset) * 86400 * 1_000_000_000);
          if (allTakenOnDate(checkDate)) {
            streak += 1;
            dayOffset += 1;
          } else {
            keepCounting := false;
          };
          if (dayOffset > 365) { keepCounting := false };
        };
        streak
      };
    }
  };
};
