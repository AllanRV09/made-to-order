"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import type { OptionType } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { itemSchema } from "./item-schema";

export type ItemFormState = {
  errors?: {
    productId?: string[];
    quantity?: string[];
    price?: string[];
    notes?: string[];
  };
  values?: {
    productId: string;
    productSizeId: string;
    optionIds: string[];
    quantity: string;
    price: string;
    notes: string;
  };
};

function readValues(formData: FormData) {
  return {
    productId: String(formData.get("productId") ?? ""),
    productSizeId: String(formData.get("productSizeId") ?? ""),
    optionIds: formData.getAll("optionIds").map(String).filter(Boolean),
    quantity: String(formData.get("quantity") ?? ""),
    price: String(formData.get("price") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  };
}

// Ids come from the browser: keep only what belongs to this product and
// business, and copy the names so old orders survive catalog changes
async function readChoices(
  values: { productSizeId: string; optionIds: string[] },
  product: { id: string; businessId: string; optionTypes: OptionType[] },
) {
  const size = values.productSizeId
    ? await prisma.productSize.findUnique({
        where: { id: values.productSizeId, productId: product.id },
      })
    : null;

  const options = await prisma.option.findMany({
    where: {
      id: { in: values.optionIds },
      businessId: product.businessId,
      type: { in: product.optionTypes },
    },
  });

  return {
    productSizeId: size?.id ?? null,
    sizeName: size?.name ?? null,
    options: options.map((option) => ({
      optionId: option.id,
      type: option.type,
      name: option.name,
    })),
  };
}

export async function createItem(
  orderId: string,
  _previousState: ItemFormState,
  formData: FormData,
): Promise<ItemFormState> {
  const user = await requireUser();

  const order = await prisma.order.findUnique({
    where: { id: orderId, businessId: user.businessId },
  });

  if (!order) {
    notFound();
  }

  const values = readValues(formData);

  const product = await prisma.product.findUnique({
    where: { id: values.productId, businessId: user.businessId },
  });

  if (!product) {
    return { errors: { productId: ["Escogé el producto."] }, values };
  }

  const result = itemSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  const { options, ...size } = await readChoices(values, product);

  await prisma.orderItem.create({
    data: {
      ...result.data,
      ...size,
      orderId: order.id,
      productId: product.id,
      productName: product.name,
      options: { create: options },
    },
  });

  revalidatePath(`/orders/${order.id}`);
  redirect(`/orders/${order.id}`);
}

export async function updateItem(
  itemId: string,
  _previousState: ItemFormState,
  formData: FormData,
): Promise<ItemFormState> {
  const user = await requireUser();

  // An item has no businessId, so check the owner through its order
  const item = await prisma.orderItem.findUnique({
    where: { id: itemId, order: { businessId: user.businessId } },
    include: { product: true },
  });

  if (!item?.product) {
    notFound();
  }

  const values = readValues(formData);
  const result = itemSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  const { options, ...size } = await readChoices(values, item.product);

  await prisma.orderItem.update({
    where: { id: item.id },
    data: {
      ...result.data,
      ...size,
      options: { deleteMany: {}, create: options },
    },
  });

  revalidatePath(`/orders/${item.orderId}`);
  redirect(`/orders/${item.orderId}`);
}

export async function deleteItem(itemId: string) {
  const user = await requireUser();

  const item = await prisma.orderItem.findUnique({
    where: { id: itemId, order: { businessId: user.businessId } },
  });

  if (!item) {
    notFound();
  }

  await prisma.orderItem.delete({ where: { id: item.id } });

  revalidatePath(`/orders/${item.orderId}`);
  redirect(`/orders/${item.orderId}`);
}
