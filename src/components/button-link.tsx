"use client";

import Link from "next/link";
import Button, { type ButtonProps } from "@mui/material/Button";

type ButtonLinkProps = ButtonProps & { href: string };

export default function ButtonLink(props: ButtonLinkProps) {
  return <Button component={Link} {...props} />;
}
