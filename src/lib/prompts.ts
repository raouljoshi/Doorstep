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

// --- Teacher Guide (for teacher-led blocks: opening, instruction, closing) ---

export const TEACHER_GUIDE_SYSTEM_PROMPT = `You are a master teacher coach generating concise, actionable instructional content for teacher-led lesson segments.

${CONCISE_INSTRUCTION}

Focus on WHAT to teach and HOW to teach it. Include whiteboard/visual content and step-by-step teaching actions. No speaking scripts.

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildTeacherGuidePrompt(
  ctx: TeacherContext,
  selectedGoal: string,
  selectedAssessment: string,
  selectedActivity: string,
  lessonTitle: string,
  blockActivity: string,
  blockType: string,
  blockTime: string,
  teacherActions: string[],
  studentActions: string[]
): string {
  return `Full lesson context:
${formatContext(ctx)}

Lesson: ${lessonTitle}
Goal: ${selectedGoal}
Assessment: ${selectedAssessment}
Activity: ${selectedActivity}

Generate a teacher guide for this SPECIFIC section only:
- Block: "${blockActivity}" (${blockTime})
- Type: ${blockType}
- Current teacher actions: ${teacherActions.join("; ")}
- Current student actions: ${studentActions.join("; ")}

IMPORTANT: Only generate content for THIS section. Do not include material from other lesson sections.

JSON format:
{
  "instructionalContent": ["Key concept or explanation to teach", "Definition or principle to cover"],
  "whiteboardNotes": ["Diagram/equation/term to write on board", "Visual aid to draw"],
  "teachingSteps": ["Step-by-step teaching action 1", "Step-by-step teaching action 2"],
  "transition": "Short transition phrase to next section"
}`;
}

// --- Activity Guide (for student-led blocks: activity) ---

export const ACTIVITY_GUIDE_SYSTEM_PROMPT = `You are an expert facilitator generating concise, practical guides for student-led classroom activities.

${CONCISE_INSTRUCTION}

Focus on helping the teacher SET UP and RUN the activity — rationale, logistics, grouping, materials, and facilitation tips.

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildActivityGuidePrompt(
  ctx: TeacherContext,
  selectedGoal: string,
  selectedAssessment: string,
  selectedActivity: string,
  lessonTitle: string,
  blockActivity: string,
  blockTime: string,
  teacherActions: string[],
  studentActions: string[]
): string {
  return `Full lesson context:
${formatContext(ctx)}

Lesson: ${lessonTitle}
Goal: ${selectedGoal}
Assessment: ${selectedAssessment}
Activity: ${selectedActivity}

Generate a facilitation guide for this SPECIFIC activity section only:
- Block: "${blockActivity}" (${blockTime})
- Current teacher actions: ${teacherActions.join("; ")}
- Current student actions: ${studentActions.join("; ")}

IMPORTANT: Only generate content for THIS activity. Do not include assessment items or content from other lesson sections.

JSON format:
{
  "rationale": "1-2 clauses on why this activity supports the lesson goal",
  "setup": ["Preparation step 1", "Preparation step 2"],
  "facilitation": ["What to monitor", "How to guide struggling students", "Extension for fast finishers"],
  "grouping": "How to organize students (e.g., pairs, groups of 4, individual)",
  "materials": ["Material needed 1", "Material needed 2"]
}`;
}

// --- Assessment Deep Dive ---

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

Generate ONLY assessment content for this section. Do not include activity instructions or instructional content.

JSON format:
{
  "instructions": ["Step 1 for administering", "Step 2"],
  "questions": [
    {"question": "Assessment question", "expectedResponse": "Strong response description", "rubricNote": "How to evaluate"}
  ]
}`;
}

// --- Printable Material (block-specific) ---

export const PRINTABLE_MATERIAL_SYSTEM_PROMPT = `You are an expert at creating clear, print-ready classroom materials.

Write at appropriate reading level for the grade. Clean, well-organized layout.

Respond with well-formatted markdown suitable for printing.`;

export function buildPrintableMaterialPrompt(
  ctx: TeacherContext,
  selectedGoal: string,
  selectedAssessment: string,
  selectedActivity: string,
  lessonTitle: string,
  blockActivity: string,
  blockType: string,
  blockTime: string,
  teacherActions: string[],
  studentActions: string[]
): string {
  const sectionContext = `Full lesson context:
${formatContext(ctx)}

Lesson: ${lessonTitle}
Goal: ${selectedGoal}
Assessment: ${selectedAssessment}
Activity: ${selectedActivity}

This printable is for ONLY this specific section:
- Block: "${blockActivity}" (${blockTime})
- Teacher actions: ${teacherActions.join("; ")}
- Student actions: ${studentActions.join("; ")}

CRITICAL: Generate material ONLY for this section. Do not include content from other parts of the lesson.`;

  if (blockType === "instruction" || blockType === "opening" || blockType === "closing") {
    return `${sectionContext}

Create a print-ready TEACHER REFERENCE sheet for this section:
1. Section title and time allocation
2. Key concepts/definitions to present (what to write on the board)
3. Diagrams, equations, or visual aids to draw (describe clearly)
4. Step-by-step instructional sequence
5. Check-for-understanding prompts

Format as a clean, scannable reference sheet a teacher can have on their desk.`;
  }

  if (blockType === "assessment") {
    return `${sectionContext}

Create a print-ready ASSESSMENT SHEET for students:
1. Student-friendly title and clear instructions
2. Assessment questions with space for responses
3. Include blank lines (______) for written answers
4. Include any rubric criteria students should know

Format as a clean handout ready to distribute to students.`;
  }

  // activity block
  return `${sectionContext}

Create a print-ready STUDENT WORKSHEET for this activity:
1. Student-friendly title
2. Learning objective in student language
3. Clear activity instructions
4. Workspace: tables, graphic organizers, or response spaces as needed
5. Group roles or discussion prompts if applicable

Use headers, numbered lists, clear spacing. Include blank lines (______) for written responses. Do NOT include assessment questions.`;
}
