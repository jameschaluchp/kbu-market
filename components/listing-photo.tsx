import type { Category } from "@prisma/client";
import { categories } from "@/lib/catalog";
import { cn } from "@/lib/utils";

const categoryPlaceholder: Record<Category, string> = {
  BOOKS: "/demo/book.svg",
  UNIFORMS: "/demo/uniform.svg",
  CALCULATORS: "/demo/calculator.svg",
  ELECTRONICS: "/demo/electronics.svg",
  DORM_FURNITURE: "/demo/fan.svg",
  TOOLS_MODEL_MAKING: "/demo/tools.svg",
  OTHER: "/demo/bag.svg",
};

export function ListingPhoto({
  url,
  category,
  alt,
  className,
  eager = false,
}: {
  url: string;
  category?: Category;
  alt?: string;
  className?: string;
  eager?: boolean;
}) {
  const src = url?.trim() || (category ? categoryPlaceholder[category] : "/demo/bag.svg");
  const isPlaceholder = src.startsWith("/demo/");
  const resolvedAlt = alt ?? (category ? categories[category] : "Listing photo");

  return (
    <img
      src={src}
      alt={resolvedAlt}
      className={cn(
        "h-full w-full",
        isPlaceholder ? "bg-[#fafafa] object-contain" : "object-cover",
        className,
      )}
      width={800}
      height={800}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
