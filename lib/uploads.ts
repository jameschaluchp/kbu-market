import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import { MarketError } from "./market";

export const uploadsDir = path.resolve(process.env.UPLOAD_DIR || "uploads");
const maxBody = 1_050_000;

export async function listingForm(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new MarketError("Choose a photo and fill in the listing details.", 400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > maxBody) {
        await reader.cancel();
        throw new MarketError("The prepared photo is too large.", 413);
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
  if (!(photo instanceof File) || photo.type !== "image/jpeg" || !photo.size || photo.size > 1_000_000) {
    throw new MarketError("Choose a photo to prepare as a JPEG.", 400);
  }
  let buffer: Buffer;
  try {
    const image = sharp(Buffer.from(await photo.arrayBuffer()), { limitInputPixels: 1_000_000 });
    if ((await image.metadata()).format !== "jpeg") throw new Error("Expected JPEG");
    buffer = await image.rotate().resize({ width: 800, height: 800, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 84 }).toBuffer();
  } catch {
    throw new MarketError("This photo could not be read. Try a different image.", 400);
  }
  const name = randomUUID() + ".jpg";
  const filename = path.join(uploadsDir, name);
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(filename, buffer, { flag: "wx" });
  return { filename, url: "/api/uploads/" + name };
}
