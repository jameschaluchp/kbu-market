import Link from "next/link";
import { CirclePlus, Search } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import { KbuLogo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="panel mx-auto my-8 max-w-lg space-y-5 p-6 text-center sm:p-8">
      <div className="flex justify-center">
        <KbuLogo size={36} showTagline />
      </div>
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-wider text-primary uppercase">Error 404</p>
        <h1>Page or listing not found</h1>
        <p className="text-sm text-muted-foreground">
          This listing may have been removed, or the link might be mistyped. Browse live campus finds or post a new item.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Link href="/" className={buttonVariants()}>
          <Search size={16} strokeWidth={ICON_STROKE} aria-hidden />
          Browse listings
        </Link>
        <Link href="/post" className={buttonVariants({ variant: "outline" })}>
          <CirclePlus size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
          Post an item
        </Link>
      </div>
    </section>
  );
}
