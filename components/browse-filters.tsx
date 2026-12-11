import Link from "next/link";
import { Button } from "@/components/ui/button";
import { campuses, categories, saleTypes } from "@/lib/catalog";
import { browseLink, type BrowseFilters } from "@/lib/browse";

export function BrowseFilterForm({ filters }: { filters: BrowseFilters }) {
  return <form action="/" aria-label="Listing filters" className="grid gap-4">
    <input type="hidden" name="q" value={filters.q} />
    {filters.sort && <input type="hidden" name="sort" value={filters.sort} />}
    <label>Category
      <select name="category" defaultValue={filters.category ?? ""}>
        <option value="">All categories</option>
        {Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    <label>Sale type
      <select name="sale" defaultValue={filters.sale ?? ""}>
        <option value="">All sale types</option>
        {Object.entries(saleTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    <label>Campus
      <select name="campus" defaultValue={filters.campus ?? ""}>
        <option value="">Both campuses</option>
        {Object.entries(campuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
    <fieldset className="grid grid-cols-2 gap-2">
      <legend className="mb-1.5 text-sm font-medium">Price (฿)</legend>
      <input aria-label="Minimum price in baht" name="min" type="number" inputMode="numeric" min={0} max={1_000_000} placeholder="Min ฿" defaultValue={filters.min} />
      <input aria-label="Maximum price in baht" name="max" type="number" inputMode="numeric" min={0} max={1_000_000} placeholder="Max ฿" defaultValue={filters.max} />
    </fieldset>
    <div className="flex items-center gap-3">
      <Button type="submit" variant="outline">Apply filters</Button>
      <Link href={browseLink({ q: filters.q, sort: filters.sort, sale: undefined, campus: undefined, category: undefined, min: undefined, max: undefined })} className="text-sm underline">Clear</Link>
    </div>
  </form>;
}
