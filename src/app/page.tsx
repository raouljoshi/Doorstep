"use client";

import { useState, useCallback, useRef } from "react";
import {
  TeacherContext,
  LessonGoal,
  AssessmentOption,
  ActivityOption,
  LessonPlan,
  AppStep,
} from "@/lib/types";
import Header from "@/components/Header";
import ContextInput from "@/components/ContextInput";
import GoalSelector from "@/components/GoalSelector";
import AssessmentSelector from "@/components/AssessmentSelector";
import ActivitySelector from "@/components/ActivitySelector";
import LessonPlanView from "@/components/LessonPlanView";
import LoadingOverlay from "@/components/LoadingOverlay";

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

export default function Home() {
  const [step, setStep] = useState<AppStep>("input");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const retryRef = useRef<(() => void) | null>(null);

  const [context, setContext] = useState<TeacherContext | null>(null);
  const [goals, setGoals] = useState<LessonGoal[]>([]);
  const [selectedGoal, setSelectedGoal] = useState<LessonGoal | null>(null);
  const [assessments, setAssessments] = useState<AssessmentOption[]>([]);
  const [selectedAssessment, setSelectedAssessment] =
    useState<AssessmentOption | null>(null);
  const [activities, setActivities] = useState<ActivityOption[]>([]);
  const [selectedActivity, setSelectedActivity] =
    useState<ActivityOption | null>(null);
  const [lessonPlan, setLessonPlan] = useState<LessonPlan | null>(null);

  const showError = useCallback((msg: string, retry?: () => void) => {
    setError(msg);
    setLoading(null);
    retryRef.current = retry || null;
  }, []);

  const dismissError = useCallback(() => {
    setError(null);
    retryRef.current = null;
  }, []);

  const handleContextSubmit = useCallback(
    async (ctx: TeacherContext) => {
      setContext(ctx);
      setLoading("goals");
      dismissError();
      try {
        const data = await resilientFetch("/api/generate-goals", ctx);
        setGoals(data.goals as LessonGoal[]);
        setStep("goals");
      } catch {
        showError("Failed to generate goals.", () => handleContextSubmit(ctx));
      } finally {
        setLoading(null);
      }
    },
    [showError, dismissError]
  );

  const handleGoalSelect = useCallback(
    async (goal: LessonGoal) => {
      setSelectedGoal(goal);
      setLoading("assessments");
      dismissError();
      try {
        const data = await resilientFetch("/api/generate-assessments", {
          context,
          selectedGoal: goal.goal,
        });
        setAssessments(data.assessments as AssessmentOption[]);
        setStep("assessments");
      } catch {
        showError("Failed to generate assessments.", () => handleGoalSelect(goal));
      } finally {
        setLoading(null);
      }
    },
    [context, showError, dismissError]
  );

  const handleAssessmentSelect = useCallback(
    async (assessment: AssessmentOption) => {
      setSelectedAssessment(assessment);
      setLoading("activities");
      dismissError();
      try {
        const data = await resilientFetch("/api/generate-activities", {
          context,
          selectedGoal: selectedGoal!.goal,
          selectedAssessment: `${assessment.type}: ${assessment.description}`,
        });
        setActivities(data.activities as ActivityOption[]);
        setStep("activities");
      } catch {
        showError("Failed to generate activities.", () => handleAssessmentSelect(assessment));
      } finally {
        setLoading(null);
      }
    },
    [context, selectedGoal, showError, dismissError]
  );

  const handleActivitySelect = useCallback(
    async (activity: ActivityOption) => {
      setSelectedActivity(activity);
      setLoading("lesson-plan");
      dismissError();
      try {
        const data = await resilientFetch("/api/generate-lesson-plan", {
          context,
          selectedGoal: selectedGoal!.goal,
          selectedAssessment: `${selectedAssessment!.type}: ${selectedAssessment!.description}`,
          selectedActivity: `${activity.type}: ${activity.description}`,
        });
        setLessonPlan(data.lessonPlan as LessonPlan);
        setStep("lesson-plan");
      } catch {
        showError("Failed to generate lesson plan.", () => handleActivitySelect(activity));
      } finally {
        setLoading(null);
      }
    },
    [context, selectedGoal, selectedAssessment, showError, dismissError]
  );

  const handleStepClick = useCallback(
    (targetStep: AppStep) => {
      const stepOrder: AppStep[] = [
        "input",
        "goals",
        "assessments",
        "activities",
        "lesson-plan",
      ];
      const currentIdx = stepOrder.indexOf(step);
      const targetIdx = stepOrder.indexOf(targetStep);
      if (targetIdx < currentIdx) setStep(targetStep);
    },
    [step]
  );

  const handleStartOver = useCallback(() => {
    setStep("input");
    setContext(null);
    setGoals([]);
    setSelectedGoal(null);
    setAssessments([]);
    setSelectedAssessment(null);
    setActivities([]);
    setSelectedActivity(null);
    setLessonPlan(null);
    setError(null);
  }, []);

  return (
    <div className="min-h-screen">
      <Header currentStep={step} onStepClick={handleStepClick} />

      {loading && <LoadingOverlay step={loading} />}

      {error && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 bg-red-50 border border-red-200 rounded-xl px-5 py-2.5 shadow-lg flex items-center gap-3">
          <p className="text-xs text-red-800">{error}</p>
          {retryRef.current && (
            <button
              onClick={() => {
                const fn = retryRef.current;
                dismissError();
                fn?.();
              }}
              className="text-xs font-medium text-red-700 hover:text-red-900 underline whitespace-nowrap"
            >
              Retry
            </button>
          )}
          <button
            onClick={dismissError}
            className="text-red-400 hover:text-red-600 ml-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      <main className="px-4 sm:px-6 py-8 sm:py-12">
        {step === "input" && <ContextInput onSubmit={handleContextSubmit} />}

        {step === "goals" && goals.length > 0 && (
          <GoalSelector
            goals={goals}
            onSelect={handleGoalSelect}
            onBack={() => setStep("input")}
          />
        )}

        {step === "assessments" && assessments.length > 0 && selectedGoal && (
          <AssessmentSelector
            assessments={assessments}
            selectedGoal={selectedGoal.goal}
            onSelect={handleAssessmentSelect}
            onBack={() => setStep("goals")}
          />
        )}

        {step === "activities" &&
          activities.length > 0 &&
          selectedGoal &&
          selectedAssessment && (
            <ActivitySelector
              activities={activities}
              selectedGoal={selectedGoal.goal}
              selectedAssessment={`${selectedAssessment.type}: ${selectedAssessment.description}`}
              onSelect={handleActivitySelect}
              onBack={() => setStep("assessments")}
            />
          )}

        {step === "lesson-plan" &&
          lessonPlan &&
          context &&
          selectedGoal &&
          selectedAssessment &&
          selectedActivity && (
            <LessonPlanView
              lessonPlan={lessonPlan}
              context={context}
              selectedGoal={selectedGoal.goal}
              selectedAssessment={`${selectedAssessment.type}: ${selectedAssessment.description}`}
              selectedActivity={`${selectedActivity.type}: ${selectedActivity.description}`}
              onStartOver={handleStartOver}
            />
          )}
      </main>
    </div>
  );
}
