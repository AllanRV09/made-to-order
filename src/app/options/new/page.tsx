import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import OptionForm from "../option-form";
import { createOption } from "../actions";
import FreshOnVisit from "@/components/fresh-on-visit";

export default function NewOptionPage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Nueva opción
        </Typography>
        <FreshOnVisit>
          <OptionForm action={createOption} />
        </FreshOnVisit>
        <ButtonLink href="/options" size="large" fullWidth>
          Cancelar
        </ButtonLink>
      </Stack>
    </Container>
  );
}
