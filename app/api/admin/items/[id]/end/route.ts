import { isAdminUser } from "@/lib/auth";
import { notifyListing } from "@/lib/live";
import { endAuctionNow } from "@/lib/market";
import { marketResponse } from "@/lib/market-response";
import { getViewer, sameOrigin } from "@/lib/session";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const viewer = await getViewer();
  if (!viewer || !isAdminUser(viewer)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const { id } = await params;
    const result = await endAuctionNow(id);
    notifyListing(id);
    return Response.json(result);
  } catch (error) {
    return marketResponse(error);
  }
}
