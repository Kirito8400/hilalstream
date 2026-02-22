import { createCookieSessionStorage, redirect } from "@remix-run/node";
import bcrypt from "bcryptjs";
import { prisma } from "~/db.server";

// ── Session Storage ───────────────────────────────────────────────────────────
export const sessionStorage = createCookieSessionStorage({
  cookie: {
    name: "__hilalstream_admin",
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secrets: [process.env.SESSION_SECRET ?? "s3cr3t"],
    secure: process.env.NODE_ENV === "production",
  },
});

export async function getSession(request: Request) {
  const cookie = request.headers.get("Cookie");
  return sessionStorage.getSession(cookie);
}

// ── Auth Helpers ──────────────────────────────────────────────────────────────

export async function requireAdminUser(request: Request) {
  const session = await getSession(request);
  const userId = session.get("adminUserId");
  if (!userId) {
    throw redirect(`/admin/login?redirectTo=${new URL(request.url).pathname}`);
  }
  return userId as number;
}

export async function loginAdmin(username: string, password: string) {
  const user = await prisma.adminUser.findUnique({ where: { username } });
  if (!user) return null;
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;
  return user;
}

export async function createAdminSession(userId: number, redirectTo: string) {
  const session = await sessionStorage.getSession();
  session.set("adminUserId", userId);
  return redirect(redirectTo, {
    headers: {
      "Set-Cookie": await sessionStorage.commitSession(session),
    },
  });
}

export async function destroyAdminSession(request: Request) {
  const session = await getSession(request);
  return redirect("/admin/login", {
    headers: {
      "Set-Cookie": await sessionStorage.destroySession(session),
    },
  });
}
