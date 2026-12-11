import { prisma } from "@/lib/db";
import { isAdminUser } from "@/lib/auth";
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
  const { id } = await params;
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, verified: true } });
  if (!user) return Response.json({ error: "User not found." }, { status: 404 });

  const updated = await prisma.user.update({
    where: { id },
    data: { verified: !user.verified },
    select: { id: true, verified: true },
  });
  return Response.json(updated);
}
