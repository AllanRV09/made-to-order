import ButtonLink from "@/components/button-link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import OptionForm from "../option-form";
import { updateOption } from "../actions";

type OptionPageProps = { params: Promise<{ id: string }> };

async function EditOption({ params }: OptionPageProps) {
  const user = await requireUser();
  const { id } = await params;

  const option = await prisma.option.findUnique({
    where: { id, businessId: user.businessId },
  });

  if (!option) {
    notFound();
  }

  return (
    <OptionForm
      action={updateOption.bind(null, option.id)}
      initialValues={{
        type: option.type,
        name: option.name,
        extraPrice: String(option.extraPrice),
      }}
    />
  );
}

export default function OptionPage({ params }: OptionPageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Editar opción
        </Typography>
        <Suspense fallback="Cargando...">
          <EditOption params={params} />
        </Suspense>
        <ButtonLink href="/options" size="large" fullWidth>
          Cancelar
        </ButtonLink>
      </Stack>
    </Container>
  );
}
