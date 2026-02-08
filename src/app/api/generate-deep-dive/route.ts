import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/claude";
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

    const content: DeepDiveContent = JSON.parse(response);
    return NextResponse.json({ content });
  } catch (error) {
    console.error("Error generating deep dive:", error);
    return NextResponse.json(
      { error: "Failed to generate deep dive content" },
      { status: 500 }
    );
  }
}
