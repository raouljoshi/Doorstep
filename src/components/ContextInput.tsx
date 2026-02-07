"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { TeacherContext } from "@/lib/types";

const PLACEHOLDER_EXAMPLE = `Example: "I teach 10th grade Biology, 50-minute class. We're in the genetics unit covering Mendelian inheritance. Mix of skill levels, about 30 students. I want them to understand dominant and recessive alleles and be able to predict offspring traits using Punnett squares."`;

interface ContextInputProps {
  onSubmit: (context: TeacherContext) => void;
}

export default function ContextInput({ onSubmit }: ContextInputProps) {
  const [text, setText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setVoiceSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setText((prev) => {
          const base = prev.replace(/\s*\[listening\.\.\.\]\s*$/, "");
          return base ? base + " " + transcript : transcript;
        });
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleVoice = useCallback(() => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  }, [isListening]);

  function parseContext(rawText: string): TeacherContext {
    return {
      gradeLevel: extractField(rawText, "grade") || inferGrade(rawText),
      subject: extractField(rawText, "subject") || inferSubject(rawText),
      classLength: extractField(rawText, "length|minutes|duration") || inferLength(rawText),
      classBackground: extractField(rawText, "background|students|class size") || rawText,
      currentModule: extractField(rawText, "module|unit|topic|covering") || inferModule(rawText),
      aspirations: extractField(rawText, "want|hope|goal|aspir") || inferAspirations(rawText),
    };
  }

  function extractField(text: string, keywords: string): string {
    const patterns = keywords.split("|");
    for (const pattern of patterns) {
      const regex = new RegExp(
        `${pattern}[:\\s]+([^.!?]+[.!?]?)`,
        "i"
      );
      const match = text.match(regex);
      if (match) return match[1].trim();
    }
    return "";
  }

  function inferGrade(text: string): string {
    const match = text.match(
      /(\d+(?:st|nd|rd|th)\s*grade|grade\s*\d+|k(?:indergarten)?|\bAP\b|\bIB\b)/i
    );
    return match ? match[0] : "";
  }

  function inferSubject(text: string): string {
    const subjects = [
      "math", "algebra", "geometry", "calculus", "statistics",
      "english", "language arts", "literature", "writing", "reading",
      "science", "biology", "chemistry", "physics", "earth science",
      "history", "social studies", "geography", "civics", "economics",
      "art", "music", "physical education", "health",
      "computer science", "programming", "spanish", "french",
    ];
    const lower = text.toLowerCase();
    for (const subject of subjects) {
      if (lower.includes(subject)) return subject.charAt(0).toUpperCase() + subject.slice(1);
    }
    return "";
  }

  function inferLength(text: string): string {
    const match = text.match(/(\d+)\s*(?:min(?:utes?)?|hour)/i);
    return match ? match[0] : "";
  }

  function inferModule(text: string): string {
    const match = text.match(
      /(?:cover(?:ing)?|unit|module|topic)[:\s]+([^.!?]+)/i
    );
    return match ? match[1].trim() : "";
  }

  function inferAspirations(text: string): string {
    const match = text.match(
      /(?:want|hope|like|wish|goal)[:\s]+(?:them\s+to\s+|students\s+to\s+)?([^.!?]+)/i
    );
    return match ? match[1].trim() : "";
  }

  function handleSubmit() {
    if (!text.trim()) return;
    const context = parseContext(text);
    onSubmit(context);
  }

  const autoResize = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 300) + "px";
    }
  }, []);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 text-brand-700 text-sm font-medium mb-6">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z"
            />
          </svg>
          Backward Design Lesson Planner
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
          Plan your lesson in minutes
        </h1>
        <p className="text-lg text-gray-600 max-w-lg mx-auto">
          Tell us about your class and we&apos;ll help you design a
          research-backed lesson plan, starting with the end in mind.
        </p>
      </div>

      <div className="card">
        <label className="label" htmlFor="context-input">
          Describe your class and what you&apos;re working on
        </label>
        <p className="text-sm text-gray-500 mb-3">
          Include your grade level, subject, class length, current topic, and
          anything you want students to achieve. Just talk naturally — we&apos;ll
          sort it out.
        </p>

        <div className="relative">
          <textarea
            ref={textareaRef}
            id="context-input"
            className="textarea-field pr-14 min-h-[140px]"
            placeholder={PLACEHOLDER_EXAMPLE}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              autoResize();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                handleSubmit();
              }
            }}
            rows={5}
          />

          {voiceSupported && (
            <button
              onClick={toggleVoice}
              className={`absolute bottom-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isListening
                  ? "bg-red-100 text-red-600 voice-pulse relative"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700"
              }`}
              title={isListening ? "Stop dictation" : "Start voice dictation"}
              type="button"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
                />
              </svg>
            </button>
          )}
        </div>

        {isListening && (
          <p className="text-sm text-red-600 mt-2 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            Listening... Speak naturally about your class.
          </p>
        )}

        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-gray-400">
            Press Cmd+Enter or click the button to continue
          </p>
          <button
            onClick={handleSubmit}
            disabled={!text.trim()}
            className="btn-primary"
          >
            Generate Lesson Goals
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

      <div className="mt-6 text-center">
        <p className="text-xs text-gray-400">
          Powered by Claude &middot; Grounded in backward design (Wiggins &amp;
          McTighe) and the science of learning
        </p>
      </div>
    </div>
  );
}
