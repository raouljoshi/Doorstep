import { TeacherContext } from "./types";

function formatContext(ctx: TeacherContext): string {
  return `
Grade Level: ${ctx.gradeLevel}
Subject: ${ctx.subject}
Class Length: ${ctx.classLength}
Class Background: ${ctx.classBackground}
Current Module/Unit: ${ctx.currentModule}
Teacher Aspirations: ${ctx.aspirations}
`.trim();
}

const CONCISE_INSTRUCTION = `IMPORTANT FORMATTING RULES:
- Use short clauses and fragments, NOT full sentences
- Use bullet-point style phrasing (e.g., "Review prior vocabulary" not "The teacher should review prior vocabulary with the students")
- Keep each point to 8-12 words max
- Be direct and actionable`;

export const GOALS_SYSTEM_PROMPT = `You are an expert instructional designer specializing in backward design (Wiggins & McTighe).

${CONCISE_INSTRUCTION}

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildGoalsPrompt(ctx: TeacherContext): string {
  return `Teaching context:
${formatContext(ctx)}

Generate exactly 4 lesson goals. Each must be:
- Specific, measurable, achievable in one lesson
- Student-centered ("Students will be able to...")
- Targeting different Bloom's taxonomy levels

JSON format:
[{"id": 1, "goal": "Students will be able to...", "bloomsLevel": "Apply", "rationale": "Short phrase explaining fit"}]`;
}

export const ASSESSMENTS_SYSTEM_PROMPT = `You are an expert in formative and summative assessment design using backward design.

${CONCISE_INSTRUCTION}

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildAssessmentsPrompt(
  ctx: TeacherContext,
  selectedGoal: string
): string {
  return `Teaching context:
${formatContext(ctx)}

Lesson Goal: ${selectedGoal}

Generate exactly 4 assessment options that directly measure this goal. Different types, classroom-ready.

JSON format:
[{"id": 1, "type": "Exit Ticket", "description": "Brief description in 1-2 short clauses", "alignmentRationale": "Short phrase on goal alignment", "examples": ["Example prompt 1", "Example prompt 2"]}]`;
}

export const ACTIVITIES_SYSTEM_PROMPT = `You are an expert instructional designer creating evidence-based student activities aligned to backward design.

${CONCISE_INSTRUCTION}

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildActivitiesPrompt(
  ctx: TeacherContext,
  selectedGoal: string,
  selectedAssessment: string
): string {
  return `Teaching context:
${formatContext(ctx)}

Lesson Goal: ${selectedGoal}
Assessment: ${selectedAssessment}

Generate exactly 4 student activity options. Each must prepare students for the assessment.

JSON format:
[{"id": 1, "type": "Guided Practice", "description": "2-3 short clauses describing the activity", "tradeoffs": {"pros": ["Short advantage"], "cons": ["Short limitation"]}, "estimatedTime": "15-20 min", "engagementLevel": "High"}]`;
}

export const LESSON_PLAN_SYSTEM_PROMPT = `You are a master lesson planner creating teacher-ready plans using backward design.

${CONCISE_INSTRUCTION}

For timeline blocks:
- teacherActions and studentActions must be arrays of short action phrases
- Each action: 5-10 words, imperative form (e.g., "Distribute Punnett square worksheet")
- blockType must be one of: "opening", "instruction", "activity", "assessment", "closing"

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildLessonPlanPrompt(
  ctx: TeacherContext,
  selectedGoal: string,
  selectedAssessment: string,
  selectedActivity: string
): string {
  return `Teaching context:
${formatContext(ctx)}

Lesson Goal: ${selectedGoal}
Assessment: ${selectedAssessment}
Activity: ${selectedActivity}

Create a lesson plan fitting ${ctx.classLength}. Timeline only — deep-dive content will be generated separately.

JSON format:
{
  "title": "Short engaging title",
  "overview": "One concise sentence",
  "timeline": [
    {
      "time": "0:00-5:00",
      "activity": "Activity name",
      "teacherActions": ["Action phrase 1", "Action phrase 2"],
      "studentActions": ["Action phrase 1", "Action phrase 2"],
      "blockType": "opening"
    }
  ]
}`;
}

export const DEEP_DIVE_SYSTEM_PROMPT = `You are a master teacher coach generating concise, actionable teaching content.

${CONCISE_INSTRUCTION}

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildDeepDivePrompt(
  ctx: TeacherContext,
  selectedGoal: string,
  selectedAssessment: string,
  selectedActivity: string,
  lessonTitle: string,
  blockActivity: string,
  blockType: string,
  blockTime: string
): string {
  return `Full lesson context:
${formatContext(ctx)}

Lesson: ${lessonTitle}
Goal: ${selectedGoal}
Assessment: ${selectedAssessment}
Activity: ${selectedActivity}

Generate deep-dive content for this specific timeline block:
- Block: "${blockActivity}" (${blockTime})
- Type: ${blockType}

JSON format:
{
  "speakingPoints": ["Concise speaking point 1", "Concise speaking point 2"],
  "keyContent": ["Key concept or definition 1", "Key concept or definition 2"],
  "transition": "Short transition phrase to next section"
}`;
}

export const ASSESSMENT_DEEP_DIVE_SYSTEM_PROMPT = `You are an assessment design expert generating classroom-ready assessment content.

${CONCISE_INSTRUCTION}

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildAssessmentDeepDivePrompt(
  ctx: TeacherContext,
  selectedGoal: string,
  selectedAssessment: string,
  selectedActivity: string,
  lessonTitle: string,
  blockTime: string
): string {
  return `Full lesson context:
${formatContext(ctx)}

Lesson: ${lessonTitle}
Goal: ${selectedGoal}
Assessment: ${selectedAssessment}
Activity: ${selectedActivity}
Assessment block time: ${blockTime}

Generate complete assessment content ready for classroom use.

JSON format:
{
  "instructions": ["Step 1 for administering", "Step 2"],
  "questions": [
    {"question": "Assessment question", "expectedResponse": "Strong response description", "rubricNote": "How to evaluate"}
  ]
}`;
}

export const STUDENT_MATERIAL_SYSTEM_PROMPT = `You are an expert at creating clear, engaging student-facing materials.

Write at appropriate reading level for the grade. Clean, well-organized, student-friendly tone.

Respond with well-formatted markdown suitable for printing.`;

export function buildStudentMaterialPrompt(
  ctx: TeacherContext,
  selectedGoal: string,
  selectedAssessment: string,
  selectedActivity: string,
  lessonTitle: string
): string {
  return `Full lesson context:
${formatContext(ctx)}

Lesson: ${lessonTitle}
Goal: ${selectedGoal}
Assessment: ${selectedAssessment}
Activity: ${selectedActivity}

Create a print-ready student handout:
1. Student-friendly title
2. Learning objective in student language
3. Activity instructions
4. Worksheets/graphic organizers/response spaces as needed
5. Assessment component (e.g., exit ticket)

Use headers, numbered lists, clear spacing. Include blank lines (______) for written responses.`;
}
