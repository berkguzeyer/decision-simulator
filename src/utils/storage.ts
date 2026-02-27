import type { SavedComparison } from '../models/SavedComparison';

const STORAGE_KEY = 'decision_simulator_comparisons';

export function loadSavedComparisons(): SavedComparison[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedComparison[];
  } catch {
    return [];
  }
}

export function saveComparison(comparison: SavedComparison): void {
  const existing = loadSavedComparisons();
  const updated = [
    comparison,
    ...existing.filter((c) => c.id !== comparison.id),
  ].slice(0, 20); // cap at 20 saved comparisons
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function deleteComparison(id: string): void {
  const existing = loadSavedComparisons();
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(existing.filter((c) => c.id !== id))
  );
}

export function exportToJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

/** Generates a short unique ID */
export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
