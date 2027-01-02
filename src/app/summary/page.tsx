import { Suspense } from "react";
import Container from "@mui/material/Container";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { z } from "zod";
import ButtonLink from "@/components/button-link";
import { addMonths, toDay } from "@/lib/days";
import { formatMonth } from "@/lib/format-date";
import { formatMoney } from "@/lib/format-money";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { today } from "@/lib/today";
import { getOrderBalance } from "../orders/order-balance";
import OrderList from "../orders/order-list";
import { orderListInclude, orderListOrderBy } from "../orders/order-list-data";
import { getSales, getTopProducts } from "./month-summary";

type SummaryPageProps = {
  searchParams: Promise<{ month?: string | string[] }>;
};

function countOrders(count: number) {
  return `${count} ${count === 1 ? "pedido" : "pedidos"}`;
}

async function MonthSummary({ searchParams }: SummaryPageProps) {
  const user = await requireUser();
  const { month: requestedMonth } = await searchParams;

  // Anyone can change the address, so fall back to this month
  const month = z
    .string()
    .regex(/^20\d\d-(0[1-9]|1[0-2])$/)
    .catch(today().slice(0, 7))
    .parse(requestedMonth);
  const previousMonth = addMonths(month, -1);

  // A sale counts when it is delivered, in the month of its pickup date
  const orders = await prisma.order.findMany({
    where: {
      businessId: user.businessId,
      status: "DELIVERED",
      pickupDate: {
        gte: new Date(`${previousMonth}-01`),
        lt: new Date(`${addMonths(month, 1)}-01`),
      },
    },
    include: { items: true, payments: true },
    orderBy: { pickupDate: "asc" },
  });

  const getOrdersIn = (month: string) =>
    orders.filter((order) => toDay(order.pickupDate).startsWith(month));

  const monthOrders = getOrdersIn(month);
  const sales = getSales(monthOrders);
  const previousSales = getSales(getOrdersIn(previousMonth));
  const topProducts = getTopProducts(monthOrders);

  return (
    <Stack spacing={3}>
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <ButtonLink href={`/summary?month=${previousMonth}`}>
          Anterior
        </ButtonLink>
        <Typography variant="h6" component="h2">
          {formatMonth(month)}
        </Typography>
        <ButtonLink href={`/summary?month=${addMonths(month, 1)}`}>
          Siguiente
        </ButtonLink>
      </Stack>
      <div>
        <Typography>Vendiste</Typography>
        <Typography variant="h4" component="p">
          {formatMoney(sales.sold)}
        </Typography>
        <Typography sx={{ color: "text.secondary" }}>
          {sales.count === 0
            ? "No hay pedidos entregados en este mes."
            : `En ${countOrders(sales.count)} que ya entregaste.`}
        </Typography>
      </div>
      {sales.count > 0 && (
        <List disablePadding>
          <ListItem divider disableGutters>
            <ListItemText primary="De eso, ya te pagaron" />
            <Typography>{formatMoney(sales.paid)}</Typography>
          </ListItem>
          <ListItem divider disableGutters>
            <ListItemText primary="Te falta cobrar" />
            <Typography>{formatMoney(sales.pending)}</Typography>
          </ListItem>
        </List>
      )}
      <Typography sx={{ color: "text.secondary" }}>
        {previousSales.count === 0
          ? `En ${formatMonth(previousMonth)} no hubo ventas.`
          : `En ${formatMonth(previousMonth)} vendiste ${formatMoney(previousSales.sold)} en ${countOrders(previousSales.count)}.`}
      </Typography>
      {topProducts.length > 0 && (
        <div>
          <Typography variant="h6" component="h2">
            Lo más pedido
          </Typography>
          <List disablePadding>
            {topProducts.map(({ name, count }, index) => (
              <ListItem key={index} divider disableGutters>
                <ListItemText primary={name} />
                <Typography sx={{ color: "text.secondary" }}>
                  {countOrders(count)}
                </Typography>
              </ListItem>
            ))}
          </List>
        </div>
      )}
    </Stack>
  );
}

// From any month: an old debt is still a debt
async function Debts() {
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: { businessId: user.businessId, status: "DELIVERED" },
    include: orderListInclude,
    orderBy: orderListOrderBy,
  });

  const unpaid = orders.filter(
    (order) => getOrderBalance(order.items, order.payments).balance > 0,
  );

  return (
    <div>
      <Typography variant="h6" component="h2">
        Quién te debe
      </Typography>
      {unpaid.length === 0 ? (
        <Typography sx={{ color: "text.secondary" }}>
          Nadie te debe de pedidos entregados.
        </Typography>
      ) : (
        <>
          <Typography sx={{ color: "text.secondary" }}>
            {`${formatMoney(getSales(unpaid).pending)} en total, de todos los meses.`}
          </Typography>
          <OrderList orders={unpaid} showDate />
        </>
      )}
    </div>
  );
}

export default function SummaryPage({ searchParams }: SummaryPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={4}>
        <Typography variant="h4" component="h1">
          Resumen del mes
        </Typography>
        <Suspense fallback="Cargando...">
          <MonthSummary searchParams={searchParams} />
        </Suspense>
        <Suspense fallback="Cargando...">
          <Debts />
        </Suspense>
        <ButtonLink href="/" size="large" fullWidth>
          Volver al inicio
        </ButtonLink>
      </Stack>
    </Container>
  );
}
