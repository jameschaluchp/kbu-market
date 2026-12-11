import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import { MarketError } from "./market";

export const uploadsDir = path.resolve(process.env.UPLOAD_DIR || "uploads");
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const MAX_BODY_BYTES = MAX_PHOTO_BYTES + 256 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp"]);

export async function listingForm(request: Request) {
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    throw new MarketError("Photo is too large. Choose a JPEG, PNG, or WebP image under 10 MB.", 413);
  }
  const reader = request.body?.getReader();
  if (!reader) throw new MarketError("Choose a photo and fill in the listing details.", 400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new MarketError("Photo is too large. Choose a JPEG, PNG, or WebP image under 10 MB.", 413);
      }
      chunks.push(part.value);
    }
  } finally {
    reader.releaseLock();
  }
  const headers = { "Content-Type": request.headers.get("Content-Type") ?? "" };
  return new Response(Buffer.concat(chunks, size), { headers }).formData()
    .catch(() => { throw new MarketError("The listing form could not be read.", 400); });
}

export async function saveListingPhoto(photo: FormDataEntryValue | null) {
  if (!(photo instanceof File) || !photo.size) {
    throw new MarketError("Choose a JPEG, PNG, or WebP photo for your listing.", 400);
  }
  if (photo.size > MAX_PHOTO_BYTES) {
    throw new MarketError("Photo is too large. Choose a JPEG, PNG, or WebP image under 10 MB.", 413);
  }
  if (photo.type && !ALLOWED_MIME_TYPES.has(photo.type.toLowerCase())) {
    throw new MarketError("Unsupported photo format. Upload a JPEG, PNG, or WebP image.", 400);
  }

  let buffer: Buffer;
  try {
    const input = Buffer.from(await photo.arrayBuffer());
    const image = sharp(input, { limitInputPixels: 64_000_000 });
    const metadata = await image.metadata();
    if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
      throw new MarketError("Unsupported photo format. Upload a JPEG, PNG, or WebP image.", 400);
    }
    buffer = await image
      .rotate()
      .resize({ width: 800, height: 800, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 84 })
      .toBuffer();
  } catch (error) {
    if (error instanceof MarketError) throw error;
    throw new MarketError("This photo could not be read. Try another JPEG, PNG, or WebP image.", 400);
  }

  const name = randomUUID() + ".jpg";
  const filename = path.join(uploadsDir, name);
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(filename, buffer, { flag: "wx" });
  return { filename, url: "/api/uploads/" + name };
}
