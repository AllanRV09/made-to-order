import { Suspense } from "react";
import { notFound } from "next/navigation";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import FreshOnVisit from "@/components/fresh-on-visit";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { updateCustomer } from "../../actions";
import CustomerForm from "../../customer-form";

type EditCustomerPageProps = { params: Promise<{ id: string }> };

async function EditCustomer({ params }: EditCustomerPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const customer = await prisma.customer.findUnique({
    where: { id, businessId: user.businessId },
  });

  if (!customer) {
    notFound();
  }

  return (
    <Stack spacing={3}>
      <FreshOnVisit>
        <CustomerForm
          action={updateCustomer.bind(null, customer.id)}
          initialValues={{
            name: customer.name,
            phone: customer.phone ?? "",
            notes: customer.notes ?? "",
          }}
        />
      </FreshOnVisit>
      <ButtonLink href={`/customers/${customer.id}`} size="large" fullWidth>
        Cancelar
      </ButtonLink>
    </Stack>
  );
}

export default function EditCustomerPage({ params }: EditCustomerPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Editar cliente
        </Typography>
        <Suspense fallback="Cargando...">
          <EditCustomer params={params} />
        </Suspense>
      </Stack>
    </Container>
  );
}
