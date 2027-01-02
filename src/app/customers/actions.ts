"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { customerSchema } from "./customer-schema";

export type CustomerFormState = {
  errors?: { name?: string[]; phone?: string[]; notes?: string[] };
  values?: { name: string; phone: string; notes: string };
};

export async function createCustomer(
  _previousState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const user = await requireUser();

  const values = {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  };

  const result = customerSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  await prisma.customer.create({
    data: { ...result.data, businessId: user.businessId },
  });

  revalidatePath("/customers");
  redirect("/customers");
}

export async function updateCustomer(
  customerId: string,
  _previousState: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const user = await requireUser();

  const customer = await prisma.customer.findUnique({
    where: { id: customerId, businessId: user.businessId },
  });

  if (!customer) {
    notFound();
  }

  const values = {
    name: String(formData.get("name") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  };

  const result = customerSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  await prisma.customer.update({
    where: { id: customer.id },
    data: result.data,
  });

  // Every list of orders shows the name of the customer
  revalidatePath("/");
  revalidatePath("/customers");
  revalidatePath(`/customers/${customer.id}`);
  redirect(`/customers/${customer.id}`);
}
