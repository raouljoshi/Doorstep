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

function getEngagementColor(level: string): string {
  const lower = level.toLowerCase();
  if (lower.startsWith("high")) return "badge-green";
  if (lower.startsWith("medium")) return "badge-amber";
  return "badge-purple";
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
          Choose Your Student Activity
        </h2>
        <p className="text-gray-600">
          Select the activity that will best prepare students for the
          assessment. Consider the trade-offs for your specific classroom.
        </p>
        <div className="mt-3 space-y-2">
          <div className="p-3 rounded-xl bg-brand-50 border border-brand-100">
            <p className="text-sm text-brand-800">
              <span className="font-medium">Goal:</span> {selectedGoal}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-purple-50 border border-purple-100">
            <p className="text-sm text-purple-800">
              <span className="font-medium">Assessment:</span>{" "}
              {selectedAssessment}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {activities.map((activity) => (
          <div
            key={activity.id}
            onClick={() => setSelected(activity.id)}
            className={`card-selectable ${selected === activity.id ? "card-selected" : ""}`}
          >
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <h3 className="font-semibold text-gray-900">
                  {activity.type}
                </h3>
                <span className={getEngagementColor(activity.engagementLevel)}>
                  {activity.engagementLevel}
                </span>
                <span className="badge bg-gray-100 text-gray-600">
                  {activity.estimatedTime}
                </span>
                {selected === activity.id && (
                  <span className="badge-blue">Selected</span>
                )}
              </div>

              <p className="text-gray-700 text-sm mb-3">
                {activity.description}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-green-50 rounded-lg p-3">
                  <p className="text-xs font-medium text-green-700 uppercase tracking-wide mb-1.5">
                    Advantages
                  </p>
                  <ul className="space-y-1">
                    {activity.tradeoffs.pros.map((pro, i) => (
                      <li
                        key={i}
                        className="text-sm text-green-800 flex items-start gap-1.5"
                      >
                        <svg
                          className="w-3.5 h-3.5 mt-0.5 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4.5 12.75l6 6 9-13.5"
                          />
                        </svg>
                        {pro}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-amber-50 rounded-lg p-3">
                  <p className="text-xs font-medium text-amber-700 uppercase tracking-wide mb-1.5">
                    Considerations
                  </p>
                  <ul className="space-y-1">
                    {activity.tradeoffs.cons.map((con, i) => (
                      <li
                        key={i}
                        className="text-sm text-amber-800 flex items-start gap-1.5"
                      >
                        <svg
                          className="w-3.5 h-3.5 mt-0.5 shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          strokeWidth={2}
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                          />
                        </svg>
                        {con}
                      </li>
                    ))}
                  </ul>
                </div>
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
          Generate Lesson Plan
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
