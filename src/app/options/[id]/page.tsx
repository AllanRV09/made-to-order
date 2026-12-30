import ButtonLink from "@/components/button-link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import OptionForm from "../option-form";
import { setOptionActive, updateOption } from "../actions";
import Button from "@mui/material/Button";
import FreshOnVisit from "@/components/fresh-on-visit";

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
    <Stack spacing={3}>
      <FreshOnVisit>
        <OptionForm
          action={updateOption.bind(null, option.id)}
          initialValues={{
            type: option.type,
            name: option.name,
            extraPrice: String(option.extraPrice),
          }}
        />
      </FreshOnVisit>
      <form action={setOptionActive.bind(null, option.id, !option.active)}>
        <Button
          type="submit"
          color={option.active ? "error" : "primary"}
          size="large"
          fullWidth
        >
          {option.active ? "Desactivar" : "Activar"}
        </Button>
      </form>
    </Stack>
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
