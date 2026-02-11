import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth-session";

// GET /api/lessons/[id] — get a full lesson plan with artifacts
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const lesson = await prisma.lessonPlan.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: {
      artifacts: { orderBy: { createdAt: "asc" } },
      exports: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!lesson) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ lesson });
}

// DELETE /api/lessons/[id] — delete a lesson plan
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify ownership before deleting
  const lesson = await prisma.lessonPlan.findFirst({
    where: { id: params.id, userId: session.user.id },
    select: { id: true },
  });

  if (!lesson) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.lessonPlan.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
