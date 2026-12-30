"use client";

import { useActionState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { ProductFormState } from "./actions";

type ProductFormProps = {
  action: (
    previousState: ProductFormState,
    formData: FormData,
  ) => Promise<ProductFormState>;
  initialValues?: ProductFormState["values"];
};

export default function ProductForm({
  action,
  initialValues,
}: ProductFormProps) {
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
