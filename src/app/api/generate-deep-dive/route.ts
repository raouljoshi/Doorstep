import { NextRequest, NextResponse } from "next/server";
import { callClaude, extractJSON, ClaudeAPIError } from "@/lib/claude";
import {
  TEACHER_GUIDE_SYSTEM_PROMPT,
  buildTeacherGuidePrompt,
  ACTIVITY_GUIDE_SYSTEM_PROMPT,
  buildActivityGuidePrompt,
} from "@/lib/prompts";
import {
  TeacherContext,
  TeacherGuideContent,
  ActivityGuideContent,
} from "@/lib/types";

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

    if (blockType === "activity") {
      const response = await callClaude(
        ACTIVITY_GUIDE_SYSTEM_PROMPT,
        buildActivityGuidePrompt(
          context,
          selectedGoal,
          selectedAssessment,
          selectedActivity,
          lessonTitle,
          blockActivity,
          blockTime,
          teacherActions,
          studentActions
        )
      );

      const content: ActivityGuideContent = extractJSON(response);
      return NextResponse.json({ content, guideType: "activity" });
    }

    // Teacher-led blocks: opening, instruction, closing
    const response = await callClaude(
      TEACHER_GUIDE_SYSTEM_PROMPT,
      buildTeacherGuidePrompt(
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

    const content: TeacherGuideContent = extractJSON(response);
    return NextResponse.json({ content, guideType: "teacher" });
  } catch (error) {
    console.error("Error generating guide:", error);
    if (error instanceof ClaudeAPIError) {
      const status = error.statusCode === 429 ? 429 : error.retryable ? 502 : 500;
      return NextResponse.json(
        { error: error.message, retryable: error.retryable },
        { status }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate guide content", retryable: true },
      { status: 500 }
    );
  }
}
