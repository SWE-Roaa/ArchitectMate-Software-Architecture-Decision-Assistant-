import { GoogleGenAI } from "@google/genai";

// ── API key ────────────────────────────────────────────────────────────────
const apiKey = process.env["GEMINI_API_KEY"];
console.log(
  "[Gemini] GEMINI_API_KEY:",
  apiKey ? `present (length: ${apiKey.length})` : "MISSING – set it in Replit Secrets",
);

if (!apiKey) {
  throw new Error(
    "GEMINI_API_KEY is missing. Add it to Replit Secrets to enable AI analysis.",
  );
}

// ── SDK (@google/genai – current Google AI SDK) ───────────────────────────
const ai = new GoogleGenAI({ apiKey });

// ── Error classification ──────────────────────────────────────────────────
function getStatus(err: unknown): number | undefined {
  if (typeof err !== "object" || err === null) return undefined;
  // @google/genai surfaces the HTTP status in different shapes
  const e = err as Record<string, unknown>;
  if (typeof e["status"] === "number") return e["status"] as number;
  // Some versions embed it in the message as "got status: 429 …"
  const msg = typeof e["message"] === "string" ? e["message"] : "";
  const match = /got status: (\d+)/.exec(msg);
  return match ? parseInt(match[1], 10) : undefined;
}

function classifyError(err: unknown): string {
  const status = getStatus(err);
  if (status === 401 || status === 403) return "authentication/permission";
  if (status === 429) return "quota";
  if (status === 404) return "model_not_available";
  if (status === 400) return "request_format";
  return "unknown";
}

// ── Model probe ───────────────────────────────────────────────────────────
// Order: prefer newer models; fall back to older ones.
// A 429 means the model IS reachable — treat it as "available but rate-limited"
// and lock onto it so real requests use the right model name.
const CANDIDATE_MODELS = [
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash-exp",
];

let activeModel: string = CANDIDATE_MODELS[0]; // safe default

async function probeModels(): Promise<void> {
  console.log("[Gemini] Starting model probe…");
  for (const model of CANDIDATE_MODELS) {
    try {
      console.log(`[Gemini] Probing model: ${model}`);
      const resp = await ai.models.generateContent({
        model,
        contents: "Hello, respond with OK",
      });
      const preview = (resp.text ?? "").slice(0, 80);
      console.log(`[Gemini] ✓ ${model} is working. Response: "${preview}"`);
      activeModel = model;
      return;
    } catch (err: unknown) {
      const kind = classifyError(err);
      const status = getStatus(err);
      const msg = ((err as { message?: string }).message ?? String(err)).slice(0, 200);

      if (kind === "quota") {
        // 429 = model is reachable, just rate-limited right now.
        // Lock onto it — the router will handle quota errors gracefully.
        console.log(
          `[Gemini] ✓ ${model} is reachable but quota is currently exhausted (429). Setting as active model.`,
        );
        activeModel = model;
        return;
      }

      console.log(
        `[Gemini] ✗ ${model} unavailable — type: ${kind}, status: ${status ?? "?"}, detail: ${msg}`,
      );

      if (kind === "authentication/permission") {
        console.error("[Gemini] Auth/permission error – aborting probe. Verify your API key.");
        return;
      }
      // 404 / unknown → try next candidate
    }
  }
  console.error("[Gemini] All candidate models are unavailable. Check API key and account access.");
}

// Run at startup; don't block the server
probeModels().catch((err) => {
  console.error("[Gemini] Probe threw unexpectedly:", String(err));
});

// ── Types ─────────────────────────────────────────────────────────────────
export interface AnalysisResult {
  whyItFits: string;
  comparisonWithAlternatives: string;
  advantages: string[];
  disadvantages: string[];
  tradeoffs: string[];
  potentialRisks: string[];
  bestPractices: string[];
  recommendations: string[];
  expectedConsequences: string[];
}

