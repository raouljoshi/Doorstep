import { NextRequest, NextResponse } from "next/server";
import { callClaude, extractJSON, ClaudeAPIError } from "@/lib/claude";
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

    const assessments: AssessmentOption[] = extractJSON(response);
    return NextResponse.json({ assessments });
  } catch (error) {
    console.error("Error generating assessments:", error);
    if (error instanceof ClaudeAPIError) {
      const status = error.statusCode === 429 ? 429 : error.retryable ? 502 : 500;
      return NextResponse.json(
        { error: error.message, retryable: error.retryable },
        { status }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate assessments", retryable: true },
      { status: 500 }
    );
  }
}
