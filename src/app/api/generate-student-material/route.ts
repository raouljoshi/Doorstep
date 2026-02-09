import { NextRequest, NextResponse } from "next/server";
import { callClaude, ClaudeAPIError } from "@/lib/claude";
import {
  STUDENT_MATERIAL_SYSTEM_PROMPT,
  buildStudentMaterialPrompt,
} from "@/lib/prompts";
import { TeacherContext } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const {
      context,
      selectedGoal,
      selectedAssessment,
      selectedActivity,
      lessonTitle,
    } = (await req.json()) as {
      context: TeacherContext;
      selectedGoal: string;
      selectedAssessment: string;
      selectedActivity: string;
      lessonTitle: string;
    };

    const response = await callClaude(
      STUDENT_MATERIAL_SYSTEM_PROMPT,
      buildStudentMaterialPrompt(
        context,
        selectedGoal,
        selectedAssessment,
        selectedActivity,
        lessonTitle
      )
    );

    return NextResponse.json({ material: response });
  } catch (error) {
    console.error("Error generating student material:", error);
    if (error instanceof ClaudeAPIError) {
      const status = error.statusCode === 429 ? 429 : error.retryable ? 502 : 500;
      return NextResponse.json(
        { error: error.message, retryable: error.retryable },
        { status }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate student material", retryable: true },
      { status: 500 }
    );
  }
}
