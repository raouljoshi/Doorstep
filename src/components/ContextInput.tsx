"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { TeacherContext } from "@/lib/types";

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

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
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
      gradeLevel: inferGrade(rawText),
      subject: inferSubject(rawText),
      classLength: inferLength(rawText),
      classBackground: rawText,
      currentModule: inferModule(rawText),
      aspirations: inferAspirations(rawText),
    };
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
      if (lower.includes(subject))
        return subject.charAt(0).toUpperCase() + subject.slice(1);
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
    onSubmit(parseContext(text));
  }

  const autoResize = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.min(textarea.scrollHeight, 300) + "px";
    }
  }, []);

  return (
    <div className="max-w-xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-2xl sm:text-3xl font-semibold text-ink-0 mb-2 tracking-tight">
          What are you teaching today?
        </h1>
        <p className="text-sm text-ink-2">
          Describe your class and we&apos;ll build a lesson plan using backward
          design.
        </p>
      </div>

      <div className="card">
        <div className="relative">
          <textarea
            ref={textareaRef}
            id="context-input"
            className="textarea-field pr-14 min-h-[120px] text-sm"
            placeholder='e.g., "10th grade Biology, 50 min. Genetics unit — Mendelian inheritance. 30 students, mixed levels. Want them predicting offspring traits with Punnett squares."'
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
            rows={4}
          />

          {voiceSupported && (
            <button
              onClick={toggleVoice}
              className={`absolute bottom-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                isListening
                  ? "bg-red-100 text-red-600 voice-pulse relative"
                  : "bg-surface-2 text-ink-2 hover:bg-surface-3 hover:text-ink-1"
              }`}
              title={isListening ? "Stop" : "Dictate"}
              type="button"
            >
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
                  d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
                />
              </svg>
            </button>
          )}
        </div>

        {isListening && (
          <p className="text-xs text-red-500 mt-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            Listening...
          </p>
        )}

        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-ink-3">
            Include grade, subject, class length, topic
          </span>
          <button
            onClick={handleSubmit}
            disabled={!text.trim()}
            className="btn-primary"
          >
            Generate Goals
            <svg
              className="w-3.5 h-3.5"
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
    </div>
  );
}
