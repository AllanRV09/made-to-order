import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

// Temporary: the business will come from the signed-in user
async function BusinessName() {
  await connection();
  const business = await prisma.business.findFirst();

  return business?.name ?? "Sin negocio registrado";
}

export default function HomePage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Pedidos
        </Typography>
        <Typography sx={{ color: "text.secondary" }}>
          <Suspense fallback="Cargando...">
            <BusinessName />
          </Suspense>
        </Typography>
        <Button variant="contained" size="large" fullWidth>
          Nuevo pedido
        </Button>
      </Stack>
    </Container>
  );
}
