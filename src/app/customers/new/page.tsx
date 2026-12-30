import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import CustomerForm from "./customer-form";
import FreshOnVisit from "@/components/fresh-on-visit";

export default function NewCustomerPage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Nuevo cliente
        </Typography>
        <FreshOnVisit>
          <CustomerForm />
        </FreshOnVisit>
        <ButtonLink href="/customers" size="large" fullWidth>
          Cancelar
        </ButtonLink>
      </Stack>
    </Container>
  );
}
