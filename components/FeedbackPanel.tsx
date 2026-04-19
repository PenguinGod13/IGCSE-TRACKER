"use client";

import { EssayFeedback, AOCommentary } from "@/lib/types";
import { CheckCircle, AlertCircle, Lightbulb } from "lucide-react";

const LEVEL_COLORS = [
  "",
  "bg-red-50 border-red-300 text-red-800",       // 1
  "bg-orange-50 border-orange-300 text-orange-800", // 2
  "bg-yellow-50 border-yellow-300 text-yellow-800", // 3
  "bg-blue-50 border-blue-300 text-blue-800",     // 4
  "bg-emerald-50 border-emerald-300 text-emerald-800", // 5
];

function AOCard({ label, ao }: { label: string; ao: AOCommentary }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
      <h3 className="font-semibold text-gray-800 text-sm">{label}</h3>
      <p className="text-xs text-gray-600 leading-relaxed">{ao.comments}</p>
      <div>
        <p className="text-xs font-semibold text-green-700 mb-1.5 flex items-center gap-1">
          <CheckCircle size={11} /> Strengths
        </p>
        <ul className="space-y-1">
          {ao.strengths.map((s, i) => <li key={i} className="text-xs text-gray-600 leading-relaxed">• {s}</li>)}
        </ul>
      </div>
      <div>
        <p className="text-xs font-semibold text-amber-700 mb-1.5 flex items-center gap-1">
          <AlertCircle size={11} /> To Improve
        </p>
        <ul className="space-y-1">
          {ao.improvements.map((s, i) => <li key={i} className="text-xs text-gray-600 leading-relaxed">• {s}</li>)}
        </ul>
      </div>
    </div>
  );
}

export default function FeedbackPanel({ feedback }: { feedback: EssayFeedback }) {
  const levelColor = LEVEL_COLORS[feedback.level] ?? LEVEL_COLORS[1];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start gap-4">
        <div className={`border-2 rounded-xl px-5 py-3 text-center flex-shrink-0 ${levelColor}`}>
          <p className="text-4xl font-black leading-none">{feedback.estimatedMark}<span className="text-base font-medium opacity-60">/25</span></p>
          <p className="text-xs font-medium mt-1 opacity-70">Est. Mark</p>
        </div>
        <div className={`border-2 rounded-xl px-5 py-3 text-center flex-shrink-0 ${levelColor}`}>
          <p className="text-4xl font-black leading-none">L{feedback.level}</p>
          <p className="text-xs font-medium mt-1 opacity-70">{feedback.levelDescriptor}</p>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed flex-1 min-w-[200px] pt-1">{feedback.overallSummary}</p>
      </div>

      {/* AO breakdown — 2×2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <AOCard label="AO1 — Textual Knowledge & Reference" ao={feedback.ao1} />
        <AOCard label="AO2 — Meaning, Context & Implications" ao={feedback.ao2} />
        <AOCard label="AO3 — Language, Structure & Form" ao={feedback.ao3} />
        <AOCard label="AO4 — Personal Response" ao={feedback.ao4} />
      </div>

      {/* Top Tips */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <h3 className="font-semibold text-amber-800 mb-3 flex items-center gap-1.5">
          <Lightbulb size={15} /> Top Tips for Next Time
        </h3>
        <ol className="space-y-2">
          {feedback.topTips.map((tip, i) => (
            <li key={i} className="text-sm text-amber-800 flex gap-2 leading-relaxed">
              <span className="font-bold flex-shrink-0">{i + 1}.</span> {tip}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
