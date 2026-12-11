import { unlink } from "node:fs/promises";
import path from "node:path";
import { ensureUserSchema } from "@/lib/db";
import { notifyListing } from "@/lib/live";
import { removeOwnListing, updateOwnListing } from "@/lib/market";
import { marketResponse } from "@/lib/market-response";
import { getRoom } from "@/lib/room";
import { getViewer, sameOrigin } from "@/lib/session";
import { uploadsDir } from "@/lib/uploads";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  const data = await getRoom(id, viewer?.id);
  return Response.json(data ?? { error: "Listing not found." }, {
    status: data ? 200 : 404, headers: { "Cache-Control": "private, no-store" },
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "Sign in to edit your listing." }, { status: 401 });
  try {
    await ensureUserSchema();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const result = await updateOwnListing(id, viewer.id, body);
    notifyListing(id);
    return Response.json(result);
  } catch (error) {
    return marketResponse(error);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "Sign in to remove your listing." }, { status: 401 });
  try {
    await ensureUserSchema();
    const { id } = await params;
    const removed = await removeOwnListing(id, viewer.id);
    notifyListing(id);
    if (removed.photoUrl.startsWith("/api/uploads/")) {
      const name = removed.photoUrl.slice("/api/uploads/".length);
      if (/^[0-9a-f-]+\.jpg$/i.test(name)) {
        await unlink(path.join(uploadsDir, name)).catch(() => {});
      }
    }
    return Response.json({ ok: true, id: removed.id });
  } catch (error) {
    return marketResponse(error);
  }
}
