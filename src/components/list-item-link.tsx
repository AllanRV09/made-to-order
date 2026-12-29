"use client";

import Link from "next/link";
import ListItemButton, {
  type ListItemButtonProps,
} from "@mui/material/ListItemButton";

type ListItemLinkProps = ListItemButtonProps & { href: string };

export default function ListItemLink(props: ListItemLinkProps) {
  return <ListItemButton component={Link} {...props} />;
}
