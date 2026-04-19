"use client";

import { EssayEntry } from "@/lib/types";
import { TrendingUp } from "lucide-react";

export default function ProgressChart({ essays }: { essays: EssayEntry[] }) {
  if (essays.length < 2) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
        <TrendingUp className="mx-auto text-gray-300 mb-2" size={28} />
        <p className="text-sm text-gray-400">Submit at least 2 essays to see your progress.</p>
      </div>
    );
  }

  // Show in chronological order
  const sorted = [...essays].reverse();
  const maxMark = 25;
  const chartH = 100;

  const points = sorted.map((e, i) => ({
    x: essays.length === 1 ? 50 : (i / (sorted.length - 1)) * 100,
    y: chartH - (e.feedback.estimatedMark / maxMark) * chartH,
    mark: e.feedback.estimatedMark,
    level: e.feedback.level,
    title: e.title,
  }));

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");
  const best = Math.max(...essays.map((e) => e.feedback.estimatedMark));
  const latest = essays[0].feedback.estimatedMark;
  const first = sorted[0].feedback.estimatedMark;
  const trend = latest - first;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-800 flex items-center gap-1"><TrendingUp size={16} /> Progress</h3>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-gray-500">Best: <span className="font-bold text-indigo-600">{best}/25</span></span>
          <span className={`font-bold ${trend >= 0 ? "text-green-600" : "text-red-500"}`}>
            {trend >= 0 ? "+" : ""}{trend} from first
          </span>
        </div>
      </div>
      <svg viewBox={`-2 -4 104 ${chartH + 12}`} className="w-full h-28">
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map((pct) => (
          <line key={pct} x1="0" x2="100" y1={chartH - pct} y2={chartH - pct} stroke="#f3f4f6" strokeWidth="1" />
        ))}
        {/* Line */}
        <polyline points={polyline} fill="none" stroke="#6366f1" strokeWidth="2" strokeLinejoin="round" />
        {/* Points */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="3.5" fill="#6366f1" />
            <text x={p.x} y={p.y - 6} textAnchor="middle" fontSize="7" fill="#6366f1" fontWeight="bold">{p.mark}</text>
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap gap-2">
        {sorted.map((e, i) => (
          <span key={i} className="text-xs bg-gray-100 text-gray-600 rounded px-2 py-0.5">{i + 1}. {e.title.slice(0, 20)}{e.title.length > 20 ? "…" : ""}</span>
        ))}
      </div>
    </div>
  );
}
