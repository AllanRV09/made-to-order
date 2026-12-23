import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getAdminAuth } from "@/lib/firebase-admin";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE } from "@/lib/session-cookie";

// Every page that reads business data must call this first
export const requireUser = cache(async () => {
  // Token checks need the current time, so never prerender this
  await connection();

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE)?.value;

  if (!sessionCookie) {
    redirect("/login");
  }

  const token = await getAdminAuth()
    .verifySessionCookie(sessionCookie)
    .catch(() => null);

  const user = token
    ? await prisma.user.findUnique({
        where: { firebaseUid: token.uid },
        include: { business: true },
      })
    : null;

  if (!user) {
    redirect("/login");
  }

  return user;
});
