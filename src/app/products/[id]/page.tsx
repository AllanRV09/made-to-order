import ButtonLink from "@/components/button-link";
import { formatMoney } from "@/lib/format-money";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import SizeForm from "./size-form";

type ProductPageProps = { params: Promise<{ id: string }> };

async function ProductDetail({ params }: ProductPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id, businessId: user.businessId },
    include: { sizes: { orderBy: { price: "asc" } } },
  });

  if (!product) {
    notFound();
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        {product.name}
      </Typography>
      <ButtonLink href={`/products/${product.id}/edit`} size="large" fullWidth>
        Editar producto
      </ButtonLink>
      {product.sizes.length === 0 ? (
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          Sin tamaños
        </Typography>
      ) : (
        product.sizes.map((size) => (
          <Stack
            key={size.id}
            direction="row"
            spacing={2}
            sx={{
              justifyContent: "space-between",
              color: "text.secondary",
            }}
          >
            <Typography variant="body2">{size.name}</Typography>
            <Typography variant="body2">{formatMoney(size.price)}</Typography>
          </Stack>
        ))
      )}
      <SizeForm productId={product.id} />
    </Stack>
  );
}

export default function EditProductPage({ params }: ProductPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Suspense fallback="Cargando...">
          <ProductDetail params={params} />
        </Suspense>
        <ButtonLink href="/products" size="large" fullWidth>
          Volver
        </ButtonLink>
      </Stack>
    </Container>
  );
}
