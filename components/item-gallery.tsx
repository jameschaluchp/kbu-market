"use client";

import { useRef } from "react";
import { X } from "lucide-react";
import type { Category } from "@prisma/client";
import { ListingPhoto } from "./listing-photo";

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
    <dialog ref={dialog} aria-label="Listing photo" className="m-auto max-h-[94dvh] w-[min(96vw,900px)] overflow-visible bg-transparent p-0 backdrop:bg-black/80">
      <div className="mb-1 flex justify-end"><button type="button" aria-label="Close photo" onClick={() => dialog.current?.close()} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md border-0 bg-transparent px-2 text-sm font-semibold text-white drop-shadow hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><X size={20} strokeWidth={2} aria-hidden />Close photo</button></div>
      <img src={url} alt={title} loading="lazy" className="mx-auto max-h-[82dvh] w-full rounded-sm object-contain" />
    </dialog>
  </div>;
}
