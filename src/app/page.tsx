import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export default function HomePage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Pedidos
        </Typography>
        <Typography sx={{ color: "text.secondary" }}>
          Todavía no hay pedidos para hoy.
        </Typography>
        <Button variant="contained" size="large" fullWidth>
          Nuevo pedido
        </Button>
      </Stack>
    </Container>
  );
}
