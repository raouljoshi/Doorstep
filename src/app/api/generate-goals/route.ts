import { NextRequest, NextResponse } from "next/server";
import { callClaude, extractJSON, ClaudeAPIError } from "@/lib/claude";
import { GOALS_SYSTEM_PROMPT, buildGoalsPrompt } from "@/lib/prompts";
import { TeacherContext, LessonGoal } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const context: TeacherContext = await req.json();
    const response = await callClaude(
      GOALS_SYSTEM_PROMPT,
      buildGoalsPrompt(context)
    );

    const goals: LessonGoal[] = extractJSON(response);
    return NextResponse.json({ goals });
  } catch (error) {
    console.error("Error generating goals:", error);
    if (error instanceof ClaudeAPIError) {
      const status = error.statusCode === 429 ? 429 : error.retryable ? 502 : 500;
      return NextResponse.json(
        { error: error.message, retryable: error.retryable },
        { status }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate lesson goals", retryable: true },
      { status: 500 }
    );
  }
}
