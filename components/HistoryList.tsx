"use client";

import { EssayEntry } from "@/lib/types";
import { Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import FeedbackPanel from "./FeedbackPanel";

const LEVEL_DOT = ["bg-gray-400", "bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-blue-500", "bg-emerald-500"];

export default function HistoryList({ essays, onDelete }: { essays: EssayEntry[]; onDelete: (id: string) => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (essays.length === 0) {
    return <p className="text-sm text-gray-400 text-center py-8">No essays yet. Submit one above!</p>;
  }

  return (
    <div className="space-y-3">
      {essays.map((essay) => {
        const dot = LEVEL_DOT[essay.feedback.level] ?? "bg-gray-400";
        const isOpen = expanded === essay.id;
        return (
          <div key={essay.id} className="border border-gray-200 rounded-xl overflow-hidden">
            <div
              className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => setExpanded(isOpen ? null : essay.id)}
            >
              <span className={`w-3 h-3 rounded-full flex-shrink-0 ${dot}`} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 truncate">{essay.title}</p>
                <p className="text-xs text-gray-400">{new Date(essay.submittedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-indigo-600">
                  {essay.feedback.estimatedMark}/25 · L{essay.feedback.level} {essay.feedback.levelDescriptor}
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(essay.id); }}
                  className="text-gray-300 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
                {isOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
              </div>
            </div>
            {isOpen && (
              <div className="px-4 pb-4 pt-1 border-t border-gray-100">
                {essay.question && <p className="text-xs text-gray-500 mb-3 italic">Q: {essay.question}</p>}
                <FeedbackPanel feedback={essay.feedback} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
