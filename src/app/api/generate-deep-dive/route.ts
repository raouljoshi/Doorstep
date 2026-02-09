import { NextRequest, NextResponse } from "next/server";
import { callClaude, extractJSON, ClaudeAPIError } from "@/lib/claude";
import { DEEP_DIVE_SYSTEM_PROMPT, buildDeepDivePrompt } from "@/lib/prompts";
import { TeacherContext, DeepDiveContent } from "@/lib/types";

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
    } = (await req.json()) as {
      context: TeacherContext;
      selectedGoal: string;
      selectedAssessment: string;
      selectedActivity: string;
      lessonTitle: string;
      blockActivity: string;
      blockType: string;
      blockTime: string;
    };

    const response = await callClaude(
      DEEP_DIVE_SYSTEM_PROMPT,
      buildDeepDivePrompt(
        context,
        selectedGoal,
        selectedAssessment,
        selectedActivity,
        lessonTitle,
        blockActivity,
        blockType,
        blockTime
      )
    );

    const content: DeepDiveContent = extractJSON(response);
    return NextResponse.json({ content });
  } catch (error) {
    console.error("Error generating deep dive:", error);
    if (error instanceof ClaudeAPIError) {
      const status = error.statusCode === 429 ? 429 : error.retryable ? 502 : 500;
      return NextResponse.json(
        { error: error.message, retryable: error.retryable },
        { status }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate deep dive content", retryable: true },
      { status: 500 }
    );
  }
}
