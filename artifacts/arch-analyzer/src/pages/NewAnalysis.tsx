import { useState } from "react"
import { useLocation } from "wouter"
import { useCreateAnalysis, getListAnalysesQueryKey } from "@workspace/api-client-react"
import { useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Download, Loader2, RefreshCw, Sparkles, Zap } from "lucide-react"
import type { AnalysisInput, Analysis } from "@workspace/api-client-react/src/generated/api.schemas"
import { ADRPreview } from "@/components/ADRPreview"

const PATTERNS = [
  "Monolith", "Modular Monolith", "Microservices", "Event-Driven Architecture", 
  "Serverless Architecture", "Layered Architecture", "Clean Architecture", 
  "Hexagonal Architecture", "CQRS", "Service-Oriented Architecture"
]

const INDUSTRIES = [
  "FinTech",
  "Healthcare",
  "E-commerce",
  "Government",
  "Education",
  "Social Media",
  "IoT",
  "Enterprise",
]

const USER_SCALE_OPTIONS = [
  "Small (<10,000)",
  "Medium (10,000–100,000)",
  "Large (>100,000)",
]

const REQUIREMENT_LEVELS = ["Low", "Medium", "High"]

const OTHER_OPTION = "Other..."

export default function NewAnalysis() {
  const [, setLocation] = useLocation()
  const queryClient = useQueryClient()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<AnalysisInput>({
    projectName: "",
    industry: "",
    expectedUsers: "Small (<10,000)",
    scalabilityRequirement: "Medium",
    availabilityRequirement: "Medium",
    realtimeRequirement: "No",
    selectedPattern: "",
    alternativePatterns: []
  })
  
  const [result, setResult] = useState<Analysis | null>(null)
  const [analysisError, setAnalysisError] = useState<string | null>(null)
  const [quotaExceeded, setQuotaExceeded] = useState(false)

  // "Other..." custom pattern state
  const [primaryIsOther, setPrimaryIsOther] = useState(false)
  const [primaryCustom, setPrimaryCustom] = useState("")
  const [altOtherSelected, setAltOtherSelected] = useState(false)
  const [altCustom, setAltCustom] = useState("")

  const { mutate: createAnalysis } = useCreateAnalysis()

  const step1Valid = !!form.projectName && !!form.industry

  const runAnalysis = () => {
    setAnalysisError(null)
    setQuotaExceeded(false)
    setStep(3)
    // Merge custom "Other..." alternative into the submitted form
    const submittedForm = {
      ...form,
      alternativePatterns: [
        ...form.alternativePatterns,
        ...(altOtherSelected && altCustom.trim() ? [altCustom.trim()] : []),
      ],
    }
    createAnalysis({ data: submittedForm }, {
      onSuccess: (data) => {
        setResult(data)
        queryClient.invalidateQueries({ queryKey: getListAnalysesQueryKey() })
        setStep(4)
      },
      onError: (err: unknown) => {
        const status =
          typeof err === "object" && err !== null && "status" in err
            ? (err as { status: number }).status
            : null
        if (status === 429) {
          setQuotaExceeded(true)
          // stay on step 3 — the UI switches to the quota message
          return
        }
        setAnalysisError("AI analysis failed. Please go back and try again.")
        setStep(2)
      }
    })
  }

  const handleNext = () => {
    if (step === 1) {
      if (!step1Valid) return;
    }
    if (step === 2) {
      if (!form.selectedPattern) return;
      runAnalysis()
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
            <CardDescription className="text-base mt-1">Provide key context about your project to generate an accurate architectural evaluation.</CardDescription>
          </CardHeader>
          <CardContent className="pt-8 space-y-6">
            {/* Project Name */}
            <div className="space-y-2">
              <Label htmlFor="projectName" className="text-sm font-semibold">
                Project Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="projectName"
                value={form.projectName}
                onChange={e => setForm({ ...form, projectName: e.target.value })}
                placeholder="e.g., Global Payments Platform"
                className="h-12 text-base px-4"
              />
            </div>

            {/* Industry / Project Type */}
            <div className="space-y-2">
              <Label htmlFor="industry" className="text-sm font-semibold">
                Industry / Project Type <span className="text-destructive">*</span>
              </Label>
              <select
                id="industry"
                className="flex h-11 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                value={form.industry}
                onChange={e => setForm({ ...form, industry: e.target.value })}
              >
                <option value="" disabled>Select an industry…</option>
                {INDUSTRIES.map(ind => (
                  <option key={ind} value={ind}>{ind}</option>
                ))}
              </select>
            </div>

            {/* Expected Users */}
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Expected Number of Users</Label>
              <div className="grid grid-cols-3 gap-3">
                {USER_SCALE_OPTIONS.map(opt => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setForm({ ...form, expectedUsers: opt })}
                    className={`rounded-lg border-2 p-3 text-sm font-medium text-center transition-all duration-150 ${
                      form.expectedUsers === opt
                        ? "border-primary bg-primary/5 text-primary shadow-sm"
                        : "border-border/50 hover:border-primary/30 hover:bg-muted/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Requirements */}
            <div className="space-y-3 bg-muted/20 p-5 rounded-lg border border-border/50">
              <p className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Technical Requirements</p>
              <div className="grid gap-4 sm:grid-cols-3">
                {/* Scalability */}
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wider font-semibold">Scalability</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm"
                    value={form.scalabilityRequirement}
                    onChange={e => setForm({ ...form, scalabilityRequirement: e.target.value })}
                  >
                    {REQUIREMENT_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>

                {/* Availability */}
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wider font-semibold">Availability</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm"
                    value={form.availabilityRequirement}
                    onChange={e => setForm({ ...form, availabilityRequirement: e.target.value })}
                  >
                    {REQUIREMENT_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>

                {/* Real-time */}
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wider font-semibold">Real-time Requirement</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-sm"
                    value={form.realtimeRequirement}
                    onChange={e => setForm({ ...form, realtimeRequirement: e.target.value })}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between border-t border-border/50 p-6 bg-muted/10">
            <Button variant="ghost" onClick={() => setLocation("/")} className="text-muted-foreground">Cancel</Button>
            <Button
              onClick={handleNext}
              disabled={!step1Valid}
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
          {analysisError && (
            <div className="mx-6 mt-6 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              <strong className="font-semibold">Analysis failed: </strong>{analysisError}
            </div>
          )}
          <CardHeader className="border-b border-border/50 bg-muted/10 pb-6">
            <CardTitle className="text-2xl flex items-center gap-2">
              <Zap className="h-6 w-6 text-amber-500" />
              Architecture Selection
            </CardTitle>
            <CardDescription className="text-base mt-1">Select the primary pattern you want to evaluate and any alternatives considered.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 pt-8">
            {/* Primary pattern */}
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
                    onClick={() => {
                      setPrimaryIsOther(false)
                      setForm({ ...form, selectedPattern: pattern })
                    }}
                    className={`cursor-pointer rounded-xl border-2 p-4 transition-all duration-200 select-none flex items-center justify-between ${
                      !primaryIsOther && form.selectedPattern === pattern
                        ? "border-primary bg-primary/5 text-primary shadow-sm"
                        : "border-border/50 hover:border-primary/30 hover:bg-muted/50"
                    }`}
                  >
                    <span className="font-semibold text-sm">{pattern}</span>
                    {!primaryIsOther && form.selectedPattern === pattern && <CheckCircle2 className="h-5 w-5 text-primary" />}
                  </div>
                ))}
                {/* Other... tile */}
                <div
                  onClick={() => {
                    setPrimaryIsOther(true)
                    setForm({ ...form, selectedPattern: primaryCustom.trim() })
                  }}
                  className={`cursor-pointer rounded-xl border-2 p-4 transition-all duration-200 select-none flex items-center justify-between ${
                    primaryIsOther
                      ? "border-primary bg-primary/5 text-primary shadow-sm"
                      : "border-border/50 hover:border-primary/30 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="font-semibold text-sm italic">{OTHER_OPTION}</span>
                  {primaryIsOther && <CheckCircle2 className="h-5 w-5 text-primary" />}
                </div>
              </div>
              {/* Custom primary input */}
              {primaryIsOther && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  <Label htmlFor="primaryCustom" className="text-sm font-semibold">
                    Specify Architecture Pattern <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="primaryCustom"
                    value={primaryCustom}
                    onChange={e => {
                      setPrimaryCustom(e.target.value)
                      setForm({ ...form, selectedPattern: e.target.value.trim() })
                    }}
                    placeholder="e.g., Micro-Frontend, SAGA Pattern, Space-Based Architecture…"
                    className="h-11 text-base px-4"
                    autoFocus
                  />
                </div>
              )}
            </div>

            {/* Alternative patterns */}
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
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors flex-shrink-0 ${
                      form.alternativePatterns.includes(pattern) ? "bg-primary border-primary" : "border-input"
                    }`}>
                      {form.alternativePatterns.includes(pattern) && <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                    </div>
                    {pattern}
                  </div>
                ))}
                {/* Other... tile for alternatives */}
                <div
                  onClick={() => setAltOtherSelected(prev => !prev)}
                  className={`cursor-pointer rounded-xl border-2 p-3 text-sm font-medium transition-all duration-200 select-none flex items-center gap-3 ${
                    altOtherSelected
                      ? "border-primary/60 bg-primary/5 text-primary"
                      : "border-border/50 hover:border-border hover:bg-muted/20 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors flex-shrink-0 ${
                    altOtherSelected ? "bg-primary border-primary" : "border-input"
                  }`}>
                    {altOtherSelected && <svg className="w-3 h-3 text-primary-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                  </div>
                  <span className="italic">{OTHER_OPTION}</span>
                </div>
              </div>
              {/* Custom alternative input */}
              {altOtherSelected && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
                  <Label htmlFor="altCustom" className="text-sm font-semibold">
                    Specify Architecture Pattern
                  </Label>
                  <Input
                    id="altCustom"
                    value={altCustom}
                    onChange={e => setAltCustom(e.target.value)}
                    placeholder="e.g., Micro-Frontend, SAGA Pattern, Space-Based Architecture…"
                    className="h-11 text-base px-4"
                    autoFocus
                  />
                </div>
              )}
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

      {/* Step 3: Loading / Quota error */}
      {step === 3 && (
        quotaExceeded ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-8 animate-in fade-in duration-500">
            <div className="h-24 w-24 rounded-2xl bg-amber-50 border border-amber-200 shadow-sm flex items-center justify-center">
              <AlertTriangle className="h-10 w-10 text-amber-500" />
            </div>
            <div className="text-center space-y-3 max-w-lg mx-auto">
              <h3 className="text-2xl font-bold tracking-tight">Quota Exceeded</h3>
              <p className="text-muted-foreground text-base leading-relaxed">
                The AI service quota has been exceeded. Please try again in a few moments.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                <Button onClick={runAnalysis} size="lg" className="px-8 shadow-md">
                  <RefreshCw className="mr-2 h-4 w-4" /> Try Again
                </Button>
                <Button variant="outline" onClick={() => { setQuotaExceeded(false); setStep(2); }} className="px-8">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back to Architecture
                </Button>
              </div>
            </div>
          </div>
        ) : (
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
        )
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
