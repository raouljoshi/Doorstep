"use client";

import { AppStep } from "@/lib/types";

const STEPS: { key: AppStep; label: string }[] = [
  { key: "input", label: "Context" },
  { key: "goals", label: "Goal" },
  { key: "assessments", label: "Assessment" },
  { key: "activities", label: "Activity" },
  { key: "lesson-plan", label: "Lesson Plan" },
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
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white"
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
            <span className="text-lg font-semibold text-gray-900">
              Doorstep
            </span>
          </div>

          <nav className="hidden sm:flex items-center gap-1">
            {STEPS.map((step, idx) => {
              const isComplete = idx < currentIdx;
              const isCurrent = idx === currentIdx;
              const isClickable = idx < currentIdx;

              return (
                <div key={step.key} className="flex items-center">
                  {idx > 0 && (
                    <div
                      className={`w-8 h-px mx-1 ${
                        idx <= currentIdx ? "bg-brand-300" : "bg-gray-200"
                      }`}
                    />
                  )}
                  <button
                    onClick={() => isClickable && onStepClick(step.key)}
                    disabled={!isClickable}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all ${
                      isCurrent
                        ? "bg-brand-50 text-brand-700 font-medium"
                        : isComplete
                          ? "text-brand-600 hover:bg-brand-50 cursor-pointer"
                          : "text-gray-400 cursor-default"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                        isCurrent
                          ? "bg-brand-600 text-white"
                          : isComplete
                            ? "bg-brand-100 text-brand-700"
                            : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {isComplete ? (
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2.5}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4.5 12.75l6 6 9-13.5"
                          />
                        </svg>
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <span className="hidden md:inline">{step.label}</span>
                  </button>
                </div>
              );
            })}
          </nav>

          {/* Mobile step indicator */}
          <div className="sm:hidden text-sm text-gray-500">
            Step {currentIdx + 1} of {STEPS.length}
          </div>
        </div>
      </div>
    </header>
  );
}
