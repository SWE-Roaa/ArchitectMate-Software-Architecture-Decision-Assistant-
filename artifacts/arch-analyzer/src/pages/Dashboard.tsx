import { useState } from "react"
import { Link, useLocation } from "wouter"
import { useQueryClient } from "@tanstack/react-query"
import {
  useGetAnalysisStats,
  useListAnalyses,
  useDeleteAnalysis,
  getListAnalysesQueryKey,
  getGetAnalysisStatsQueryKey,
} from "@workspace/api-client-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { ArrowRight, BarChart3, Clock, Layers, PlusCircle, Trash2 } from "lucide-react"

export default function Dashboard() {
  const [, setLocation] = useLocation()
  const queryClient = useQueryClient()
  const { data: stats, isLoading: statsLoading } = useGetAnalysisStats()
  const { data: recent, isLoading: recentLoading } = useListAnalyses()

  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null)
  const [showDeleteAll, setShowDeleteAll] = useState(false)

  const { mutate: deleteAnalysis, isPending: deletingOne } = useDeleteAnalysis()

  const isLoading = statsLoading || recentLoading

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: getListAnalysesQueryKey() })
    queryClient.invalidateQueries({ queryKey: getGetAnalysisStatsQueryKey() })
  }

  const handleConfirmDelete = () => {
    if (deleteTargetId === null) return
    deleteAnalysis(
      { id: deleteTargetId },
      {
        onSuccess: () => {
          setDeleteTargetId(null)
          invalidateAll()
        },
        onError: () => setDeleteTargetId(null),
      },
    )
  }

  const handleDeleteAll = async () => {
    setShowDeleteAll(false)
    try {
      await fetch(`${import.meta.env.BASE_URL}api/analyses`, { method: "DELETE" })
    } catch {
      // best effort
    }
    invalidateAll()
  }

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="text-muted-foreground animate-pulse flex items-center gap-2">
          <Layers className="h-5 w-5" />
          <span>Loading dashboard...</span>
        </div>
      </div>
    )
  }

  // Empty state
  if (!stats || stats.total === 0 || !recent || recent.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 md:py-24 animate-in fade-in duration-500">
        <div className="flex flex-col items-center justify-center text-center space-y-6 rounded-xl border border-dashed bg-card/50 p-12 shadow-sm">
          <div className="rounded-full bg-primary/10 p-4">
            <Layers className="h-10 w-10 text-primary" />
          </div>
          <div className="space-y-3 max-w-md">
            <h2 className="text-2xl font-bold tracking-tight">No architecture analyses yet.</h2>
            <p className="text-muted-foreground leading-relaxed">
              Start a new evaluation to generate your first Architecture Decision Record.
            </p>
          </div>
          <Link href="/new" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-11 px-8 gap-2 mt-4 shadow-sm">
            <PlusCircle className="h-4 w-4" />
            Start New Analysis
          </Link>
        </div>
      </div>
    )
  }

  const recentAnalyses = recent.slice(0, 5)

  return (
    <>
      {/* Single delete confirmation */}
      <AlertDialog open={deleteTargetId !== null} onOpenChange={(open) => { if (!open) setDeleteTargetId(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this analysis?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this analysis? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={deletingOne}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete all confirmation */}
      <AlertDialog open={showDeleteAll} onOpenChange={setShowDeleteAll}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete all analyses?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete all analyses? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAll}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 md:px-8 animate-in fade-in duration-500">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight font-sans">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Overview of your architecture evaluations.</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDeleteAll(true)}
              className="text-destructive border-destructive/30 hover:bg-destructive/5 hover:border-destructive/50 gap-2"
            >
              <Trash2 className="h-4 w-4" />
              Delete All
            </Button>
            <Link href="/new" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2 shadow-sm">
              <PlusCircle className="h-4 w-4" />
              New Analysis
            </Link>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="shadow-sm border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">Total Analyses</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold font-mono tracking-tighter">{stats.total}</div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">Most Used Pattern</CardTitle>
              <Layers className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold truncate">
                {Object.entries(stats.byPattern).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'}
              </div>
            </CardContent>
          </Card>
          <Card className="shadow-sm border-border/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">Recent Activity</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold font-mono tracking-tighter">{stats.recentCount}</div>
              <p className="text-xs text-muted-foreground mt-1 font-medium">In the last 30 days</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 md:grid-cols-7">
          <Card className="md:col-span-4 shadow-sm border-border/50">
            <CardHeader>
              <CardTitle>Recent Analyses</CardTitle>
              <CardDescription>Your most recently evaluated projects.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAnalyses.map((analysis) => (
                  <div key={analysis.id} className="flex items-center justify-between rounded-lg border border-border/50 p-4 hover:border-primary/30 hover:bg-muted/30 transition-all group">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <p className="text-base font-semibold leading-none group-hover:text-primary transition-colors">{analysis.projectName}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                        <span>{new Date(analysis.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                        <span>•</span>
                        <span>{analysis.industry}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                      <Badge variant="secondary" className="hidden sm:inline-flex bg-muted/50">{analysis.selectedPattern}</Badge>
                      <Link href={`/analyses/${analysis.id}`} className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-primary/10 hover:text-primary h-9 w-9">
                        <ArrowRight className="h-4 w-4" />
                        <span className="sr-only">View</span>
                      </Link>
                      <button
                        onClick={() => setDeleteTargetId(analysis.id)}
                        className="inline-flex items-center justify-center h-9 w-9 rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                        title="Delete analysis"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {recent.length > 5 && (
                <div className="mt-6">
                  <Link href="/analyses" className="text-sm font-medium text-primary hover:underline underline-offset-4">
                    View all analyses &rarr;
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
          
          <Card className="md:col-span-3 shadow-sm border-border/50">
            <CardHeader>
              <CardTitle>Pattern Breakdown</CardTitle>
              <CardDescription>Distribution of recommended architectures.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                {Object.entries(stats.byPattern).sort((a, b) => b[1] - a[1]).map(([pattern, count], index) => {
                  const maxCount = Math.max(...Object.values(stats.byPattern));
                  const percentage = (count / maxCount) * 100;
                  return (
                    <div key={pattern} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-foreground">{pattern}</span>
                        <span className="text-muted-foreground font-mono">{count}</span>
                      </div>
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full transition-all duration-1000 ease-out" 
                          style={{ width: `${percentage}%`, opacity: Math.max(0.4, 1 - index * 0.15) }} 
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
