import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { ensureUserSchema, prisma } from "./db";

const cookieName = "kbu_session";
const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export const getViewer = cache(async () => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token || !/^[\w-]{43}$/.test(token)) return null;
  await ensureUserSchema();
  const session = await prisma.session.findUnique({ where: { tokenHash: digest(token) }, include: { user: true } });
  return session && session.expiresAt > new Date() ? session.user : null;
});

export async function startSession(userId: string, request: Request) {
  await clearSession();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + 30 * 86400_000);
  await prisma.session.create({ data: { userId, tokenHash: digest(token), expiresAt } });
  (await cookies()).set(cookieName, token, {
    httpOnly: true, sameSite: "lax", path: "/", expires: expiresAt,
    secure: request.headers.get("x-forwarded-proto") === "https" || new URL(request.url).protocol === "https:",
  });
}

export async function clearSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await prisma.session.deleteMany({ where: { tokenHash: digest(token) } });
  jar.delete(cookieName);
}

export function sameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "none") return site === "same-origin";
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const forwarded = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
    return new URL(origin).host === (forwarded ?? request.headers.get("host") ?? new URL(request.url).host);
  } catch {
    return false;
  }
}

export function safeReturn(value: unknown) {
  return typeof value === "string" && /^\/(?![\/\\])/.test(value) && !/[\\\u0000-\u0020]/.test(value) ? value : "/";
}
