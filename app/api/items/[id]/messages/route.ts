import { ensureUserSchema } from "@/lib/db";
import { notifyListing } from "@/lib/live";
import { sendTradeMessage } from "@/lib/market";
import { marketResponse } from "@/lib/market-response";
import { getViewer, sameOrigin } from "@/lib/session";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "Sign in to message your trade partner." }, { status: 401 });
  try {
    await ensureUserSchema();
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const result = await sendTradeMessage(id, viewer.id, body?.body, body?.buyerId);
    notifyListing(id);
    return Response.json(result, { status: 201 });
  } catch (error) {
    return marketResponse(error);
  }
}
