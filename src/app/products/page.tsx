import { Suspense } from "react";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { requireUser } from "@/lib/session";
import ButtonLink from "@/components/button-link";
import { prisma } from "@/lib/prisma";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import { formatMoney } from "@/lib/format-money";
import ListItemLink from "@/components/list-item-link";

async function ProductList() {
  const user = await requireUser();

  const products = await prisma.product.findMany({
    where: { businessId: user.businessId },
    include: {
      sizes: { where: { active: true }, orderBy: { price: "asc" } },
    },
    orderBy: [{ active: "desc" }, { name: "asc" }],
  });

  return products.length === 0 ? (
    <Typography>Todavía no hay productos.</Typography>
  ) : (
    <List>
      {products.map((product) => (
        <ListItem key={product.id} divider disablePadding>
          <ListItemLink
            href={`/products/${product.id}`}
            sx={{ opacity: product.active ? 1 : 0.6 }}
          >
            <Stack spacing={0.5} sx={{ width: "100%" }}>
              <Typography>
                {product.active
                  ? product.name
                  : `${product.name} (desactivado)`}
              </Typography>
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
                    <Typography variant="body2">
                      {formatMoney(size.price)}
                    </Typography>
                  </Stack>
                ))
              )}
            </Stack>
          </ListItemLink>
        </ListItem>
      ))}
    </List>
  );
}

export default function ProductsPage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Productos
        </Typography>
        <ButtonLink
          href="/products/new"
          variant="contained"
          size="large"
          fullWidth
        >
          Nuevo producto
        </ButtonLink>
        <Suspense fallback="Cargando...">
          <ProductList />
        </Suspense>
      </Stack>
    </Container>
  );
}
