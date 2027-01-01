import { Suspense } from "react";
import { notFound } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import FreshOnVisit from "@/components/fresh-on-visit";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { updateOrder } from "../../actions";
import OrderForm from "../../order-form";

type EditOrderPageProps = { params: Promise<{ id: string }> };

async function EditOrder({ params }: EditOrderPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id, businessId: user.businessId },
  });

  if (!order) {
    notFound();
  }

  const customers = await prisma.customer.findMany({
    where: { businessId: user.businessId },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return (
    <Stack spacing={3}>
      <FreshOnVisit>
        <OrderForm
          action={updateOrder.bind(null, order.id)}
          customers={customers}
          initialValues={{
            customerId: order.customerId,
            // The date is saved at midnight UTC: "2027-01-31T00:00:00.000Z"
            pickupDate: order.pickupDate.toISOString().slice(0, 10),
            pickupTime: order.pickupTime ?? "",
            notes: order.notes ?? "",
          }}
        />
      </FreshOnVisit>
      <ButtonLink href={`/orders/${order.id}`} size="large" fullWidth>
        Volver sin guardar
      </ButtonLink>
    </Stack>
  );
}

export default function EditOrderPage({ params }: EditOrderPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Editar pedido
        </Typography>
        <Suspense fallback="Cargando...">
          <EditOrder params={params} />
        </Suspense>
      </Stack>
    </Container>
  );
}
