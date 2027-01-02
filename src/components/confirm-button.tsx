"use client";

import { useState } from "react";
import Button, { type ButtonProps } from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

type ConfirmButtonProps = Omit<ButtonProps, "action" | "title" | "onClick"> & {
  action: () => Promise<void>;
  title: string;
  description: string;
  confirmLabel: string;
};

// A button that asks before running its action
export default function ConfirmButton({
  action,
  title,
  description,
  confirmLabel,
  ...buttonProps
}: ConfirmButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button {...buttonProps} onClick={() => setIsOpen(true)} />
      <Dialog open={isOpen} onClose={() => setIsOpen(false)}>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <DialogContentText>{description}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsOpen(false)}>No, volver</Button>
          <form action={action} onSubmit={() => setIsOpen(false)}>
            <Button type="submit" color="error">
              {confirmLabel}
            </Button>
          </form>
        </DialogActions>
      </Dialog>
    </>
  );
}
