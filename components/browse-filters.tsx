import Link from "next/link";
import type { Campus, Category, SaleType } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { campuses, categories, saleTypes } from "@/lib/catalog";
import { browseLink, type BrowseFilters } from "@/lib/browse";
import { getMessages, type Locale } from "@/lib/i18n";

export function BrowseFilterForm({ filters, locale = "th" }: { filters: BrowseFilters; locale?: Locale }) {
  const t = getMessages(locale);
  return <form action="/" aria-label={t.feed.filters} className="grid gap-4">
    <input type="hidden" name="q" value={filters.q} />
    {filters.sort && <input type="hidden" name="sort" value={filters.sort} />}
    <label>{t.feed.category}
      <select name="category" defaultValue={filters.category ?? ""}>
        <option value="">{t.nav.allCategories}</option>
        {(Object.keys(categories) as Category[]).map(value => <option key={value} value={value}>{t.categories[value]}</option>)}
      </select>
    </label>
    <label>{t.feed.saleType}
      <select name="sale" defaultValue={filters.sale ?? ""}>
        <option value="">{t.feed.allSaleTypes}</option>
        {(Object.keys(saleTypes) as SaleType[]).map(value => <option key={value} value={value}>{t.saleTypes[value]}</option>)}
      </select>
    </label>
    <label>{t.feed.campus}
      <select name="campus" defaultValue={filters.campus ?? ""}>
        <option value="">{t.feed.bothCampuses}</option>
        {(Object.keys(campuses) as Campus[]).map(value => <option key={value} value={value}>{t.campuses[value]}</option>)}
      </select>
    </label>
    <fieldset className="grid grid-cols-2 gap-2">
      <legend className="mb-1.5 text-sm font-medium">{t.feed.priceLabel}</legend>
      <input aria-label={t.feed.minPrice} name="min" type="number" inputMode="numeric" min={0} max={1_000_000} placeholder={t.feed.minPrice} defaultValue={filters.min} />
      <input aria-label={t.feed.maxPrice} name="max" type="number" inputMode="numeric" min={0} max={1_000_000} placeholder={t.feed.maxPrice} defaultValue={filters.max} />
    </fieldset>
    <div className="flex items-center gap-3 pt-1">
      <Button type="submit" variant="soft" className="rounded-full px-4">{t.feed.applyFilters}</Button>
      <Link href={browseLink({ q: filters.q, sort: filters.sort, sale: undefined, campus: undefined, category: undefined, min: undefined, max: undefined })} className="text-sm font-medium text-muted-foreground hover:text-foreground hover:underline">{t.feed.clear}</Link>
    </div>
  </form>;
}
