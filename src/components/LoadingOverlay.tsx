"use client";

const LOADING_MESSAGES: Record<string, string> = {
  goals: "Crafting lesson goals aligned to your context...",
  assessments: "Designing assessment options for your goal...",
  activities: "Creating activity options with trade-offs...",
  "lesson-plan": "Building your complete lesson plan...",
  "student-material": "Generating student-facing material...",
};

export default function LoadingOverlay({ step }: { step: string }) {
  const message = LOADING_MESSAGES[step] || "Thinking...";

  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="text-center">
        <div className="relative w-16 h-16 mx-auto mb-4">
          <div className="absolute inset-0 rounded-full border-4 border-brand-100" />
          <div className="absolute inset-0 rounded-full border-4 border-brand-600 border-t-transparent spinner" />
        </div>
        <p className="text-lg font-medium text-gray-900">{message}</p>
        <p className="text-sm text-gray-500 mt-1">Powered by Claude</p>
      </div>
    </div>
  );
}
