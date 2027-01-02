"use client";

import { useActionState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import type { CustomerFormState } from "./actions";

type CustomerFormProps = {
  action: (
    previousState: CustomerFormState,
    formData: FormData,
  ) => Promise<CustomerFormState>;
  initialValues?: CustomerFormState["values"];
};

export default function CustomerForm({
  action,
  initialValues,
}: CustomerFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    values: initialValues,
  });

  return (
    <form action={formAction} noValidate autoComplete="off">
      <Stack spacing={3}>
        <TextField
          name="name"
          label="Nombre"
          required
          defaultValue={state.values?.name}
          error={Boolean(state.errors?.name)}
          helperText={state.errors?.name?.[0]}
        />
        <TextField
          name="phone"
          label="Teléfono"
          type="tel"
          defaultValue={state.values?.phone}
          error={Boolean(state.errors?.phone)}
          helperText={state.errors?.phone?.[0]}
        />
        <TextField
          name="notes"
          label="Notas"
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
          {isPending ? "Guardando..." : "Guardar"}
        </Button>
      </Stack>
    </form>
  );
}
