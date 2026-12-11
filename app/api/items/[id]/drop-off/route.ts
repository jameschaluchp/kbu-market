import { ensureUserSchema } from "@/lib/db";
import { notifyListing } from "@/lib/live";
import { chooseDropOff } from "@/lib/market";
import { marketResponse } from "@/lib/market-response";
import { getViewer, sameOrigin } from "@/lib/session";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "Sign in to choose a drop-off." }, { status: 401 });
  try {
    await ensureUserSchema();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const result = await chooseDropOff(id, viewer.id, body?.point, body?.time);
    notifyListing(id);
    return Response.json(result);
  } catch (error) {
    return marketResponse(error);
  }
}
