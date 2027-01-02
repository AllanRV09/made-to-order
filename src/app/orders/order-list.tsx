import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import ListItemLink from "@/components/list-item-link";
import { formatDate, formatTime } from "@/lib/format-date";
import { formatMoney } from "@/lib/format-money";
import { getOrderBalance } from "./order-balance";
import type { ListedOrder } from "./order-list-data";
import { getOrderMissing } from "./order-missing";
import { orderStatusLabels } from "./order-status-labels";

type OrderListProps = {
  orders: ListedOrder[];
  // Not needed under a title that already says the day
  showDate?: boolean;
  // Not needed in the history of one customer, where the date is the title
  showCustomer?: boolean;
};

function getOrderLines(order: ListedOrder, showDate: boolean) {
  const when = [
    showDate && formatDate(order.pickupDate),
    order.pickupTime && formatTime(order.pickupTime),
  ];
  const what = order.items.map(
    (item) => `${item.quantity} ${item.productName}`,
  );

  return [when.filter(Boolean).join(", "), what.join(", ")]
    .filter(Boolean)
    .join("\n");
}

function getOrderStatus(order: ListedOrder) {
  const isActive = order.status !== "DELIVERED" && order.status !== "CANCELLED";

  return isActive && getOrderMissing(order.items).length > 0
    ? "Incompleto"
    : orderStatusLabels[order.status];
}

export default function OrderList({
  orders,
  showDate = false,
  showCustomer = true,
}: OrderListProps) {
  return (
    <List disablePadding>
      {orders.map((order) => {
        const { balance } = getOrderBalance(order.items, order.payments);
        // Nobody owes a canceled order
        const owes = balance > 0 && order.status !== "CANCELLED";

        return (
          <ListItem key={order.id} divider disablePadding>
            <ListItemLink
              href={`/orders/${order.id}`}
              sx={{ gap: 2, alignItems: "flex-start" }}
            >
              <ListItemText
                primary={
                  showCustomer
                    ? order.customer.name
                    : formatDate(order.pickupDate)
                }
                secondary={getOrderLines(order, showDate)}
                sx={{ whiteSpace: "pre-line" }}
                slotProps={{
                  primary: {
                    sx: { "&::first-letter": { textTransform: "uppercase" } },
                  },
                }}
              />
              <Typography
                variant="body2"
                sx={{
                  flexShrink: 0,
                  py: 1,
                  color: "text.secondary",
                  textAlign: "right",
                  whiteSpace: "pre-line",
                }}
              >
                {getOrderStatus(order)}
                {owes && `\nDebe ${formatMoney(balance)}`}
              </Typography>
            </ListItemLink>
          </ListItem>
        );
      })}
    </List>
  );
}
