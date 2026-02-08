"use client";

const LOADING_MESSAGES: Record<string, string> = {
  goals: "Generating lesson goals...",
  assessments: "Designing assessments...",
  activities: "Creating activities...",
  "lesson-plan": "Building lesson plan...",
  "deep-dive": "Generating content...",
  "assessment-content": "Creating assessment...",
  "student-material": "Generating handout...",
};

export default function LoadingOverlay({ step }: { step: string }) {
  const message = LOADING_MESSAGES[step] || "Thinking...";

  return (
    <div className="fixed inset-0 bg-surface-0/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="text-center">
        <div className="relative w-10 h-10 mx-auto mb-3">
          <div className="absolute inset-0 rounded-full border-2 border-surface-3" />
          <div className="absolute inset-0 rounded-full border-2 border-ink-0 border-t-transparent spinner" />
        </div>
        <p className="text-sm font-medium text-ink-0">{message}</p>
      </div>
    </div>
  );
}
