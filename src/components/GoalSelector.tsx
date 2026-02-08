"use client";

import { useState } from "react";
import { LessonGoal } from "@/lib/types";

interface GoalSelectorProps {
  goals: LessonGoal[];
  onSelect: (goal: LessonGoal) => void;
  onBack: () => void;
}

const BLOOMS_COLORS: Record<string, string> = {
  Remember: "bg-gray-100 text-gray-600",
  Understand: "bg-blue-50 text-blue-700",
  Apply: "bg-green-50 text-green-700",
  Analyze: "bg-amber-50 text-amber-700",
  Evaluate: "bg-purple-50 text-purple-700",
  Create: "bg-pink-50 text-pink-700",
};

function getBloomsColor(level: string): string {
  for (const [key, value] of Object.entries(BLOOMS_COLORS)) {
    if (level.toLowerCase().includes(key.toLowerCase())) return value;
  }
  return "bg-gray-100 text-gray-600";
}

export default function GoalSelector({
  goals,
  onSelect,
  onBack,
}: GoalSelectorProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editedGoals, setEditedGoals] = useState<LessonGoal[]>(goals);

  function handleEdit(id: number, newGoal: string) {
    setEditedGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, goal: newGoal } : g))
    );
  }

  function handleSelect() {
    if (selected === null) return;
    const goal = editedGoals.find((g) => g.id === selected);
    if (goal) onSelect(goal);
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
          Select a lesson goal
        </h2>
        <p className="text-sm text-ink-2">
          Choose one, or click the pencil to edit before continuing.
        </p>
      </div>

      <div className="space-y-2.5">
        {editedGoals.map((goal) => (
          <div
            key={goal.id}
            onClick={() => editingId !== goal.id && setSelected(goal.id)}
            className={`card-selectable ${selected === goal.id ? "card-selected" : ""}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span className={`badge ${getBloomsColor(goal.bloomsLevel)} mb-2`}>
                  {goal.bloomsLevel}
                </span>

                {editingId === goal.id ? (
                  <div>
                    <textarea
                      className="textarea-field text-sm"
                      value={goal.goal}
                      onChange={(e) => handleEdit(goal.id, e.target.value)}
                      rows={2}
                      autoFocus
                      onClick={(e) => e.stopPropagation()}
                    />
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingId(null); }}
                      className="btn-ghost text-xs mt-1"
                    >
                      Done
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-ink-0 font-medium leading-snug">{goal.goal}</p>
                    <p className="text-xs text-ink-3 mt-1.5">{goal.rationale}</p>
                  </>
                )}
              </div>

              {editingId !== goal.id && (
                <button
                  onClick={(e) => { e.stopPropagation(); setEditingId(goal.id); }}
                  className="p-1.5 rounded-md text-ink-3 hover:text-ink-1 hover:bg-surface-2 transition-colors shrink-0"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                  </svg>
                </button>
              )}
            </div>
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
