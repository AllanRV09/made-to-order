"use client";

import { useActionState } from "react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { ProductFormState } from "./actions";
import Checkbox from "@mui/material/Checkbox";
import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import FormLabel from "@mui/material/FormLabel";
import type { OptionType } from "@/generated/prisma/enums";
import { optionTypeLabels } from "../options/option-type-labels";

const PRODUCT_OPTION_TYPES: OptionType[] = ["FLAVOR", "FILLING", "FROSTING"];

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
        <FormControl component="fieldset">
          <FormLabel component="legend">¿Qué se le escoge?</FormLabel>
          {/* MUI's Checkbox warns if defaultChecked changes, so remount it instead */}
          <FormGroup key={state.values?.optionTypes.join()}>
            {PRODUCT_OPTION_TYPES.map((type) => (
              <FormControlLabel
                key={type}
                label={optionTypeLabels[type]}
                control={
                  <Checkbox
                    name="optionTypes"
                    value={type}
                    defaultChecked={state.values?.optionTypes.includes(type)}
                  />
                }
              />
            ))}
          </FormGroup>
        </FormControl>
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
