"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CirclePlus, Search, Shield, Sprout, Wallet } from "lucide-react";
import { categories, coins } from "@/lib/catalog";
import { browseLink, readBrowseFilters } from "@/lib/browse";
import { Button } from "@/components/ui/button";
import { CategoryIcon, ICON_STROKE } from "@/components/icons";
import { KbuLogo } from "@/components/logo";

export function MarketHeader({ balance, isAdmin = false }: { balance: number | null; isAdmin?: boolean }) {
  const path = usePathname();
  const query = useSearchParams();
  const filters = readBrowseFilters(path === "/" ? Object.fromEntries(query) : {});
  const links = [[undefined, "All categories"], ...Object.entries(categories)] as [keyof typeof categories | undefined, string][];

  return <header className="border-b border-border bg-card">
    <div className="page-shell grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-2 py-2 sm:gap-x-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:py-3">
      <Link href="/" className="flex w-fit items-center whitespace-nowrap" aria-label="KBU Market home">
        <KbuLogo size={32} />
      </Link>
      <nav aria-label="Account and selling" className="flex min-w-0 items-center justify-end gap-3 whitespace-nowrap text-xs sm:gap-4 sm:text-sm lg:order-3">
        {isAdmin && (
          <Link href="/admin" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
            <Shield size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
            Admin
          </Link>
        )}
        <Link href="/impact" className="hidden items-center gap-1.5 text-muted-foreground hover:text-foreground hover:underline md:inline-flex">
          <Sprout size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
          Impact
        </Link>
        <Link href="/post" className="inline-flex items-center gap-1.5 font-semibold hover:underline">
          <CirclePlus size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
          Post item
        </Link>
        {balance === null ? (
          <Link href="/signup" className="hover:underline">Sign in</Link>
        ) : (
          <Link href="/profile" className="inline-flex items-center gap-1.5 hover:underline">
            <Wallet size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
            <span className="sm:hidden">Profile</span>
            <span className="hidden tabular-nums sm:inline">{coins(balance)} coins</span>
          </Link>
        )}
      </nav>
      <form action="/" role="search" aria-label="Marketplace search" className="col-span-2 grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,7.75rem)_2.75rem] overflow-hidden rounded-md border border-foreground sm:grid-cols-[minmax(0,1fr)_minmax(0,11rem)_6rem] lg:order-2 lg:col-span-1">
        <input key={filters.q} name="q" type="search" aria-label="Search listings" placeholder="Search listings" defaultValue={filters.q} maxLength={100} className="min-h-11 rounded-none border-0 text-base focus-visible:-outline-offset-2" />
        <select key={filters.category} name="category" aria-label="Search category" defaultValue={filters.category ?? ""} className="min-h-11 truncate rounded-none border-0 border-l border-border pl-2 text-xs sm:text-sm">
          <option value="">All categories</option>
          {Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <Button type="submit" className="min-h-11 rounded-none px-2" aria-label="Search">
          <Search size={17} strokeWidth={ICON_STROKE} aria-hidden className="sm:hidden" />
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <Search size={16} strokeWidth={ICON_STROKE} aria-hidden />
            Search
          </span>
        </Button>
      </form>
    </div>
    <nav aria-label="Listing categories" className="relative border-t border-border">
      <div className="page-shell flex gap-5 overflow-x-auto pr-8 text-sm [scrollbar-width:none] sm:gap-7">
        {links.map(([category, label]) => {
          const active = path === "/" && filters.category === category && !filters.sale && !filters.sort;
          return <Link key={category ?? "all"} href={browseLink(filters, { category, sale: undefined, sort: undefined })}
            aria-current={active ? "page" : undefined}
            className={"inline-flex shrink-0 items-center gap-1.5 border-b-2 px-0.5 py-2.5 hover:underline " + (active ? "border-primary font-semibold text-foreground" : "border-transparent text-muted-foreground")}>
            <CategoryIcon category={category} size={16} className={active ? "text-primary" : "text-muted-foreground"} />
            {label}
          </Link>;
        })}
      </div>
    </nav>
  </header>;
}
