import { Suspense } from "react";
import { notFound } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import { formatDate, formatTime } from "@/lib/format-date";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { orderStatusLabels } from "../order-status-labels";

type OrderPageProps = { params: Promise<{ id: string }> };

async function OrderDetail({ params }: OrderPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id, businessId: user.businessId },
    include: { customer: true },
  });

  if (!order) {
    notFound();
  }

  return (
    <Stack spacing={1}>
      <Typography variant="h4" component="h1">
        {order.customer.name}
      </Typography>
      <Typography variant="h6" component="p">
        {formatDate(order.pickupDate)}
        {order.pickupTime && `, ${formatTime(order.pickupTime)}`}
      </Typography>
      <Typography sx={{ color: "text.secondary" }}>
        {orderStatusLabels[order.status]}
      </Typography>
      {order.notes && (
        <Typography sx={{ whiteSpace: "pre-line" }}>{order.notes}</Typography>
      )}
    </Stack>
  );
}

export default function OrderPage({ params }: OrderPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Suspense fallback="Cargando...">
          <OrderDetail params={params} />
        </Suspense>
        <ButtonLink href="/orders" size="large" fullWidth>
          Ver todos los pedidos
        </ButtonLink>
      </Stack>
    </Container>
  );
}
