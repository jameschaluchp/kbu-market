"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();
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
        <h1>{t.errors.somethingWrong}</h1>
        <p className="text-sm text-muted-foreground">{t.errors.somethingWrongBody}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        <Button type="button" onClick={reset}>
          <RefreshCw size={16} strokeWidth={ICON_STROKE} aria-hidden />
          {t.errors.tryAgain}
        </Button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          {t.errors.backToMarket}
        </Link>
      </div>
    </section>
  );
}
