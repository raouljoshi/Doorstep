"use client";

import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import {
  LessonPlan,
  TeacherContext,
  TeacherGuideContent,
  ActivityGuideContent,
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
  teacherGuide?: TeacherGuideContent;
  activityGuide?: ActivityGuideContent;
  assessment?: AssessmentDeepDive;
  printable?: string;
};

const BLOCK_ICONS: Record<string, string> = {
  opening: "M12 6v6m0 0v6m0-6h6m-6 0H6",
  instruction:
    "M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25",
  activity:
    "M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z",
  assessment:
    "M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  closing:
    "M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 01-.005-10.499l-3.11.732a9 9 0 01-6.085-.711l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5",
};

const BLOCK_LABELS: Record<string, string> = {
  opening: "Opening",
  instruction: "Instruction",
  activity: "Activity",
  assessment: "Assessment",
  closing: "Closing",
};

class FetchError extends Error {
  retryable: boolean;
  constructor(message: string, retryable: boolean) {
    super(message);
    this.retryable = retryable;
  }
}

async function resilientFetch(
  url: string,
  body: unknown
): Promise<Record<string, unknown>> {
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
  const [loadingGuide, setLoadingGuide] = useState<number | null>(null);
  const [loadingPrintable, setLoadingPrintable] = useState<number | null>(null);
  const [blockError, setBlockError] = useState<{
    idx: number;
    message: string;
    retry: () => void;
  } | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  // Track which blocks have had guide generation triggered
  const triggeredRef = useRef<Set<number>>(new Set());

  const commonPayload = useMemo(
    () => ({
      context,
      selectedGoal,
      selectedAssessment,
      selectedActivity,
      lessonTitle: lessonPlan.title,
    }),
    [context, selectedGoal, selectedAssessment, selectedActivity, lessonPlan.title]
  );

  const handleSave = useCallback(async () => {
    setSaveState("saving");
    try {
      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: lessonPlan.title,
          overview: lessonPlan.overview,
          context,
          selectedGoal,
          selectedAssessment,
          selectedActivity,
          timeline: lessonPlan.timeline,
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, [lessonPlan, context, selectedGoal, selectedAssessment, selectedActivity]);

  const generateGuide = useCallback(
    async (idx: number) => {
      const block = lessonPlan.timeline[idx];
      setLoadingGuide(idx);
      setBlockError(null);
      try {
        if (block.blockType === "assessment") {
          const data = await resilientFetch(
            "/api/generate-assessment-content",
            {
              ...commonPayload,
              blockTime: block.time,
            }
          );
          setBlockContents((prev) => ({
            ...prev,
            [idx]: { ...prev[idx], assessment: data.content as AssessmentDeepDive },
          }));
        } else {
          const data = await resilientFetch("/api/generate-deep-dive", {
            ...commonPayload,
            blockActivity: block.activity,
            blockType: block.blockType,
            blockTime: block.time,
            teacherActions: block.teacherActions,
            studentActions: block.studentActions,
          });
          if (data.guideType === "activity") {
            setBlockContents((prev) => ({
              ...prev,
              [idx]: {
                ...prev[idx],
                activityGuide: data.content as ActivityGuideContent,
              },
            }));
          } else {
            setBlockContents((prev) => ({
              ...prev,
              [idx]: {
                ...prev[idx],
                teacherGuide: data.content as TeacherGuideContent,
              },
            }));
          }
        }
      } catch {
        setBlockError({
          idx,
          message: "Failed to generate guide.",
          retry: () => {
            triggeredRef.current.delete(idx);
            generateGuide(idx);
          },
        });
      } finally {
        setLoadingGuide(null);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lessonPlan, commonPayload]
  );

  const generatePrintable = useCallback(
    async (idx: number) => {
      const block = lessonPlan.timeline[idx];
      setLoadingPrintable(idx);
      setBlockError(null);
      try {
        const data = await resilientFetch("/api/generate-student-material", {
          ...commonPayload,
          blockActivity: block.activity,
          blockType: block.blockType,
          blockTime: block.time,
          teacherActions: block.teacherActions,
          studentActions: block.studentActions,
        });
        setBlockContents((prev) => ({
          ...prev,
          [idx]: { ...prev[idx], printable: data.material as string },
        }));
      } catch {
        setBlockError({
          idx,
          message: "Failed to generate printable.",
          retry: () => generatePrintable(idx),
        });
      } finally {
        setLoadingPrintable(null);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lessonPlan, commonPayload]
  );

  // Auto-generate guide when a block is expanded for the first time
  useEffect(() => {
    if (expandedBlock === null) return;
    const idx = expandedBlock;
    const block = lessonPlan.timeline[idx];
    const content = blockContents[idx];
    const hasGuide =
      content?.teacherGuide || content?.activityGuide || content?.assessment;

    if (!hasGuide && !triggeredRef.current.has(idx)) {
      triggeredRef.current.add(idx);
      generateGuide(idx);
    }
  }, [expandedBlock, blockContents, lessonPlan, generateGuide]);

  function handleExpand(idx: number) {
    setExpandedBlock(expandedBlock === idx ? null : idx);
  }

  const isTeacherLed = (type: string) =>
    type === "opening" || type === "instruction" || type === "closing";

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-4 no-print">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-ink-0">
              {lessonPlan.title}
            </h2>
            <p className="text-sm text-ink-2 mt-0.5">{lessonPlan.overview}</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={handleSave}
              disabled={saveState === "saving" || saveState === "saved"}
              className={`btn-secondary text-xs ${
                saveState === "saved" ? "!text-green-700 !border-green-200 !bg-green-50" : ""
              }`}
            >
              {saveState === "saving"
                ? "Saving..."
                : saveState === "saved"
                ? "Saved"
                : saveState === "error"
                ? "Retry Save"
                : "Save"}
            </button>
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

      {/* Context Recap */}
      <div className="card mb-6">
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div>
            <p className="text-[10px] font-semibold text-ink-3 uppercase tracking-wider">
              Grade
            </p>
            <p className="text-xs text-ink-1 mt-0.5">{context.gradeLevel}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-ink-3 uppercase tracking-wider">
              Subject
            </p>
            <p className="text-xs text-ink-1 mt-0.5">{context.subject}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-ink-3 uppercase tracking-wider">
              Duration
            </p>
            <p className="text-xs text-ink-1 mt-0.5">{context.classLength}</p>
          </div>
        </div>
        <div className="border-t border-surface-3 pt-3 space-y-2">
          <div>
            <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-wider">
              Goal
            </p>
            <p className="text-xs text-ink-1 mt-0.5">{selectedGoal}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-wider">
              Assessment
            </p>
            <p className="text-xs text-ink-1 mt-0.5">{selectedAssessment}</p>
          </div>
          <div>
            <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-wider">
              Activity
            </p>
            <p className="text-xs text-ink-1 mt-0.5">{selectedActivity}</p>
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
          const isGuideLoading = loadingGuide === idx;
          const isPrintableLoading = loadingPrintable === idx;

          return (
            <div key={idx} className="relative">
              {/* Connector line */}
              {idx < lessonPlan.timeline.length - 1 && (
                <div className="absolute left-[18px] top-[40px] bottom-0 w-px bg-surface-3" />
              )}

              {/* Block header — always visible */}
              <div
                onClick={() => handleExpand(idx)}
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
                    <span className="text-[10px] font-medium text-accent-600 uppercase">
                      {BLOCK_LABELS[block.blockType] || block.blockType}
                    </span>
                    <span className="text-sm font-medium text-ink-0">
                      {block.activity}
                    </span>
                    <svg
                      className={`w-3.5 h-3.5 text-ink-3 transition-transform ml-auto shrink-0 ${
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

                  {/* Teacher / Student actions — always visible */}
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <div>
                      <p className="text-[10px] font-semibold text-ink-3 uppercase tracking-wider mb-0.5">
                        Teacher
                      </p>
                      <ul className="space-y-0">
                        {block.teacherActions.map((a, i) => (
                          <li
                            key={i}
                            className="text-xs text-ink-2 leading-relaxed truncate"
                          >
                            &bull; {a}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-ink-3 uppercase tracking-wider mb-0.5">
                        Students
                      </p>
                      <ul className="space-y-0">
                        {block.studentActions.map((a, i) => (
                          <li
                            key={i}
                            className="text-xs text-ink-2 leading-relaxed truncate"
                          >
                            &bull; {a}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expanded content */}
              {isExpanded && (
                <div className="ml-12 mb-4 expand-in">
                  {/* Inline error */}
                  {blockError && blockError.idx === idx && (
                    <div className="flex items-center gap-2 mb-3 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      <p className="text-xs text-red-800 flex-1">
                        {blockError.message}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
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

                  {/* Loading state for guide */}
                  {isGuideLoading && (
                    <div className="flex items-center gap-2 mb-3 py-4 justify-center">
                      <div className="relative w-5 h-5">
                        <div className="absolute inset-0 rounded-full border-2 border-surface-3" />
                        <div className="absolute inset-0 rounded-full border-2 border-ink-0 border-t-transparent spinner" />
                      </div>
                      <p className="text-xs text-ink-2">
                        Generating{" "}
                        {block.blockType === "assessment"
                          ? "assessment"
                          : block.blockType === "activity"
                          ? "activity guide"
                          : "teacher guide"}
                        ...
                      </p>
                    </div>
                  )}

                  {/* Teacher Guide content (opening/instruction/closing) */}
                  {isTeacherLed(block.blockType) && content?.teacherGuide && (
                    <div className="card mb-3">
                      <div className="space-y-3">
                        <div>
                          <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-wider mb-1.5">
                            Instructional Content
                          </p>
                          <ul className="space-y-1">
                            {content.teacherGuide.instructionalContent.map(
                              (c, i) => (
                                <li
                                  key={i}
                                  className="text-xs text-ink-1 leading-relaxed"
                                >
                                  &bull; {c}
                                </li>
                              )
                            )}
                          </ul>
                        </div>
                        {content.teacherGuide.whiteboardNotes.length > 0 && (
                          <div>
                            <p className="text-[10px] font-semibold text-ink-2 uppercase tracking-wider mb-1.5">
                              Whiteboard / Visuals
                            </p>
                            <ul className="space-y-1">
                              {content.teacherGuide.whiteboardNotes.map(
                                (n, i) => (
                                  <li
                                    key={i}
                                    className="text-xs text-ink-1 leading-relaxed"
                                  >
                                    &bull; {n}
                                  </li>
                                )
                              )}
                            </ul>
                          </div>
                        )}
                        <div>
                          <p className="text-[10px] font-semibold text-ink-2 uppercase tracking-wider mb-1.5">
                            Teaching Steps
                          </p>
                          <ol className="space-y-1 list-decimal list-inside">
                            {content.teacherGuide.teachingSteps.map((s, i) => (
                              <li
                                key={i}
                                className="text-xs text-ink-1 leading-relaxed"
                              >
                                {s}
                              </li>
                            ))}
                          </ol>
                        </div>
                        {content.teacherGuide.transition && (
                          <p className="text-xs text-ink-3 italic border-t border-surface-3 pt-2">
                            Transition: {content.teacherGuide.transition}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Activity Guide content */}
                  {block.blockType === "activity" && content?.activityGuide && (
                    <div className="card mb-3">
                      <div className="space-y-3">
                        <div>
                          <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-wider mb-1">
                            Rationale
                          </p>
                          <p className="text-xs text-ink-1 leading-relaxed">
                            {content.activityGuide.rationale}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-[10px] font-semibold text-ink-2 uppercase tracking-wider mb-1.5">
                              Setup
                            </p>
                            <ol className="space-y-1 list-decimal list-inside">
                              {content.activityGuide.setup.map((s, i) => (
                                <li
                                  key={i}
                                  className="text-xs text-ink-1 leading-relaxed"
                                >
                                  {s}
                                </li>
                              ))}
                            </ol>
                          </div>
                          <div>
                            <p className="text-[10px] font-semibold text-ink-2 uppercase tracking-wider mb-1.5">
                              Facilitation
                            </p>
                            <ul className="space-y-1">
                              {content.activityGuide.facilitation.map(
                                (f, i) => (
                                  <li
                                    key={i}
                                    className="text-xs text-ink-1 leading-relaxed"
                                  >
                                    &bull; {f}
                                  </li>
                                )
                              )}
                            </ul>
                          </div>
                        </div>
                        <div className="flex gap-4">
                          <div>
                            <p className="text-[10px] font-semibold text-ink-2 uppercase tracking-wider mb-1">
                              Grouping
                            </p>
                            <p className="text-xs text-ink-1">
                              {content.activityGuide.grouping}
                            </p>
                          </div>
                          {content.activityGuide.materials.length > 0 && (
                            <div>
                              <p className="text-[10px] font-semibold text-ink-2 uppercase tracking-wider mb-1">
                                Materials
                              </p>
                              <p className="text-xs text-ink-1">
                                {content.activityGuide.materials.join(", ")}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Assessment content */}
                  {block.blockType === "assessment" && content?.assessment && (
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

                  {/* Printable generation button */}
                  {!content?.printable && !isPrintableLoading && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          generatePrintable(idx);
                        }}
                        disabled={loadingPrintable !== null}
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
                            d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18.25 7.034l-.022-.012"
                          />
                        </svg>
                        {isTeacherLed(block.blockType)
                          ? "Teacher Reference"
                          : block.blockType === "assessment"
                          ? "Assessment Sheet"
                          : "Student Worksheet"}
                      </button>
                    </div>
                  )}

                  {/* Loading printable */}
                  {isPrintableLoading && (
                    <div className="flex items-center gap-2 mb-3 py-2">
                      <div className="relative w-4 h-4">
                        <div className="absolute inset-0 rounded-full border-2 border-surface-3" />
                        <div className="absolute inset-0 rounded-full border-2 border-ink-0 border-t-transparent spinner" />
                      </div>
                      <p className="text-xs text-ink-2">
                        Generating printable...
                      </p>
                    </div>
                  )}

                  {/* Printable content */}
                  {content?.printable && (
                    <div className="card mb-3">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-[10px] font-semibold text-accent-600 uppercase tracking-wider">
                          {isTeacherLed(block.blockType)
                            ? "Teacher Reference"
                            : block.blockType === "assessment"
                            ? "Assessment Sheet"
                            : "Student Worksheet"}
                        </p>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.print();
                          }}
                          className="btn-ghost text-xs"
                        >
                          Print
                        </button>
                      </div>
                      <div className="prose prose-sm max-w-none text-xs">
                        <ReactMarkdown>{content.printable}</ReactMarkdown>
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
