import assert from "node:assert/strict";
import { test } from "node:test";
import { isRequestableAppointmentTime } from "./appointment-schedule.ts";

test("weekday requests accept any valid time, not only half-hour slots", () => {
  const monday = new Date(2026, 11, 7, 12);

  assert.equal(isRequestableAppointmentTime(monday, "09:17"), true);
  assert.equal(isRequestableAppointmentTime(monday, "16:01"), true);
  assert.equal(isRequestableAppointmentTime(monday, "23:59"), true);
});

test("Saturday accepts any valid time and Sunday remains unavailable", () => {
  const saturday = new Date(2026, 11, 12, 12);
  const sunday = new Date(2026, 11, 13, 12);

  assert.equal(isRequestableAppointmentTime(saturday, "13:17"), true);
  assert.equal(isRequestableAppointmentTime(sunday, "09:17"), false);
});

test("invalid clock values cannot be submitted", () => {
  const monday = new Date(2026, 11, 7, 12);

  assert.equal(isRequestableAppointmentTime(monday, "24:00"), false);
  assert.equal(isRequestableAppointmentTime(monday, "09:60"), false);
});
