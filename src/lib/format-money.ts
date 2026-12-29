const formatter = new Intl.NumberFormat("es-CO");

// Amounts are whole colones: 10000 -> "₡10.000"
export function formatMoney(amount: number) {
  return `₡${formatter.format(amount)}`;
}
