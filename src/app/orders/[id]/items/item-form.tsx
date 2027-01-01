"use client";

import { useActionState, useState } from "react";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import type { OptionType } from "@/generated/prisma/enums";
import { optionTypeLabels } from "@/app/options/option-type-labels";
import type { ItemFormState } from "./actions";
import ChoiceField from "./choice-field";

type Choice = { id: string; name: string };

type ItemFormProps = {
  action: (
    previousState: ItemFormState,
    formData: FormData,
  ) => Promise<ItemFormState>;
  products: (Choice & { optionTypes: OptionType[]; sizes: Choice[] })[];
  options: (Choice & { type: OptionType })[];
  initialValues?: ItemFormState["values"];
  submitLabel: string;
};

export default function ItemForm({
  action,
  products,
  options,
  initialValues,
  submitLabel,
}: ItemFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    values: initialValues,
  });
  const [productId, setProductId] = useState(initialValues?.productId ?? "");

  const product = products.find((product) => product.id === productId);
  const values = state.values;

  return (
    <form action={formAction} noValidate autoComplete="off">
      <Stack spacing={3}>
        <TextField
          name="productId"
          label="Producto"
          select
          required
          // An existing item keeps its product
          disabled={Boolean(initialValues)}
          value={productId}
          onChange={(event) => setProductId(event.target.value)}
          error={Boolean(state.errors?.productId)}
          helperText={state.errors?.productId?.[0]}
        >
          {products.map((product) => (
            <MenuItem key={product.id} value={product.id}>
              {product.name}
            </MenuItem>
          ))}
        </TextField>
        {product && product.sizes.length > 0 && (
          <ChoiceField
            name="productSizeId"
            label="Tamaño"
            choices={product.sizes}
            defaultValue={
              product.sizes.find((size) => size.id === values?.productSizeId)
                ?.id ?? ""
            }
          />
        )}
        {product?.optionTypes.map((type) => {
          const choices = options.filter((option) => option.type === type);

          return (
            <ChoiceField
              key={type}
              name="optionIds"
              label={optionTypeLabels[type]}
              choices={choices}
              defaultValue={
                choices.find((choice) => values?.optionIds.includes(choice.id))
                  ?.id ?? ""
              }
            />
          );
        })}
        <TextField
          name="quantity"
          label="Cantidad"
          required
          defaultValue={values?.quantity ?? "1"}
          error={Boolean(state.errors?.quantity)}
          helperText={state.errors?.quantity?.[0]}
          slotProps={{ htmlInput: { inputMode: "numeric" } }}
        />
        <TextField
          name="price"
          label="Precio por toda la cantidad"
          defaultValue={values?.price}
          error={Boolean(state.errors?.price)}
          helperText={
            state.errors?.price?.[0] ??
            "Por ejemplo: si son 12 cupcakes, lo que cuestan los 12."
          }
          slotProps={{ htmlInput: { inputMode: "numeric" } }}
        />
        <TextField
          name="notes"
          label="Nota y decoración"
          multiline
          minRows={3}
          defaultValue={values?.notes}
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
          {isPending ? "Guardando..." : submitLabel}
        </Button>
      </Stack>
    </form>
  );
}
