import { randomInt } from "node:crypto";
import { Prisma, Campus } from "@prisma/client";
import { ensureUserSchema, prisma } from "@/lib/db";
import { STARTER_COINS } from "@/lib/catalog";
import { FACULTY_IDS } from "@/lib/faculties";
import { hashPassword, normalizeLineId, parseKbuEmail, verifyPassword } from "@/lib/auth";
import { clearSession, safeReturn, sameOrigin, startSession } from "@/lib/session";

function redirect(location: string) {
  return new Response(null, { status: 303, headers: { Location: location } });
}

async function createGuestJudge() {
  for (let attempt = 0; attempt < 5; attempt++) {
    const suffix = randomInt(1000, 10_000);
    const studentId = `69${randomInt(100_000_000, 1_000_000_000)}${randomInt(0, 10)}`;
    try {
      return await prisma.user.create({
        data: {
          name: `Guest Judge #${suffix}`,
          faculty: "OTHER",
          role: "STUDENT",
          studentId,
          campus: Campus.ROMKLAO,
          lineId: `judge.${suffix}`,
          verified: true,
          isDemo: true,
          walletBalance: STARTER_COINS,
          walletTransactions: { create: { amount: STARTER_COINS, type: "STARTER" } },
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") continue;
      throw error;
    }
  }
  throw new Error("Could not allocate a unique guest judge account.");
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response("Forbidden", { status: 403 });
  const form = await request.formData().catch(() => null);
  if (!form) return new Response("Invalid form", { status: 400 });
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const returnTo = safeReturn(form.get("returnTo"));
  const fail = (error: string, mode?: string) => {
    const params = new URLSearchParams({ error, returnTo });
    if (mode) params.set("mode", mode);
    return redirect("/signup?" + params);
  };
  const demoEnabled = process.env.DEMO_LOGIN !== "0";

  if (field("logout")) {
    await clearSession();
    return redirect("/");
  }

  await ensureUserSchema();

  if (field("guestJudge")) {
    if (!demoEnabled) return fail("unavailable");
    const judge = await createGuestJudge();
    await startSession(judge.id, request);
    return redirect(returnTo);
  }

  const demoId = field("demoId");
  if (demoId) {
    const demo = demoEnabled && await prisma.user.findFirst({ where: { id: demoId, isDemo: true } });
    if (!demo) return fail("unavailable");
    await startSession(demo.id, request);
    return redirect(returnTo);
  }

  const mode = field("mode");
  if (mode === "login") {
    const email = field("email").toLowerCase();
    const password = String(form.get("password") ?? "");
    if (!email || !password) return fail("credentials", "login");
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !verifyPassword(password, user.passwordHash)) return fail("credentials", "login");
    await startSession(user.id, request);
    return redirect(returnTo);
  }

  const parsedEmail = parseKbuEmail(field("email"));
  if (!parsedEmail) return fail("email");
  const password = String(form.get("password") ?? "");
  if (password.length < 6 || password.length > 100) return fail("password");

  const name = field("name");
  const faculty = field("faculty");
  const campus = field("campus") as Campus;
  const line = normalizeLineId(field("lineId"));

  if (
    !name ||
    name.length > 60 ||
    !FACULTY_IDS.has(faculty) ||
    !Object.values(Campus).includes(campus) ||
    !line.valid
  ) {
    return fail("invalid");
  }

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email: parsedEmail.email,
        passwordHash: hashPassword(password),
        role: parsedEmail.role,
        studentId: parsedEmail.studentId,
        faculty,
        campus,
        lineId: line.value,
        verified: true,
        walletBalance: STARTER_COINS,
        walletTransactions: { create: { amount: STARTER_COINS, type: "STARTER" } },
      },
    });
    await startSession(user.id, request);
    return redirect(returnTo);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return fail("duplicate");
    throw error;
  }
}
