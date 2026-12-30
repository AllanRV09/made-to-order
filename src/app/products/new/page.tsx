import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import ProductForm from "../product-form";
import { createProduct } from "../actions";
import FreshOnVisit from "@/components/fresh-on-visit";

export default function NewProductPage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Nuevo producto
        </Typography>
        <FreshOnVisit>
          <ProductForm action={createProduct} />
        </FreshOnVisit>
        <ButtonLink href="/products" size="large" fullWidth>
          Cancelar
        </ButtonLink>
      </Stack>
    </Container>
  );
}
