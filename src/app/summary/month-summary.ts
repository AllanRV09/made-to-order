import { getOrderBalance } from "../orders/order-balance";

type SoldOrder = {
  items: {
    productId: string | null;
    productName: string;
    price: number | null;
  }[];
  payments: { amount: number }[];
};

// Money of a group of orders. A payment counts with its order, no matter when
// it was made, so sold is always paid + pending
export function getSales(orders: SoldOrder[]) {
  let sold = 0;
  let pending = 0;

  for (const order of orders) {
    const { total, balance } = getOrderBalance(order.items, order.payments);

    sold += total;
    // What one customer paid in excess does not lower what another one owes
    pending += Math.max(balance, 0);
  }

  return { count: orders.length, sold, paid: sold - pending, pending };
}

// The products that appear in more orders. 12 cupcakes in one order count once
export function getTopProducts(orders: SoldOrder[], limit = 5) {
  const products = new Map<string, { name: string; count: number }>();

  for (const order of orders) {
    // By id, so a product that changed its name is still one product
    const names = new Map(
      order.items.map((item) => [
        item.productId ?? item.productName,
        item.productName,
      ]),
    );

    for (const [key, name] of names) {
      products.set(key, { name, count: (products.get(key)?.count ?? 0) + 1 });
    }
  }

  return [...products.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit);
}
