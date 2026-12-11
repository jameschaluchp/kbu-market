import { prisma } from "@/lib/db";
import { onListingUpdate } from "@/lib/live";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!await prisma.item.findUnique({ where: { id }, select: { id: true } })) return new Response(null, { status: 404 });

  const encoder = new TextEncoder();
  let stop = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const unsubscribe = onListingUpdate(id, () => {
        controller.enqueue(encoder.encode("event: listing\ndata: update\n\n"));
      });
      const timer = setInterval(() => controller.enqueue(encoder.encode(": heartbeat\n\n")), 15_000);
      // Reconnect periodically so abandoned streams never hold a slot indefinitely.
      const lifetime = setTimeout(() => { stop(); controller.close(); }, 60_000);
      const abort = () => { stop(); controller.close(); };
      stop = () => {
        unsubscribe();
        clearInterval(timer);
        clearTimeout(lifetime);
        request.signal.removeEventListener("abort", abort);
      };
      if (request.signal.aborted) abort();
      else {
        request.signal.addEventListener("abort", abort, { once: true });
        controller.enqueue(encoder.encode("retry: 2000\n: connected\n\n"));
      }
    },
    cancel() { stop(); },
  });
  return new Response(stream, { headers: {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    "X-Accel-Buffering": "no",
  } });
}
