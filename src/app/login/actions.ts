"use server";

import { cookies } from "next/headers";
import { getAdminAuth } from "@/lib/firebase-admin";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, SESSION_DURATION_MS } from "@/lib/session-cookie";
import { redirect } from "next/navigation";

const NO_ACCESS = "Esta cuenta no tiene acceso. Pedile ayuda al administrador.";

// The user sees one generic message; the real reason stays in the server logs
function rejectSignIn(reason: string, error?: unknown) {
  console.error(`Sign-in rejected: ${reason}`, error ?? "");
  return { error: NO_ACCESS };
}

export async function signIn(
  idToken: string,
): Promise<{ error: string | null }> {
  const auth = getAdminAuth();

  let token;
  try {
    token = await auth.verifyIdToken(idToken);
  } catch (error) {
    return rejectSignIn("invalid ID token", error);
  }

  if (!token.email || !token.email_verified) {
    return rejectSignIn("missing or unverified email");
  }

  const user = await prisma.user.findUnique({
    where: { email: token.email.toLowerCase() },
  });

  if (!user) {
    return rejectSignIn("email is not invited");
  }

  if (user.firebaseUid && user.firebaseUid !== token.uid) {
    return rejectSignIn("email linked to another account");
  }

  // First sign-in: link the invited email to its Firebase account
  if (!user.firebaseUid) {
    await prisma.user.update({
      where: { id: user.id },
      data: { firebaseUid: token.uid },
    });
  }

  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: SESSION_DURATION_MS,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, sessionCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_DURATION_MS / 1000,
    path: "/",
  });

  return { error: null };
}

export async function logOut() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);

  redirect("/login");
}
