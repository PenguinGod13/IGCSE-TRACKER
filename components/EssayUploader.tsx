"use client";

import { useState, useRef } from "react";
import { Upload, FileText, Loader2, X, ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  onSubmit: (essayText: string, question: string, title: string, markScheme: string) => void;
  loading: boolean;
}

export default function EssayUploader({ onSubmit, loading }: Props) {
  const [text, setText] = useState("");
  const [question, setQuestion] = useState("");
  const [title, setTitle] = useState("");
  const [markScheme, setMarkScheme] = useState("");
  const [fileName, setFileName] = useState("");
  const [tab, setTab] = useState<"paste" | "file">("paste");
  const [msExpanded, setMsExpanded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const msFileRef = useRef<HTMLInputElement>(null);

  async function extractText(file: File): Promise<string> {
    if (file.type === "text/plain") return await file.text();
    const buf = await file.arrayBuffer();
    const fileType = file.name.endsWith(".docx") ? "docx" : "pdf";
    const res = await fetch("/api/extract", {
      method: "POST",
      body: buf,
      headers: { "Content-Type": "application/octet-stream", "X-File-Type": fileType },
    });
    const { text: extracted } = await res.json();
    return extracted;
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setText(await extractText(file));
  }

  async function handleMarkSchemeFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMarkScheme(await extractText(file));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Read directly from DOM in case a browser extension bypassed React's onChange
    const actualText = textareaRef.current?.value ?? text;
    if (!actualText.trim()) return;
    onSubmit(actualText.trim(), question.trim(), title.trim() || "Untitled Essay", markScheme.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Essay Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Macbeth Act 1 Essay"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Essay Question</label>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Paste the question here..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Essay</label>
        <div className="flex gap-2 mb-2">
          <button type="button" onClick={() => setTab("paste")}
            className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${tab === "paste" ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            Paste Text
          </button>
          <button type="button" onClick={() => setTab("file")}
            className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${tab === "file" ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
            Upload File
          </button>
        </div>

        {tab === "paste" ? (
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onInput={(e) => setText((e.target as HTMLTextAreaElement).value)}
            rows={12}
            placeholder="Paste your essay here..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
          />
        ) : (
          <div onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-indigo-400 transition-colors">
            {fileName ? (
              <div className="flex items-center justify-center gap-2 text-indigo-600">
                <FileText size={20} />
                <span className="text-sm font-medium">{fileName}</span>
                <button type="button" onClick={(e) => { e.stopPropagation(); setFileName(""); setText(""); }}
                  className="ml-1 text-gray-400 hover:text-red-500"><X size={14} /></button>
              </div>
            ) : (
              <>
                <Upload className="mx-auto text-gray-400 mb-2" size={28} />
                <p className="text-sm text-gray-500">Click to upload PDF, Word (.docx), or .txt</p>
              </>
            )}
            <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={handleFile} />
          </div>
        )}
      </div>

      {/* Custom Mark Scheme */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <button
          type="button"
          onClick={() => setMsExpanded(!msExpanded)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <span>Custom Mark Scheme <span className="text-gray-400 font-normal">(optional — uses IGCSE default if empty)</span></span>
          {msExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {msExpanded && (
          <div className="px-4 pb-4 space-y-2 border-t border-gray-100">
            <button
              type="button"
              onClick={() => msFileRef.current?.click()}
              className="flex items-center gap-2 text-xs text-indigo-600 hover:text-indigo-800 mt-3"
            >
              <Upload size={13} /> Upload mark scheme file
            </button>
            <input ref={msFileRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={handleMarkSchemeFile} />
            <textarea
              value={markScheme}
              onChange={(e) => setMarkScheme(e.target.value)}
              rows={6}
              placeholder="Paste or upload your mark scheme criteria here..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
            />
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-indigo-600 text-white font-semibold py-3 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
      >
        {loading ? <><Loader2 size={18} className="animate-spin" /> Analysing...</> : "Get AI Feedback"}
      </button>
    </form>
  );
}
