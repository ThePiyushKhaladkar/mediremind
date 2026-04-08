import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Frequency, type Medicine } from "../backend";

function getFrequencyLabel(freq: Frequency): string {
  return freq === Frequency.daily ? "daily" : "weekly";
}

function requestNotificationPermission() {
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }
}

function sendBrowserNotification(title: string, body: string) {
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(title, { body, icon: "/favicon.ico" });
  }
}

export function useReminders(medicines: Medicine[]) {
  const medicinesRef = useRef<Medicine[]>(medicines);

  useEffect(() => {
    medicinesRef.current = medicines;
  }, [medicines]);

  useEffect(() => {
    requestNotificationPermission();

    const checkReminders = () => {
      const now = new Date();
      const currentHour = now.getHours().toString().padStart(2, "0");
      const currentMinute = now.getMinutes().toString().padStart(2, "0");
      const currentTime = `${currentHour}:${currentMinute}`;

      for (const medicine of medicinesRef.current) {
        if (!medicine.isActive) continue;

        const isDue = medicine.scheduledTimes.some((time) => {
          const normalizedTime = time.trim().substring(0, 5);
          return normalizedTime === currentTime;
        });

        if (isDue) {
          const message = `Time to take ${medicine.name} ${medicine.dosage}`;
          const freq = getFrequencyLabel(medicine.frequency);

          toast(`💊 Reminder: ${medicine.name}`, {
            description: `${medicine.dosage} — ${freq} dose`,
            duration: 6000,
          });

          sendBrowserNotification("MediRemind — Medicine Due", message);
        }
      }
    };

    const interval = setInterval(checkReminders, 60_000);

    return () => clearInterval(interval);
  }, []);
}
