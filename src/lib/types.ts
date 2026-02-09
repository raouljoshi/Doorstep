export interface TeacherContext {
  gradeLevel: string;
  subject: string;
  classLength: string;
  classBackground: string;
  currentModule: string;
  aspirations: string;
}

export interface LessonGoal {
  id: number;
  goal: string;
  bloomsLevel: string;
  rationale: string;
}

export interface AssessmentOption {
  id: number;
  type: string;
  description: string;
  alignmentRationale: string;
  examples: string[];
}

export interface ActivityOption {
  id: number;
  type: string;
  description: string;
  tradeoffs: {
    pros: string[];
    cons: string[];
  };
  estimatedTime: string;
  engagementLevel: string;
}

export interface LessonPlan {
  title: string;
  overview: string;
  timeline: TimelineBlock[];
}

export interface TimelineBlock {
  time: string;
  activity: string;
  teacherActions: string[];
  studentActions: string[];
  blockType: "opening" | "instruction" | "activity" | "assessment" | "closing";
}

export interface TeacherGuideContent {
  instructionalContent: string[];
  whiteboardNotes: string[];
  teachingSteps: string[];
  transition: string;
}

export interface ActivityGuideContent {
  rationale: string;
  setup: string[];
  facilitation: string[];
  grouping: string;
  materials: string[];
}

export interface StudentMaterialContent {
  markdown: string;
}

export interface AssessmentDeepDive {
  instructions: string[];
  questions: AssessmentQuestion[];
}

export interface AssessmentQuestion {
  question: string;
  expectedResponse?: string;
  rubricNote?: string;
}

export type AppStep =
  | "input"
  | "goals"
  | "assessments"
  | "activities"
  | "lesson-plan";
