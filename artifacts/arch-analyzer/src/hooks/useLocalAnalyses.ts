import { useState, useCallback } from "react"
import type { Analysis } from "@workspace/api-client-react/src/generated/api.schemas"
import {
  getAllAnalyses,
  removeAnalysis,
  removeAllAnalyses,
  computeStats,
} from "../lib/storage"

export function useLocalAnalyses() {
  const [analyses, setAnalyses] = useState<Analysis[]>(() => getAllAnalyses())

  const refresh = useCallback(() => {
    setAnalyses(getAllAnalyses())
  }, [])

  const remove = useCallback((id: number) => {
    removeAnalysis(id)
    setAnalyses(getAllAnalyses())
  }, [])

  const removeAll = useCallback(() => {
    removeAllAnalyses()
    setAnalyses([])
  }, [])

  const stats = computeStats(analyses)

  return { analyses, stats, refresh, remove, removeAll }
}
