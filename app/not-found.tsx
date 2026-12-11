import Link from "next/link";
import { CirclePlus, Search } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import { KbuLogo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale-server";

export default async function NotFound() {
  const locale = await getLocale();
  const t = getMessages(locale);

  return (
    <section className="panel mx-auto my-8 max-w-lg space-y-5 p-6 text-center sm:p-8">
      <div className="flex justify-center">
        <KbuLogo size={36} showTagline />
      </div>
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">{t.errors.notFoundCode}</p>
        <h1>{t.errors.notFoundTitle}</h1>
        <p className="text-sm text-muted-foreground">{t.errors.notFoundBody}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Link href="/" className={buttonVariants()}>
          <Search size={16} strokeWidth={ICON_STROKE} aria-hidden />
          {t.feed.browseListings}
        </Link>
        <Link href="/post" className={buttonVariants({ variant: "outline" })}>
          <CirclePlus size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
          {t.feed.postAnItem}
        </Link>
      </div>
    </section>
  );
}
