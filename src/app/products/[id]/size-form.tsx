"use client";

import { useActionState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import type { SizeFormState } from "./actions";

type SizeFormProps = {
  action: (
    previousState: SizeFormState,
    formData: FormData,
  ) => Promise<SizeFormState>;
  initialValues?: SizeFormState["values"];
  submitLabel: string;
};

export default function SizeForm({
  action,
  initialValues,
  submitLabel,
}: SizeFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    values: initialValues,
  });

  return (
    <form action={formAction} noValidate autoComplete="off">
      <Stack spacing={3}>
        <TextField
          name="name"
          label="Tamaño"
          required
          defaultValue={state.values?.name}
          error={Boolean(state.errors?.name)}
          helperText={state.errors?.name?.[0] ?? "Por ejemplo: 10 porciones"}
        />

        <TextField
          name="price"
          label="Precio"
          required
          defaultValue={state.values?.price}
          error={Boolean(state.errors?.price)}
          helperText={state.errors?.price?.[0]}
          slotProps={{ htmlInput: { inputMode: "numeric" } }}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          disabled={isPending}
        >
          {isPending ? "Guardando..." : submitLabel}
        </Button>
      </Stack>
    </form>
  );
}
