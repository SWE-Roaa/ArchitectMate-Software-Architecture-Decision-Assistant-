/**
 * localStorage layer for ArchitectMate analysis history.
 * Each browser has its own independent history — no shared server storage.
 */

import type { Analysis } from "@workspace/api-client-react/src/generated/api.schemas"

const STORAGE_KEY = "architectmate_analyses"

// Stored with createdAt as ISO string for JSON round-trips
export type LocalAnalysis = Omit<Analysis, "createdAt"> & { createdAt: string }

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function readAll(): LocalAnalysis[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as LocalAnalysis[]) : []
  } catch {
    return []
  }
}

function writeAll(analyses: LocalAnalysis[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(analyses))
  } catch {
    // storage quota or private-mode restriction — best-effort
  }
}

function toAnalysis(stored: LocalAnalysis): Analysis {
  return { ...stored, createdAt: new Date(stored.createdAt) }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Return all analyses as full Analysis objects, newest first. */
export function getAllAnalyses(): Analysis[] {
  return readAll().map(toAnalysis)
}

/** Retrieve a single analysis by ID, or null if not found. */
export function getAnalysisById(id: number): Analysis | null {
  const found = readAll().find((a) => a.id === id)
  return found ? toAnalysis(found) : null
}

/** Prepend a newly completed analysis to the stored list. */
export function saveAnalysis(analysis: Analysis): void {
  const stored: LocalAnalysis = {
    ...analysis,
    createdAt:
      analysis.createdAt instanceof Date
        ? analysis.createdAt.toISOString()
        : String(analysis.createdAt),
  }
  writeAll([stored, ...readAll()])
}

/** Remove a single analysis by ID. */
export function removeAnalysis(id: number): void {
  writeAll(readAll().filter((a) => a.id !== id))
}

/** Remove all analyses. */
export function removeAllAnalyses(): void {
  localStorage.removeItem(STORAGE_KEY)
}

/** Compute dashboard statistics from a list of analyses. */
export function computeStats(analyses: Analysis[]) {
  const byPattern: Record<string, number> = {}
  const byIndustry: Record<string, number> = {}

  for (const a of analyses) {
    byPattern[a.selectedPattern] = (byPattern[a.selectedPattern] ?? 0) + 1
    byIndustry[a.industry] = (byIndustry[a.industry] ?? 0) + 1
  }

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const recentCount = analyses.filter(
    (a) => new Date(a.createdAt) >= thirtyDaysAgo
  ).length

  return { total: analyses.length, byPattern, byIndustry, recentCount }
}
