import { Suspense } from "react";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import FreshOnVisit from "@/components/fresh-on-visit";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { today } from "@/lib/today";
import { createOrder } from "../actions";
import OrderForm from "../order-form";

async function NewOrder() {
  const user = await requireUser();

  const customers = await prisma.customer.findMany({
    where: { businessId: user.businessId },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <FreshOnVisit>
      <OrderForm action={createOrder} customers={customers} minDate={today()} />
    </FreshOnVisit>
  );
}

export default function NewOrderPage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Nuevo pedido
        </Typography>
        <ButtonLink href="/customers/new" size="large" fullWidth>
          ¿Es un cliente nuevo? Agregalo primero
        </ButtonLink>
        <Suspense fallback="Cargando...">
          <NewOrder />
        </Suspense>
        <ButtonLink href="/orders" size="large" fullWidth>
          Cancelar
        </ButtonLink>
      </Stack>
    </Container>
  );
}
