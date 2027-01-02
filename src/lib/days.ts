// A day is a text like "2027-01-31". It has no time, so it has no time zone

export function toDay(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(day: string, amount: number) {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + amount);

  return toDay(date);
}

// A month is a text like "2027-01"
export function addMonths(month: string, amount: number) {
  const date = new Date(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + amount);

  return toDay(date).slice(0, 7);
}

// Every day of a month, and how many empty cells go before the 1st in a
// calendar that starts on Monday
export function getMonthGrid(month: string) {
  const firstDay = `${month}-01`;
  const nextMonth = `${addMonths(month, 1)}-01`;
  const days: string[] = [];

  for (let day = firstDay; day < nextMonth; day = addDays(day, 1)) {
    days.push(day);
  }

  // getUTCDay() is 0 on Sunday and 1 on Monday
  const emptyCells = (new Date(firstDay).getUTCDay() + 6) % 7;

  return { days, emptyCells };
}
