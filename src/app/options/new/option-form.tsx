"use client";

import { useActionState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { createOption } from "../actions";
import MenuItem from "@mui/material/MenuItem";
import { optionTypeLabels } from "../option-type-labels";

export default function OptionForm() {
  const [state, formAction, isPending] = useActionState(createOption, {});

  return (
    <form action={formAction} noValidate autoComplete="off">
      <Stack spacing={3}>
        <TextField
          // MUI's Select warns if defaultValue changes, so remount it instead
          key={state.values?.type}
          name="type"
          label="Tipo"
          select
          required
          defaultValue={state.values?.type ?? ""}
          error={Boolean(state.errors?.type)}
          helperText={state.errors?.type?.[0]}
        >
          {Object.entries(optionTypeLabels).map(([type, label]) => (
            <MenuItem key={type} value={type}>
              {label}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          name="name"
          label="Nombre"
          required
          defaultValue={state.values?.name}
          error={Boolean(state.errors?.name)}
          helperText={state.errors?.name?.[0]}
        />

        <TextField
          name="extraPrice"
          label="Precio adicional"
          required
          defaultValue={state.values?.extraPrice ?? "0"}
          error={Boolean(state.errors?.extraPrice)}
          helperText={
            state.errors?.extraPrice?.[0] ?? "Poné 0 si no cuesta más."
          }
          slotProps={{ htmlInput: { inputMode: "numeric" } }}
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
