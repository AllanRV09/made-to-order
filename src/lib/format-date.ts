// Dates are saved at midnight UTC, so they must be read in UTC too
const dateFormatter = new Intl.DateTimeFormat("es", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

// "sábado, 2 de enero"
export function formatDate(date: Date) {
  return dateFormatter.format(date);
}

// A payment is a real moment, so it is read in the time zone of the business
const momentFormatter = new Intl.DateTimeFormat("es", {
  day: "numeric",
  month: "long",
  timeZone: "America/Costa_Rica",
});

// "2 de enero"
export function formatMoment(date: Date) {
  return momentFormatter.format(date);
}

// "15:00" -> "3:00 p. m."
export function formatTime(time: string) {
  const [hours, minutes] = time.split(":");
  const hour = Number(hours);

  return `${hour % 12 || 12}:${minutes} ${hour < 12 ? "a. m." : "p. m."}`;
}
