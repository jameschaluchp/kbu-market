import type { Category } from "@prisma/client";
import { categories } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function ListingPhoto({ url, category, alt = "", className, eager = false }: {
  url: string; category?: Category; alt?: string; className?: string; eager?: boolean;
}) {
  if (url.startsWith("/demo/")) {
    return <div className={cn("grid h-full w-full place-items-center bg-[#f1f1f1] px-2 text-center text-sm font-medium text-muted-foreground", className)}>
      {category ? categories[category] : "Demo photo"}
    </div>;
  }
  return <img src={url} alt={alt} className={cn("h-full w-full object-cover", className)}
    width={800} height={800} loading={eager ? "eager" : "lazy"} decoding="async" />;
}
