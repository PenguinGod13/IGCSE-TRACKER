import { EssayEntry } from "./types";

const STORAGE_KEY = "igcse_essays";

export function getEssays(): EssayEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveEssay(entry: EssayEntry): void {
  const essays = getEssays();
  essays.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(essays));
}

export function deleteEssay(id: string): void {
  const essays = getEssays().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(essays));
}
