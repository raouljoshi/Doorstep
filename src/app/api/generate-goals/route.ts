import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/claude";
import { GOALS_SYSTEM_PROMPT, buildGoalsPrompt } from "@/lib/prompts";
import { TeacherContext, LessonGoal } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const context: TeacherContext = await req.json();
    const response = await callClaude(
      GOALS_SYSTEM_PROMPT,
      buildGoalsPrompt(context)
    );

    const goals: LessonGoal[] = JSON.parse(response);
    return NextResponse.json({ goals });
  } catch (error) {
    console.error("Error generating goals:", error);
    return NextResponse.json(
      { error: "Failed to generate lesson goals" },
      { status: 500 }
    );
  }
}
