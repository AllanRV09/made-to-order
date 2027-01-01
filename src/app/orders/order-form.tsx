"use client";

import { useActionState, useState } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import type { OrderFormState } from "./actions";

type CustomerOption = { id: string; name: string };

type OrderFormProps = {
  action: (
    previousState: OrderFormState,
    formData: FormData,
  ) => Promise<OrderFormState>;
  customers: CustomerOption[];
  minDate?: string;
  initialValues?: OrderFormState["values"];
};

export default function OrderForm({
  action,
  customers,
  minDate,
  initialValues,
}: OrderFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    values: initialValues,
  });
  const [customer, setCustomer] = useState<CustomerOption | null>(
    customers.find((option) => option.id === initialValues?.customerId) ?? null,
  );

  return (
    <form action={formAction} noValidate autoComplete="off">
      <Stack spacing={3}>
        <Autocomplete
          options={customers}
          getOptionLabel={(option) => option.name}
          getOptionKey={(option) => option.id}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          value={customer}
          onChange={(_event, newCustomer) => setCustomer(newCustomer)}
          noOptionsText="Ningún cliente con ese nombre"
          renderInput={(params) => (
            <TextField
              {...params}
              label="Cliente"
              required
              error={Boolean(state.errors?.customerId)}
              helperText={state.errors?.customerId?.[0]}
            />
          )}
        />
        {/* The Autocomplete shows the name, but the server needs the id */}
        <input type="hidden" name="customerId" value={customer?.id ?? ""} />
        <TextField
          name="pickupDate"
          label="Día en que lo recogen"
          type="date"
          required
          defaultValue={state.values?.pickupDate}
          error={Boolean(state.errors?.pickupDate)}
          helperText={state.errors?.pickupDate?.[0]}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { min: minDate },
          }}
        />
        <TextField
          name="pickupTime"
          label="Hora"
          type="time"
          defaultValue={state.values?.pickupTime}
          error={Boolean(state.errors?.pickupTime)}
          helperText={
            state.errors?.pickupTime?.[0] ??
            "Si todavía no la sabe, dejala vacía."
          }
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <TextField
          name="notes"
          label="Nota del pedido"
          multiline
          minRows={3}
          defaultValue={state.values?.notes}
          error={Boolean(state.errors?.notes)}
          helperText={state.errors?.notes?.[0]}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isPending}
        >
          {isPending ? "Guardando..." : "Guardar pedido"}
        </Button>
      </Stack>
    </form>
  );
}
