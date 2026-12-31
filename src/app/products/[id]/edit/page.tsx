import ButtonLink from "@/components/button-link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Button from "@mui/material/Button";
import ProductForm from "../../product-form";
import { setProductActive, updateProduct } from "../../actions";
import FreshOnVisit from "@/components/fresh-on-visit";

type ProductPageProps = { params: Promise<{ id: string }> };

async function EditProduct({ params }: ProductPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id, businessId: user.businessId },
  });

  if (!product) {
    notFound();
  }

  return (
    <Stack spacing={3}>
      <FreshOnVisit>
        <ProductForm
          action={updateProduct.bind(null, product.id)}
          initialValues={{
            name: product.name,
            optionTypes: product.optionTypes,
          }}
        />
      </FreshOnVisit>
      <ButtonLink href={`/products/${product.id}`} size="large" fullWidth>
        Cancelar
      </ButtonLink>
      <form action={setProductActive.bind(null, product.id, !product.active)}>
        <Button
          type="submit"
          color={product.active ? "error" : "primary"}
          size="large"
          fullWidth
        >
          {product.active ? "Desactivar" : "Activar"}
        </Button>
      </form>
    </Stack>
  );
}

export default function EditProductPage({ params }: ProductPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Editar producto
        </Typography>
        <Suspense fallback="Cargando...">
          <EditProduct params={params} />
        </Suspense>
      </Stack>
    </Container>
  );
}
