import { Suspense } from "react";
import { notFound } from "next/navigation";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ButtonLink from "@/components/button-link";
import FreshOnVisit from "@/components/fresh-on-visit";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { setSizeActive, updateSize } from "../../actions";
import SizeForm from "../../size-form";

type EditSizePageProps = { params: Promise<{ id: string; sizeId: string }> };

async function EditSize({ params }: EditSizePageProps) {
  const user = await requireUser();
  const { id, sizeId } = await params;

  const size = await prisma.productSize.findUnique({
    where: {
      id: sizeId,
      productId: id,
      product: { businessId: user.businessId },
    },
    include: { product: true },
  });

  if (!size) {
    notFound();
  }

  return (
    <Stack spacing={3}>
      <Typography sx={{ color: "text.secondary" }}>
        {size.product.name}
      </Typography>
      <FreshOnVisit>
        <SizeForm
          action={updateSize.bind(null, size.id)}
          initialValues={{ name: size.name, price: String(size.price) }}
          submitLabel="Guardar"
        />
      </FreshOnVisit>
      <ButtonLink href={`/products/${id}`} size="large" fullWidth>
        Cancelar
      </ButtonLink>
      <form action={setSizeActive.bind(null, size.id, !size.active)}>
        <Button
          type="submit"
          color={size.active ? "error" : "primary"}
          size="large"
          fullWidth
        >
          {size.active ? "Desactivar" : "Activar"}
        </Button>
      </form>
    </Stack>
  );
}

export default function EditSizePage({ params }: EditSizePageProps) {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Editar tamaño
        </Typography>
        <Suspense fallback="Cargando...">
          <EditSize params={params} />
        </Suspense>
      </Stack>
    </Container>
  );
}
