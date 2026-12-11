import { campuses, categories, saleTypes } from "./catalog";

type Query = Record<string, string | string[] | undefined>;

function choice<T extends string>(options: Record<T, string>, value: unknown): T | undefined {
  return typeof value === "string" && Object.hasOwn(options, value) ? value as T : undefined;
}

function price(value: unknown) {
  const trimmed = typeof value === "string" ? value.trim() : "";
  return /^\d{1,7}$/.test(trimmed) && Number(trimmed) <= 1_000_000 ? Number(trimmed) : undefined;
}

export function readBrowseFilters(query: Query) {
  return {
    q: typeof query.q === "string" ? query.q.trim().slice(0, 100) : "",
    category: choice(categories, query.category),
    sale: choice(saleTypes, query.sale),
    campus: choice(campuses, query.campus),
    min: price(query.min),
    max: price(query.max),
    sort: query.sort === "new" ? "new" as const : undefined,
  };
}

export type BrowseFilters = ReturnType<typeof readBrowseFilters>;

export function browseLink(filters: BrowseFilters, changes: Partial<BrowseFilters> = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...filters, ...changes })) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  return query.size ? "/?" + query : "/";
}
