"use client";

import { useActionState } from "react";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import type { PaymentFormState } from "./actions";
import { paymentMethodLabels } from "./payment-method-labels";

type PaymentFormProps = {
  action: (
    previousState: PaymentFormState,
    formData: FormData,
  ) => Promise<PaymentFormState>;
  suggestedAmount: number;
};

export default function PaymentForm({
  action,
  suggestedAmount,
}: PaymentFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <form action={formAction} noValidate autoComplete="off">
      <Stack spacing={3}>
        <TextField
          name="amount"
          label="Monto"
          required
          defaultValue={state.values?.amount ?? suggestedAmount}
          error={Boolean(state.errors?.amount)}
          helperText={state.errors?.amount?.[0]}
          slotProps={{ htmlInput: { inputMode: "numeric" } }}
        />
        <TextField
          // MUI's Select warns if defaultValue changes, so remount it instead
          key={state.values?.method}
          name="method"
          label="¿Cómo pagó?"
          select
          required
          defaultValue={state.values?.method ?? ""}
          error={Boolean(state.errors?.method)}
          helperText={state.errors?.method?.[0]}
        >
          {Object.entries(paymentMethodLabels).map(([method, label]) => (
            <MenuItem key={method} value={method}>
              {label}
            </MenuItem>
          ))}
        </TextField>
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isPending}
        >
          {isPending ? "Guardando..." : "Guardar pago"}
        </Button>
      </Stack>
    </form>
  );
}
