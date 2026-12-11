import { getRoom } from "@/lib/room";
import { getViewer } from "@/lib/session";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await getViewer();
  const data = await getRoom(id, viewer?.id);
  return Response.json(data ?? { error: "Listing not found." }, {
    status: data ? 200 : 404, headers: { "Cache-Control": "private, no-store" },
  });
}
