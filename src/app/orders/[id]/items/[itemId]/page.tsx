import { Suspense } from "react";
import { notFound } from "next/navigation";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import FreshOnVisit from "@/components/fresh-on-visit";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { deleteItem, updateItem } from "../actions";
import ItemForm from "../item-form";

type EditItemPageProps = { params: Promise<{ id: string; itemId: string }> };

async function EditItem({ params }: EditItemPageProps) {
  const user = await requireUser();
  const { id, itemId } = await params;

  const item = await prisma.orderItem.findUnique({
    where: {
      id: itemId,
      orderId: id,
      order: { businessId: user.businessId },
    },
    include: { product: true, options: true },
  });

  if (!item?.product) {
    notFound();
  }

  const optionIds = item.options.flatMap((option) => option.optionId ?? []);

  // Keep what this item already uses, even if it was deactivated later
  const sizes = await prisma.productSize.findMany({
    where: {
      productId: item.product.id,
      OR: [{ active: true }, { id: item.productSizeId ?? "" }],
    },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const options = await prisma.option.findMany({
    where: {
      businessId: user.businessId,
      OR: [{ active: true }, { id: { in: optionIds } }],
    },
    select: { id: true, name: true, type: true },
    orderBy: { name: "asc" },
  });

  return (
    <Stack spacing={3}>
      <FreshOnVisit>
        <ItemForm
          action={updateItem.bind(null, item.id)}
          products={[
            {
              id: item.product.id,
              name: item.productName,
              optionTypes: item.product.optionTypes,
              sizes,
            },
          ]}
          options={options}
          initialValues={{
            productId: item.product.id,
            productSizeId: item.productSizeId ?? "",
            optionIds,
            quantity: String(item.quantity),
            price: item.price === null ? "" : String(item.price),
            notes: item.notes ?? "",
          }}
          submitLabel="Guardar cambios"
        />
      </FreshOnVisit>
      <ButtonLink href={`/orders/${id}`} size="large" fullWidth>
        Cancelar
      </ButtonLink>
      <form action={deleteItem.bind(null, item.id)}>
        <Button type="submit" color="error" size="large" fullWidth>
          Quitar del pedido
        </Button>
      </form>
    </Stack>
  );
}

export default function EditItemPage({ params }: EditItemPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Editar producto del pedido
        </Typography>
        <Suspense fallback="Cargando...">
          <EditItem params={params} />
        </Suspense>
      </Stack>
    </Container>
  );
}