interface ProjectContext {
  projectName: string;
  industry: string;
  projectType?: string;
  expectedUsers: string;
  scalabilityRequirement: string;
  availabilityRequirement: string;
  realtimeRequirement: string;
  selectedPattern: string;
  alternativePatterns: string[];
}

// ── Main analysis function ─────────────────────────────────────────────────
export async function analyzeArchitecture(
  ctx: ProjectContext,
): Promise<AnalysisResult> {
  console.log(`[Gemini] analyzeArchitecture — model: ${activeModel}`);

  const alternatives =
    ctx.alternativePatterns.length > 0
      ? ctx.alternativePatterns.join(", ")
      : "none specified";

  const prompt = `You are a Senior Principal Solution Architect with 20+ years of experience evaluating and documenting architecture decisions for enterprise software projects.

A Solution Architect has chosen an architecture pattern for their project. Your task is to evaluate and document this decision objectively and professionally. Do NOT redesign the system or tell them their decision is simply right or wrong. Instead, analyze the impact of this decision in the context of their specific project constraints.

## Project Context

- **Project Name:** ${ctx.projectName}
- **Industry / Project Type:** ${ctx.industry}${ctx.projectType ? ` — ${ctx.projectType}` : ""}
- **Expected Number of Users:** ${ctx.expectedUsers}
- **Scalability Requirement:** ${ctx.scalabilityRequirement}
- **Availability Requirement:** ${ctx.availabilityRequirement}
- **Real-time Requirement:** ${ctx.realtimeRequirement}

## Architecture Decision

- **Selected Pattern:** ${ctx.selectedPattern}
- **Alternatives Considered:** ${alternatives}

## Your Task

Respond ONLY with a valid JSON object in this exact structure (no markdown, no code blocks, just raw JSON):

{
  "whyItFits": "2-3 paragraphs explaining why this architecture aligns with the specific project constraints, team capabilities, and business goals. Reference specific project details.",
  "comparisonWithAlternatives": "2-3 paragraphs comparing the selected pattern against each alternative considered, highlighting key differentiation points relevant to this project context.",
  "advantages": ["specific advantage 1", "specific advantage 2", "specific advantage 3", "specific advantage 4", "specific advantage 5"],
  "disadvantages": ["specific disadvantage 1", "specific disadvantage 2", "specific disadvantage 3", "specific disadvantage 4"],
  "tradeoffs": ["concrete tradeoff 1", "concrete tradeoff 2", "concrete tradeoff 3", "concrete tradeoff 4"],
  "potentialRisks": ["specific risk 1 with mitigation hint", "specific risk 2 with mitigation hint", "specific risk 3 with mitigation hint", "specific risk 4 with mitigation hint"],
  "bestPractices": ["actionable best practice 1", "actionable best practice 2", "actionable best practice 3", "actionable best practice 4", "actionable best practice 5"],
  "recommendations": ["concrete recommendation 1", "concrete recommendation 2", "concrete recommendation 3", "concrete recommendation 4"],
  "expectedConsequences": ["expected consequence 1 (positive or negative)", "expected consequence 2", "expected consequence 3", "expected consequence 4"]
}

Be specific to this project — do not give generic architecture advice. Write as an experienced architect who has reviewed hundreds of similar projects in the ${ctx.industry} industry.`;

  let resp;
  try {
    console.log("[Gemini] Sending generateContent request…");
    resp = await ai.models.generateContent({ model: activeModel, contents: prompt });
    console.log("[Gemini] generateContent succeeded.");
  } catch (err: unknown) {
    const kind = classifyError(err);
    const status = getStatus(err);
    const msg = ((err as { message?: string }).message ?? String(err)).slice(0, 300);
    console.error(
      `[Gemini] generateContent failed — type: ${kind}, status: ${status ?? "?"}, detail: ${msg}`,
    );
    throw err;
  }

  const text = (resp.text ?? "").trim();

  // Strip markdown code fences if present
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as AnalysisResult;
  return parsed;
}
