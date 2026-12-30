"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { optionSchema } from "./option-schema";

export type OptionFormState = {
  errors?: { type?: string[]; name?: string[]; extraPrice?: string[] };
  values?: { type: string; name: string; extraPrice: string };
};

export async function createOption(
  _previousState: OptionFormState,
  formData: FormData,
): Promise<OptionFormState> {
  const user = await requireUser();

  const values = {
    type: String(formData.get("type") ?? ""),
    name: String(formData.get("name") ?? ""),
    extraPrice: String(formData.get("extraPrice") ?? ""),
  };

  const result = optionSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  await prisma.option.create({
    data: { ...result.data, businessId: user.businessId },
  });

  revalidatePath("/options");
  redirect("/options");
}

export async function updateOption(
  optionId: string,
  _previousState: OptionFormState,
  formData: FormData,
): Promise<OptionFormState> {
  const user = await requireUser();

  const option = await prisma.option.findUnique({
    where: { id: optionId, businessId: user.businessId },
  });

  if (!option) {
    notFound();
  }

  const values = {
    type: String(formData.get("type") ?? ""),
    name: String(formData.get("name") ?? ""),
    extraPrice: String(formData.get("extraPrice") ?? ""),
  };

  const result = optionSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  await prisma.option.update({
    where: { id: option.id },
    data: result.data,
  });

  revalidatePath("/options");
  redirect("/options");
}

export async function setOptionActive(optionId: string, active: boolean) {
  const user = await requireUser();

  const option = await prisma.option.findUnique({
    where: { id: optionId, businessId: user.businessId },
  });

  if (!option) {
    notFound();
  }

  await prisma.option.update({
    where: { id: option.id },
    data: { active },
  });

  revalidatePath("/options");
  redirect("/options");
}
