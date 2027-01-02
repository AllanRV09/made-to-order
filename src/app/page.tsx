import { Suspense } from "react";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { requireUser } from "@/lib/session";
import Agenda from "./orders/agenda";
import { logOut } from "./login/actions";
import ButtonLink from "@/components/button-link";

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
        <ButtonLink
          href="/orders/new"
          variant="contained"
          size="large"
          fullWidth
        >
          Nuevo pedido
        </ButtonLink>
        <Suspense fallback="Cargando...">
          <Agenda />
        </Suspense>
        <ButtonLink href="/calendar" variant="outlined" size="large" fullWidth>
          Calendario
        </ButtonLink>
        <ButtonLink href="/summary" variant="outlined" size="large" fullWidth>
          Resumen del mes
        </ButtonLink>
        <ButtonLink href="/customers" variant="outlined" size="large" fullWidth>
          Clientes
        </ButtonLink>
        <ButtonLink href="/products" variant="outlined" size="large" fullWidth>
          Productos
        </ButtonLink>
        <ButtonLink href="/options" variant="outlined" size="large" fullWidth>
          Opciones
        </ButtonLink>
        <form action={logOut}>
          <Button type="submit" fullWidth>
            Cerrar sesión
          </Button>
        </form>
      </Stack>
    </Container>
  );
}
