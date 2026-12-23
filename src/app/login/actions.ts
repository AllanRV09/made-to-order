"use server";

import { cookies } from "next/headers";
import { getAdminAuth } from "@/lib/firebase-admin";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, SESSION_DURATION_MS } from "@/lib/session-cookie";

const NO_ACCESS = "Esta cuenta no tiene acceso. Pedile ayuda al administrador.";

export async function signIn(
  idToken: string,
): Promise<{ error: string | null }> {
  const auth = getAdminAuth();
  const token = await auth.verifyIdToken(idToken).catch(() => null);

  if (!token?.email || !token.email_verified) {
    return { error: NO_ACCESS };
  }

  const user = await prisma.user.findUnique({
    where: { email: token.email.toLowerCase() },
  });

  if (!user || (user.firebaseUid && user.firebaseUid !== token.uid)) {
    return { error: NO_ACCESS };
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
