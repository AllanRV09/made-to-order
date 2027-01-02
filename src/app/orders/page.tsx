import { Suspense } from "react";
import Container from "@mui/material/Container";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import ListItemLink from "@/components/list-item-link";
import { formatDate, formatTime } from "@/lib/format-date";
import { formatMoney } from "@/lib/format-money";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getOrderBalance } from "./order-balance";
import { getOrderMissing } from "./order-missing";
import { orderStatusLabels } from "./order-status-labels";

async function OrderList() {
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: {
      businessId: user.businessId,
      status: { notIn: ["DELIVERED", "CANCELLED"] },
    },
    include: {
      customer: true,
      items: {
        include: {
          options: true,
          product: { include: { sizes: { where: { active: true } } } },
        },
      },
      payments: true,
    },
    orderBy: [
      { pickupDate: "asc" },
      { pickupTime: { sort: "asc", nulls: "last" } },
    ],
  });

  return orders.length === 0 ? (
    <Typography>No hay pedidos por entregar.</Typography>
  ) : (
    <List>
      {orders.map((order) => {
        const { balance } = getOrderBalance(order.items, order.payments);

        return (
          <ListItem key={order.id} divider disablePadding>
            <ListItemLink href={`/orders/${order.id}`}>
              <ListItemText
                primary={order.customer.name}
                secondary={
                  order.pickupTime
                    ? `${formatDate(order.pickupDate)}, ${formatTime(order.pickupTime)}`
                    : formatDate(order.pickupDate)
                }
              />
              <Typography
                variant="body2"
                sx={{
                  flexShrink: 0,
                  color: "text.secondary",
                  textAlign: "right",
                  whiteSpace: "pre-line",
                }}
              >
                {getOrderMissing(order.items).length > 0
                  ? "Incompleto"
                  : orderStatusLabels[order.status]}
                {balance > 0 && `\nDebe ${formatMoney(balance)}`}
              </Typography>
            </ListItemLink>
          </ListItem>
        );
      })}
    </List>
  );
}

export default function OrdersPage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Pedidos por entregar
        </Typography>
        <ButtonLink
          href="/orders/new"
          variant="contained"
          size="large"
          fullWidth
        >
          Nuevo pedido
        </ButtonLink>
        <Suspense fallback="Cargando...">
          <OrderList />
        </Suspense>
      </Stack>
    </Container>
  );
}
