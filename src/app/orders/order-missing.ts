import type { OptionType } from "@/generated/prisma/enums";

type Item = {
  productName: string;
  sizeName: string | null;
  price: number | null;
  options: { type: OptionType }[];
  product: { optionTypes: OptionType[]; sizes: unknown[] } | null;
};

function getItemMissing(item: Item) {
  const missing: string[] = [];

  if (item.product?.sizes.length && !item.sizeName) {
    missing.push("el tamaño");
  }

  // Filling and frosting are optional, but the cake always has a flavor
  if (
    item.product?.optionTypes.includes("FLAVOR") &&
    !item.options.some((option) => option.type === "FLAVOR")
  ) {
    missing.push("el sabor del pan");
  }

  if (item.price === null) {
    missing.push("el precio");
  }

  return missing;
}

// What is still missing in an order, ready to show. Empty if it is complete
export function getOrderMissing(items: Item[]) {
  if (items.length === 0) {
    return ["Falta agregar qué lleva."];
  }

  return items.flatMap((item) => {
    const missing = getItemMissing(item);

    return missing.length > 0
      ? [`${item.productName}: falta ${missing.join(", ")}.`]
      : [];
  });
}
