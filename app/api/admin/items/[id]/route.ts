import { unlink } from "node:fs/promises";
import path from "node:path";
import { isAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notifyListing } from "@/lib/live";
import { marketTransaction } from "@/lib/market";
import { getViewer, sameOrigin } from "@/lib/session";
import { uploadsDir } from "@/lib/uploads";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const viewer = await getViewer();
  if (!viewer || !isAdminUser(viewer)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const removed = await marketTransaction(async tx => {
    const item = await tx.item.findUnique({ where: { id }, select: { id: true, photoUrl: true } });
    if (!item) return null;
    await tx.item.delete({ where: { id } });
    return item;
  });
  if (!removed) return Response.json({ error: "Listing not found." }, { status: 404 });

  notifyListing(id);
  if (removed.photoUrl.startsWith("/api/uploads/")) {
    const name = removed.photoUrl.slice("/api/uploads/".length);
    if (/^[0-9a-f-]+\.jpg$/i.test(name)) {
      await unlink(path.join(uploadsDir, name)).catch(() => {});
    }
  }
  return Response.json({ ok: true, id });
}
