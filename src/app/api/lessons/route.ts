import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth-session";

// GET /api/lessons — list user's lesson plans
export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const lessons = await prisma.lessonPlan.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      overview: true,
      selectedGoal: true,
      selectedAssessment: true,
      selectedActivity: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json({ lessons });
}

// POST /api/lessons — save a lesson plan
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const {
    title,
    overview,
    context,
    selectedGoal,
    selectedAssessment,
    selectedActivity,
    timeline,
  } = body;

  if (!title || !overview || !context || !selectedGoal || !selectedAssessment || !selectedActivity || !timeline) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const lesson = await prisma.lessonPlan.create({
    data: {
      userId: session.user.id,
      title,
      overview,
      contextJson: context,
      selectedGoal,
      selectedAssessment,
      selectedActivity,
      timelineJson: timeline,
    },
  });

  return NextResponse.json({ lesson }, { status: 201 });
}
