import Button, { type ButtonProps } from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import ConfirmButton from "@/components/confirm-button";
import type { OrderStatus } from "@/generated/prisma/enums";
import { formatMoney } from "@/lib/format-money";
import { changeOrderStatus } from "../actions";

type OrderActionsProps = {
  orderId: string;
  status: OrderStatus;
  isComplete: boolean;
  paid: number;
  balance: number;
};

export default function OrderActions({
  orderId,
  status,
  isComplete,
  paid,
  balance,
}: OrderActionsProps) {
  const moveTo = (to: OrderStatus) =>
    changeOrderStatus.bind(null, orderId, status, to);

  function moveButton(
    to: OrderStatus,
    label: string,
    variant: ButtonProps["variant"] = "text",
  ) {
    return (
      <form action={moveTo(to)}>
        <Button type="submit" variant={variant} size="large" fullWidth>
          {label}
        </Button>
      </form>
    );
  }

  const isPending = status === "PENDING" || status === "IN_PROGRESS";
  const canDeliver = status === "READY" && isComplete;

  return (
    <Stack spacing={1}>
      {isPending &&
        isComplete &&
        moveButton("READY", "Marcar como listo", "contained")}
      {canDeliver &&
        balance <= 0 &&
        moveButton("DELIVERED", "Marcar como entregado", "contained")}
      {canDeliver && balance > 0 && (
        <ConfirmButton
          action={moveTo("DELIVERED")}
          title={`Todavía debe ${formatMoney(balance)}`}
          description="Si ya te pagó, volvé y registrá el pago primero."
          confirmLabel="Entregar sin pago"
          variant="contained"
          size="large"
          fullWidth
        >
          Marcar como entregado
        </ConfirmButton>
      )}
      {status === "READY" && moveButton("PENDING", "Volver a pendiente")}
      {status === "DELIVERED" &&
        moveButton("READY", "Todavía no se ha entregado")}
      {status === "CANCELLED" &&
        moveButton("PENDING", "Reactivar pedido", "contained")}
      {(isPending || status === "READY") && (
        <ConfirmButton
          action={moveTo("CANCELLED")}
          title="¿Cancelar este pedido?"
          description={
            paid > 0
              ? `Ya pagó ${formatMoney(paid)}: acordate de ver qué hacés con ese dinero. Si fue un error, el pedido se puede reactivar.`
              : "Deja de salir en los pedidos por entregar. Si fue un error, se puede reactivar."
          }
          confirmLabel="Sí, cancelar"
          color="error"
          size="large"
          fullWidth
        >
          Cancelar pedido
        </ConfirmButton>
      )}
    </Stack>
  );
}
