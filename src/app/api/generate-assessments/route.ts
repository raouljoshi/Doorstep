import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/claude";
import {
  ASSESSMENTS_SYSTEM_PROMPT,
  buildAssessmentsPrompt,
} from "@/lib/prompts";
import { TeacherContext, AssessmentOption } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { context, selectedGoal } = (await req.json()) as {
      context: TeacherContext;
      selectedGoal: string;
    };

    const response = await callClaude(
      ASSESSMENTS_SYSTEM_PROMPT,
      buildAssessmentsPrompt(context, selectedGoal)
    );

    const assessments: AssessmentOption[] = JSON.parse(response);
    return NextResponse.json({ assessments });
  } catch (error) {
    console.error("Error generating assessments:", error);
    return NextResponse.json(
      { error: "Failed to generate assessments" },
      { status: 500 }
    );
  }
}
