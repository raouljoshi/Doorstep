"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  LessonPlan,
  TeacherContext,
  DeepDiveContent,
  AssessmentDeepDive,
} from "@/lib/types";

interface LessonPlanViewProps {
  lessonPlan: LessonPlan;
  context: TeacherContext;
  selectedGoal: string;
  selectedAssessment: string;
  selectedActivity: string;
  onStartOver: () => void;
}

type BlockContent = {
  deepDive?: DeepDiveContent;
  assessment?: AssessmentDeepDive;
  studentMaterial?: string;
};

const BLOCK_ICONS: Record<string, string> = {
  opening: "M12 6v6m0 0v6m0-6h6m-6 0H6",
  instruction:
    "M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25",
  activity:
    "M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z",
  assessment:
    "M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  closing: "M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 01-.005-10.499l-3.11.732a9 9 0 01-6.085-.711l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5",
};

class FetchError extends Error {
  retryable: boolean;
  constructor(message: string, retryable: boolean) {
    super(message);
    this.retryable = retryable;
  }
}

async function resilientFetch(url: string, body: unknown): Promise<Record<string, unknown>> {
  const doFetch = async () => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new FetchError(
        data.error || `Request failed (${res.status})`,
        data.retryable ?? res.status >= 500
      );
    }
    return data;
  };

  try {
    return await doFetch();
  } catch (err) {
    if (err instanceof FetchError && err.retryable) {
      await new Promise((r) => setTimeout(r, 2000));
      return await doFetch();
    }
    throw err;
  }
}

