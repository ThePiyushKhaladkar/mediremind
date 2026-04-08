import List "mo:core/List";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Common "../types/common";
import Types "../types/appointment";

module {
  public func addAppointment(
    appointments : List.List<Types.Appointment>,
    nextId : Nat,
    owner : Common.UserId,
    input : Types.AppointmentInput,
    now : Common.Timestamp,
  ) : Types.Appointment {
    let apt : Types.Appointment = {
      id = nextId;
      owner = owner;
      doctorName = input.doctorName;
      date = input.date;
      time = input.time;
      notes = input.notes;
      createdAt = now;
    };
    appointments.add(apt);
    apt
  };

  public func updateAppointment(
    appointments : List.List<Types.Appointment>,
    owner : Common.UserId,
    id : Nat,
    input : Types.AppointmentInput,
  ) : Bool {
    var found = false;
    appointments.mapInPlace(
      func(apt) {
        if (apt.id == id and Principal.equal(apt.owner, owner)) {
          found := true;
          { apt with
            doctorName = input.doctorName;
            date = input.date;
            time = input.time;
            notes = input.notes;
          }
        } else {
          apt
        }
      }
    );
    found
  };

  public func deleteAppointment(
    appointments : List.List<Types.Appointment>,
    owner : Common.UserId,
    id : Nat,
  ) : Bool {
    var found = false;
    let temp = List.empty<Types.Appointment>();
    appointments.forEach(func(apt) {
      if (apt.id == id and Principal.equal(apt.owner, owner)) {
        found := true;
      } else {
        temp.add(apt)
      }
    });
    if (found) {
      appointments.clear();
      appointments.append(temp);
    };
    found
  };

  public func getAppointments(
    appointments : List.List<Types.Appointment>,
    owner : Common.UserId,
  ) : [Types.Appointment] {
    appointments.filter(func(apt) { Principal.equal(apt.owner, owner) }).toArray()
  };

  public func getUpcomingAppointments(
    appointments : List.List<Types.Appointment>,
    owner : Common.UserId,
    todayDate : Common.ISODate,
  ) : [Types.Appointment] {
    let upcoming = appointments.filter(func(apt) {
      Principal.equal(apt.owner, owner) and apt.date >= todayDate
    }).toArray();
    upcoming.sort(func(a, b) {
      let dateCmp = Text.compare(a.date, b.date);
      if (dateCmp != #equal) { dateCmp } else { Text.compare(a.time, b.time) }
    })
  };

  public func getAppointmentHistory(
    appointments : List.List<Types.Appointment>,
    owner : Common.UserId,
    fromDate : Common.ISODate,
    toDate : Common.ISODate,
  ) : [Types.Appointment] {
    appointments.filter(func(apt) {
      Principal.equal(apt.owner, owner) and apt.date >= fromDate and apt.date <= toDate
    }).toArray()
  };
};
