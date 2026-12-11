import Link from "next/link";
import { ChevronDown, CirclePlus, Clock, Gift, SearchX, Zap } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { ICON_STROKE } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { Feed } from "@/components/feed";
import { BrowseFilterForm } from "@/components/browse-filters";
import { DemoBanner } from "@/components/demo-banner";
import { browseLink, readBrowseFilters } from "@/lib/browse";
import { categories } from "@/lib/catalog";
import { ensureUserSchema, prisma } from "@/lib/db";
import { getMessages } from "@/lib/i18n";
import { getLocale } from "@/lib/locale-server";
import { settleExpired } from "@/lib/market";
import { getViewer } from "@/lib/session";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [filters, viewer, locale] = await Promise.all([
    searchParams.then(readBrowseFilters),
    getViewer(),
    getLocale(),
  ]);
  await ensureUserSchema();
  const t = getMessages(locale);
  const { q, category, sale, campus, min, max, sort } = filters;
  await settleExpired();
  const where: Prisma.ItemWhereInput = {
    status: "LIVE", category, saleType: sale, campus,
    ...(q && { OR: [{ title: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] }),
  };
  const invalidRange = min !== undefined && max !== undefined && min > max;
  if (min !== undefined || max !== undefined) {
    // A listing's displayed price is its highest bid, or its opening price before any bids.
    where.AND = [{
      OR: [
        { bids: { none: {} }, startPrice: { gte: min, lte: max } },
        { bids: { some: { amount: { gte: min } }, ...(max === undefined ? {} : { none: { amount: { gt: max } } }) } },
      ],
    }];
  }
  const active = invalidRange ? [] : await prisma.item.findMany({
    where,
    include: { seller: { select: { faculty: true } }, bids: { orderBy: { amount: "desc" }, take: 1 }, _count: { select: { bids: true } } },
    orderBy: sort === "new"
      ? [{ createdAt: "desc" }, { id: "asc" }]
      : [{ endsAt: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }, { id: "asc" }],
    take: 61,
  });
  const items = active.slice(0, 60).map(item => ({
    id: item.id, title: item.title, category: item.category, campus: item.campus, faculty: item.seller.faculty, photoUrl: item.photoUrl,
    saleType: item.saleType, endsAt: item.endsAt?.toISOString() ?? null, isDemo: item.isDemo,
    price: item.bids[0]?.amount ?? item.startPrice, bidCount: item._count.bids, own: viewer?.id === item.sellerId,
  }));

  const tabs = [
    { href: browseLink(filters, { sort: undefined, sale: sale === "PASS_IT_ON" ? undefined : sale }), label: t.feed.endingSoon, active: !sort && sale !== "PASS_IT_ON", Icon: Clock },
    { href: browseLink(filters, { sort: "new", sale: sale === "PASS_IT_ON" ? undefined : sale }), label: t.feed.newlyListed, active: sort === "new" && sale !== "PASS_IT_ON", Icon: Zap },
    { href: browseLink(filters, { sale: "PASS_IT_ON", sort: undefined }), label: t.feed.freeItems, active: sale === "PASS_IT_ON", Icon: Gift },
  ];
  const filterKey = browseLink(filters);
  const count = [category, sale, campus, min, max].filter(value => value !== undefined).length;

  return <div className="grid gap-6 lg:grid-cols-[205px_minmax(0,1fr)]">
    <aside aria-label={t.feed.filters} className="hidden border-r border-border pr-5 lg:block">
      <h2 className="mb-4">{t.feed.filters}</h2>
      <BrowseFilterForm key={filterKey} filters={filters} locale={locale} />
    </aside>
    <section aria-labelledby="feed-title" className="min-w-0 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 id="feed-title" className="break-words">{q ? t.feed.resultsFor(q) : category ? t.categories[category] : t.feed.browseListings}</h1>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <p>{t.feed.listingCount(items.length, active.length > 60)}</p>
            {q && (
              <Link href={browseLink(filters, { q: "" })} className="text-xs font-medium text-primary underline underline-offset-2">
                {t.feed.clearSearch}
              </Link>
            )}
          </div>
        </div>

      </div>
      <details className="panel group lg:hidden">
        <summary className="flex min-h-10 cursor-pointer items-center justify-between px-3 text-sm font-semibold">{t.feed.filters}{count ? ` (${count})` : ""}<ChevronDown size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground group-open:rotate-180" /></summary>
        <div className="border-t border-border p-3"><BrowseFilterForm key={filterKey} filters={filters} locale={locale} /></div>
      </details>
      <nav aria-label="Listing views" className="flex gap-4 overflow-x-auto border-b border-border text-sm [scrollbar-width:none] sm:gap-5">
        {tabs.map(({ href, label, active, Icon }) => <Link key={label} href={href} aria-current={active ? "page" : undefined}
          className={"inline-flex shrink-0 items-center gap-1.5 border-b-2 py-2.5 hover:underline " + (active ? "border-primary font-semibold text-foreground" : "border-transparent text-muted-foreground")}>
          <Icon size={16} strokeWidth={ICON_STROKE} aria-hidden className={active ? "text-primary" : "text-muted-foreground"} />
          {label}
        </Link>)}
      </nav>
      {items.some(item => item.isDemo) && <DemoBanner locale={locale} />}
      {items.length ? <Feed items={items} serverTime={Date.now()} signedIn={!!viewer} />
        : <div className="panel mx-auto max-w-md space-y-3 p-6 text-center sm:p-8">
          <div className="mx-auto grid size-11 place-items-center rounded-full bg-secondary">
            <SearchX size={18} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
          </div>
          <div className="space-y-1">
            <h2>{invalidRange ? t.feed.invalidRangeTitle : t.feed.noMatchTitle}</h2>
            <p className="text-sm text-muted-foreground">
              {invalidRange ? t.feed.invalidRangeBody : t.feed.noMatchBody}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <Link href="/" className={buttonVariants({ variant: "outline" })}>{t.feed.clearFilters}</Link>
            <Link href="/post" className={buttonVariants()}>
              <CirclePlus size={16} strokeWidth={ICON_STROKE} aria-hidden />
              {t.feed.postAnItem}
            </Link>
          </div>
        </div>}
    </section>
  </div>;
}
