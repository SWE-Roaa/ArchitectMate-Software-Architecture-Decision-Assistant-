import { Link } from "wouter"
import { useListAnalyses } from "@workspace/api-client-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Layers, PlusCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useState } from "react"

export default function AnalysesList() {
  const { data: analyses, isLoading } = useListAnalyses()
  const [search, setSearch] = useState("")

  const filtered = analyses?.filter(a => 
    a.projectName.toLowerCase().includes(search.toLowerCase()) ||
    a.industry.toLowerCase().includes(search.toLowerCase()) ||
    a.selectedPattern.toLowerCase().includes(search.toLowerCase())
  ) || []

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 md:px-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between border-b pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-sans">All Analyses</h1>
          <p className="text-muted-foreground mt-1">Browse and search your past architecture evaluations.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center relative w-full sm:w-64">
            <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search analyses..." 
              className="pl-9 bg-card"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Link href="/new" className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 gap-2 shadow-sm shrink-0">
            <PlusCircle className="h-4 w-4" />
            New Analysis
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-24">
          <div className="animate-pulse flex flex-col items-center gap-4 text-muted-foreground">
            <Layers className="h-8 w-8" />
            <span className="font-medium">Loading analyses...</span>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 border rounded-xl border-dashed bg-card/30">
          <div className="rounded-full bg-muted/50 p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-1">No results found</h3>
          <p className="text-muted-foreground">Try adjusting your search terms or create a new analysis.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((analysis) => (
            <Link key={analysis.id} href={`/analyses/${analysis.id}`}>
              <Card className="h-full hover:border-primary/40 hover:shadow-md transition-all cursor-pointer group flex flex-col">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start gap-4">
                    <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors line-clamp-2">{analysis.projectName}</CardTitle>
                  </div>
                  <CardDescription className="text-xs font-medium mt-2">
                    {new Date(analysis.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto pt-0 flex flex-col gap-4">
                  <div className="space-y-3 bg-muted/30 p-3 rounded-md">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Pattern</span>
                      <span className="font-medium truncate pl-2">{analysis.selectedPattern}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Industry</span>
                      <span className="font-medium truncate pl-2">{analysis.industry}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-primary flex items-center group-hover:underline underline-offset-4">
                      View Details <Layers className="ml-1 h-3 w-3" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
