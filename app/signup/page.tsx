import { BadgeCheck, MapPin, Wallet } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import { KbuLogo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { campuses } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { safeReturn } from "@/lib/session";

const errors: Record<string, string> = {
  invalid: "Enter a name, faculty, campus, LINE ID and a student ID with 10–13 digits.",
  duplicate: "That student ID is already registered. Use the browser where you joined.",
  unavailable: "This demo account is unavailable.",
};

export default async function Signup({ searchParams }: { searchParams: Promise<{ returnTo?: string; error?: string }> }) {
  const params = await searchParams;
  const returnTo = safeReturn(params.returnTo);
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
        <h1>Create a KBU Market account</h1>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><BadgeCheck size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" /> KBU student ID format check</span>
          <span className="inline-flex items-center gap-1"><Wallet size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" /> 2,000 demo KBU Coins in wallet</span>
        </p>
      </div>
      {params.error && errors[params.error] && <p role="alert" className="text-sm font-bold text-destructive">{errors[params.error]}</p>}
      <form action="/api/session" method="post" className="grid gap-4">
        <input type="hidden" name="returnTo" value={returnTo} />
        <label>Name<input name="name" autoComplete="name" required maxLength={60} /></label>
        <label>Student ID<input name="studentId" required inputMode="numeric" pattern="[0-9]{10,13}" maxLength={13} placeholder="10–13 digits" /></label>
        <label>Faculty<input name="faculty" autoComplete="organization" required maxLength={70} placeholder="e.g. Engineering" /></label>
        <label>Campus<select name="campus">{Object.entries(campuses).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></label>
        <label>LINE ID<input name="lineId" required maxLength={40} placeholder="Visible to your trade partner after a sale" /></label>
        <Button type="submit">Create account</Button>
      </form>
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
