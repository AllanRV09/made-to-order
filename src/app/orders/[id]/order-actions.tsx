import Button, { type ButtonProps } from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import type { OrderStatus } from "@/generated/prisma/enums";
import { changeOrderStatus } from "../actions";
import CancelOrderButton from "./cancel-order-button";

type OrderActionsProps = {
  orderId: string;
  status: OrderStatus;
  isComplete: boolean;
};

export default function OrderActions({
  orderId,
  status,
  isComplete,
}: OrderActionsProps) {
  function moveButton(
    to: OrderStatus,
    label: string,
    variant: ButtonProps["variant"] = "text",
  ) {
    return (
      <form action={changeOrderStatus.bind(null, orderId, status, to)}>
        <Button type="submit" variant={variant} size="large" fullWidth>
          {label}
        </Button>
      </form>
    );
  }

  const isPending = status === "PENDING" || status === "IN_PROGRESS";

  return (
    <Stack spacing={1}>
      {isPending &&
        isComplete &&
        moveButton("READY", "Marcar como listo", "contained")}
      {status === "READY" && (
        <>
          {isComplete &&
            moveButton("DELIVERED", "Marcar como entregado", "contained")}
          {moveButton("PENDING", "Volver a pendiente")}
        </>
      )}
      {status === "DELIVERED" &&
        moveButton("READY", "Todavía no se ha entregado")}
      {status === "CANCELLED" &&
        moveButton("PENDING", "Reactivar pedido", "contained")}
      {(isPending || status === "READY") && (
        <CancelOrderButton
          action={changeOrderStatus.bind(null, orderId, status, "CANCELLED")}
        />
      )}
    </Stack>
  );
}
