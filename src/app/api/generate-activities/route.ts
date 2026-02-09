import { NextRequest, NextResponse } from "next/server";
import { callClaude, extractJSON, ClaudeAPIError } from "@/lib/claude";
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

    const activities: ActivityOption[] = extractJSON(response);
    return NextResponse.json({ activities });
  } catch (error) {
    console.error("Error generating activities:", error);
    if (error instanceof ClaudeAPIError) {
      const status = error.statusCode === 429 ? 429 : error.retryable ? 502 : 500;
      return NextResponse.json(
        { error: error.message, retryable: error.retryable },
        { status }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate activities", retryable: true },
      { status: 500 }
    );
  }
}
