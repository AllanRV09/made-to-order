"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { orderSchema } from "./order-schema";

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

export async function createOrder(
  _previousState: OrderFormState,
  formData: FormData,
): Promise<OrderFormState> {
  const user = await requireUser();

  const values = {
    customerId: String(formData.get("customerId") ?? ""),
    pickupDate: String(formData.get("pickupDate") ?? ""),
    pickupTime: String(formData.get("pickupTime") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  };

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
