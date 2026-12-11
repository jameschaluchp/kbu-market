"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Store, CirclePlus, Sprout, UserRound } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", text: "Browse", Icon: Store },
  { href: "/post", text: "Post item", Icon: CirclePlus },
  { href: "/impact", text: "Impact", Icon: Sprout },
  { href: "/profile", text: "Profile", Icon: UserRound },
];

export function Navigation() {
  const pathname = usePathname();
  return <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-border bg-card px-2 pb-[env(safe-area-inset-bottom)] md:hidden">
    {links.map(({ href, text, Icon }) => {
      const active = pathname === href || (href === "/" && pathname.startsWith("/items/"));
      return <Link key={href} href={href} aria-current={active ? "page" : undefined}
        className={cn("flex min-h-13 flex-col items-center justify-center gap-0.5 border-t-2 text-xs",
          active ? "border-primary font-semibold text-foreground" : "border-transparent text-muted-foreground hover:bg-muted")}>
        <Icon size={18} strokeWidth={ICON_STROKE} aria-hidden className={active ? "text-primary" : "text-muted-foreground"} />{text}
      </Link>;
    })}
  </nav>;
}