export default function LessonPlanView({
  lessonPlan,
  context,
  selectedGoal,
  selectedAssessment,
  selectedActivity,
  onStartOver,
}: LessonPlanViewProps) {
  const [expandedBlock, setExpandedBlock] = useState<number | null>(null);
  const [blockContents, setBlockContents] = useState<
    Record<number, BlockContent>
  >({});
  const [loadingType, setLoadingType] = useState<string | null>(null);
  const [blockError, setBlockError] = useState<{
    idx: number;
    message: string;
    retry: () => void;
  } | null>(null);

  const commonPayload = {
    context,
    selectedGoal,
    selectedAssessment,
    selectedActivity,
    lessonTitle: lessonPlan.title,
  };

  async function generateDeepDive(idx: number) {
    const block = lessonPlan.timeline[idx];
    setLoadingType("deep-dive");
    setBlockError(null);
    try {
      const data = await resilientFetch("/api/generate-deep-dive", {
        ...commonPayload,
        blockActivity: block.activity,
        blockType: block.blockType,
        blockTime: block.time,
      });
      setBlockContents((prev) => ({
        ...prev,
        [idx]: { ...prev[idx], deepDive: data.content as DeepDiveContent },
      }));
    } catch {
      setBlockError({
        idx,
        message: "Failed to generate content.",
        retry: () => generateDeepDive(idx),
      });
    } finally {
      setLoadingType(null);
    }
  }

  async function generateAssessment(idx: number) {
    const block = lessonPlan.timeline[idx];
    setLoadingType("assessment-content");
    setBlockError(null);
    try {
      const data = await resilientFetch("/api/generate-assessment-content", {
        ...commonPayload,
        blockTime: block.time,
      });
      setBlockContents((prev) => ({
        ...prev,
        [idx]: { ...prev[idx], assessment: data.content as AssessmentDeepDive },
      }));
    } catch {
      setBlockError({
        idx,
        message: "Failed to generate assessment.",
        retry: () => generateAssessment(idx),
      });
    } finally {
      setLoadingType(null);
    }
  }

  async function generateStudentMaterial(idx: number) {
    setLoadingType("student-material");
    setBlockError(null);
    try {
      const data = await resilientFetch(
        "/api/generate-student-material",
        commonPayload
      );
      setBlockContents((prev) => ({
        ...prev,
        [idx]: { ...prev[idx], studentMaterial: data.material as string },
      }));
    } catch {
      setBlockError({
        idx,
        message: "Failed to generate material.",
        retry: () => generateStudentMaterial(idx),
      });
    } finally {
      setLoadingType(null);
    }
  }

  const isLoading = loadingType !== null;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Loading overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-surface-0/60 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="text-center">
            <div className="relative w-8 h-8 mx-auto mb-2">
              <div className="absolute inset-0 rounded-full border-2 border-surface-3" />
              <div className="absolute inset-0 rounded-full border-2 border-ink-0 border-t-transparent spinner" />
            </div>
            <p className="text-sm text-ink-1">Generating...</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 no-print">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-ink-0">
              {lessonPlan.title}
            </h2>
            <p className="text-sm text-ink-2 mt-0.5">{lessonPlan.overview}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => window.print()}
              className="btn-secondary text-xs"
            >
              Print
            </button>
            <button onClick={onStartOver} className="btn-ghost text-xs">
              New
            </button>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-0">
        {lessonPlan.timeline.map((block, idx) => {
          const isExpanded = expandedBlock === idx;
          const content = blockContents[idx];
          const iconPath =
            BLOCK_ICONS[block.blockType] || BLOCK_ICONS.instruction;

          return (
            <div key={idx} className="relative">
              {/* Connector line */}
              {idx < lessonPlan.timeline.length - 1 && (
                <div className="absolute left-[18px] top-[40px] bottom-0 w-px bg-surface-3" />
              )}

              {/* Block header — always visible */}
              <div
                onClick={() =>
                  setExpandedBlock(isExpanded ? null : idx)
                }
                className="flex items-start gap-3 py-3 px-2 -mx-2 rounded-xl cursor-pointer hover:bg-surface-2/50 transition-colors relative"
              >
                {/* Icon */}
                <div className="w-9 h-9 rounded-xl bg-surface-0 border border-surface-3 flex items-center justify-center shrink-0 z-10">
                  <svg
                    className="w-4 h-4 text-ink-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d={iconPath}
                    />
                  </svg>
                </div>

                {/* Summary */}
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-ink-3">
                      {block.time}
                    </span>
                    <span className="text-sm font-medium text-ink-0">
                      {block.activity}
                    </span>
                    <svg
                      className={`w-3.5 h-3.5 text-ink-3 transition-transform ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                      />
                    </svg>
                  </div>

                  {/* Inline summary when collapsed */}
                  {!isExpanded && (
                    <div className="flex gap-4 mt-1">
                      <div className="flex-1">
                        <ul className="space-y-0">
                          {block.teacherActions.slice(0, 2).map((a, i) => (
                            <li
                              key={i}
                              className="text-xs text-ink-2 truncate"
                            >
                              &bull; {a}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Expanded content */}
              {isExpanded && (
                <div className="ml-12 mb-4 expand-in">
                  {/* Teacher / Student actions */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-surface-2/60 rounded-xl px-4 py-3">
                      <p className="text-[10px] font-semibold text-ink-2 uppercase tracking-wider mb-2">
                        Teacher
                      </p>
                      <ul className="space-y-1">
                        {block.teacherActions.map((a, i) => (
                          <li
                            key={i}
                            className="text-xs text-ink-1 leading-relaxed"
                          >
                            &bull; {a}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-surface-2/60 rounded-xl px-4 py-3">
                      <p className="text-[10px] font-semibold text-ink-2 uppercase tracking-wider mb-2">
                        Students
                      </p>
                      <ul className="space-y-1">
                        {block.studentActions.map((a, i) => (
                          <li
                            key={i}
                            className="text-xs text-ink-1 leading-relaxed"
                          >
                            &bull; {a}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Inline error */}
                  {blockError && blockError.idx === idx && (
                    <div className="flex items-center gap-2 mb-3 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      <p className="text-xs text-red-800 flex-1">{blockError.message}</p>
                      <button
                        onClick={() => {
                          const fn = blockError.retry;
                          setBlockError(null);
                          fn();
                        }}
                        className="text-xs font-medium text-red-700 hover:text-red-900 underline whitespace-nowrap"
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {/* Generate buttons */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {(block.blockType === "instruction" ||
                      block.blockType === "opening") &&
                      !content?.deepDive && (
                        <button
                          onClick={() => generateDeepDive(idx)}
                          disabled={isLoading}
                          className="btn-generate text-xs"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                            />
                          </svg>
                          Speaking Points
                        </button>
                      )}

                    {block.blockType === "activity" && (
                      <>
                        {!content?.deepDive && (
                          <button
                            onClick={() => generateDeepDive(idx)}
                            disabled={isLoading}
                            className="btn-generate text-xs"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                              />
                            </svg>
                            Activity Details
                          </button>
                        )}
                        {!content?.studentMaterial && (
                          <button
                            onClick={() => generateStudentMaterial(idx)}
                            disabled={isLoading}
                            className="btn-secondary text-xs"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                              />
                            </svg>
                            Student Handout
                          </button>
                        )}
                      </>
                    )}

                    {block.blockType === "assessment" && (
                      <>
                        {!content?.assessment && (
                          <button
                            onClick={() => generateAssessment(idx)}
                            disabled={isLoading}
                            className="btn-generate text-xs"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                              />
                            </svg>
                            Generate Assessment
                          </button>
                        )}
                        {!content?.studentMaterial && (
                          <button
                            onClick={() => generateStudentMaterial(idx)}
                            disabled={isLoading}
                            className="btn-secondary text-xs"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                              />
                            </svg>
                            Student Handout
                          </button>
                        )}
                      </>
                    )}

                    {block.blockType === "closing" &&
                      !content?.deepDive && (
                        <button
                          onClick={() => generateDeepDive(idx)}
                          disabled={isLoading}
                          className="btn-generate text-xs"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                            />
                          </svg>
                          Speaking Points
                        </button>
                      )}
                  </div>

                  {/* Deep Dive content */}
                  {content?.deepDive && (
                    <div className="card mb-3">
                      <div className="space-y-3">
                        <div>
                          <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-wider mb-1.5">
                            Speaking Points
                          </p>
                          <ul className="space-y-1">
                            {content.deepDive.speakingPoints.map((p, i) => (
                              <li
                                key={i}
                                className="text-xs text-ink-1 leading-relaxed"
                              >
                                &bull; {p}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold text-ink-2 uppercase tracking-wider mb-1.5">
                            Key Content
                          </p>
                          <ul className="space-y-1">
                            {content.deepDive.keyContent.map((c, i) => (
                              <li
                                key={i}
                                className="text-xs text-ink-1 leading-relaxed"
                              >
                                &bull; {c}
                              </li>
                            ))}
                          </ul>
                        </div>
                        {content.deepDive.transition && (
                          <p className="text-xs text-ink-3 italic border-t border-surface-3 pt-2">
                            Transition: {content.deepDive.transition}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Assessment content */}
                  {content?.assessment && (
                    <div className="card mb-3">
                      <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-wider mb-2">
                        Assessment
                      </p>
                      <ul className="space-y-1 mb-3">
                        {content.assessment.instructions.map((inst, i) => (
                          <li
                            key={i}
                            className="text-xs text-ink-2 leading-relaxed"
                          >
                            {i + 1}. {inst}
                          </li>
                        ))}
                      </ul>
                      <div className="space-y-3">
                        {content.assessment.questions.map((q, i) => (
                          <div
                            key={i}
                            className="bg-surface-2/60 rounded-lg p-3"
                          >
                            <p className="text-xs font-medium text-ink-0 mb-1.5">
                              Q{i + 1}: {q.question}
                            </p>
                            {q.expectedResponse && (
                              <p className="text-xs text-green-700 mb-1">
                                <span className="font-medium">Expected:</span>{" "}
                                {q.expectedResponse}
                              </p>
                            )}
                            {q.rubricNote && (
                              <p className="text-xs text-ink-3">
                                <span className="font-medium">Rubric:</span>{" "}
                                {q.rubricNote}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Student Material */}
                  {content?.studentMaterial && (
                    <div className="card mb-3">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-wider">
                          Student Handout
                        </p>
                        <button
                          onClick={() => window.print()}
                          className="btn-ghost text-xs"
                        >
                          Print
                        </button>
                      </div>
                      <div className="prose prose-sm max-w-none text-xs">
                        <ReactMarkdown>
                          {content.studentMaterial}
                        </ReactMarkdown>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
