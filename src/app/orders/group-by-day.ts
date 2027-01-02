import { addDays, toDay } from "@/lib/days";

// Splits orders into the sections of the agenda. They must come sorted by day
export function groupByDay<T extends { pickupDate: Date }>(
  orders: T[],
  today: string,
) {
  const late = orders.filter((order) => toDay(order.pickupDate) < today);

  // Today always shows, even when there is nothing to deliver
  const days = new Map<string, T[]>([[today, []]]);

  for (const order of orders) {
    const day = toDay(order.pickupDate);

    if (day >= today) {
      days.set(day, [...(days.get(day) ?? []), order]);
    }
  }

  return { late, days: [...days].map(([day, orders]) => ({ day, orders })) };
}

// "Hoy" and "Mañana", or null for any other day
export function getDayName(day: string, today: string) {
  if (day === today) return "Hoy";
  if (day === addDays(today, 1)) return "Mañana";

  return null;
}
