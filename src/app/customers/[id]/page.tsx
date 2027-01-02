import OrderList from "@/app/orders/order-list";
import { orderListInclude } from "@/app/orders/order-list-data";
import ButtonLink from "@/components/button-link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type CustomerPageProps = { params: Promise<{ id: string }> };

async function CustomerDetail({ params }: CustomerPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const customer = await prisma.customer.findUnique({
    where: { id, businessId: user.businessId },
    include: {
      orders: {
        include: orderListInclude,
        orderBy: { pickupDate: "desc" },
      },
    },
  });

  if (!customer) {
    notFound();
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        {customer.name}
      </Typography>
      <Typography variant="body2">
        {customer.phone ?? "Sin teléfono"}
      </Typography>
      <Typography variant="body2">{customer.notes ?? "Sin notas"}</Typography>
      <ButtonLink
        href={`/customers/${customer.id}/edit`}
        size="large"
        fullWidth
      >
        Editar cliente
      </ButtonLink>
      <div>
        <Typography variant="h6" component="h2">
          Pedidos
        </Typography>
        {customer.orders.length === 0 ? (
          <Typography sx={{ color: "text.secondary" }}>
            Todavía no tiene pedidos.
          </Typography>
        ) : (
          <OrderList orders={customer.orders} showCustomer={false} />
        )}
      </div>
    </Stack>
  );
}

export default function CustomerPage({ params }: CustomerPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Suspense fallback="Cargando...">
          <CustomerDetail params={params} />
        </Suspense>
        <ButtonLink href="/customers" size="large" fullWidth>
          Volver
        </ButtonLink>
      </Stack>
    </Container>
  );
}
