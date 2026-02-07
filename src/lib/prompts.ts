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

export const GOALS_SYSTEM_PROMPT = `You are an expert instructional designer grounded in the science of learning, specializing in backward design (Wiggins & McTighe). You help teachers craft precise, measurable lesson goals.

Key principles:
- Goals must be specific, measurable, and achievable within a single lesson
- Each goal should target a clear cognitive level on Bloom's taxonomy
- Goals should connect to the broader module/unit context
- Goals should be student-centered (what students will be able to do)

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildGoalsPrompt(ctx: TeacherContext): string {
  return `Given this teaching context:

${formatContext(ctx)}

Generate exactly 4 lesson goals following backward design principles. Each goal should:
1. Be specific and measurable for a single lesson
2. Target different Bloom's taxonomy levels where appropriate
3. Connect to the current module
4. Be achievable within the class length

Respond in this exact JSON format:
[
  {
    "id": 1,
    "goal": "Students will be able to...",
    "bloomsLevel": "e.g., Apply, Analyze, Evaluate",
    "rationale": "Brief explanation of why this goal fits the context"
  }
]`;
}

export const ASSESSMENTS_SYSTEM_PROMPT = `You are an expert in formative and summative assessment design, grounded in evidence-based assessment practices. You design assessments that are tightly aligned to lesson goals (backward design principle).

Key principles:
- Assessments must directly measure the stated lesson goal
- Vary assessment types to address different learning modalities
- Keep assessments practical within the lesson timeframe
- Include both formative checkpoints and a summative element

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildAssessmentsPrompt(
  ctx: TeacherContext,
  selectedGoal: string
): string {
  return `Given this teaching context:

${formatContext(ctx)}

Selected Lesson Goal: ${selectedGoal}

Generate exactly 4 assessment options that directly measure this goal. Each should be a different assessment type. Include practical, classroom-ready approaches.

Respond in this exact JSON format:
[
  {
    "id": 1,
    "type": "e.g., Exit Ticket, Think-Pair-Share Check, Quick Write, etc.",
    "description": "Detailed description of the assessment approach",
    "alignmentRationale": "How this assessment directly measures the lesson goal",
    "examples": ["Example prompt or question 1", "Example prompt or question 2"]
  }
]`;
}

export const ACTIVITIES_SYSTEM_PROMPT = `You are an expert instructional designer who creates engaging, evidence-based student activities. You design activities aligned to both the lesson goal and the assessment method (backward design).

Key principles:
- Activities must prepare students to succeed on the assessment
- Consider cognitive load theory — scaffold appropriately
- Balance active learning with direct instruction
- Account for diverse learners and engagement levels
- Be realistic about time constraints

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildActivitiesPrompt(
  ctx: TeacherContext,
  selectedGoal: string,
  selectedAssessment: string
): string {
  return `Given this teaching context:

${formatContext(ctx)}

Selected Lesson Goal: ${selectedGoal}
Selected Assessment: ${selectedAssessment}

Generate exactly 4 student activity options. Each should:
1. Prepare students to succeed on the chosen assessment
2. Be achievable within the class time
3. Include clear trade-offs so the teacher can make an informed choice

Respond in this exact JSON format:
[
  {
    "id": 1,
    "type": "e.g., Collaborative Problem-Solving, Guided Practice, Jigsaw, etc.",
    "description": "Detailed description of the activity with step-by-step instructions",
    "tradeoffs": {
      "pros": ["Advantage 1", "Advantage 2"],
      "cons": ["Limitation 1", "Limitation 2"]
    },
    "estimatedTime": "e.g., 15-20 minutes",
    "engagementLevel": "High/Medium/Low with brief explanation"
  }
]`;
}

export const LESSON_PLAN_SYSTEM_PROMPT = `You are a master lesson planner who creates comprehensive, teacher-ready lesson plans grounded in backward design and the science of learning.

Your lesson plans are:
- Structured with clear time blocks
- Rich with teacher speaking points and key content
- Focused on student-centered learning
- Practical and immediately usable
- Grounded in evidence-based instructional strategies

Respond with ONLY valid JSON, no markdown fences or extra text.`;

export function buildLessonPlanPrompt(
  ctx: TeacherContext,
  selectedGoal: string,
  selectedAssessment: string,
  selectedActivity: string
): string {
  return `Given this teaching context:

${formatContext(ctx)}

Selected Lesson Goal: ${selectedGoal}
Selected Assessment Approach: ${selectedAssessment}
Selected Student Activity: ${selectedActivity}

Create a complete, teacher-ready lesson plan. Include:
1. A structured timeline that fits within ${ctx.classLength}
2. Detailed teacher speaking points with key content to cover
3. Complete assessment content (questions, prompts, rubric notes)
4. Student activity description with instructions

Respond in this exact JSON format:
{
  "title": "Engaging lesson title",
  "overview": "2-3 sentence lesson overview",
  "timeline": [
    {
      "time": "0:00-5:00",
      "activity": "Activity name",
      "teacherActions": "What the teacher does",
      "studentActions": "What students do"
    }
  ],
  "speakingPoints": [
    {
      "topic": "Topic name",
      "keyPoints": ["Point 1", "Point 2"],
      "transitionNote": "How to transition to next section"
    }
  ],
  "instructionalContent": "Key content the teacher should convey, including important concepts, definitions, and examples. This should be thorough enough that the teacher feels prepared to teach even on short notice.",
  "studentActivityDescription": "Detailed description of the student activity with step-by-step instructions the teacher can follow",
  "assessmentContent": {
    "type": "Assessment type name",
    "instructions": "Teacher instructions for administering the assessment",
    "questions": [
      {
        "question": "The assessment question or prompt",
        "expectedResponse": "What a strong student response looks like",
        "rubricNote": "How to evaluate responses"
      }
    ]
  },
  "closingNotes": "Suggestions for lesson closure and preview of next lesson"
}`;
}

export const STUDENT_MATERIAL_SYSTEM_PROMPT = `You are an expert at creating clear, engaging student-facing materials. Your materials are:
- Written at the appropriate reading level for the grade
- Visually clean and well-organized
- Include clear instructions
- Engaging and student-friendly in tone
- Free of jargon unless it's content vocabulary students need to learn

Respond with well-formatted markdown that can be printed or displayed to students.`;

export function buildStudentMaterialPrompt(
  ctx: TeacherContext,
  selectedGoal: string,
  selectedAssessment: string,
  selectedActivity: string,
  lessonTitle: string
): string {
  return `Create student-facing material for this lesson:

Teaching Context:
${formatContext(ctx)}

Lesson Title: ${lessonTitle}
Lesson Goal: ${selectedGoal}
Assessment Approach: ${selectedAssessment}
Student Activity: ${selectedActivity}

Create a complete, print-ready student handout/worksheet that includes:
1. A clear, student-friendly title
2. The learning objective in student-friendly language
3. Activity instructions written for students
4. Any worksheets, graphic organizers, or response spaces needed
5. The assessment component (e.g., exit ticket questions)

Format as clean markdown suitable for printing. Use headers, numbered lists, and clear spacing. Include placeholder lines (______) for student written responses.`;
}
