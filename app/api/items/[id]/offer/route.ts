import { notifyListing } from "@/lib/live";
import { makeOffer, parseOffer } from "@/lib/market";
import { marketResponse } from "@/lib/market-response";
import { getViewer, sameOrigin } from "@/lib/session";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "Join KBU Market to make an offer." }, { status: 401 });
  try {
    const { id } = await params;
    const offer = parseOffer(await request.json().catch(() => null));
    const result = await makeOffer(id, viewer, offer);
    notifyListing(id);
    return Response.json(result);
  } catch (error) {
    return marketResponse(error);
  }
}
