// An item without a price yet counts as 0
export function getOrderTotal(items: { price: number | null }[]) {
  return items.reduce((total, item) => total + (item.price ?? 0), 0);
}
