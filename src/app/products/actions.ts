"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { productSchema } from "./product-schema";

export type ProductFormState = {
  errors?: { name?: string[] };
  values?: { name: string; optionTypes: string[] };
};

export async function createProduct(
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const user = await requireUser();

  const values = {
    name: String(formData.get("name") ?? ""),
    optionTypes: formData.getAll("optionTypes").map(String),
  };

  const result = productSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  const product = await prisma.product.create({
    data: { ...result.data, businessId: user.businessId },
  });

  revalidatePath("/products");
  redirect(`/products/${product.id}`);
}

export async function updateProduct(
  productId: string,
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const user = await requireUser();

  const product = await prisma.product.findUnique({
    where: { id: productId, businessId: user.businessId },
  });

  if (!product) {
    notFound();
  }

  const values = {
    name: String(formData.get("name") ?? ""),
    optionTypes: formData.getAll("optionTypes").map(String),
  };

  const result = productSchema.safeParse(values);

  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors, values };
  }

  await prisma.product.update({
    where: { id: product.id },
    data: result.data,
  });

  revalidatePath("/products");
  revalidatePath(`/products/${product.id}`);
  redirect(`/products/${product.id}`);
}

export async function setProductActive(productId: string, active: boolean) {
  const user = await requireUser();

  const product = await prisma.product.findUnique({
    where: { id: productId, businessId: user.businessId },
  });

  if (!product) {
    notFound();
  }

  await prisma.product.update({
    where: { id: product.id },
    data: { active },
  });

  revalidatePath("/products");
  revalidatePath(`/products/${product.id}`);
  redirect("/products");
}
