"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { LessonPlan, TeacherContext } from "@/lib/types";

interface LessonPlanViewProps {
  lessonPlan: LessonPlan;
  context: TeacherContext;
  selectedGoal: string;
  selectedAssessment: string;
  selectedActivity: string;
  onStartOver: () => void;
}

export default function LessonPlanView({
  lessonPlan,
  context,
  selectedGoal,
  selectedAssessment,
  selectedActivity,
  onStartOver,
}: LessonPlanViewProps) {
  const [studentMaterial, setStudentMaterial] = useState<string | null>(null);
  const [loadingMaterial, setLoadingMaterial] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "overview" | "speaking" | "assessment" | "material"
  >("overview");

  async function generateStudentMaterial() {
    setLoadingMaterial(true);
    try {
      const res = await fetch("/api/generate-student-material", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          context,
          selectedGoal,
          selectedAssessment,
          selectedActivity,
          lessonTitle: lessonPlan.title,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setStudentMaterial(data.material);
      setActiveTab("material");
    } catch (err) {
      console.error("Error generating student material:", err);
      alert("Failed to generate student material. Please try again.");
    } finally {
      setLoadingMaterial(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-6 no-print">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {lessonPlan.title}
            </h2>
            <p className="text-gray-600 mt-1">{lessonPlan.overview}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={handlePrint} className="btn-secondary text-sm">
              <svg
                className="w-4 h-4 mr-1.5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z"
                />
              </svg>
              Print
            </button>
            <button onClick={onStartOver} className="btn-ghost text-sm">
              Start Over
            </button>
          </div>
        </div>
      </div>

      {/* Context summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 no-print">
        <div className="p-3 rounded-xl bg-brand-50 border border-brand-100">
          <p className="text-xs font-medium text-brand-600 uppercase tracking-wide mb-1">
            Goal
          </p>
          <p className="text-sm text-brand-900">{selectedGoal}</p>
        </div>
        <div className="p-3 rounded-xl bg-purple-50 border border-purple-100">
          <p className="text-xs font-medium text-purple-600 uppercase tracking-wide mb-1">
            Assessment
          </p>
          <p className="text-sm text-purple-900">{selectedAssessment}</p>
        </div>
        <div className="p-3 rounded-xl bg-green-50 border border-green-100">
          <p className="text-xs font-medium text-green-600 uppercase tracking-wide mb-1">
            Activity
          </p>
          <p className="text-sm text-green-900">{selectedActivity}</p>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-xl p-1 no-print">
        {(
          [
            { key: "overview", label: "Lesson Timeline" },
            { key: "speaking", label: "Speaking Points" },
            { key: "assessment", label: "Assessment" },
            { key: "material", label: "Student Material" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => {
              if (tab.key === "material" && !studentMaterial) {
                generateStudentMaterial();
              } else {
                setActiveTab(tab.key);
              }
            }}
            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab.key === "material" && loadingMaterial
              ? "Generating..."
              : tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "overview" && (
        <div className="space-y-4">
          {/* Timeline */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Lesson Timeline
            </h3>
            <div className="space-y-0">
              {lessonPlan.timeline.map((block, idx) => (
                <div key={idx} className="flex gap-4 group">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 rounded-full bg-brand-500 ring-4 ring-brand-100 z-10" />
                    {idx < lessonPlan.timeline.length - 1 && (
                      <div className="w-0.5 flex-1 bg-brand-100" />
                    )}
                  </div>
                  <div className="pb-6 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-mono text-brand-600 font-medium">
                        {block.time}
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        {block.activity}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                      <div className="bg-blue-50 rounded-lg p-2.5">
                        <p className="text-xs font-medium text-blue-600 mb-1">
                          Teacher
                        </p>
                        <p className="text-sm text-blue-900">
                          {block.teacherActions}
                        </p>
                      </div>
                      <div className="bg-green-50 rounded-lg p-2.5">
                        <p className="text-xs font-medium text-green-600 mb-1">
                          Students
                        </p>
                        <p className="text-sm text-green-900">
                          {block.studentActions}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Instructional Content */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Instructional Content
            </h3>
            <div className="prose prose-sm max-w-none text-gray-700">
              <ReactMarkdown>{lessonPlan.instructionalContent}</ReactMarkdown>
            </div>
          </div>

          {/* Student Activity */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Student Activity Details
            </h3>
            <div className="prose prose-sm max-w-none text-gray-700">
              <ReactMarkdown>
                {lessonPlan.studentActivityDescription}
              </ReactMarkdown>
            </div>
          </div>

          {/* Closing */}
          <div className="card bg-warm-100 border-warm-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Closing Notes
            </h3>
            <p className="text-gray-700">{lessonPlan.closingNotes}</p>
          </div>
        </div>
      )}

      {activeTab === "speaking" && (
        <div className="space-y-4">
          {lessonPlan.speakingPoints.map((point, idx) => (
            <div key={idx} className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                {point.topic}
              </h3>
              <ul className="space-y-2 mb-4">
                {point.keyPoints.map((kp, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-gray-700"
                  >
                    <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-medium shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    {kp}
                  </li>
                ))}
              </ul>
              {point.transitionNote && (
                <div className="bg-amber-50 border border-amber-100 rounded-lg p-3">
                  <p className="text-sm text-amber-800">
                    <span className="font-medium">Transition:</span>{" "}
                    {point.transitionNote}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === "assessment" && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {lessonPlan.assessmentContent.type}
              </h3>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 mb-4">
              <p className="text-sm font-medium text-blue-700 mb-1">
                Teacher Instructions
              </p>
              <p className="text-sm text-blue-900">
                {lessonPlan.assessmentContent.instructions}
              </p>
            </div>

            <div className="space-y-4">
              {lessonPlan.assessmentContent.questions.map((q, idx) => (
                <div
                  key={idx}
                  className="border border-gray-200 rounded-xl p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-semibold shrink-0">
                      {idx + 1}
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 mb-2">
                        {q.question}
                      </p>
                      {q.expectedResponse && (
                        <div className="bg-green-50 rounded-lg p-3 mb-2">
                          <p className="text-xs font-medium text-green-600 mb-1">
                            Expected Response
                          </p>
                          <p className="text-sm text-green-800">
                            {q.expectedResponse}
                          </p>
                        </div>
                      )}
                      {q.rubricNote && (
                        <div className="bg-purple-50 rounded-lg p-3">
                          <p className="text-xs font-medium text-purple-600 mb-1">
                            Rubric Note
                          </p>
                          <p className="text-sm text-purple-800">
                            {q.rubricNote}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "material" && (
        <div className="space-y-4">
          {loadingMaterial ? (
            <div className="card text-center py-12">
              <div className="relative w-12 h-12 mx-auto mb-4">
                <div className="absolute inset-0 rounded-full border-4 border-brand-100" />
                <div className="absolute inset-0 rounded-full border-4 border-brand-600 border-t-transparent spinner" />
              </div>
              <p className="text-gray-600">
                Generating student-facing material...
              </p>
            </div>
          ) : studentMaterial ? (
            <div className="card">
              <div className="flex items-center justify-between mb-4 no-print">
                <h3 className="text-lg font-semibold text-gray-900">
                  Student Handout
                </h3>
                <button onClick={handlePrint} className="btn-secondary text-sm">
                  <svg
                    className="w-4 h-4 mr-1.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z"
                    />
                  </svg>
                  Print Handout
                </button>
              </div>
              <div className="prose prose-sm max-w-none">
                <ReactMarkdown>{studentMaterial}</ReactMarkdown>
              </div>
            </div>
          ) : (
            <div className="card text-center py-12">
              <p className="text-gray-600 mb-4">
                Click the button below to generate a student-facing handout
                based on your lesson plan.
              </p>
              <button
                onClick={generateStudentMaterial}
                className="btn-primary"
              >
                Generate Student Material
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
