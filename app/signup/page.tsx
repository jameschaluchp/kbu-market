import { BadgeCheck, MapPin, Wallet } from "lucide-react";
import { AuthForms } from "@/components/auth-forms";
import { ICON_STROKE } from "@/components/icons";
import { KbuLogo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { campuses } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { safeReturn } from "@/lib/session";

const errors: Record<string, string> = {
  email: "Use a KBU student email (u + 12 digits @ms.kbu.ac.th) or professor email (@kbu.ac.th).",
  password: "Enter a password with at least 6 characters.",
  credentials: "Email or password did not match an existing account.",
  invalid: "Fill in your name, faculty, campus, and optional LINE ID (max 50 characters).",
  duplicate: "That KBU email or student ID is already registered. Sign in instead.",
  unavailable: "This demo account is unavailable.",
};

export default async function Signup({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string; error?: string; mode?: string }>;
}) {
  const params = await searchParams;
  const returnTo = safeReturn(params.returnTo);
  const initialMode = params.mode === "login" ? "login" : "register";
  const demoEnabled = process.env.DEMO_LOGIN !== "0";
  const demos = demoEnabled ? await prisma.user.findMany({
    where: { isDemo: true, id: { startsWith: "demo-" } },
    select: { id: true, name: true, campus: true },
    orderBy: { name: "asc" },
  }) : [];
  return <div className="mx-auto grid max-w-3xl gap-5 md:grid-cols-[1.5fr_1fr]">
    <section className="panel space-y-5 p-5 sm:p-7">
      <div className="space-y-3">
        <KbuLogo size={36} showTagline />
        <h1>KBU Market Account</h1>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><BadgeCheck size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" /> @ms.kbu.ac.th &amp; @kbu.ac.th</span>
          <span className="inline-flex items-center gap-1"><Wallet size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" /> 2,000 demo KBU Coins in wallet</span>
        </p>
      </div>
      <AuthForms
        returnTo={returnTo}
        initialMode={initialMode}
        errorMessage={params.error ? errors[params.error] : undefined}
      />
    </section>
    {demoEnabled && <section className="panel h-fit space-y-3 p-5">
      <Badge>Demo data</Badge>
      <h2>Quick demo sign-in</h2>
      <form method="post" action="/api/session">
        <input type="hidden" name="returnTo" value={returnTo} />
        <input type="hidden" name="guestJudge" value="1" />
        <Button type="submit" className="w-full">
          <BadgeCheck size={16} strokeWidth={ICON_STROKE} aria-hidden />
          Join as guest judge
        </Button>
      </form>
      {!!demos.length && <div className="space-y-2 border-t border-border pt-3">
        <p className="text-xs text-muted-foreground">Or pick a preset student account:</p>
        {demos.map(demo => <form key={demo.id} method="post" action="/api/session">
          <input type="hidden" name="returnTo" value={returnTo} />
          <input type="hidden" name="demoId" value={demo.id} />
          <Button variant="outline" type="submit" className="w-full justify-between">
            <span>{demo.name}</span>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin size={16} strokeWidth={ICON_STROKE} aria-hidden />
              {campuses[demo.campus]}
            </span>
          </Button>
        </form>)}
      </div>}
    </section>}
  </div>;
}
