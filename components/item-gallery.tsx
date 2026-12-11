"use client";

import { useRef } from "react";
import type { Category } from "@prisma/client";
import { ListingPhoto } from "./listing-photo";
import { Button } from "./ui/button";

export function ItemGallery({ url, category, title }: { url: string; category: Category; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  if (url.startsWith("/demo/")) {
    return <div className="aspect-[16/10] max-h-[510px] overflow-hidden rounded-md border border-border bg-[#fafafa] md:aspect-[4/3]">
      <ListingPhoto url={url} category={category} alt={title} eager />
    </div>;
  }

  return <div>
    <button type="button" aria-label={"Enlarge photo of " + title} onClick={() => dialog.current?.showModal()}
      className="block aspect-[16/10] max-h-[510px] md:aspect-[4/3] w-full overflow-hidden rounded-md border border-border bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      <ListingPhoto url={url} category={category} alt={title} eager className="object-contain" />
    </button>
    <dialog ref={dialog} aria-label="Listing photo" className="m-auto max-h-[92dvh] w-[min(94vw,850px)] rounded-md border border-border bg-card p-3 backdrop:bg-black/65">
      <div className="mb-2 flex justify-end"><Button variant="outline" onClick={() => dialog.current?.close()}>Close photo</Button></div>
      <img src={url} alt={title} loading="lazy" className="mx-auto max-h-[76dvh] w-full object-contain" />
    </dialog>
  </div>;
}
