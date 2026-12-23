"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FirebaseError } from "firebase/app";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { signIn } from "./actions";

export default function GoogleLoginButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setLoading(true);
    setError(null);

    try {
      const auth = getFirebaseAuth();
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });

      const { user } = await signInWithPopup(auth, provider);
      const idToken = await user.getIdToken();
      // The server session replaces the browser one
      await signOut(auth);

      const result = await signIn(idToken);

      if (result.error) {
        setError(result.error);
      } else {
        router.replace("/");
      }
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
    </Stack>
  );
}
