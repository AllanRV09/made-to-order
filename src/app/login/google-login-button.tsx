"use client";

import { useState } from "react";
import { FirebaseError } from "firebase/app";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { getFirebaseAuth } from "@/lib/firebase-client";

export default function GoogleLoginButton() {
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setError(null);

    try {
      const result = await signInWithPopup(
        getFirebaseAuth(),
        new GoogleAuthProvider(),
      );
      setUserName(result.user.displayName);
    } catch (err) {
      const closedByUser =
        err instanceof FirebaseError &&
        err.code === "auth/popup-closed-by-user";

      if (!closedByUser) {
        console.error(err);
        setError("No se pudo iniciar sesión. Intentá de nuevo.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack spacing={2}>
      <Button
        variant="contained"
        size="large"
        fullWidth
        loading={loading}
        onClick={handleClick}
      >
        Entrar con Google
      </Button>
      {error && <Alert severity="error">{error}</Alert>}
      {userName && <Alert severity="success">Hola, {userName}</Alert>}
    </Stack>
  );
}
