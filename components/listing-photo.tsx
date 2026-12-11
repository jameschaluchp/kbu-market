import { cn } from "@/lib/utils";

export function ListingPhoto({ url, className, eager = false }: { url: string; className?: string; eager?: boolean }) {
  return <img src={url} alt="" className={cn("h-full w-full object-cover", className)}
    width={800} height={540} loading={eager ? "eager" : "lazy"} decoding="async" />;
}
