import { Suspense } from "react";
import { notFound } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import FreshOnVisit from "@/components/fresh-on-visit";
import { formatMoney } from "@/lib/format-money";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getOrderBalance, getSuggestedPayment } from "../../../order-balance";
import { createPayment } from "../actions";
import PaymentForm from "../payment-form";

type NewPaymentPageProps = { params: Promise<{ id: string }> };

async function NewPayment({ params }: NewPaymentPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id, businessId: user.businessId },
    include: { customer: true, items: true, payments: true },
  });

  if (!order) {
    notFound();
  }

  const { total, paid, balance } = getOrderBalance(order.items, order.payments);

  return (
    <Stack spacing={3}>
      <Typography>
        {balance > 0
          ? `${order.customer.name} debe ${formatMoney(balance)}.`
          : "Este pedido no debe nada."}
      </Typography>
      {balance > 0 && (
        <FreshOnVisit>
          <PaymentForm
            action={createPayment.bind(null, order.id)}
            suggestedAmount={getSuggestedPayment(total, paid)}
          />
        </FreshOnVisit>
      )}
      <ButtonLink href={`/orders/${order.id}`} size="large" fullWidth>
        Volver al pedido
      </ButtonLink>
    </Stack>
  );
}

export default function NewPaymentPage({ params }: NewPaymentPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Registrar pago
        </Typography>
        <Suspense fallback="Cargando...">
          <NewPayment params={params} />
        </Suspense>
      </Stack>
    </Container>
  );
}
