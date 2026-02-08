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
    <div className="max-w-xl mx-auto">
      <div className="mb-6">
        <button onClick={onBack} className="btn-ghost mb-3">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back
        </button>
        <h2 className="text-xl font-semibold text-ink-0 mb-1">
          How will you assess?
        </h2>
        <p className="text-xs text-ink-2 bg-surface-2 rounded-lg px-3 py-2 mt-2">
          <span className="font-medium text-ink-1">Goal:</span> {selectedGoal}
        </p>
      </div>

      <div className="space-y-2.5">
        {assessments.map((a) => (
          <div
            key={a.id}
            onClick={() => setSelected(a.id)}
            className={`card-selectable ${selected === a.id ? "card-selected" : ""}`}
          >
            <h3 className="text-sm font-semibold text-ink-0 mb-1">{a.type}</h3>
            <p className="text-xs text-ink-2 mb-2">{a.description}</p>

            <div className="text-xs text-ink-3 mb-2">
              <span className="font-medium text-ink-2">Alignment:</span> {a.alignmentRationale}
            </div>

            {a.examples.length > 0 && (
              <ul className="space-y-0.5">
                {a.examples.map((ex, i) => (
                  <li key={i} className="text-xs text-ink-2 flex items-start gap-1.5">
                    <span className="text-ink-3 mt-px shrink-0">&bull;</span>
                    {ex}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end mt-5">
        <button onClick={handleSelect} disabled={selected === null} className="btn-primary">
          Continue
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </button>
      </div>
    </div>
  );
}
