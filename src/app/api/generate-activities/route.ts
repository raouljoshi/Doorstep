import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/claude";
import {
  ACTIVITIES_SYSTEM_PROMPT,
  buildActivitiesPrompt,
} from "@/lib/prompts";
import { TeacherContext, ActivityOption } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { context, selectedGoal, selectedAssessment } =
      (await req.json()) as {
        context: TeacherContext;
        selectedGoal: string;
        selectedAssessment: string;
      };

    const response = await callClaude(
      ACTIVITIES_SYSTEM_PROMPT,
      buildActivitiesPrompt(context, selectedGoal, selectedAssessment)
    );

    const activities: ActivityOption[] = JSON.parse(response);
    return NextResponse.json({ activities });
  } catch (error) {
    console.error("Error generating activities:", error);
    return NextResponse.json(
      { error: "Failed to generate activities" },
      { status: 500 }
    );
  }
}
