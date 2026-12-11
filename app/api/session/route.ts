import { Prisma, Campus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { STARTER_COINS, STUDENT_ID } from "@/lib/catalog";
import { clearSession, safeReturn, sameOrigin, startSession } from "@/lib/session";

function redirect(location: string) {
  return new Response(null, { status: 303, headers: { Location: location } });
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response("Forbidden", { status: 403 });
  const form = await request.formData().catch(() => null);
  if (!form) return new Response("Invalid form", { status: 400 });
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const returnTo = safeReturn(form.get("returnTo"));
  const fail = (error: string) => redirect("/signup?" + new URLSearchParams({ error, returnTo }));
  if (field("logout")) {
    await clearSession();
    return redirect("/");
  }
  const demoId = field("demoId");
  if (demoId) {
    const demo = process.env.DEMO_LOGIN === "1" && await prisma.user.findFirst({ where: { id: demoId, isDemo: true } });
    if (!demo) return fail("unavailable");
    await startSession(demo.id, request);
    return redirect(returnTo);
  }
  const name = field("name");
  const faculty = field("faculty");
  const studentId = field("studentId");
  const lineId = field("lineId");
  const campus = field("campus") as Campus;
  if (!name || name.length > 60 || !faculty || faculty.length > 70 || !STUDENT_ID.test(studentId) ||
    !/^[a-zA-Z0-9._-]{1,40}$/.test(lineId) || !Object.values(Campus).includes(campus)) return fail("invalid");
  try {
    const user = await prisma.user.create({ data: {
      name, faculty, studentId, campus, lineId, verified: true, walletBalance: STARTER_COINS,
      walletTransactions: { create: { amount: STARTER_COINS, type: "STARTER" } },
    } });
    await startSession(user.id, request);
    return redirect(returnTo);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return fail("duplicate");
    throw error;
  }
}
