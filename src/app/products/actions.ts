"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { productSchema } from "./product-schema";

export type ProductFormState = {
  errors?: { name?: string[] };
  values?: { name: string };
};

export async function createProduct(
  _previousState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  const user = await requireUser();

  const values = {
    name: String(formData.get("name") ?? ""),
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
