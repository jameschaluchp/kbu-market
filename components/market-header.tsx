"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CirclePlus, Search, Shield, Sprout, UserRound, Wallet, X } from "lucide-react";
import { categories, coins } from "@/lib/catalog";
import { browseLink, readBrowseFilters } from "@/lib/browse";
import { Button } from "@/components/ui/button";
import { ChatNotifier } from "@/components/chat-notifier";
import { CategoryIcon, ICON_STROKE } from "@/components/icons";
import { LanguageSwitcher, useLanguage } from "@/components/language-provider";
import { KbuLogo } from "@/components/logo";

export function MarketHeader({
  balance,
  viewerId = null,
  isAdmin = false,
}: {
  balance: number | null;
  viewerId?: string | null;
  isAdmin?: boolean;
}) {
  const path = usePathname();
  const router = useRouter();
  const query = useSearchParams();
  const { t } = useLanguage();
  const filters = readBrowseFilters(path === "/" ? Object.fromEntries(query) : {});
  const [searchValue, setSearchValue] = useState(filters.q);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSearchValue(filters.q);
  }, [filters.q]);

  const links = [[undefined, t.nav.allCategories], ...(Object.keys(categories) as (keyof typeof categories)[]).map(key => [key, t.categories[key]] as const)] as [keyof typeof categories | undefined, string][];

  function clearSearch() {
    setSearchValue("");
    if (path === "/" && filters.q) {
      router.push(browseLink(filters, { q: "" }));
    } else {
      inputRef.current?.focus();
    }
  }

  return <header className="border-b border-border bg-card">
    <div className="page-shell grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 py-2 sm:gap-x-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:py-3">
      <Link href="/" className="flex w-fit items-center whitespace-nowrap" aria-label="KBU Market home">
        <KbuLogo size={32} />
      </Link>
      <nav aria-label="Account and selling" className="flex min-w-0 flex-wrap items-center justify-end gap-x-2 gap-y-1 text-xs sm:gap-x-3.5 sm:text-sm lg:order-3">
        <LanguageSwitcher />
        {isAdmin && (
          <Link href="/admin" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
            <Shield size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
            <span className="hidden sm:inline">{t.nav.admin}</span>
          </Link>
        )}
        <Link href="/impact" className="hidden items-center gap-1.5 text-muted-foreground hover:text-foreground hover:underline md:inline-flex">
          <Sprout size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" />
          {t.nav.impact}
        </Link>
        <Link href="/post" className="hidden items-center gap-1.5 font-semibold hover:underline sm:inline-flex">
          <CirclePlus size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
          {t.nav.postItem}
        </Link>
        {balance === null ? (
          <Link href="/signup" className="hover:underline">{t.nav.signIn}</Link>
        ) : (
          <>
            <ChatNotifier key={viewerId ?? "signed-in"} viewerId={viewerId} />
            <Link
              href="/profile"
              aria-label={`${t.nav.profile} · ${coins(balance)} ${t.nav.coins}`}
              title={`${t.nav.profile} · ${coins(balance)} ${t.nav.coins}`}
              className="inline-flex min-h-8 items-center gap-1 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-xs font-semibold tabular-nums hover:bg-secondary sm:min-h-0 sm:gap-1.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:text-sm sm:font-semibold sm:hover:bg-transparent sm:hover:underline"
            >
              <UserRound size={16} strokeWidth={ICON_STROKE} aria-hidden className="shrink-0 text-primary" />
              <span aria-hidden className="mx-0.5 h-3.5 w-px shrink-0 bg-border sm:mx-0" />
              <Wallet size={16} strokeWidth={ICON_STROKE} aria-hidden className="shrink-0 text-primary" />
              <span className="sm:hidden">{coins(balance)}</span>
              <span className="hidden sm:inline"><span className="tabular-nums">{coins(balance)}</span> {t.nav.coins}</span>
            </Link>
          </>
        )}
      </nav>
      <form
        action="/"
        role="search"
        aria-label={t.nav.search}
        className="col-span-2 grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,7.25rem)_2.75rem] overflow-hidden rounded-md border border-foreground bg-card sm:flex sm:h-11 sm:w-full sm:items-center sm:overflow-visible sm:rounded-full sm:border sm:border-border sm:bg-card sm:pr-1 sm:pl-3.5 sm:shadow-2xs sm:transition-all sm:hover:border-foreground/30 sm:focus-within:border-primary sm:focus-within:ring-2 sm:focus-within:ring-primary/15 lg:order-2 lg:col-span-1 lg:mx-auto lg:max-w-2xl"
      >
        <Search
          size={16}
          strokeWidth={ICON_STROKE}
          aria-hidden
          className="mr-2 hidden shrink-0 text-muted-foreground sm:block"
        />
        <div className="relative flex min-w-0 flex-1 items-center">
          <input
            ref={inputRef}
            name="q"
            type="search"
            aria-label={t.nav.searchPlaceholder}
            placeholder={t.nav.searchPlaceholder}
            value={searchValue}
            onChange={event => setSearchValue(event.target.value)}
            maxLength={100}
            className="min-h-11 w-full rounded-none border-0 bg-transparent pr-7 text-base focus-visible:-outline-offset-2 sm:h-9 sm:min-h-0 sm:px-0 sm:pr-7 sm:text-sm sm:focus-visible:outline-none"
          />
          {searchValue && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label={t.feed.clearSearch}
              className="absolute right-1 grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X size={14} strokeWidth={ICON_STROKE} aria-hidden />
            </button>
          )}
        </div>
        <span aria-hidden className="mx-1.5 hidden h-5 w-px shrink-0 bg-border sm:block" />
        <select
          key={filters.category}
          name="category"
          aria-label={t.feed.category}
          defaultValue={filters.category ?? ""}
          className="min-h-11 truncate rounded-none border-0 border-l border-border bg-transparent py-2 pr-7 pl-2 text-xs sm:h-9 sm:min-h-0 sm:w-44 sm:shrink-0 sm:rounded-full sm:border-l-0 sm:py-1 sm:pr-8 sm:pl-3 sm:text-sm sm:font-medium sm:text-foreground/85 sm:transition-colors sm:hover:bg-muted/70 sm:hover:text-foreground sm:focus-visible:outline-none"
        >
          <option value="">{t.nav.allCategories}</option>
          {(Object.keys(categories) as (keyof typeof categories)[]).map(value => <option key={value} value={value}>{t.categories[value]}</option>)}
        </select>
        <Button
          type="submit"
          className="min-h-11 rounded-none px-2 sm:ml-1 sm:h-9 sm:min-h-0 sm:shrink-0 sm:rounded-full sm:px-4 sm:text-sm"
          aria-label={t.nav.search}
        >
          <Search size={17} strokeWidth={ICON_STROKE} aria-hidden className="sm:hidden" />
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            {t.nav.search}
          </span>
        </Button>
      </form>
    </div>
    <nav aria-label="Listing categories" className="relative min-w-0 border-t border-border">
      <div className="page-shell flex min-w-0 gap-5 overflow-x-auto pr-8 text-sm [scrollbar-width:none] sm:gap-7">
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
