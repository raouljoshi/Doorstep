import { NextRequest, NextResponse } from "next/server";
import { callClaude, extractJSON, ClaudeAPIError } from "@/lib/claude";
import {
  ASSESSMENT_DEEP_DIVE_SYSTEM_PROMPT,
  buildAssessmentDeepDivePrompt,
} from "@/lib/prompts";
import { TeacherContext, AssessmentDeepDive } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const {
      context,
      selectedGoal,
      selectedAssessment,
      selectedActivity,
      lessonTitle,
      blockTime,
    } = (await req.json()) as {
      context: TeacherContext;
      selectedGoal: string;
      selectedAssessment: string;
      selectedActivity: string;
      lessonTitle: string;
      blockTime: string;
    };

    const response = await callClaude(
      ASSESSMENT_DEEP_DIVE_SYSTEM_PROMPT,
      buildAssessmentDeepDivePrompt(
        context,
        selectedGoal,
        selectedAssessment,
        selectedActivity,
        lessonTitle,
        blockTime
      )
    );

    const content: AssessmentDeepDive = extractJSON(response);
    return NextResponse.json({ content });
  } catch (error) {
    console.error("Error generating assessment content:", error);
    if (error instanceof ClaudeAPIError) {
      const status = error.statusCode === 429 ? 429 : error.retryable ? 502 : 500;
      return NextResponse.json(
        { error: error.message, retryable: error.retryable },
        { status }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate assessment content", retryable: true },
      { status: 500 }
    );
  }
}
