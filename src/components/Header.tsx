"use client";

import { AppStep } from "@/lib/types";

const STEPS: { key: AppStep; label: string }[] = [
  { key: "input", label: "Context" },
  { key: "goals", label: "Goal" },
  { key: "assessments", label: "Assessment" },
  { key: "activities", label: "Activity" },
  { key: "lesson-plan", label: "Plan" },
];

function stepIndex(step: AppStep): number {
  return STEPS.findIndex((s) => s.key === step);
}

export default function Header({
  currentStep,
  onStepClick,
}: {
  currentStep: AppStep;
  onStepClick: (step: AppStep) => void;
}) {
  const currentIdx = stepIndex(currentStep);

  return (
    <header className="bg-surface-0 border-b border-surface-3 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          <button
            onClick={() => onStepClick("input")}
            className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
          >
            <div className="w-7 h-7 rounded-lg bg-ink-0 flex items-center justify-center">
              <svg
                className="w-4 h-4 text-white"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
                />
              </svg>
            </div>
            <span className="text-sm font-semibold text-ink-0">Doorstep</span>
          </button>

          <nav className="hidden sm:flex items-center gap-0.5">
            {STEPS.map((step, idx) => {
              const isComplete = idx < currentIdx;
              const isCurrent = idx === currentIdx;
              const isClickable = idx < currentIdx;

              return (
                <div key={step.key} className="flex items-center">
                  {idx > 0 && (
                    <div
                      className={`w-6 h-px mx-0.5 ${
                        idx <= currentIdx ? "bg-ink-3" : "bg-surface-3"
                      }`}
                    />
                  )}
                  <button
                    onClick={() => isClickable && onStepClick(step.key)}
                    disabled={!isClickable}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                      isCurrent
                        ? "bg-ink-0 text-white"
                        : isComplete
                          ? "text-ink-1 hover:bg-surface-2 cursor-pointer"
                          : "text-ink-3 cursor-default"
                    }`}
                  >
                    {step.label}
                  </button>
                </div>
              );
            })}
          </nav>

          <div className="sm:hidden text-xs text-ink-2">
            {currentIdx + 1} / {STEPS.length}
          </div>
        </div>
      </div>
    </header>
  );
}
