export function isRequestableAppointmentTime(date: Date, time: string): boolean {
  const day = date.getDay();
  const isOpenDay = day >= 1 && day <= 6;
  const isValidTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

  return !Number.isNaN(date.getTime()) && isOpenDay && isValidTime;
}
