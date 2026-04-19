"use client";

import { useState, useEffect } from "react";
import { BookOpen, History, PlusCircle } from "lucide-react";
import EssayUploader from "@/components/EssayUploader";
import FeedbackPanel from "@/components/FeedbackPanel";
import HistoryList from "@/components/HistoryList";
import ProgressChart from "@/components/ProgressChart";
import { EssayEntry, EssayFeedback } from "@/lib/types";
import { getEssays, saveEssay, deleteEssay } from "@/lib/storage";

type Tab = "submit" | "history";

export default function Home() {
  const [tab, setTab] = useState<Tab>("submit");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [latestFeedback, setLatestFeedback] = useState<EssayFeedback | null>(null);
  const [essays, setEssays] = useState<EssayEntry[]>([]);

  useEffect(() => {
    setEssays(getEssays());
  }, []);

  async function handleSubmit(essayText: string, question: string, title: string, markScheme: string) {
    setLoading(true);
    setError("");
    setLatestFeedback(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ essayText, question, markScheme }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Unknown error");

      const entry: EssayEntry = {
        id: crypto.randomUUID(),
        title,
        text: essayText,
        question,
        markScheme,
        submittedAt: new Date().toISOString(),
        feedback: data.feedback,
      };
      saveEssay(entry);
      setEssays(getEssays());
      setLatestFeedback(data.feedback);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleDelete(id: string) {
    deleteEssay(id);
    setEssays(getEssays());
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="text-indigo-600" size={22} />
            <span className="font-bold text-gray-900 text-lg">IGCSE Lit Tracker</span>
          </div>
          <nav className="flex gap-1">
            <button
              onClick={() => setTab("submit")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === "submit" ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              <PlusCircle size={15} /> New Essay
            </button>
            <button
              onClick={() => setTab("history")}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === "history" ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}
            >
              <History size={15} /> History {essays.length > 0 && <span className="bg-indigo-100 text-indigo-700 text-xs rounded-full px-1.5 py-0.5">{essays.length}</span>}
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {tab === "submit" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-[480px_1fr] gap-6 items-start">
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-gray-900">Submit Essay</h2>
                <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                  <EssayUploader onSubmit={handleSubmit} loading={loading} />
                </div>
                {error && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{error}</p>
                )}
              </div>

              <div className="space-y-3">
                <h2 className="text-xl font-bold text-gray-900">
                  {latestFeedback ? "Feedback" : "Your Progress"}
                </h2>
                {latestFeedback ? (
                  <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                    <FeedbackPanel feedback={latestFeedback} />
                  </div>
                ) : (
                  <ProgressChart essays={essays} />
                )}
              </div>
            </div>
          </div>
        )}

        {tab === "history" && (
          <div className="space-y-6">
            <ProgressChart essays={essays} />
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">All Essays</h2>
              <HistoryList essays={essays} onDelete={handleDelete} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
