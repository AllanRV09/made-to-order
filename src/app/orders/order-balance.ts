import { getOrderTotal } from "./order-total";

// How much was paid and how much is left. A negative balance means that the
// customer paid too much, for example after removing an item
export function getOrderBalance(
  items: { price: number | null }[],
  payments: { amount: number }[],
) {
  const total = getOrderTotal(items);
  const paid = payments.reduce((sum, payment) => sum + payment.amount, 0);

  return { total, paid, balance: total - paid };
}

// Half of the total as a deposit, and everything that is left after that
export function getSuggestedPayment(total: number, paid: number) {
  return paid === 0 ? Math.ceil(total / 2) : total - paid;
}
