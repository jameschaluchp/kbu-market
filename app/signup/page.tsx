import { BadgeCheck, MapPin, Wallet } from "lucide-react";
import { AuthForms } from "@/components/auth-forms";
import { ICON_STROKE } from "@/components/icons";
import { KbuLogo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale-server";
import { safeReturn } from "@/lib/session";

export default async function Signup({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string; error?: string; mode?: string }>;
}) {
  const [params, locale] = await Promise.all([searchParams, getLocale()]);
  const t = getMessages(locale);
  const returnTo = safeReturn(params.returnTo);
  const initialMode = params.mode === "login" ? "login" : "register";
  const demoEnabled = process.env.DEMO_LOGIN !== "0";
  const demos = demoEnabled ? await prisma.user.findMany({
    where: { isDemo: true, id: { startsWith: "demo-" } },
    select: { id: true, name: true, campus: true },
    orderBy: { name: "asc" },
  }) : [];

  return (
    <div className="mx-auto grid max-w-3xl gap-5 md:grid-cols-[1.5fr_1fr]">
      <section className="panel space-y-5 p-5 sm:p-7">
        <div className="space-y-3">
          <KbuLogo size={36} showTagline />
          <h1>{t.auth.accountTitle}</h1>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <BadgeCheck size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
              {t.auth.emailHint}
            </span>
            <span className="inline-flex items-center gap-1">
              <Wallet size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
              {t.auth.walletHint}
            </span>
          </p>
        </div>
        <AuthForms
          returnTo={returnTo}
          initialMode={initialMode}
          errorMessage={params.error ? t.auth.errors[params.error] : undefined}
          locale={locale}
        />
      </section>

      {demoEnabled && (
        <section className="h-fit space-y-4 rounded-2xl bg-[#fff7f2] p-5">
          <Badge className="bg-white/90 text-[#7c3413]">{t.auth.demoBadge}</Badge>
          <h2>{t.auth.quickDemoTitle}</h2>
          <form method="post" action="/api/session">
            <input type="hidden" name="returnTo" value={returnTo} />
            <input type="hidden" name="guestJudge" value="1" />
            <Button type="submit" className="w-full">
              <BadgeCheck size={16} strokeWidth={ICON_STROKE} aria-hidden />
              {t.auth.joinGuestJudge}
            </Button>
          </form>
          {!!demos.length && (
            <div className="space-y-1.5 border-t border-primary/15 pt-3">
              <p className="text-xs text-muted-foreground">{t.auth.orPreset}</p>
              {demos.map(demo => (
                <form key={demo.id} method="post" action="/api/session">
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <input type="hidden" name="demoId" value={demo.id} />
                  <Button variant="ghost" type="submit" className="w-full justify-between bg-white/75 text-foreground hover:bg-white">
                    <span>{demo.name}</span>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin size={15} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
                      {t.campuses[demo.campus]}
                    </span>
                  </Button>
                </form>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
