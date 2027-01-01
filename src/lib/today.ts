const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Costa_Rica",
});

// Today in Costa Rica as "2027-01-31", even if the server runs in UTC
export function today() {
  return formatter.format(new Date());
}
