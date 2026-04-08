import List "mo:core/List";
import MedTypes "types/medicine";
import AptTypes "types/appointment";
import MedicineApi "mixins/medicine-api";
import AppointmentApi "mixins/appointment-api";
import HistoryApi "mixins/history-api";

actor {
  let medicines = List.empty<MedTypes.Medicine>();
  let medicineRecords = List.empty<MedTypes.MedicineRecord>();

  let appointments = List.empty<AptTypes.Appointment>();

  include MedicineApi(medicines, medicineRecords);
  include AppointmentApi(appointments);
  include HistoryApi(medicines, medicineRecords, appointments);
};
