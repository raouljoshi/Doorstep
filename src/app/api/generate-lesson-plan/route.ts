import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/claude";
import {
  LESSON_PLAN_SYSTEM_PROMPT,
  buildLessonPlanPrompt,
} from "@/lib/prompts";
import { TeacherContext, LessonPlan } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { context, selectedGoal, selectedAssessment, selectedActivity } =
      (await req.json()) as {
        context: TeacherContext;
        selectedGoal: string;
        selectedAssessment: string;
        selectedActivity: string;
      };

    const response = await callClaude(
      LESSON_PLAN_SYSTEM_PROMPT,
      buildLessonPlanPrompt(
        context,
        selectedGoal,
        selectedAssessment,
        selectedActivity
      )
    );

    const lessonPlan: LessonPlan = JSON.parse(response);
    return NextResponse.json({ lessonPlan });
  } catch (error) {
    console.error("Error generating lesson plan:", error);
    return NextResponse.json(
      { error: "Failed to generate lesson plan" },
      { status: 500 }
    );
  }
}
