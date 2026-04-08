import Common "common";

module {
  public type Appointment = {
    id : Nat;
    owner : Common.UserId;
    doctorName : Text;
    date : Common.ISODate;     // "YYYY-MM-DD"
    time : Common.HHMMTime;    // "HH:MM"
    notes : Text;
    createdAt : Common.Timestamp;
  };

  public type AppointmentInput = {
    doctorName : Text;
    date : Common.ISODate;
    time : Common.HHMMTime;
    notes : Text;
  };
};
