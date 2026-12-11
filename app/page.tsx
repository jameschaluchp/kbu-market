import Link from "next/link";
import { ArrowUpRight, CirclePlus, Search, Zap } from "lucide-react";
import { Prisma } from "@prisma/client";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Feed } from "@/components/feed";
import { categories } from "@/lib/catalog";
import { prisma } from "@/lib/db";
import { settleExpired } from "@/lib/market";
import { getViewer } from "@/lib/session";

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const category = typeof params.category === "string" && Object.hasOwn(categories, params.category)
    ? params.category as keyof typeof categories : undefined;
  const viewer = await getViewer();
  await settleExpired();
  const where: Prisma.ItemWhereInput = {
    status: "LIVE", category,
    ...(q && { OR: [{ title: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] }),
  };
  const active = await prisma.item.findMany({
    where,
    include: { seller: { select: { faculty: true } }, bids: { orderBy: { amount: "desc" }, take: 1 }, _count: { select: { bids: true } } },
    orderBy: [{ endsAt: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }, { id: "asc" }],
    take: 60,
  });
  const items = active.map(item => ({
    id: item.id, title: item.title, campus: item.campus, faculty: item.seller.faculty, photoUrl: item.photoUrl,
    saleType: item.saleType, endsAt: item.endsAt?.toISOString() ?? null, isDemo: item.isDemo,
    price: item.bids[0]?.amount ?? item.startPrice, bidCount: item._count.bids, own: viewer?.id === item.sellerId,
  }));

  return <div className="space-y-6">
    <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary-dark to-primary px-5 py-5 text-primary-foreground sm:px-10 sm:py-11">
      <div aria-hidden className="absolute -top-20 -right-25 size-75 rounded-full border-32 border-white/10 sm:size-100" />
      <div aria-hidden className="absolute -right-12 -bottom-38 size-65 rounded-full bg-white/10 sm:right-24" />
      <div className="relative max-w-xl">
        <Badge className="mb-3 bg-white/15 text-white">Life at KBU</Badge>
        <h1 className="text-3xl sm:text-5xl">Find it on campus.</h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-white/85 sm:text-base">Trade second-hand finds with students at Romklao and Pattanakarn.</p>
        <Link href="/post" className={buttonVariants({ className: "mt-5 hidden bg-accent text-accent-foreground hover:bg-accent/90 sm:inline-flex" })}><CirclePlus size={17} aria-hidden /> Post an item <ArrowUpRight size={15} aria-hidden /></Link>
      </div>
    </section>

    <section aria-labelledby="feed-title" className="space-y-4">
      <div className="flex items-end justify-between gap-3">
        <div className="flex items-center gap-2"><Zap size={21} className="text-primary" aria-hidden /><h2 id="feed-title">Live marketplace</h2></div>
        <p className="shrink-0 text-xs font-bold text-muted-foreground">{items.length === 60 ? "60+" : items.length} {items.length === 1 ? "listing" : "listings"}</p>
      </div>
      <form className="panel grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(180px,0.45fr)_auto]">
        <label className="col-span-2 sm:col-span-1">Search<input type="search" name="q" defaultValue={q} placeholder="Try calculator or uniform" maxLength={100} /></label>
        <label>Category<select name="category" defaultValue={category ?? ""}>
          <option value="">All categories</option>
          {Object.entries(categories).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
        </select></label>
        <Button type="submit"><Search size={16} aria-hidden /> Find items</Button>
      </form>
      {items.length ? <Feed items={items} serverTime={Date.now()} signedIn={!!viewer} />
        : <div className="panel space-y-3 p-7"><h2>No live listings match</h2><Link href="/" className={buttonVariants({ variant: "outline" })}>Clear filters</Link></div>}
    </section>
  </div>;
}
