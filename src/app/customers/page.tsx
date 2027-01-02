import { Suspense } from "react";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { requireUser } from "@/lib/session";
import ButtonLink from "@/components/button-link";
import ListItemLink from "@/components/list-item-link";
import { prisma } from "@/lib/prisma";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";

async function CustomerList() {
  const user = await requireUser();

  const customers = await prisma.customer.findMany({
    where: { businessId: user.businessId },
    orderBy: { name: "asc" },
  });

  return customers.length === 0 ? (
    <Typography>Todavía no hay clientes.</Typography>
  ) : (
    <List>
      {customers.map((customer) => (
        <ListItem key={customer.id} divider disablePadding>
          <ListItemLink href={`/customers/${customer.id}`}>
            <ListItemText
              primary={customer.name}
              secondary={customer.phone ?? "Sin teléfono"}
            />
          </ListItemLink>
        </ListItem>
      ))}
    </List>
  );
}

export default function CustomersPage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Clientes
        </Typography>
        <ButtonLink
          href="/customers/new"
          variant="contained"
          size="large"
          fullWidth
        >
          Nuevo cliente
        </ButtonLink>
        <Suspense fallback="Cargando...">
          <CustomerList />
        </Suspense>
      </Stack>
    </Container>
  );
}
