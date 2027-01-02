import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ConfirmButton from "@/components/confirm-button";
import type { PaymentMethod } from "@/generated/prisma/enums";
import { formatMoment } from "@/lib/format-date";
import { formatMoney } from "@/lib/format-money";
import { deletePayment } from "./actions";
import { paymentMethodLabels } from "./payment-method-labels";

type PaymentSummaryProps = {
  payments: {
    id: string;
    amount: number;
    method: PaymentMethod;
    paidAt: Date;
  }[];
  balance: number;
};

export default function PaymentSummary({
  payments,
  balance,
}: PaymentSummaryProps) {
  return (
    <>
      {payments.length > 0 && (
        <List disablePadding>
          {payments.map((payment) => (
            <ListItem key={payment.id} divider>
              <ListItemText
                primary={formatMoney(payment.amount)}
                secondary={`${paymentMethodLabels[payment.method]}, ${formatMoment(payment.paidAt)}`}
              />
              <ConfirmButton
                action={deletePayment.bind(null, payment.id)}
                title="¿Quitar este pago?"
                description={`Se borra el pago de ${formatMoney(payment.amount)}. Hacelo solo si lo anotaste por error.`}
                confirmLabel="Sí, quitar"
              >
                Quitar
              </ConfirmButton>
            </ListItem>
          ))}
        </List>
      )}
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", px: 2, py: 1 }}
      >
        <Typography variant="h6" component="p">
          {balance < 0 ? "A favor del cliente" : "Debe"}
        </Typography>
        <Typography variant="h6" component="p">
          {balance === 0 ? "Nada, está pagado" : formatMoney(Math.abs(balance))}
        </Typography>
      </Stack>
    </>
  );
}
