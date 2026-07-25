import type { Analysis } from "@workspace/api-client-react/src/generated/api.schemas"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export function ADRPreview({ analysis }: { analysis: Analysis }) {
  const r = analysis.result
  
  return (
    <div className="space-y-10 pb-16">
      <div className="space-y-5">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-3 text-foreground">{analysis.projectName}</h1>
        </div>
        
        <div className="flex flex-wrap gap-2 pt-2">
          <Badge variant="default" className="text-sm px-3 py-1 font-medium bg-primary/10 text-primary hover:bg-primary/20 shadow-none border-primary/20">Decision: {analysis.selectedPattern}</Badge>
          <Badge variant="secondary" className="text-sm px-3 py-1 font-medium bg-muted/50 border-border/50">Domain: {analysis.industry}</Badge>
          <Badge variant="outline" className="text-sm px-3 py-1 font-medium border-border/50">Scale: {analysis.scalabilityRequirement}</Badge>
        </div>
      </div>

      {/* Project Overview card */}
      <div className="bg-card border border-border/50 shadow-sm rounded-xl overflow-hidden">
        <div className="px-5 py-3 bg-muted/30 border-b border-border/50">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Project Overview</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-y divide-border/40">
          <div className="p-4">
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Project Name</p>
            <p className="text-sm font-semibold">{analysis.projectName}</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">System Domain</p>
            <p className="text-sm font-semibold">{analysis.industry}</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Expected Users</p>
            <p className="text-sm font-semibold">{analysis.expectedUsers}</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Scalability</p>
            <p className="text-sm font-semibold">{analysis.scalabilityRequirement}</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Availability</p>
            <p className="text-sm font-semibold">{analysis.availabilityRequirement}</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Real-time</p>
            <p className="text-sm font-semibold">{analysis.realtimeRequirement}</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Selected Pattern</p>
            <p className="text-sm font-semibold">{analysis.selectedPattern}</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Alternatives</p>
            <p className="text-sm font-semibold">
              {analysis.alternativePatterns && analysis.alternativePatterns.length > 0
                ? analysis.alternativePatterns.join(", ")
                : "None"}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-12">
        <section>
          <div className="flex items-center gap-3 border-b border-border pb-3 mb-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">1</div>
            <h3 className="text-2xl font-bold font-sans tracking-tight">Why It Fits</h3>
          </div>
          <p className="text-foreground leading-relaxed text-[15px] whitespace-pre-wrap">{r.whyItFits}</p>
        </section>

        {analysis.alternativePatterns && analysis.alternativePatterns.length > 0 && (
          <section>
            <div className="flex items-center gap-3 border-b border-border pb-3 mb-5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">2</div>
              <h3 className="text-2xl font-bold font-sans tracking-tight">Comparison with Alternatives</h3>
            </div>
            <div className="mb-4 inline-flex items-center rounded-md border border-muted bg-muted/30 px-3 py-1.5 text-sm font-medium">
              <span className="text-muted-foreground mr-2">Evaluated against:</span> 
              {analysis.alternativePatterns.join(", ")}
            </div>
            <p className="text-foreground leading-relaxed text-[15px] whitespace-pre-wrap">{r.comparisonWithAlternatives}</p>
          </section>
        )}

        <div className="grid md:grid-cols-2 gap-6 break-inside-avoid">
          <Card className="border-border/50 shadow-sm overflow-hidden h-full">
            <CardHeader className="bg-emerald-500/5 pb-4 border-b border-emerald-500/10">
              <CardTitle className="text-lg text-emerald-700 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                Advantages
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <ul className="space-y-3">
                {r.advantages.map((adv, i) => (
                  <li key={i} className="text-[15px] flex items-start gap-2">
                    <span className="text-emerald-500 mt-0.5">•</span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          
          <Card className="border-border/50 shadow-sm overflow-hidden h-full">
            <CardHeader className="bg-destructive/5 pb-4 border-b border-destructive/10">
              <CardTitle className="text-lg text-destructive flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                Disadvantages
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-5">
              <ul className="space-y-3">
                {r.disadvantages.map((dis, i) => (
                  <li key={i} className="text-[15px] flex items-start gap-2">
                    <span className="text-destructive mt-0.5">•</span>
                    <span>{dis}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <section className="break-inside-avoid">
          <div className="flex items-center gap-3 border-b border-border pb-3 mb-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">3</div>
            <h3 className="text-2xl font-bold font-sans tracking-tight">Trade-offs & Risks</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-card border border-border/50 rounded-xl p-5 shadow-sm">
              <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
                Trade-offs
              </h4>
              <ul className="space-y-3">
                {r.tradeoffs.map((item, i) => (
                  <li key={i} className="text-[14px] flex items-start gap-2 border-b border-border/30 pb-3 last:border-0 last:pb-0">
                    <span className="text-muted-foreground mt-0.5">-</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-card border border-border/50 rounded-xl p-5 shadow-sm">
              <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-amber-600 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                Potential Risks
              </h4>
              <ul className="space-y-3">
                {r.potentialRisks.map((item, i) => (
                  <li key={i} className="text-[14px] flex items-start gap-2 border-b border-border/30 pb-3 last:border-0 last:pb-0">
                    <span className="text-amber-600 mt-0.5">-</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="break-inside-avoid">
          <div className="flex items-center gap-3 border-b border-border pb-3 mb-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">4</div>
            <h3 className="text-2xl font-bold font-sans tracking-tight">Recommendations & Best Practices</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-border/50 shadow-sm bg-muted/10">
              <CardHeader className="pb-3 border-b border-border/30">
                <CardTitle className="text-[17px] font-semibold flex items-center gap-2">
                  <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  Best Practices
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ul className="space-y-3">
                  {r.bestPractices.map((item, i) => (
                    <li key={i} className="text-[14px] flex items-start gap-2">
                      <span className="text-primary/60 mt-0.5 flex-shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card className="border-border/50 shadow-sm bg-muted/10">
              <CardHeader className="pb-3 border-b border-border/30">
                <CardTitle className="text-[17px] font-semibold flex items-center gap-2">
                  <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ul className="space-y-3">
                  {r.recommendations.map((item, i) => (
                    <li key={i} className="text-[14px] flex items-start gap-2">
                      <span className="text-primary/60 mt-0.5 flex-shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="bg-primary/5 p-8 rounded-xl border border-primary/20 break-inside-avoid shadow-inner relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <svg className="w-24 h-24 text-primary" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 22h20L12 2zm0 4.5l6.5 13.5h-13L12 6.5z"/></svg>
          </div>
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-5 font-sans text-primary flex items-center gap-2 tracking-tight">
              Expected Consequences
            </h3>
            <ul className="space-y-3">
              {r.expectedConsequences.map((item, i) => (
                <li key={i} className="text-[15px] font-medium flex items-start gap-3">
                  <div className="mt-1 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0"></div>
                  <span className="text-foreground/90">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  )
}
