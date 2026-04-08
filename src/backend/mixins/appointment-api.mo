import List "mo:core/List";
import Time "mo:core/Time";
import AptTypes "../types/appointment";
import AppointmentLib "../lib/appointment";
import MedicineLib "../lib/medicine";

mixin (
  appointments : List.List<AptTypes.Appointment>,
) {
  var nextAppointmentId : Nat = 1;

  public shared ({ caller }) func addAppointment(input : AptTypes.AppointmentInput) : async AptTypes.Appointment {
    let apt = AppointmentLib.addAppointment(appointments, nextAppointmentId, caller, input, Time.now());
    nextAppointmentId += 1;
    apt
  };

  public shared ({ caller }) func updateAppointment(id : Nat, input : AptTypes.AppointmentInput) : async Bool {
    AppointmentLib.updateAppointment(appointments, caller, id, input)
  };

  public shared ({ caller }) func deleteAppointment(id : Nat) : async Bool {
    AppointmentLib.deleteAppointment(appointments, caller, id)
  };

  public shared query ({ caller }) func getAppointments() : async [AptTypes.Appointment] {
    AppointmentLib.getAppointments(appointments, caller)
  };

  public shared query ({ caller }) func getUpcomingAppointments() : async [AptTypes.Appointment] {
    let todayDate = MedicineLib.timestampToISODate(Time.now());
    AppointmentLib.getUpcomingAppointments(appointments, caller, todayDate)
  };
};
