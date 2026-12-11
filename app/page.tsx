import Link from "next/link";
import { ChevronDown, Clock, Gift, Zap } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { ICON_STROKE } from "@/components/icons";
import { Feed } from "@/components/feed";
import { BrowseFilterForm } from "@/components/browse-filters";
import { DemoBanner } from "@/components/demo-banner";
import { browseLink, readBrowseFilters } from "@/lib/browse";
import { categories } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { settleExpired } from "@/lib/market";
import { getViewer } from "@/lib/session";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = readBrowseFilters(await searchParams);
  const { q, category, sale, campus, min, max, sort } = filters;
  const viewer = await getViewer();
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
    { href: browseLink(filters, { sort: undefined, sale: sale === "PASS_IT_ON" ? undefined : sale }), label: "Ending soon", active: !sort && sale !== "PASS_IT_ON", Icon: Clock },
    { href: browseLink(filters, { sort: "new", sale: sale === "PASS_IT_ON" ? undefined : sale }), label: "Newly listed", active: sort === "new" && sale !== "PASS_IT_ON", Icon: Zap },
    { href: browseLink(filters, { sale: "PASS_IT_ON", sort: undefined }), label: "Free items", active: sale === "PASS_IT_ON", Icon: Gift },
  ];
  const filterKey = browseLink(filters);
  const count = [category, sale, campus, min, max].filter(value => value !== undefined).length;

  return <div className="grid gap-6 lg:grid-cols-[205px_minmax(0,1fr)]">
    <aside aria-label="Filters" className="hidden border-r border-border pr-5 lg:block">
      <h2 className="mb-4">Filters</h2>
      <BrowseFilterForm key={filterKey} filters={filters} />
    </aside>
    <section aria-labelledby="feed-title" className="min-w-0 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 id="feed-title" className="break-words">{q ? `Results for “${q}”` : category ? categories[category] : "Browse listings"}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{active.length > 60 ? "60+" : items.length} {items.length === 1 ? "listing" : "listings"}</p>
        </div>

      </div>
      <details className="panel group lg:hidden">
        <summary className="flex min-h-10 cursor-pointer items-center justify-between px-3 text-sm font-semibold">Filters{count ? ` (${count})` : ""}<ChevronDown size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground group-open:rotate-180" /></summary>
        <div className="border-t border-border p-3"><BrowseFilterForm key={filterKey} filters={filters} /></div>
      </details>
      <nav aria-label="Listing views" className="flex gap-5 border-b border-border text-sm">
        {tabs.map(({ href, label, active, Icon }) => <Link key={label} href={href} aria-current={active ? "page" : undefined}
          className={"inline-flex items-center gap-1.5 border-b-2 py-2.5 hover:underline " + (active ? "border-primary font-semibold text-foreground" : "border-transparent text-muted-foreground")}>
          <Icon size={16} strokeWidth={ICON_STROKE} aria-hidden className={active ? "text-primary" : "text-muted-foreground"} />
          {label}
        </Link>)}
      </nav>
      {items.some(item => item.isDemo) && <DemoBanner />}
      {items.length ? <Feed items={items} serverTime={Date.now()} signedIn={!!viewer} />
        : <div className="py-6"><h2>{invalidRange ? "Check the price range" : "No listings match"}</h2><Link href="/" className="mt-2 inline-block text-sm underline">Browse all listings</Link></div>}
    </section>
  </div>;
}
