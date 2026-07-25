import Groq from "groq-sdk";

// ── API key ────────────────────────────────────────────────────────────────
const apiKey = process.env["GROQ_API_KEY"];
console.log(
  "[Groq] GROQ_API_KEY:",
  apiKey ? `present (length: ${apiKey.length})` : "MISSING – set it in Replit Secrets",
);

if (!apiKey) {
  throw new Error(
    "GROQ_API_KEY is missing. Add it to Replit Secrets to enable AI analysis.",
  );
}

// ── Client ────────────────────────────────────────────────────────────────
const groq = new Groq({ apiKey });

const MODEL = "llama-3.3-70b-versatile";
console.log("[Groq] Model in use:", MODEL);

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
  console.log(`[Groq] analyzeArchitecture — model: ${MODEL}, project: ${ctx.projectName}`);

  const alternatives =
    ctx.alternativePatterns.length > 0
      ? ctx.alternativePatterns.join(", ")
      : "none specified";

  const systemPrompt = `You are a Senior Principal Solution Architect with 20+ years of experience evaluating and documenting architecture decisions for enterprise software projects.

A Solution Architect has chosen an architecture pattern for their project. Your task is to evaluate and document this decision objectively and professionally. Do NOT redesign the system or tell them their decision is simply right or wrong. Instead, analyze the impact of this decision in the context of their specific project constraints.

You MUST respond ONLY with a valid JSON object — no markdown, no code blocks, no explanation text before or after. Just raw JSON.`;

  const userPrompt = `Evaluate the following architecture decision and respond with ONLY a raw JSON object.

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

## Required JSON Structure

{
  "whyItFits": "2-3 paragraphs explaining why this architecture aligns with the specific project constraints and business goals. Reference specific project details.",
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

  let completion;
  try {
    console.log("[Groq] Sending chat.completions.create request…");
    completion = await groq.chat.completions.create({
      model: MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.4,
      max_tokens: 4096,
    });
    console.log("[Groq] Request succeeded.");
  } catch (err: unknown) {
    const status = (err as { status?: number }).status;
    const message = ((err as { message?: string }).message ?? String(err)).slice(0, 300);
    const kind =
      status === 401 || status === 403 ? "authentication/permission" :
      status === 429 ? "quota/rate-limit" :
      status === 400 ? "request_format" :
      "unknown";
    console.error(
      `[Groq] Request failed — type: ${kind}, status: ${status ?? "?"}, detail: ${message}`,
    );
    throw err;
  }

  const raw = completion.choices[0]?.message?.content ?? "";

  // Strip markdown code fences if the model wraps its output
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as AnalysisResult;
  return parsed;
}
