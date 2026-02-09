import { NextRequest, NextResponse } from "next/server";
import { callClaude, ClaudeAPIError } from "@/lib/claude";
import {
  PRINTABLE_MATERIAL_SYSTEM_PROMPT,
  buildPrintableMaterialPrompt,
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
      blockActivity,
      blockType,
      blockTime,
      teacherActions,
      studentActions,
    } = (await req.json()) as {
      context: TeacherContext;
      selectedGoal: string;
      selectedAssessment: string;
      selectedActivity: string;
      lessonTitle: string;
      blockActivity: string;
      blockType: string;
      blockTime: string;
      teacherActions: string[];
      studentActions: string[];
    };

    const response = await callClaude(
      PRINTABLE_MATERIAL_SYSTEM_PROMPT,
      buildPrintableMaterialPrompt(
        context,
        selectedGoal,
        selectedAssessment,
        selectedActivity,
        lessonTitle,
        blockActivity,
        blockType,
        blockTime,
        teacherActions,
        studentActions
      )
    );

    return NextResponse.json({ material: response });
  } catch (error) {
    console.error("Error generating printable material:", error);
    if (error instanceof ClaudeAPIError) {
      const status = error.statusCode === 429 ? 429 : error.retryable ? 502 : 500;
      return NextResponse.json(
        { error: error.message, retryable: error.retryable },
        { status }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate printable material", retryable: true },
      { status: 500 }
    );
  }
}
