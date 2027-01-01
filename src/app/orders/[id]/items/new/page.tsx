import { Suspense } from "react";
import { notFound } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import FreshOnVisit from "@/components/fresh-on-visit";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { createItem } from "../actions";
import ItemForm from "../item-form";

type NewItemPageProps = { params: Promise<{ id: string }> };

async function NewItem({ params }: NewItemPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id, businessId: user.businessId },
  });

  if (!order) {
    notFound();
  }

  const products = await prisma.product.findMany({
    where: { businessId: user.businessId, active: true },
    select: {
      id: true,
      name: true,
      optionTypes: true,
      sizes: {
        where: { active: true },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      },
    },
    orderBy: { name: "asc" },
  });

  const options = await prisma.option.findMany({
    where: { businessId: user.businessId, active: true },
    select: { id: true, name: true, type: true },
    orderBy: { name: "asc" },
  });

  return (
    <Stack spacing={3}>
      <FreshOnVisit>
        <ItemForm
          action={createItem.bind(null, order.id)}
          products={products}
          options={options}
          submitLabel="Agregar al pedido"
        />
      </FreshOnVisit>
      <ButtonLink href={`/orders/${order.id}`} size="large" fullWidth>
        Cancelar
      </ButtonLink>
    </Stack>
  );
}

export default function NewItemPage({ params }: NewItemPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Agregar producto
        </Typography>
        <Suspense fallback="Cargando...">
          <NewItem params={params} />
        </Suspense>
      </Stack>
    </Container>
  );
}
