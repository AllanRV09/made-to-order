import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { formatDate } from "@/lib/format-date";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { today } from "@/lib/today";
import { getDayName, groupByDay } from "./group-by-day";
import OrderList from "./order-list";
import { orderListInclude, orderListOrderBy } from "./order-list-data";

function getSummary(count: number) {
  if (count === 0) return "Hoy no hay entregas";

  return `Hoy entregás ${count} ${count === 1 ? "pedido" : "pedidos"}`;
}

export default async function Agenda() {
  const user = await requireUser();

  const orders = await prisma.order.findMany({
    where: {
      businessId: user.businessId,
      status: { notIn: ["DELIVERED", "CANCELLED"] },
    },
    include: orderListInclude,
    orderBy: orderListOrderBy,
  });

  const currentDay = today();
  const { late, days } = groupByDay(orders, currentDay);

  return (
    <Stack spacing={4}>
      <Typography variant="h5" component="p">
        {getSummary(days[0].orders.length)}
      </Typography>
      {late.length > 0 && (
        <div>
          <Typography variant="h6" component="h2" color="error">
            Atrasados
          </Typography>
          <OrderList orders={late} showDate />
        </div>
      )}
      {days.map(({ day, orders }) => {
        const date = formatDate(new Date(day));
        const name = getDayName(day, currentDay);

        return (
          <div key={day}>
            <Typography
              variant="h6"
              component="h2"
              sx={{ "&::first-letter": { textTransform: "uppercase" } }}
            >
              {name ? `${name}, ${date}` : date}
            </Typography>
            {orders.length === 0 ? (
              <Typography sx={{ color: "text.secondary" }}>
                Nada para entregar.
              </Typography>
            ) : (
              <OrderList orders={orders} />
            )}
          </div>
        );
      })}
    </Stack>
  );
}
