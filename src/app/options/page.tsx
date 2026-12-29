import { Suspense } from "react";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { requireUser } from "@/lib/session";
import ButtonLink from "@/components/button-link";
import { prisma } from "@/lib/prisma";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import { formatMoney } from "@/lib/format-money";
import { optionTypeLabels } from "./option-type-labels";
import ListItemLink from "@/components/list-item-link";

async function OptionList() {
  const user = await requireUser();

  const options = await prisma.option.findMany({
    where: { businessId: user.businessId },
    orderBy: [{ active: "desc" }, { type: "asc" }, { name: "asc" }],
  });

  return options.length === 0 ? (
    <Typography>Todavía no hay opciones.</Typography>
  ) : (
    <List>
      {options.map((option) => (
        <ListItem key={option.id} divider disablePadding>
          <ListItemLink
            href={`/options/${option.id}`}
            sx={{ opacity: option.active ? 1 : 0.6 }}
          >
            <ListItemText
              primary={
                option.active ? option.name : `${option.name} (desactivada)`
              }
              secondary={`${optionTypeLabels[option.type]} · +${formatMoney(option.extraPrice)}`}
            />
          </ListItemLink>
        </ListItem>
      ))}
    </List>
  );
}

export default function OptionsPage() {
  return (
    <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" component="h1">
          Opciones
        </Typography>
        <ButtonLink
          href="/options/new"
          variant="contained"
          size="large"
          fullWidth
        >
          Nueva opción
        </ButtonLink>
        <Suspense fallback="Cargando...">
          <OptionList />
        </Suspense>
      </Stack>
    </Container>
  );
}
