import { ensureUserSchema } from "@/lib/db";
import { topUpDemoCoins } from "@/lib/market";
import { marketResponse } from "@/lib/market-response";
import { getViewer, sameOrigin } from "@/lib/session";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const viewer = await getViewer();
  if (!viewer) return Response.json({ error: "Sign in to top up KBU Coins." }, { status: 401 });
  try {
    await ensureUserSchema();
    const body = await request.json().catch(() => null);
    const result = await topUpDemoCoins(viewer.id, Number(body?.amount));
    return Response.json(result);
  } catch (error) {
    return marketResponse(error);
  }
}
