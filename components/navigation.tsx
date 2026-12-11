"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Store, CirclePlus, Sprout, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", text: "Browse", Icon: Store },
  { href: "/post", text: "Post item", Icon: CirclePlus },
  { href: "/impact", text: "Impact", Icon: Sprout },
  { href: "/profile", text: "Profile", Icon: UserRound },
];

export function Navigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  return <nav aria-label={mobile ? "Mobile navigation" : "Main navigation"} className={mobile
    ? "fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-border bg-card px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
    : "hidden items-center gap-1 md:flex"}>
    {links.map(({ href, text, Icon }) => {
      const active = pathname === href || (href === "/" && pathname.startsWith("/items/"));
      return <Link key={href} href={href} aria-current={active ? "page" : undefined}
        className={cn("flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 font-extrabold md:px-3 md:text-sm",
          mobile && "flex-col gap-0.5 text-[11px]", active ? "bg-secondary text-primary" : "text-muted-foreground hover:bg-muted")}>
        <Icon size={mobile ? 19 : 16} aria-hidden /> {text}
      </Link>;
    })}
  </nav>;
}
