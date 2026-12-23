import { Suspense } from "react";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { requireUser } from "@/lib/session";

async function BusinessName() {
  const user = await requireUser();

  return user.business.name;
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
