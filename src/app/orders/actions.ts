"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import type { OrderStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getOrderMissing } from "./order-missing";
import { orderSchema, orderUpdateSchema } from "./order-schema";
import { canMoveOrder } from "./order-status";

export type OrderFormState = {
  errors?: {
    customerId?: string[];
    pickupDate?: string[];
    pickupTime?: string[];
    notes?: string[];
  };
  values?: {
    customerId: string;
    pickupDate: string;
    pickupTime: string;
    notes: string;
  };
};

function readValues(formData: FormData) {
  return {
    customerId: String(formData.get("customerId") ?? ""),
    pickupDate: String(formData.get("pickupDate") ?? ""),
    pickupTime: String(formData.get("pickupTime") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  };
}

export async function createOrder(
  _previousState: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  const user = await requireUser();

  const values = readValues(formData);
  const result = orderSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  // customerId comes from the browser, so check who owns the customer
  const customer = await prisma.customer.findUnique({
    where: { id: result.data.customerId, businessId: user.businessId },
  });

  if (!customer) {
    return { errors: { customerId: ["Escogé el cliente."] }, values };
  }

  const order = await prisma.order.create({
    data: { ...result.data, businessId: user.businessId },
  });

  revalidatePath("/orders");
  redirect(`/orders/${order.id}`);
}

export async function updateOrder(
  orderId: string,
  _previousState: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  const user = await requireUser();

  const order = await prisma.order.findUnique({
    where: { id: orderId, businessId: user.businessId },
  });

  if (!order) {
    notFound();
  }

  const values = readValues(formData);
  const result = orderUpdateSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  const customer = await prisma.customer.findUnique({
    where: { id: result.data.customerId, businessId: user.businessId },
  });

  if (!customer) {
    return { errors: { customerId: ["Escogé el cliente."] }, values };
  }

  await prisma.order.update({
    where: { id: order.id },
    data: result.data,
  });

  revalidatePath("/orders");
  revalidatePath(`/orders/${order.id}`);
  redirect(`/orders/${order.id}`);
}

export async function changeOrderStatus(
  orderId: string,
  from: OrderStatus,
  to: OrderStatus,
) {
  const user = await requireUser();

  const order = await prisma.order.findUnique({
    where: { id: orderId, businessId: user.businessId },
    include: {
      items: {
        include: {
          options: true,
          product: { include: { sizes: { where: { active: true } } } },
        },
      },
    },
  });

  if (!order) {
    notFound();
  }

  const isMovingForward = to === "READY" || to === "DELIVERED";
  const isBlocked =
    isMovingForward &&
    from !== "DELIVERED" &&
    getOrderMissing(order.items).length > 0;

  if (canMoveOrder(from, to) && !isBlocked) {
    // Only if it is still in the status she saw: an old screen must not
    // move back an order that was already delivered somewhere else
    await prisma.order.updateMany({
      where: { id: order.id, status: from },
      data: { status: to },
    });
  }

  revalidatePath("/orders");
  revalidatePath(`/orders/${order.id}`);
}
