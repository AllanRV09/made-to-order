"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { sizeSchema } from "./size-schema";

export type SizeFormState = {
  errors?: { name?: string[]; price?: string[] };
  values?: { name: string; price: string };
};

export async function createSize(
  productId: string,
  _previousState: SizeFormState,
  formData: FormData,
): Promise<SizeFormState> {
  const user = await requireUser();

  // productId comes from the browser, so check who owns the product
  const product = await prisma.product.findUnique({
    where: { id: productId, businessId: user.businessId },
  });

  if (!product) {
    notFound();
  }

  const values = {
    name: String(formData.get("name") ?? ""),
    price: String(formData.get("price") ?? ""),
  };

  const result = sizeSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  await prisma.productSize.create({
    data: { ...result.data, productId: product.id },
  });

  revalidatePath("/products");
  revalidatePath(`/products/${product.id}`);

  return {};
}

export async function updateSize(
  sizeId: string,
  _previousState: SizeFormState,
  formData: FormData,
): Promise<SizeFormState> {
  const user = await requireUser();

  // A size has no businessId, so check the owner through its product
  const size = await prisma.productSize.findUnique({
    where: { id: sizeId, product: { businessId: user.businessId } },
  });

  if (!size) {
    notFound();
  }

  const values = {
    name: String(formData.get("name") ?? ""),
    price: String(formData.get("price") ?? ""),
  };

  const result = sizeSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  await prisma.productSize.update({
    where: { id: size.id },
    data: result.data,
  });

  revalidatePath("/products");
  revalidatePath(`/products/${size.productId}`);
  redirect(`/products/${size.productId}`);
}

export async function setSizeActive(sizeId: string, active: boolean) {
  const user = await requireUser();

  const size = await prisma.productSize.findUnique({
    where: { id: sizeId, product: { businessId: user.businessId } },
  });

  if (!size) {
    notFound();
  }

  await prisma.productSize.update({
    where: { id: size.id },
    data: { active },
  });

  revalidatePath("/products");
  revalidatePath(`/products/${size.productId}`);
  redirect(`/products/${size.productId}`);
}
