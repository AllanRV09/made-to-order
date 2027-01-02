import type { Prisma } from "@/generated/prisma/client";

// What every list of orders needs to show a row
export const orderListInclude = {
  customer: true,
  items: {
    include: {
      options: true,
      product: { include: { sizes: { where: { active: true } } } },
    },
    orderBy: { id: "asc" },
  },
  payments: true,
} satisfies Prisma.OrderInclude;

export type ListedOrder = Prisma.OrderGetPayload<{
  include: typeof orderListInclude;
}>;

// By day and time. Orders without a time go last
export const orderListOrderBy = [
  { pickupDate: "asc" },
  { pickupTime: { sort: "asc", nulls: "last" } },
] satisfies Prisma.OrderOrderByWithRelationInput[];
