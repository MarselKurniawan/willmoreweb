export type AppointmentHours = {
  weekdays: { opensAt: string; closesAt: string };
  saturday: { opensAt: string; closesAt: string };
};

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":");
  return Number(hours) * 60 + Number(minutes);
};

export function getAppointmentTimeOptions(date: Date, hours: AppointmentHours): string[] {
  const day = date.getDay();
  const range = day === 6 ? hours.saturday : day >= 1 && day <= 5 ? hours.weekdays : undefined;
  if (!range || Number.isNaN(date.getTime())) return [];

  const start = toMinutes(range.opensAt);
  const end = toMinutes(range.closesAt);
  const options: string[] = [];

  for (let minute = start; minute <= end; minute += 30) {
    const hour = Math.floor(minute / 60)
      .toString()
      .padStart(2, "0");
    const remainder = (minute % 60).toString().padStart(2, "0");
    options.push(`${hour}:${remainder}`);
  }

  return options;
}

export function isAvailableAppointmentTime(
  date: Date,
  time: string,
  hours: AppointmentHours,
): boolean {
  return getAppointmentTimeOptions(date, hours).includes(time);
}
