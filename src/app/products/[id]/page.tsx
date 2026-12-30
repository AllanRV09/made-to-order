import ButtonLink from "@/components/button-link";
import FreshOnVisit from "@/components/fresh-on-visit";
import ListItemLink from "@/components/list-item-link";
import { formatMoney } from "@/lib/format-money";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import Container from "@mui/material/Container";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { createSize } from "./actions";
import SizeForm from "./size-form";

type ProductPageProps = { params: Promise<{ id: string }> };

async function ProductDetail({ params }: ProductPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id, businessId: user.businessId },
    include: { sizes: { orderBy: [{ active: "desc" }, { price: "asc" }] } },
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
        <List>
          {product.sizes.map((size) => (
            <ListItem key={size.id} divider disablePadding>
              <ListItemLink
                href={`/products/${product.id}/sizes/${size.id}`}
                sx={{
                  justifyContent: "space-between",
                  gap: 2,
                  opacity: size.active ? 1 : 0.6,
                }}
              >
                <Typography>
                  {size.active ? size.name : `${size.name} (desactivado)`}
                </Typography>
                <Typography>{formatMoney(size.price)}</Typography>
              </ListItemLink>
            </ListItem>
          ))}
        </List>
      )}
      <FreshOnVisit>
        <SizeForm
          action={createSize.bind(null, product.id)}
          submitLabel="Agregar tamaño"
        />
      </FreshOnVisit>
    </Stack>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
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
