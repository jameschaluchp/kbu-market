"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section
      role="alert"
      className="panel mx-auto my-8 max-w-lg space-y-4 p-6 text-center sm:p-8"
    >
      <div className="mx-auto grid size-12 place-items-center rounded-full bg-secondary">
        <AlertCircle size={20} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" />
      </div>
      <div className="space-y-1.5">
        <h1>Something went wrong</h1>
        <p className="text-sm text-muted-foreground">
          We hit a snag loading this page. Try refreshing or return to the KBU Market homepage.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        <Button type="button" onClick={reset}>
          <RefreshCw size={16} strokeWidth={ICON_STROKE} aria-hidden />
          Try again
        </Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Back to marketplace
        </Link>
      </div>
    </section>
  );
}
