"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { formatMoney } from "@/lib/format-money";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getOrderBalance } from "../../order-balance";
import { paymentSchema } from "./payment-schema";

export type PaymentFormState = {
  errors?: { amount?: string[]; method?: string[] };
  values?: { amount: string; method: string };
};

export async function createPayment(
  orderId: string,
  _previousState: PaymentFormState,
  formData: FormData,
): Promise<PaymentFormState> {
  const user = await requireUser();

  const order = await prisma.order.findUnique({
    where: { id: orderId, businessId: user.businessId },
    include: { items: true, payments: true },
  });

  if (!order) {
    notFound();
  }

  const values = {
    amount: String(formData.get("amount") ?? ""),
    method: String(formData.get("method") ?? ""),
  };

  const result = paymentSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  // Use the balance from the database, never one sent by the browser
  const { balance } = getOrderBalance(order.items, order.payments);

  if (result.data.amount > balance) {
    const message =
      balance > 0
        ? `Solo debe ${formatMoney(balance)}.`
        : "Este pedido no debe nada.";

    return { errors: { amount: [message] }, values };
  }

  await prisma.payment.create({
    data: { ...result.data, orderId: order.id },
  });

  revalidatePath("/orders");
  revalidatePath(`/orders/${order.id}`);
  redirect(`/orders/${order.id}`);
}

export async function deletePayment(paymentId: string) {
  const user = await requireUser();

  // A payment has no businessId, so check the owner through its order
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId, order: { businessId: user.businessId } },
  });

  if (!payment) {
    notFound();
  }

  await prisma.payment.delete({ where: { id: payment.id } });

  revalidatePath("/orders");
  revalidatePath(`/orders/${payment.orderId}`);
}
