"use client";

import { useState, useCallback } from "react";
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

export default function Home() {
  const [step, setStep] = useState<AppStep>("input");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const handleError = useCallback((msg: string) => {
    setError(msg);
    setLoading(null);
    setTimeout(() => setError(null), 5000);
  }, []);

  const handleContextSubmit = useCallback(
    async (ctx: TeacherContext) => {
      setContext(ctx);
      setLoading("goals");
      setError(null);
      try {
        const res = await fetch("/api/generate-goals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ctx),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setGoals(data.goals);
        setStep("goals");
      } catch {
        handleError("Failed to generate goals. Try again.");
      } finally {
        setLoading(null);
      }
    },
    [handleError]
  );

  const handleGoalSelect = useCallback(
    async (goal: LessonGoal) => {
      setSelectedGoal(goal);
      setLoading("assessments");
      setError(null);
      try {
        const res = await fetch("/api/generate-assessments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ context, selectedGoal: goal.goal }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setAssessments(data.assessments);
        setStep("assessments");
      } catch {
        handleError("Failed to generate assessments. Try again.");
      } finally {
        setLoading(null);
      }
    },
    [context, handleError]
  );

  const handleAssessmentSelect = useCallback(
    async (assessment: AssessmentOption) => {
      setSelectedAssessment(assessment);
      setLoading("activities");
      setError(null);
      try {
        const res = await fetch("/api/generate-activities", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            context,
            selectedGoal: selectedGoal!.goal,
            selectedAssessment: `${assessment.type}: ${assessment.description}`,
          }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setActivities(data.activities);
        setStep("activities");
      } catch {
        handleError("Failed to generate activities. Try again.");
      } finally {
        setLoading(null);
      }
    },
    [context, selectedGoal, handleError]
  );

  const handleActivitySelect = useCallback(
    async (activity: ActivityOption) => {
      setSelectedActivity(activity);
      setLoading("lesson-plan");
      setError(null);
      try {
        const res = await fetch("/api/generate-lesson-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            context,
            selectedGoal: selectedGoal!.goal,
            selectedAssessment: `${selectedAssessment!.type}: ${selectedAssessment!.description}`,
            selectedActivity: `${activity.type}: ${activity.description}`,
          }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setLessonPlan(data.lessonPlan);
        setStep("lesson-plan");
      } catch {
        handleError("Failed to generate lesson plan. Try again.");
      } finally {
        setLoading(null);
      }
    },
    [context, selectedGoal, selectedAssessment, handleError]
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
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 bg-red-50 border border-red-200 rounded-xl px-5 py-2.5 shadow-lg">
          <p className="text-xs text-red-800">{error}</p>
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
