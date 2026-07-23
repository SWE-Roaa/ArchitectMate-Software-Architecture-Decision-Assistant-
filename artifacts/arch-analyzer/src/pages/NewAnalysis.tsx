import { useState } from "react"
import { useLocation } from "wouter"
import { useCreateAnalysis, getListAnalysesQueryKey } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, ArrowRight, CheckCircle2, Download, Loader2, Sparkles, Building2, Users2, Clock, ShieldCheck, Zap, Layers } from "lucide-react"
import type { AnalysisInput, Analysis } from "@workspace/api-client-react/src/generated/api.schemas"
import { ADRPreview } from "@/components/ADRPreview"

const PATTERNS = [
  "Monolith", "Modular Monolith", "Microservices", "Event-Driven Architecture", 
  "Serverless Architecture", "Layered Architecture", "Clean Architecture", 
  "Hexagonal Architecture", "CQRS", "Service-Oriented Architecture"
]

const REQUIREMENT_LEVELS = ["Low", "Medium", "High", "Critical"]

export default function NewAnalysis() {
  const [, setLocation] = useLocation()
  const queryClient = useQueryClient()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<AnalysisInput>({
    projectName: "",
    projectDescription: "",
    industry: "",
    projectType: "",
    expectedUsers: "",
    teamSize: "",
    budget: "",
    timeToMarket: "",
    scalabilityRequirement: "Medium",
    securityRequirement: "Medium",
    availabilityRequirement: "Medium",
    realtimeRequirement: "Medium",
    selectedPattern: "",
    alternativePatterns: []
  })
  
  const [result, setResult] = useState<Analysis | null>(null)

  const { mutate: createAnalysis } = useCreateAnalysis()

  const handleNext = () => {
    if (step === 1) {
      if (!form.projectName || !form.projectDescription || !form.industry) return;
    }
    
    if (step === 2) {
      if (!form.selectedPattern) return;
      
      setStep(3)
      createAnalysis({ data: form }, {
        onSuccess: (data) => {
          setResult(data)
          queryClient.invalidateQueries({ queryKey: getListAnalysesQueryKey() })
          setStep(4)
        },
        onError: (err) => {
          console.error(err)
          setStep(2)
        }
      })
      return;
    }
    
    setStep(prev => prev + 1)
  }

  const toggleAlternative = (pattern: string) => {
    setForm(prev => ({
      ...prev,
      alternativePatterns: prev.alternativePatterns.includes(pattern)
        ? prev.alternativePatterns.filter(p => p !== pattern)
        : [...prev.alternativePatterns, pattern]
    }))
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:py-12 md:px-6">
      {/* Progress Indicator */}
      <div className="mb-10 no-print max-w-2xl mx-auto">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-muted rounded-full -z-10"></div>
          <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary rounded-full -z-10 transition-all duration-700 ease-in-out" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
          
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex flex-col items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-500 shadow-sm ${
                step > s ? "bg-primary border-primary text-primary-foreground scale-100" : 
                step === s ? "bg-card border-primary text-primary scale-110 shadow-md ring-4 ring-primary/10" : 
                "bg-card border-muted text-muted-foreground scale-100"
              }`}>
                {step > s ? <CheckCircle2 className="h-5 w-5" /> : <span className="font-semibold">{s}</span>}
              </div>
              <span className={`text-xs font-semibold tracking-wide uppercase hidden sm:block transition-colors ${
                step === s ? 'text-primary' : 
                step > s ? 'text-foreground' : 'text-muted-foreground'
              }`}>
                {s === 1 && "Project"}
                {s === 2 && "Architecture"}
                {s === 3 && "Analysis"}
                {s === 4 && "Result"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Step 1: Project Info */}
      {step === 1 && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 border-border/50 shadow-sm">
          <CardHeader className="border-b border-border/50 bg-muted/10 pb-6">
            <CardTitle className="text-2xl">Project Information</CardTitle>
            <CardDescription className="text-base mt-1">Provide context about your software project to generate an accurate architectural evaluation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 pt-8">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2 md:col-span-2 border-b pb-6">
                <Label htmlFor="projectName" className="text-sm font-semibold flex items-center gap-2">
                  Project Name <span className="text-destructive">*</span>
                </Label>
                <Input 
                  id="projectName" 
                  value={form.projectName} 
                  onChange={e => setForm({...form, projectName: e.target.value})} 
                  placeholder="e.g., Global E-commerce Platform" 
                  className="h-12 text-lg px-4"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry" className="font-semibold flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" /> Industry <span className="text-destructive">*</span>
                </Label>
                <Input id="industry" value={form.industry} onChange={e => setForm({...form, industry: e.target.value})} placeholder="e.g., FinTech, Healthcare, Retail" className="bg-muted/20" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="projectType" className="font-semibold flex items-center gap-2">
                  <Layers className="h-4 w-4 text-muted-foreground" /> Project Type
                </Label>
                <Input id="projectType" value={form.projectType} onChange={e => setForm({...form, projectType: e.target.value})} placeholder="e.g., Web App, Mobile API, SaaS" className="bg-muted/20" />
              </div>

              <div className="space-y-2 md:col-span-2 border-y py-6 my-2">
                <Label htmlFor="projectDescription" className="text-sm font-semibold flex items-center gap-2">
                  Project Description <span className="text-destructive">*</span>
                </Label>
                <Textarea 
                  id="projectDescription" 
                  value={form.projectDescription} 
                  onChange={e => setForm({...form, projectDescription: e.target.value})} 
                  placeholder="Briefly describe what this system does, the core business problem it solves, and its main functionalities..." 
                  className="h-28 resize-none bg-muted/10 text-base p-4" 
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="expectedUsers" className="font-semibold flex items-center gap-2">
                  <Users2 className="h-4 w-4 text-muted-foreground" /> Expected Scale
                </Label>
                <Input id="expectedUsers" value={form.expectedUsers} onChange={e => setForm({...form, expectedUsers: e.target.value})} placeholder="e.g., 100k Monthly Active" className="bg-muted/20" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="teamSize" className="font-semibold flex items-center gap-2">
                  <Users2 className="h-4 w-4 text-muted-foreground" /> Team Size
                </Label>
                <Input id="teamSize" value={form.teamSize} onChange={e => setForm({...form, teamSize: e.target.value})} placeholder="e.g., 5-10 developers" className="bg-muted/20" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget" className="font-semibold flex items-center gap-2">
                  <span className="text-muted-foreground font-bold">$</span> Budget Constraints
                </Label>
                <Input id="budget" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} placeholder="e.g., Startup, Enterprise, Tight" className="bg-muted/20" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeToMarket" className="font-semibold flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" /> Time to Market
                </Label>
                <Input id="timeToMarket" value={form.timeToMarket} onChange={e => setForm({...form, timeToMarket: e.target.value})} placeholder="e.g., 3 months, 1 year" className="bg-muted/20" />
              </div>
              
              {/* Requirements */}
              <div className="col-span-2 pt-6">
                <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" /> Technical Requirements
                </h4>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 bg-muted/20 p-5 rounded-lg border border-border/50">
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-wider font-semibold">Scalability</Label>
                    <select className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm" value={form.scalabilityRequirement} onChange={e => setForm({...form, scalabilityRequirement: e.target.value})}>
                      {REQUIREMENT_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-wider font-semibold">Security</Label>
                    <select className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm" value={form.securityRequirement} onChange={e => setForm({...form, securityRequirement: e.target.value})}>
                      {REQUIREMENT_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-wider font-semibold">Availability</Label>
                    <select className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm" value={form.availabilityRequirement} onChange={e => setForm({...form, availabilityRequirement: e.target.value})}>
                      {REQUIREMENT_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs uppercase tracking-wider font-semibold text-primary">Real-time Needs</Label>
                    <select className="flex h-10 w-full rounded-md border border-primary/20 bg-card px-3 py-2 text-sm shadow-sm focus:border-primary" value={form.realtimeRequirement} onChange={e => setForm({...form, realtimeRequirement: e.target.value})}>
                      {REQUIREMENT_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t border-border/50 p-6 bg-muted/10">
            <Button variant="ghost" onClick={() => setLocation("/")} className="text-muted-foreground">Cancel</Button>
            <Button 
              onClick={handleNext} 
              disabled={!form.projectName || !form.projectDescription || !form.industry}
              size="lg"
              className="px-8 shadow-md"
            >
              Continue <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Step 2: Architecture */}
      {step === 2 && (
        <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 border-border/50 shadow-sm">
          <CardHeader className="border-b border-border/50 bg-muted/10 pb-6">
            <CardTitle className="text-2xl flex items-center gap-2">
              <Zap className="h-6 w-6 text-amber-500" />
              Architecture Selection
            </CardTitle>
            <CardDescription className="text-base mt-1">Select the primary pattern you want to evaluate and any alternatives considered.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 pt-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-lg font-bold">Primary Architecture Pattern <span className="text-destructive">*</span></Label>
                {form.selectedPattern && (
                  <span className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                    Selected: {form.selectedPattern}
                  </span>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {PATTERNS.map((pattern) => (
                  <div 
                    key={pattern}
                    onClick={() => setForm({...form, selectedPattern: pattern})}
                    className={`cursor-pointer rounded-xl border-2 p-4 transition-all duration-200 select-none flex items-center justify-between ${
                      form.selectedPattern === pattern 
                        ? "border-primary bg-primary/5 text-primary shadow-sm" 
                        : "border-border/50 hover:border-primary/30 hover:bg-muted/50"
                    }`}
                  >
                    <span className="font-semibold text-sm">{pattern}</span>
                    {form.selectedPattern === pattern && <CheckCircle2 className="h-5 w-5 text-primary" />}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="space-y-4 pt-8 border-t border-border/50">
              <div className="space-y-1">
                <Label className="text-lg font-bold">Alternative Patterns Considered</Label>
                <p className="text-sm text-muted-foreground">Select patterns you debated against to get a comparative analysis in your ADR. (Optional)</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {PATTERNS.filter(p => p !== form.selectedPattern).map((pattern) => (
                  <div 
                    key={pattern}
                    onClick={() => toggleAlternative(pattern)}
                    className={`cursor-pointer rounded-xl border-2 p-3 text-sm font-medium transition-all duration-200 select-none flex items-center gap-3 ${
                      form.alternativePatterns.includes(pattern)
                        ? "border-primary/60 bg-primary/5 text-primary" 
                        : "border-border/50 hover:border-border hover:bg-muted/20 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                      form.alternativePatterns.includes(pattern) ? "bg-primary border-primary" : "border-input"
                    }`}>
                      {form.alternativePatterns.includes(pattern) && <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                    </div>
                    {pattern}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t border-border/50 p-6 bg-muted/10">
            <Button variant="outline" onClick={() => setStep(1)} className="bg-background">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Context
            </Button>
            <Button 
              onClick={handleNext} 
              disabled={!form.selectedPattern}
              size="lg"
              className="px-8 shadow-md"
            >
              Analyze Architecture <Sparkles className="ml-2 h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Step 3: Loading */}
      {step === 3 && (
        <div className="flex flex-col items-center justify-center py-32 space-y-8 animate-in fade-in duration-500">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary/20 blur-3xl animate-pulse"></div>
            <div className="h-24 w-24 rounded-2xl bg-card border border-primary/20 shadow-xl flex items-center justify-center relative z-10">
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
            </div>
          </div>
          <div className="text-center space-y-3 max-w-lg mx-auto">
            <h3 className="text-3xl font-bold tracking-tight">Principal AI is evaluating...</h3>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Analyzing <strong className="text-foreground">{form.projectName}</strong> against <strong className="text-foreground">{form.selectedPattern}</strong>. Synthesizing trade-offs, risks, and formulating best practices.
            </p>
            <p className="text-xs text-muted-foreground/70 uppercase tracking-widest mt-4 font-semibold">This process takes 10-15 seconds</p>
          </div>
        </div>
      )}

      {/* Step 4: Result / ADR */}
      {step === 4 && result && (
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-primary/5 p-6 rounded-xl border border-primary/20 no-print">
            <div>
              <h2 className="text-2xl font-bold text-primary flex items-center gap-3">
                <Sparkles className="h-6 w-6" /> Analysis Complete
              </h2>
              <p className="text-muted-foreground mt-1 font-medium">Your Architecture Decision Record is ready for review.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={() => window.print()} className="bg-background border-primary/20 hover:border-primary/50 shadow-sm">
                <Download className="mr-2 h-4 w-4" /> Export PDF
              </Button>
              <Button onClick={() => setLocation("/new")} className="shadow-sm">
                Start New Analysis
              </Button>
            </div>
          </div>
          
          <div className="print-only mb-10 hidden">
            <div className="flex justify-between items-end border-b pb-6 mb-6">
              <div>
                <h1 className="text-4xl font-bold font-serif mb-2 text-black">Architecture Decision Record</h1>
                <p className="text-gray-500 font-medium">Generated by ArchitectMate</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold uppercase tracking-wider text-gray-400">Date Generated</p>
                <p className="text-black font-medium">{new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>
          </div>

          <div className="bg-background rounded-xl">
            <ADRPreview analysis={result} />
          </div>
        </div>
      )}
    </div>
  )
}
