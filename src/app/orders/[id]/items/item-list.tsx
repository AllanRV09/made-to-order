import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import ListItemLink from "@/components/list-item-link";
import { formatMoney } from "@/lib/format-money";

type ItemListProps = {
  orderId: string;
  items: {
    id: string;
    productName: string;
    sizeName: string | null;
    quantity: number;
    price: number | null;
    notes: string | null;
    options: { name: string }[];
  }[];
};

export default function ItemList({ orderId, items }: ItemListProps) {
  return (
    <List disablePadding>
      {items.map((item) => {
        const choices = [
          item.sizeName,
          ...item.options.map((option) => option.name),
        ].filter(Boolean);

        return (
          <ListItem key={item.id} divider disablePadding>
            <ListItemLink
              href={`/orders/${orderId}/items/${item.id}`}
              sx={{ gap: 2, alignItems: "flex-start" }}
            >
              <ListItemText
                primary={`${item.quantity} ${item.productName}`}
                secondary={[choices.join(", "), item.notes]
                  .filter(Boolean)
                  .join("\n")}
                sx={{ whiteSpace: "pre-line" }}
              />
              <Typography sx={{ py: 0.5 }}>
                {item.price === null ? "Sin precio" : formatMoney(item.price)}
              </Typography>
            </ListItemLink>
          </ListItem>
        );
      })}
    </List>
  );
}
