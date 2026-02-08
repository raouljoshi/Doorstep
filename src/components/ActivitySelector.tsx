"use client";

import { useState } from "react";
import { ActivityOption } from "@/lib/types";

interface ActivitySelectorProps {
  activities: ActivityOption[];
  selectedGoal: string;
  selectedAssessment: string;
  onSelect: (activity: ActivityOption) => void;
  onBack: () => void;
}

export default function ActivitySelector({
  activities,
  selectedGoal,
  selectedAssessment,
  onSelect,
  onBack,
}: ActivitySelectorProps) {
  const [selected, setSelected] = useState<number | null>(null);

  function handleSelect() {
    if (selected === null) return;
    const activity = activities.find((a) => a.id === selected);
    if (activity) onSelect(activity);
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
          Choose a student activity
        </h2>
        <div className="flex flex-col gap-1.5 mt-2">
          <p className="text-xs text-ink-2 bg-surface-2 rounded-lg px-3 py-2">
            <span className="font-medium text-ink-1">Goal:</span> {selectedGoal}
          </p>
          <p className="text-xs text-ink-2 bg-surface-2 rounded-lg px-3 py-2">
            <span className="font-medium text-ink-1">Assessment:</span> {selectedAssessment}
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {activities.map((a) => (
          <div
            key={a.id}
            onClick={() => setSelected(a.id)}
            className={`card-selectable ${selected === a.id ? "card-selected" : ""}`}
          >
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <h3 className="text-sm font-semibold text-ink-0">{a.type}</h3>
              <span className="badge bg-surface-2 text-ink-2">{a.estimatedTime}</span>
              <span className={`badge ${
                a.engagementLevel.toLowerCase().startsWith("high")
                  ? "bg-green-50 text-green-700"
                  : a.engagementLevel.toLowerCase().startsWith("medium")
                    ? "bg-amber-50 text-amber-700"
                    : "bg-gray-100 text-gray-600"
              }`}>
                {a.engagementLevel}
              </span>
            </div>

            <p className="text-xs text-ink-2 mb-3">{a.description}</p>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-green-50/60 rounded-lg px-3 py-2">
                <p className="text-[10px] font-semibold text-green-700 uppercase tracking-wider mb-1">Pros</p>
                {a.tradeoffs.pros.map((p, i) => (
                  <p key={i} className="text-xs text-green-800 leading-relaxed">&bull; {p}</p>
                ))}
              </div>
              <div className="bg-amber-50/60 rounded-lg px-3 py-2">
                <p className="text-[10px] font-semibold text-amber-700 uppercase tracking-wider mb-1">Cons</p>
                {a.tradeoffs.cons.map((c, i) => (
                  <p key={i} className="text-xs text-amber-800 leading-relaxed">&bull; {c}</p>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end mt-5">
        <button onClick={handleSelect} disabled={selected === null} className="btn-primary">
          Build Lesson Plan
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </button>
      </div>
    </div>
  );
}
