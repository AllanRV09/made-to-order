"use client";

import { useState } from "react";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";

type CancelOrderButtonProps = { action: () => Promise<void> };

export default function CancelOrderButton({ action }: CancelOrderButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        color="error"
        size="large"
        fullWidth
        onClick={() => setIsOpen(true)}
      >
        Cancelar pedido
      </Button>
      <Dialog open={isOpen} onClose={() => setIsOpen(false)}>
        <DialogTitle>¿Cancelar este pedido?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Deja de salir en los pedidos por entregar. Si fue un error, se puede
            reactivar.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsOpen(false)}>No, dejarlo</Button>
          <form action={action}>
            <Button type="submit" color="error">
              Sí, cancelar
            </Button>
          </form>
        </DialogActions>
      </Dialog>
    </>
  );
}
