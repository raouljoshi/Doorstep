"use client";

import { useState } from "react";
import { AssessmentOption } from "@/lib/types";

interface AssessmentSelectorProps {
  assessments: AssessmentOption[];
  selectedGoal: string;
  onSelect: (assessment: AssessmentOption) => void;
  onBack: () => void;
}

export default function AssessmentSelector({
  assessments,
  selectedGoal,
  onSelect,
  onBack,
}: AssessmentSelectorProps) {
  const [selected, setSelected] = useState<number | null>(null);

  function handleSelect() {
    if (selected === null) return;
    const assessment = assessments.find((a) => a.id === selected);
    if (assessment) onSelect(assessment);
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button onClick={onBack} className="btn-ghost mb-4">
          <svg
            className="w-4 h-4 mr-1.5"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18"
            />
          </svg>
          Back
        </button>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Choose Your Assessment
        </h2>
        <p className="text-gray-600">
          How will you know students achieved the goal? Select an assessment
          approach aligned to your lesson goal.
        </p>
        <div className="mt-3 p-3 rounded-xl bg-brand-50 border border-brand-100">
          <p className="text-sm text-brand-800">
            <span className="font-medium">Your goal:</span> {selectedGoal}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {assessments.map((assessment) => (
          <div
            key={assessment.id}
            onClick={() => setSelected(assessment.id)}
            className={`card-selectable ${selected === assessment.id ? "card-selected" : ""}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-gray-900">
                    {assessment.type}
                  </h3>
                  {selected === assessment.id && (
                    <span className="badge-blue">Selected</span>
                  )}
                </div>
                <p className="text-gray-700 text-sm mb-3">
                  {assessment.description}
                </p>

                <div className="bg-gray-50 rounded-lg p-3 mb-2">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
                    Why this works
                  </p>
                  <p className="text-sm text-gray-600">
                    {assessment.alignmentRationale}
                  </p>
                </div>

                {assessment.examples.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1.5">
                      Example prompts
                    </p>
                    <ul className="space-y-1">
                      {assessment.examples.map((ex, i) => (
                        <li
                          key={i}
                          className="text-sm text-gray-600 flex items-start gap-2"
                        >
                          <span className="text-brand-400 mt-0.5">&#8226;</span>
                          {ex}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end mt-6">
        <button
          onClick={handleSelect}
          disabled={selected === null}
          className="btn-primary"
        >
          Continue with This Assessment
          <svg
            className="w-4 h-4 ml-2"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
