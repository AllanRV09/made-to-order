import { Suspense } from "react";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { z } from "zod";
import ButtonLink from "@/components/button-link";
import { addMonths, getMonthGrid, toDay } from "@/lib/days";
import { formatDate, formatMonth } from "@/lib/format-date";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { today } from "@/lib/today";
import OrderList from "../orders/order-list";
import { orderListInclude, orderListOrderBy } from "../orders/order-list-data";

const WEEKDAYS = ["L", "K", "M", "J", "V", "S", "D"];

type CalendarPageProps = {
  searchParams: Promise<{ day?: string | string[] }>;
};

async function Calendar({ searchParams }: CalendarPageProps) {
  const user = await requireUser();
  const { day } = await searchParams;

  const currentDay = today();
  // Anyone can change the address, so fall back to today if it is not a date
  const selectedDay = z.iso.date().catch(currentDay).parse(day);
  const month = selectedDay.slice(0, 7);
  const { days, emptyCells } = getMonthGrid(month);

  const orders = await prisma.order.findMany({
    where: {
      businessId: user.businessId,
      status: { not: "CANCELLED" },
      pickupDate: {
        gte: new Date(`${month}-01`),
        lt: new Date(`${addMonths(month, 1)}-01`),
      },
    },
    include: orderListInclude,
    orderBy: orderListOrderBy,
  });

  const getOrdersOn = (day: string) =>
    orders.filter((order) => toDay(order.pickupDate) === day);

  const selectedOrders = getOrdersOn(selectedDay);

  return (
    <Stack spacing={3}>
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <ButtonLink href={`/calendar?day=${addMonths(month, -1)}-01`}>
          Anterior
        </ButtonLink>
        <Typography variant="h6" component="h2">
          {formatMonth(month)}
        </Typography>
        <ButtonLink href={`/calendar?day=${addMonths(month, 1)}-01`}>
          Siguiente
        </ButtonLink>
      </Stack>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          gap: 0.5,
          textAlign: "center",
        }}
      >
        {WEEKDAYS.map((weekday) => (
          <Typography
            key={weekday}
            variant="body2"
            sx={{ color: "text.secondary" }}
          >
            {weekday}
          </Typography>
        ))}
        {days.map((day, index) => {
          const count = getOrdersOn(day).length;
          const isSelected = day === selectedDay;

          return (
            <ButtonLink
              key={day}
              href={`/calendar?day=${day}`}
              scroll={false}
              variant={isSelected ? "contained" : "text"}
              aria-current={isSelected ? "date" : undefined}
              aria-label={`${formatDate(new Date(day))}, pedidos: ${count}`}
              color={count > 0 || isSelected ? "primary" : "inherit"}
              sx={{
                minWidth: 0,
                px: 0,
                flexDirection: "column",
                lineHeight: 1.2,
                fontWeight: count > 0 ? 700 : 400,
                // The 1st goes under its weekday; the rest follow it
                gridColumnStart: index === 0 ? emptyCells + 1 : undefined,
                outline: day === currentDay ? "1px solid" : undefined,
                bgcolor:
                  count > 0 && !isSelected ? "action.selected" : undefined,
              }}
            >
              {Number(day.slice(8))}
              <Typography component="span" variant="caption">
                {count > 0 ? count : "\u00a0"}
              </Typography>
            </ButtonLink>
          );
        })}
      </Box>
      <div>
        <Typography
          variant="h6"
          component="h2"
          sx={{ "&::first-letter": { textTransform: "uppercase" } }}
        >
          {formatDate(new Date(selectedDay))}
        </Typography>
        {selectedOrders.length === 0 ? (
          <Typography sx={{ color: "text.secondary" }}>
            No hay pedidos ese día.
          </Typography>
        ) : (
          <OrderList orders={selectedOrders} />
        )}
      </div>
    </Stack>
  );
}

export default function CalendarPage({ searchParams }: CalendarPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Calendario
        </Typography>
        <Suspense fallback="Cargando...">
          <Calendar searchParams={searchParams} />
        </Suspense>
        <ButtonLink href="/" size="large" fullWidth>
          Volver al inicio
        </ButtonLink>
      </Stack>
    </Container>
  );
}
