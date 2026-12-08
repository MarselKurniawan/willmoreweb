import assert from "node:assert/strict";
import { test } from "node:test";
import { getAppointmentTimeOptions, isAvailableAppointmentTime } from "./appointment-schedule.ts";

const hours = {
  weekdays: { opensAt: "09:00", closesAt: "16:00" },
  saturday: { opensAt: "09:00", closesAt: "13:00" },
};

test("weekday appointments are available from 09:00 through 16:00", () => {
  const monday = new Date(2026, 11, 7, 12);
  const options = getAppointmentTimeOptions(monday, hours);

  assert.equal(options[0], "09:00");
  assert.equal(options.at(-1), "16:00");
  assert.equal(options.length, 15);
  assert.equal(isAvailableAppointmentTime(monday, "16:00", hours), true);
  assert.equal(isAvailableAppointmentTime(monday, "16:30", hours), false);
});

test("Saturday appointments are available from 09:00 through 13:00", () => {
  const saturday = new Date(2026, 11, 12, 12);
  const options = getAppointmentTimeOptions(saturday, hours);

  assert.equal(options[0], "09:00");
  assert.equal(options.at(-1), "13:00");
  assert.equal(options.length, 9);
  assert.equal(isAvailableAppointmentTime(saturday, "13:30", hours), false);
});

test("Sunday appointments are unavailable", () => {
  const sunday = new Date(2026, 11, 13, 12);

  assert.deepEqual(getAppointmentTimeOptions(sunday, hours), []);
  assert.equal(isAvailableAppointmentTime(sunday, "09:00", hours), false);
});
