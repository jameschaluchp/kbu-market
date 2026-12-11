"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Category, Condition, SaleType } from "@prisma/client";
import { Camera, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ICON_STROKE, SaleTypeIcon } from "@/components/icons";
import { useLanguage } from "@/components/language-provider";
import { categories, conditions, saleTypes } from "@/lib/catalog";

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);

async function preparePhoto(file: File): Promise<{ blob: Blob; filename: string }> {
  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error("This photo is too large (max 10 MB). Choose a smaller JPEG, PNG, or WebP image.");
  }
  if (file.type && !ALLOWED_TYPES.has(file.type.toLowerCase())) {
    throw new Error("Unsupported photo format. Choose a JPEG, PNG, or WebP image.");
  }
  try {
    const bitmap = await createImageBitmap(file);
    try {
      const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas unavailable");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(result => result ? resolve(result) : reject(new Error("Encode failed")), "image/jpeg", 0.84);
      });
      return { blob, filename: "item.jpg" };
    } finally {
      bitmap.close();
    }
  } catch {
    // Fall back to uploading the original JPEG/PNG/WebP so sharp converts it on the server.
    return { blob: file, filename: file.name || "item.jpg" };
  }
}

export function PostForm() {
  const router = useRouter();
  const { t } = useLanguage();
  const [type, setType] = useState<SaleType>("FLASH_AUCTION");
  const [photo, setPhoto] = useState<{ blob: Blob; filename: string; url: string }>();
  const [photoError, setPhotoError] = useState("");
  const [preparing, setPreparing] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const revision = useRef(0);

  async function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    const current = ++revision.current;
    setError("");
    setPhotoError("");
    if (photo) URL.revokeObjectURL(photo.url);
    setPhoto(undefined);
    if (!file) { setPreparing(false); return; }
    setPreparing(true);
    try {
      const prepared = await preparePhoto(file);
      if (current === revision.current) {
        setPhoto({ ...prepared, url: URL.createObjectURL(prepared.blob) });
      }
    } catch (err) {
      if (current === revision.current) {
        setPhotoError(err instanceof Error ? err.message : "Couldn’t prepare this photo. Try a JPEG, PNG, or WebP under 10 MB.");
      }
    } finally {
      if (current === revision.current) setPreparing(false);
    }
  }

  async function post(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!photo || pending) return;
    setError("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    data.set("photo", photo.blob, photo.filename);
    try {
      const response = await fetch("/api/items", { method: "POST", body: data });
      const body = await response.json();
      if (response.status === 401) {
        router.push("/signup?returnTo=%2Fpost");
        return;
      }
      if (!response.ok) { setError(body.error); return; }
      URL.revokeObjectURL(photo.url);
      router.push("/items/" + body.id);
    } catch {
      setError("Connection interrupted. Check your listings before trying again.");
    } finally {
      setPending(false);
    }
  }

  return <form onSubmit={post} className="space-y-4">
    <section className="panel space-y-4 p-5 sm:p-6">
      <h2 className="flex items-center gap-2"><Camera size={18} strokeWidth={ICON_STROKE} aria-hidden className="text-primary" /> {t.post.photo}</h2>
      {photo && <img src={photo.url} alt="Listing photo preview" className="max-h-64 w-full rounded-md bg-secondary object-contain" />}
      <label>{t.post.choosePhoto}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={selectPhoto}
          disabled={pending}
          className="cursor-pointer py-1.5 text-sm file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-foreground hover:file:bg-border/60"
        />
      </label>
      {preparing && <p role="status" className="text-sm text-muted-foreground">{t.post.preparing}</p>}
      {photoError && <p role="alert" className="text-sm font-medium text-destructive">{photoError}</p>}
    </section>
    <section className="panel grid gap-4 p-5 sm:p-6">
      <h2>{t.post.itemDetails}</h2>
      <label>{t.post.itemTitle}<input name="title" maxLength={90} required placeholder="e.g. Casio scientific calculator" /></label>
      <label>{t.post.description}<textarea name="description" maxLength={1600} required rows={4} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>{t.post.category}<select name="category" defaultValue="" required>
          <option value="" disabled>{t.post.selectCategory}</option>
          {(Object.keys(categories) as Category[]).map(key => <option key={key} value={key}>{t.categories[key]}</option>)}
        </select></label>
        <label>{t.post.condition}<select name="condition" defaultValue="GOOD">
          {(Object.keys(conditions) as Condition[]).map(key => <option key={key} value={key}>{t.conditions[key]}</option>)}
        </select></label>
      </div>
    </section>
    <section className="panel grid gap-4 p-5 sm:p-6">
      <h2 className="flex items-center gap-2"><SaleTypeIcon saleType={type} size={18} className="text-primary" /> {t.post.howToSell}</h2>
      <label>{t.post.saleType}<select name="saleType" value={type} onChange={event => setType(event.target.value as SaleType)}>
        {(Object.keys(saleTypes) as SaleType[]).map(key => <option key={key} value={key}>{t.saleTypes[key]}</option>)}
      </select></label>
      {type === "FLASH_AUCTION" && <>
        <p className="text-sm text-muted-foreground">{t.post.flashHint}</p>
        <label><span className="inline-flex items-center gap-1.5"><Clock size={16} strokeWidth={ICON_STROKE} aria-hidden className="text-muted-foreground" /> {t.post.duration}</span><select name="minutes" defaultValue="3">
          {[1, 2, 3, 4, 5].map(minutes => <option key={minutes} value={minutes}>{t.post.minutesLabel(minutes)}</option>)}
        </select></label>
      </>}
      {(type === "AUCTION" || type === "BUY_NOW") &&
        <label>{type === "AUCTION" ? t.post.startingPrice : t.post.fixedPrice}
          <input name="startPrice" type="number" step="1" min="1" max="1000000" inputMode="numeric" required placeholder="e.g. 120" />
        </label>}
      {type === "AUCTION" && <>
        <label>{t.post.minRaise}<input name="minStep" type="number" step="1" min="1" max="1000000" inputMode="numeric" required defaultValue={5} /></label>
        <label>{t.post.endTime}<input name="endsAt" type="datetime-local" required /></label>
      </>}
      {type === "PASS_IT_ON" && <p className="text-sm text-muted-foreground">{t.post.passItOnHint}</p>}
    </section>
    <div className="action-dock space-y-2">
      {error && <p role="alert" className="text-sm font-bold text-destructive">{error}</p>}
      <Button type="submit" className="w-full" disabled={pending || !photo}>{pending ? t.post.publishing : t.post.publish}</Button>
    </div>
  </form>;
}
